// The admin's requests. Every one checks who is asking and what they may change.

import { can, clean, ITEMS, MONEY_FIELDS, ROLES, SECTIONS, youtubeId } from '@/lib/schema';
import { checkHuman, checkPassword, cookie, endSession, ipOf, limit, makeLink, makePass, openLink, randomId, startSession, whoIs } from './auth';
import { email } from './email';
import { loadDocs, Refused, save } from './store';
import { channelId, videoDetails } from './youtube';

const reply = (data, headers = {}) => Response.json(data ?? { ok: true }, { headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const cleanEmail = (v) => clean({ type: 'email', label: 'Email', max: 200, required: true }, String(v || '').toLowerCase());
const cleanName = (v) => clean({ type: 'text', label: 'Name', max: 80, required: true }, v);
const tidy = (fn) => { try { return fn(); } catch (e) { throw new Refused(400, e.message); } };

function sameSite(req, url) {
  // Only our own admin pages can change anything.
  if (req.method === 'GET') return;
  if (req.headers.get('origin') !== url.origin || req.headers.get('x-admin') !== '1') throw new Refused(403, 'Please use the admin page.');
}

async function body(req) {
  if (Number(req.headers.get('content-length') || 0) > 300e3) throw new Refused(413, 'That is too much text to save at once.');
  try { const b = await req.json(); if (b && typeof b === 'object') return b; } catch { /* below */ }
  throw new Refused(400, 'Please try that again.');
}

const PHOTO_TYPES = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };
function photoKind(b) {
  const at = (i, ...v) => v.every((x, n) => b[i + n] === x);
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'webp';
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpg';
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return 'png';
  return null;
}

/** Tells the owner and the church admins that where the money goes was changed. */
async function moneyAlert(env, user, what) {
  const { results } = await env.DB.prepare("SELECT email FROM users WHERE role IN ('owner', 'admin') AND pass IS NOT NULL").all();
  const sent = await Promise.all(results.map((r) => email(env, r.email, 'Giving details changed on the church website', `${user.name} changed: ${what}.\n\nIf this was not expected, log in and undo it under Latest changes: https://thecommunionglobal.org/admin/`)));
  return sent.length > 0 && sent.every(Boolean);
}
const labelFor = (fields) => (patch) => {
  const names = Object.keys(patch).map((k) => fields[k].label);
  return `${names[0]} changed${names.length > 1 ? `, and ${names.length - 1} more` : ''}`;
};
const touchesMoney = (section, fields) => section === 'giving' && Object.keys(fields).some((k) => MONEY_FIELDS.includes(k));

export async function api(req, env, url, ctx) {
  sameSite(req, url);
  // Links we send always use the safe address
  const home = url.hostname === 'localhost' ? url.origin : `https://${url.host}`;
  const [a, b, c] = url.pathname.slice('/api/admin/'.length).split('/').map(decodeURIComponent);
  const is = (method, ...path) => req.method === method && path.every((p, i) => p === [a, b, c][i]);

  // ---- Before logging in ----
  if (is('GET', 'me')) {
    const [user, any] = await Promise.all([whoIs(env, req), env.DB.prepare('SELECT 1 FROM users WHERE pass IS NOT NULL LIMIT 1').first()]);
    return reply({ user, setup: !any, turnstileKey: env.TURNSTILE_SITE_KEY || null });
  }
  if (is('POST', 'login')) {
    const d = await body(req), mail = tidy(() => cleanEmail(d.email));
    await checkHuman(env, req, d.human);
    const user = await checkPassword(env, req, mail, d.proof);
    return reply(null, { 'set-cookie': await startSession(env, user.id) });
  }
  if (is('POST', 'setup')) {
    // The very first account, the owner's. Needs the code set on Cloudflare, and works once.
    const d = await body(req);
    await limit(env, [[`setup:${ipOf(req)}`, 8]]);
    await checkHuman(env, req, d.human);
    if (await env.DB.prepare('SELECT 1 FROM users WHERE pass IS NOT NULL LIMIT 1').first()) throw new Refused(403, 'The admin is already set up. Please log in.');
    if (!env.SETUP_CODE || env.SETUP_CODE.length < 12 || d.code !== env.SETUP_CODE) throw new Refused(403, 'That setup code is not right.');
    const [mail, name] = tidy(() => [cleanEmail(d.email), cleanName(d.name)]), id = randomId(8), pass = await makePass(env, d.proof);
    const done = await env.DB.prepare("INSERT INTO users (id, email, name, role, pass, created) SELECT ?, ?, ?, 'owner', ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)").bind(id, mail, name, pass, Date.now()).run();
    if (!done.meta.changes) throw new Refused(403, 'The admin is already set up. Please log in.');
    return reply(null, { 'set-cookie': await startSession(env, id) });
  }
  if (is('POST', 'forgot')) {
    const d = await body(req), mail = tidy(() => cleanEmail(d.email));
    await checkHuman(env, req, d.human);
    await limit(env, [[`forgot:${mail}`, 3], [`forgot:${ipOf(req)}`, 10]]);
    // Same answer either way, and sent afterwards, so nobody can find out who has a login.
    ctx.waitUntil((async () => {
      const user = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(mail).first();
      if (user) await email(env, mail, 'Choose a new password', `Use this link to choose a new password for the church website. It works once, for one hour:\n\n${await makeLink(env, home, user.id, 1)}\n\nIf you didn't ask for this, ignore this email.`);
    })());
    return reply();
  }
  if (is('POST', 'link')) {
    const d = await body(req);
    await limit(env, [[`link:${ipOf(req)}`, 30]]);
    const user = await openLink(env, d.token);
    if (!d.proof) return reply({ name: user.name, email: user.email });
    const pass = await makePass(env, d.proof);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET pass = ? WHERE id = ?').bind(pass, user.id),
      env.DB.prepare('DELETE FROM links WHERE user_id = ?').bind(user.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    ]);
    return reply(null, { 'set-cookie': await startSession(env, user.id) });
  }

  // ---- Logged in ----
  const user = await whoIs(env, req);
  if (!user) throw new Refused(401, 'Please log in again.', { loggedOut: true });
  const need = (section) => { if (!can(user.role, section)) throw new Refused(403, 'Your login can’t change this. Ask the owner.'); };
  const askPassword = async (proof) => {
    if (!proof) throw new Refused(403, 'Please type your password to change where the money goes.', { needPassword: true });
    // Not 401: a wrong password here must not look like being logged out.
    try { await checkPassword(env, req, user.email, proof); } catch (e) { throw e.status === 401 ? new Refused(403, 'That password is not right.', { needPassword: true }) : e; }
  };

  if (is('POST', 'logout')) { await endSession(env, req); return reply(null, { 'set-cookie': cookie('', 0) }); }

  if (is('GET', 'state')) {
    const { docs } = await loadDocs(env, true);
    const seen = Object.fromEntries(Object.entries(docs).filter(([k]) => can(user.role, k)));
    if (seen.youtube) seen.youtube = { auto: docs.youtube.auto };
    const [changes, media, people] = await env.DB.batch([
      env.DB.prepare('SELECT id, section, label, by_name, at, undone FROM changes ORDER BY id DESC LIMIT 60'),
      env.DB.prepare("SELECT id, kind, name, size, by_name, at FROM media WHERE kind = 'photo' ORDER BY at DESC LIMIT 500"),
      env.DB.prepare('SELECT id, email, name, role, pass IS NOT NULL AS active FROM users ORDER BY created'),
    ]);
    return reply({
      user, docs: seen, look: docs.look, pastor: docs.about.pastorName,
      changes: changes.results.filter((x) => can(user.role, x.section)).slice(0, 20), media: media.results,
      people: user.role === 'owner' ? people.results : undefined,
    });
  }

  if (a === 'section' && req.method === 'PATCH') {
    const fields = SECTIONS[b];
    if (!fields) throw new Refused(404, 'There is no such page.');
    need(b);
    const d = await body(req);
    const after = tidy(() => Object.fromEntries(Object.entries(d.fields || {}).filter(([k]) => Object.hasOwn(fields, k)).map(([k, v]) => [k, clean(fields[k], v)])));
    if (touchesMoney(b, after)) {
      // Only a real change needs the password, not a form that sends the same details again.
      const now = (await loadDocs(env, true)).docs.giving;
      if (MONEY_FIELDS.some((k) => k in after && after[k] !== now[k])) await askPassword(d.proof);
    }
    const patch = await save(env, b, after, { label: labelFor(fields), by: user });
    const alerted = patch && touchesMoney(b, patch) ? await moneyAlert(env, user, Object.keys(patch).filter((k) => MONEY_FIELDS.includes(k)).map((k) => fields[k].label).join(', ')) : undefined;
    return reply({ saved: Boolean(patch), alerted });
  }

  if (a === 'items' && Object.hasOwn(ITEMS, b) && /^[\w-]{1,40}$/.test(c || '')) {
    need(b);
    const word = b === 'sermons' ? 'Sermon' : 'Event', name = (x) => String(x?.title || x?.name || '').slice(0, 80);
    const old = (await loadDocs(env, true)).docs[b][c];
    if (req.method === 'PUT') {
      const d = await body(req);
      const item = tidy(() => Object.fromEntries(Object.entries(ITEMS[b]).map(([k, f]) => [k, clean(f, d.item?.[k] ?? (f.type === 'enum' ? f.options[0] : ''))])));
      if (b === 'sermons' && item.status === 'shown' && !item.youtubeId && !item.audio) throw new Refused(400, 'Add a YouTube link or an audio file first, or save it as a draft.');
      if (b === 'events' && item.endDate && item.endDate < item.date) throw new Refused(400, 'The last day is before the first day.');
      const how = !old ? 'added' : item.status !== old.status ? { shown: 'shown', hidden: 'hidden', draft: 'made a draft' }[item.status] : 'changed';
      await save(env, b, { [c]: { ...item, added: old?.added || Date.now() } }, { label: `${word} ${how}: ${name(item)}`, by: user });
      return reply();
    }
    if (req.method === 'DELETE') {
      if (old) await save(env, b, { [c]: null }, { label: `${word} removed: ${name(old)}`, by: user });
      return reply();
    }
  }

  if (is('POST', 'undo')) {
    const change = await env.DB.prepare('SELECT * FROM changes WHERE id = ? AND undone = 0').bind(Number(b) || 0).first();
    if (!change) throw new Refused(404, 'That was already undone.');
    need(change.section);
    const patch = JSON.parse(change.patch), d = await body(req);
    const pick = (side) => Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v[side]]));
    const files = [...new Set(JSON.stringify(pick('before')).match(/(?<=\/media\/)[a-z0-9-]+\.\w+/g) || [])];
    for (const f of files) if (!(await env.DB.prepare('SELECT 1 FROM media WHERE id = ?').bind(f).first())) throw new Refused(409, 'The old photo or audio was deleted, so this can’t be undone.');
    const money = touchesMoney(change.section, patch);
    if (money) await askPassword(d.proof);
    await save(env, change.section, pick('before'), { label: `Undone: ${change.label.replace(/^Undone: /, '')}`.slice(0, 200), by: user, expect: pick('after'), undoes: change.id });
    return reply({ alerted: money ? await moneyAlert(env, user, change.label) : undefined });
  }

  if (is('POST', 'preview')) {
    const d = await body(req), fields = SECTIONS[d.section];
    if (!fields) throw new Refused(404, 'There is no such page.');
    need(d.section);
    const draft = tidy(() => Object.fromEntries(Object.entries(d.fields || {}).filter(([k]) => Object.hasOwn(fields, k)).map(([k, v]) => [k, clean(fields[k], v)])));
    const id = randomId(12);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM previews WHERE user_id = ? AND expires < ?').bind(user.id, Date.now()),
      env.DB.prepare('INSERT INTO previews (id, user_id, json, expires) VALUES (?, ?, ?, ?)').bind(id, user.id, JSON.stringify({ section: d.section, fields: draft }), Date.now() + 3600e3),
    ]);
    return reply({ id });
  }

  if (is('POST', 'youtube', 'video')) {
    need('sermons');
    const id = youtubeId(String((await body(req)).link || ''));
    if (!id) throw new Refused(400, 'That does not look like a YouTube video link.');
    return reply(await videoDetails(id));
  }
  if (is('POST', 'youtube', 'auto')) {
    need('youtube');
    const on = (await body(req)).on === true, { docs } = await loadDocs(env, true);
    const next = on ? { auto: true, channel: await channelId(docs.contact.youtube), since: Date.now() } : { auto: false };
    await save(env, 'youtube', next, { label: `YouTube pick-up turned ${on ? 'on' : 'off'}`, by: user });
    return reply();
  }

  if (is('POST', 'media')) {
    const kind = url.searchParams.get('kind') === 'audio' ? 'audio' : 'photo', name = (url.searchParams.get('name') || 'file').slice(0, 120);
    // Leaders' photos are on the About page, so everyone who can log in may upload.
    const size = Number(req.headers.get('content-length')), most = kind === 'audio' ? 95e6 : 8e6;
    if (!size || !req.body) throw new Refused(400, 'That file is empty.');
    if (size > most) throw new Refused(413, `That file is too big. The most is ${most / 1e6} MB.`);
    let id, put;
    if (kind === 'photo') {
      const bytes = new Uint8Array(await req.arrayBuffer()), ext = photoKind(bytes);
      if (!ext) throw new Refused(400, 'Please choose a photo (JPG, PNG or WebP).');
      id = `${crypto.randomUUID()}.${ext}`;
      put = env.MEDIA.put(id, bytes, { httpMetadata: { contentType: PHOTO_TYPES[ext] } });
    } else {
      id = `${crypto.randomUUID()}.mp3`; // always served as audio, whatever is inside
      put = env.MEDIA.put(id, req.body, { httpMetadata: { contentType: 'audio/mpeg' } });
    }
    await put;
    await env.DB.prepare('INSERT INTO media (id, kind, name, size, by_name, at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, kind, name, size, user.name, Date.now()).run();
    return reply({ url: `/media/${id}` });
  }
  if (a === 'media' && b && req.method === 'DELETE') {
    need('photos');
    const { docs } = await loadDocs(env, true);
    if (JSON.stringify(docs).includes(`/media/${b}`)) throw new Refused(409, 'This photo is showing on the website. Change it there first.');
    const gone = await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(b).run();
    if (gone.meta.changes) await env.MEDIA.delete(b);
    return reply();
  }

  // ---- People: the owner only ----
  if (a === 'people') {
    need('people');
    const invite = async (person, fresh) => {
      const link = await makeLink(env, home, person.id, 72);
      const emailed = await email(env, person.email, 'Your login for the church website', `Hello ${person.name},\n\n${fresh ? `${user.name} added you to the church website.` : 'Here is a new link.'} Use it to choose your password. It works once, for 3 days:\n\n${link}`);
      return reply({ link, emailed });
    };
    if (req.method === 'POST' && !b) {
      const d = await body(req);
      const person = tidy(() => ({ id: randomId(8), email: cleanEmail(d.email), name: cleanName(d.name) }));
      if (!Object.hasOwn(ROLES, d.role)) throw new Refused(400, 'Please choose a role.');
      const added = await env.DB.prepare('INSERT OR IGNORE INTO users (id, email, name, role, created) VALUES (?, ?, ?, ?, ?)').bind(person.id, person.email, person.name, d.role, Date.now()).run();
      if (!added.meta.changes) throw new Refused(409, 'Someone with that email can already log in.');
      return invite(person, true);
    }
    const person = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(b || '').first();
    if (!person) throw new Refused(404, 'That person was already removed.');
    if (req.method === 'POST' && c === 'link') return invite(person, false);
    if (person.id === user.id) throw new Refused(400, 'You can’t change or remove your own login.');
    if (req.method === 'PATCH') {
      const { role } = await body(req);
      if (!Object.hasOwn(ROLES, role)) throw new Refused(400, 'Please choose a role.');
      await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, person.id).run();
      return reply();
    }
    if (req.method === 'DELETE') {
      await env.DB.batch(['DELETE FROM sessions WHERE user_id = ?', 'DELETE FROM links WHERE user_id = ?', 'DELETE FROM previews WHERE user_id = ?', 'DELETE FROM users WHERE id = ?'].map((q) => env.DB.prepare(q).bind(person.id)));
      return reply();
    }
  }
  throw new Refused(404, 'There is nothing here.');
}
