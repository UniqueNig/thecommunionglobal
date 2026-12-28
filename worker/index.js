// The church website on Cloudflare.
//   Public pages   the file Next.js made, filled in with the details saved in the admin
//   /admin/        the admin screens (their data comes from /api/admin/)
//   /media/        photos and sermon audio uploaded in the admin (kept on Cloudinary)

import { toChurch, today } from '@/lib/content';
import { api } from './api';
import { whoIs } from './auth';
import { showFile } from './cloudinary';
import { db } from './db';
import { drawPage, PAGES, withLook } from './render';
import { loadDocs, Refused } from './store';
import { pickUp } from './youtube';

export { Database } from './db';

const html = (body, status = 200, headers = {}) => new Response(body, {
  status,
  headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', ...headers },
});
const PRIVATE = { 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'", 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex' };

const shells = new Map(); // the page files never change while this version is running
async function shell(env, origin, path) {
  if (!shells.has(path)) {
    const r = await env.ASSETS.fetch(new Request(origin + path));
    if (!r.ok) throw new Error(`no page file for ${path}`);
    shells.set(path, await r.text());
  }
  return shells.get(path);
}

let drawn = { stamp: '', pages: new Map() };
async function page(req, env, url, path) {
  const known = path in PAGES, file = known ? path : '/404';
  const preview = url.searchParams.get('preview');
  if (preview && known) {
    const user = await whoIs(env, req);
    const draft = user && (await db(env).preview(preview, user.id));
    if (draft) {
      const { docs } = await loadDocs(env, true);
      const mixed = { ...docs, [draft.section]: { ...docs[draft.section], ...draft.fields } };
      return html(drawPage(await shell(env, url.origin, file), path, toChurch(mixed), true), 200, PRIVATE);
    }
  }
  const { docs, stamp } = await loadDocs(env), key = `${stamp}|${today()}`;
  if (drawn.stamp !== key) drawn = { stamp: key, pages: new Map() };
  if (!drawn.pages.has(file)) drawn.pages.set(file, drawPage(await shell(env, url.origin, file), known ? path : '/404/', toChurch(docs)));
  return html(drawn.pages.get(file), known ? 200 : 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname;
    if (path.startsWith('/api/admin/')) {
      try {
        return await api(req, env, url, ctx);
      } catch (e) {
        if (!(e instanceof Refused)) console.error(path, e);
        const known = e instanceof Refused;
        if (/Database not reached|MongoServerSelection|MongoNetwork/.test(`${e.name} ${e.message}`)) return Response.json({ error: 'The database can’t be reached right now, so nothing was saved. Please try again in a minute.' }, { status: 503, headers: PRIVATE });
        return Response.json({ error: known ? e.message : 'Something went wrong on our side. Please try again.', ...(known ? e.extra : null) }, { status: known ? e.status : 500, headers: PRIVATE });
      }
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Not allowed', { status: 405 });
    if (path.startsWith('/media/')) {
      return showFile(env, path.slice(7)).catch((e) => { console.error(path, e.message); return new Response('Not found', { status: 404 }); });
    }

    // Files Next.js needs to move between pages, such as /about/index.txt
    if (/\.\w+$/.test(path)) {
      const file = await env.ASSETS.fetch(req);
      if (file.status !== 404) return file;
    }

    // Every page address ends in a slash, as it always has.
    const dir = path.endsWith('/') ? path : `${path}/`;
    if (dir !== path && (dir in PAGES || dir === '/admin/')) return Response.redirect(`${url.origin}${dir}${url.search}`, 308);
    if (path === '/admin/') {
      const theme = await loadDocs(env).then((c) => c.docs.look.theme).catch(() => undefined);
      return html(withLook(await shell(env, url.origin, '/admin/'), theme), 200, PRIVATE);
    }
    try {
      return await page(req, env, url, path);
    } catch (e) {
      // Never a broken page: fall back to the plain file.
      console.error('page', path, e);
      const known = path in PAGES;
      return html(await shell(env, url.origin, known ? path : '/404'), known ? 200 : 404);
    }
  },

  async scheduled(event, env) {
    const { docs } = await loadDocs(env, true);
    await pickUp(env, docs);
  },
};
