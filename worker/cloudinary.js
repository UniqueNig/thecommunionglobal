// Photos and sermon audio are kept on Cloudinary.
//
// The browser sends each file straight to Cloudinary with a one-time pass made here, so the
// Cloudinary secret never leaves the server. On the website a file is always /media/<id>,
// so moving to another store one day would not change anything that was saved.
//
// Needs the secret CLOUDINARY_URL, copied from Cloudinary: cloudinary://key:secret@cloud-name

import { Refused } from './store';

const FOLDER = 'communion-website';
const TYPES = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp3: 'audio/mpeg' };
export const isFile = (id) => /^[0-9a-f-]{36}\.(webp|jpg|png|mp3)$/.test(id);
const part = (id) => (id.endsWith('.mp3') ? 'video' : 'image'); // Cloudinary keeps audio under "video"

function account(env) {
  const m = /^cloudinary:\/\/(\w+):([\w-]+)@([\w-]+)$/.exec((env.CLOUDINARY_URL || '').trim());
  if (!m) throw new Refused(503, 'Photo storage is not set up yet: CLOUDINARY_URL is missing.');
  return { key: m[1], secret: m[2], cloud: m[3], api: env.CLOUDINARY_TEST || 'https://api.cloudinary.com', files: env.CLOUDINARY_TEST || 'https://res.cloudinary.com' };
}
const fileUrl = (a, id) => `${a.files}/${a.cloud}/${part(id)}/upload/${FOLDER}/${id}`;

async function sign(a, fields) {
  const text = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('&') + a.secret;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return { ...fields, api_key: a.key, signature: [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('') };
}
const now = () => Math.floor(Date.now() / 1000);

/** A pass to upload one file of one type under one new name. It can't replace an old file. */
export async function uploadPass(env, ext) {
  const a = account(env), name = crypto.randomUUID(), id = `${name}.${ext}`;
  const fields = await sign(a, { allowed_formats: ext, overwrite: 'false', public_id: `${FOLDER}/${name}`, timestamp: now() });
  return { id, to: `${a.api}/v1_1/${a.cloud}/${part(id)}/upload`, fields };
}

/** Is the file really there? Gives its size. */
export async function uploadedSize(env, id) {
  const r = await fetch(fileUrl(account(env), id), { method: 'HEAD' });
  if (!r.ok) throw new Refused(400, 'The file did not arrive. Please try again.');
  return Number(r.headers.get('content-length')) || 0;
}

export async function deleteFile(env, id) {
  const a = account(env);
  const body = new URLSearchParams(await sign(a, { invalidate: 'true', public_id: `${FOLDER}/${id.replace(/\.\w+$/, '')}`, timestamp: now() }));
  const r = await fetch(`${a.api}/v1_1/${a.cloud}/${part(id)}/destroy`, { method: 'POST', body }).then((x) => x.json()).catch(() => null);
  if (!['ok', 'not found'].includes(r?.result)) throw new Refused(502, 'Cloudinary could not delete it. Please try again.');
}

/** Shows a file to a visitor. Photos pass through here and are kept close by; long audio plays straight from Cloudinary. */
export async function showFile(env, id) {
  const lost = () => new Response('Not found', { status: 404 });
  if (!isFile(id)) return lost();
  const from = fileUrl(account(env), id);
  if (id.endsWith('.mp3')) return new Response(null, { status: 302, headers: { location: from, 'cache-control': 'public, max-age=3600' } });
  const r = await fetch(from, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 31536000, '300-599': 0 } } });
  if (!r.ok) return lost();
  return new Response(r.body, { headers: { 'content-type': TYPES[id.split('.').pop()], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
