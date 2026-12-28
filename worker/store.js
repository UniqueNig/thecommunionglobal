// Reading and saving the admin's details in the database (D1).

import { withSaved, startDocs } from '@/lib/content';

export class Refused extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

let cache = { at: 0, docs: null, stamp: '' };
/** Everything saved. Visitors may get a copy up to 15 seconds old; the admin always reads fresh. */
export async function loadDocs(env, fresh = false) {
  if (!fresh && cache.docs && Date.now() - cache.at < 15e3) return cache;
  const { results } = await env.DB.prepare('SELECT key, json, rev FROM sections').all();
  cache = { at: Date.now(), docs: withSaved(Object.fromEntries(results.map((r) => [r.key, JSON.parse(r.json)]))), stamp: results.map((r) => `${r.key}${r.rev}`).sort().join() };
  return cache;
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Saves `after` (field or entry id -> new value, null removes an entry) into one section and
 * writes it in the history, together. Only the fields given change, so two people
 * working on the same page don't undo each other's work.
 * `expect`: the values that must still be there (used by Undo).
 */
export async function save(env, section, after, { label, by, expect, undoes }) {
  if (!(section in startDocs())) throw new Refused(404, 'There is no such page.');
  await env.DB.prepare('INSERT OR IGNORE INTO sections (key) VALUES (?)').bind(section).run();
  for (let tries = 0; tries < 5; tries += 1) {
    const row = await env.DB.prepare('SELECT json, rev FROM sections WHERE key = ?').bind(section).first();
    const saved = JSON.parse(row.json), now = { ...startDocs()[section], ...saved }, patch = {};
    for (const [k, v] of Object.entries(after)) {
      if (expect && !same(now[k], expect[k])) throw new Refused(409, 'This was changed again since. Undo the newer change first.');
      if (same(now[k], v)) continue;
      patch[k] = { before: now[k] ?? null, after: v };
      if (v === null) delete saved[k]; else saved[k] = v;
    }
    if (!Object.keys(patch).length) return null;
    const steps = [
      env.DB.prepare('UPDATE sections SET json = ?, rev = rev + 1 WHERE key = ? AND rev = ?').bind(JSON.stringify(saved), section, row.rev),
      env.DB.prepare('INSERT INTO changes (section, label, patch, by_id, by_name, at) SELECT ?, ?, ?, ?, ?, ? WHERE changes() > 0')
        .bind(section, typeof label === 'function' ? label(patch) : label, JSON.stringify(patch), by.id, by.name, Date.now()),
    ];
    if (undoes) steps.push(env.DB.prepare('UPDATE changes SET undone = 1 WHERE id = ? AND changes() > 0').bind(undoes));
    const [done] = await env.DB.batch(steps);
    if (done.meta.changes) { cache.at = 0; return patch; }
  }
  throw new Refused(409, 'Someone else is saving right now. Please try again.');
}
