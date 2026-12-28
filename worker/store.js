// Reading and saving the admin's details in the database (worker/db.js).

import { withSaved, startDocs } from '@/lib/content';
import { db } from './db';

export class Refused extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

let cache = { at: 0, docs: null, stamp: '' };
/** Everything saved. Visitors may get a copy up to 15 seconds old; the admin always reads fresh. */
export async function loadDocs(env, fresh = false) {
  if (!fresh && cache.docs && Date.now() - cache.at < 15e3) return cache;
  const all = await db(env).sections(fresh);
  cache = { at: Date.now(), docs: withSaved(Object.fromEntries(all.map((r) => [r.key, r.data]))), stamp: all.map((r) => `${r.key}${r.rev}`).sort().join() };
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
  for (let tries = 0; tries < 5; tries += 1) {
    const { data: saved, rev } = await db(env).section(section);
    const now = { ...startDocs()[section], ...saved }, patch = {};
    for (const [k, v] of Object.entries(after)) {
      if (expect && !same(now[k], expect[k])) throw new Refused(409, 'This was changed again since. Undo the newer change first.');
      if (same(now[k], v)) continue;
      patch[k] = { before: now[k] ?? null, after: v };
      if (v === null) delete saved[k]; else saved[k] = v;
    }
    if (!Object.keys(patch).length) return null;
    const change = { section, label: typeof label === 'function' ? label(patch) : label, patch, by_id: by.id, by_name: by.name, at: Date.now() };
    if (await db(env).commit(section, rev, saved, change, undoes)) { cache.at = 0; return patch; }
  }
  throw new Refused(409, 'Someone else is saving right now. Please try again.');
}
