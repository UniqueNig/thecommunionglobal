// Logins: passwords, sessions, one-time links and the human check.
//
// The browser stretches the password (PBKDF2, 600,000 rounds: components/admin/api.js)
// and sends only the result, the "proof". Here the proof is mixed with a random salt and
// a secret that is not in the database, so a stolen database is no use by itself.

import { Refused } from './store';

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const randomId = (bytes = 32) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function seal(env, salt, proof) {
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) throw new Refused(503, 'The admin is not set up yet: AUTH_SECRET is missing.');
  const key = await crypto.subtle.importKey('raw', enc.encode(env.AUTH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${salt}:${proof}`)));
}
function equal(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return diff === 0;
}
export async function makePass(env, proof) {
  if (!/^[0-9a-f]{64}$/.test(proof || '')) throw new Refused(400, 'Please choose a password.');
  const salt = randomId(16);
  return `${salt}:${await seal(env, salt, proof)}`;
}
async function passMatches(env, pass, proof) {
  const [salt, want] = (pass || `${'0'.repeat(32)}:${'0'.repeat(64)}`).split(':');
  return equal(await seal(env, salt, String(proof || '')), want) && Boolean(pass);
}

const WINDOW = 15 * 60e3;
/** Counts a try. Refuses when there have been too many in 15 minutes. */
export async function limit(env, tries) {
  const now = Date.now();
  const counts = await env.DB.batch(tries.map(([key]) => env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?').bind(key, now - WINDOW)));
  if (counts.some((r, i) => r.results[0].n >= tries[i][1])) throw new Refused(429, 'Too many tries. Please wait 15 minutes and try again.');
  await env.DB.batch(tries.map(([key]) => env.DB.prepare('INSERT INTO attempts (key, at) VALUES (?, ?)').bind(key, now)));
}
export const ipOf = (req) => req.headers.get('cf-connecting-ip') || 'local';

/** Asks Cloudflare whether the "You're human" check was passed. */
export async function checkHuman(env, req, token) {
  if (!env.TURNSTILE_SECRET) throw new Refused(503, 'The admin is not set up yet: TURNSTILE_SECRET is missing.');
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(token || ''), remoteip: ipOf(req) });
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body }).then((x) => x.json()).catch(() => null);
  if (!r?.success) throw new Refused(400, "The human check didn't pass. Please try it again.");
}

/** Right email and password? Gives the person, or refuses. */
export async function checkPassword(env, req, email, proof) {
  await limit(env, [[`login:${email}:${ipOf(req)}`, 8], [`ip:${ipOf(req)}`, 40], [`email:${email}`, 60]]);
  const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  if (!(await passMatches(env, user?.pass, proof))) throw new Refused(401, 'That email or password is not right.');
  await env.DB.prepare('DELETE FROM attempts WHERE key = ?').bind(`login:${email}:${ipOf(req)}`).run();
  return user;
}

const DAYS = 14;
const COOKIE = '__Host-admin';
export const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;
export async function startSession(env, userId) {
  const token = randomId();
  await env.DB.prepare('INSERT INTO sessions (id, user_id, expires) VALUES (?, ?, ?)').bind(await sha(token), userId, Date.now() + DAYS * 864e5).run();
  return cookie(token, DAYS * 86400);
}
const tokenOf = (req) => (req.headers.get('cookie') || '').match(/(?:^|;\s*)__Host-admin=([0-9a-f]{64})/)?.[1];
/** Who is logged in. Looks at the database each time, so removing someone works at once. */
export async function whoIs(env, req) {
  const token = tokenOf(req);
  if (!token) return null;
  return env.DB.prepare('SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires > ?').bind(await sha(token), Date.now()).first();
}
export async function endSession(env, req) {
  const token = tokenOf(req);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(await sha(token)).run();
}

/** A one-time link to choose a password. A new one cancels the old. */
export async function makeLink(env, origin, userId, hours) {
  const token = randomId();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM links WHERE user_id = ?').bind(userId),
    env.DB.prepare('INSERT INTO links (id, user_id, expires) VALUES (?, ?, ?)').bind(await sha(token), userId, Date.now() + hours * 3600e3),
  ]);
  return `${origin}/admin/#password=${token}`; // after the #, so it is never sent to or logged by a server
}
export async function openLink(env, token) {
  const user = await env.DB.prepare('SELECT u.* FROM links l JOIN users u ON u.id = l.user_id WHERE l.id = ? AND l.expires > ?').bind(await sha(String(token || '')), Date.now()).first();
  if (!user) throw new Refused(400, 'This link has been used or is too old. Ask for a new one.');
  return user;
}
