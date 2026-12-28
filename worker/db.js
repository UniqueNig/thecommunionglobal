// The database: MongoDB Atlas, in its own database called "communion-website".
//
// A connection to MongoDB is slow to open and can't be shared between visitors, so one small
// always-on helper (a Cloudflare Durable Object, class Database) holds it and does all the
// reading and writing. The helper also keeps its own copy of the website's details, so
// visitors never wait for MongoDB, and the site still shows them if MongoDB is down.
//
// Needs the secret MONGODB_URI, copied from Atlas (Connect > Drivers).

import { DurableObject } from 'cloudflare:workers';
import { MongoClient, ObjectId } from 'mongodb';

const NAME = 'communion-website';
const COPY = 'sections', FRESH_FOR = 60e3;

/** The helper. Call it like: await db(env).userByEmail(mail) */
export const db = (env) => env.DATABASE.get(env.DATABASE.idFromName('main'));

const out = (doc) => { if (!doc) return null; const { _id, ...rest } = doc; return { id: String(_id), ...rest }; };
const sectionOut = (s) => ({ key: s._id, data: s.data || {}, rev: s.rev || 0 });
const isTaken = (e) => e?.code === 11000;

export class Database extends DurableObject {
  #ready = null;
  #client = null;
  #writes = 0; // goes up with every save, so an older read never replaces a newer copy
  #refreshing = null;
  #turn = Promise.resolve();

  #open() {
    this.#ready ||= (async () => {
      if (!this.env.MONGODB_URI) throw new Error('MONGODB_URI is missing.');
      this.#client ||= new MongoClient(this.env.MONGODB_URI, { maxPoolSize: 5, minPoolSize: 0, maxIdleTimeMS: 60e3, serverSelectionTimeoutMS: 6000, connectTimeoutMS: 6000, serverMonitoringMode: 'poll', appName: NAME });
      await this.#client.connect();
      const d = this.#client.db(NAME);
      const old = { expireAfterSeconds: 0 }; // MongoDB removes these by itself once their time is up
      await Promise.all([
        d.collection('users').createIndex({ email: 1 }, { unique: true }),
        d.collection('users').createIndex({ first: 1 }, { unique: true, sparse: true }), // only one first owner, ever
        d.collection('sessions').createIndex({ expires: 1 }, old),
        d.collection('sessions').createIndex({ user: 1 }),
        d.collection('links').createIndex({ expires: 1 }, old),
        d.collection('previews').createIndex({ expires: 1 }, old),
        d.collection('attempts').createIndex({ expires: 1 }, old),
        d.collection('attempts').createIndex({ key: 1, at: 1 }),
      ]);
      return d;
    })().catch((e) => { this.#ready = null; throw new Error(`Database not reached: ${e.message}`); });
    return this.#ready;
  }
  async #in(name) { return (await this.#open()).collection(name); }

  // ---- The website's details ----
  async #read() {
    const before = this.#writes;
    const all = (await (await this.#in('sections')).find().toArray()).map(sectionOut);
    if (before === this.#writes) await this.ctx.storage.put(COPY, { at: Date.now(), all });
    return all;
  }
  /** Everything saved. Not `fresh`: our own copy at once, brought up to date in the background. */
  async sections(fresh) {
    const copy = fresh ? null : await this.ctx.storage.get(COPY);
    if (!copy) return this.#read();
    if (Date.now() - copy.at > FRESH_FOR) {
      this.#refreshing ||= this.#read().catch((e) => console.error('MongoDB', e.message)).finally(() => { this.#refreshing = null; });
      this.ctx.waitUntil(this.#refreshing);
    }
    return copy.all;
  }
  async section(key) { return sectionOut((await (await this.#in('sections')).findOne({ _id: key })) || { _id: key }); }
  /** Saves a section and its line in the history together. False when someone else saved first. */
  async commit(key, rev, data, change, undoes) {
    const d = await this.#open();
    try {
      const done = await this.#client.withSession((session) => session.withTransaction(async () => {
        const r = await d.collection('sections').updateOne({ _id: key, rev }, { $set: { data }, $inc: { rev: 1 } }, { session, upsert: rev === 0 });
        if (!r.modifiedCount && !r.upsertedCount) return false;
        await d.collection('changes').insertOne({ ...change, undone: false }, { session });
        if (undoes) await d.collection('changes').updateOne({ _id: new ObjectId(undoes) }, { $set: { undone: true } }, { session });
        return true;
      }));
      if (!done) return false;
    } catch (e) { if (isTaken(e)) return false; throw e; }
    this.#writes += 1;
    // Already saved: if this read fails, dropping the copy makes the next visitor read again.
    await this.#read().catch(() => this.ctx.storage.delete(COPY));
    return true;
  }
  /** The YouTube videos already picked up. */
  async rememberVideos(ids) {
    await (await this.#in('sections')).updateOne({ _id: 'youtube' }, { $set: { 'data.seen': ids }, $inc: { rev: 1 } });
    this.#writes += 1;
  }

  // ---- The history ----
  async changes() { return (await (await this.#in('changes')).find({}, { projection: { patch: 0, by_id: 0 } }).sort({ _id: -1 }).limit(60).toArray()).map(out); }
  async change(id) {
    if (!/^[0-9a-f]{24}$/.test(id)) return null;
    return out(await (await this.#in('changes')).findOne({ _id: new ObjectId(id), undone: false }));
  }

  // ---- People ----
  async isSetUp() { return Boolean(await (await this.#in('users')).findOne({ pass: { $type: 'string' } }, { projection: { _id: 1 } })); }
  async #user(filter) { return out(await (await this.#in('users')).findOne(filter)); }
  async user(id) { return this.#user({ _id: String(id) }); }
  async userByEmail(email) { return this.#user({ email: String(email) }); }
  async people() {
    const all = await (await this.#in('users')).find().sort({ created: 1 }).toArray();
    return all.map((u) => ({ id: u._id, email: u.email, name: u.name, role: u.role, active: Boolean(u.pass) }));
  }
  async moneyEmails() { return (await (await this.#in('users')).find({ role: { $in: ['owner', 'admin'] }, pass: { $type: 'string' } }).toArray()).map((u) => u.email); }
  /** False when the email is taken or, for the first owner, when anyone is there already. */
  async addUser({ id, ...user }, first) {
    const users = await this.#in('users');
    if (first && (await users.findOne({}, { projection: { _id: 1 } }))) return false;
    try { await users.insertOne({ _id: id, ...user, created: Date.now(), ...(first ? { first: true } : null) }); return true; } catch (e) { if (isTaken(e)) return false; throw e; }
  }
  async setRole(id, role) { await (await this.#in('users')).updateOne({ _id: id }, { $set: { role } }); }
  /** A new password: old links stop working and every device is logged out. */
  async setPass(id, pass) {
    const d = await this.#open();
    await d.collection('links').deleteMany({ user: id });
    await d.collection('users').updateOne({ _id: id }, { $set: { pass } });
    await d.collection('sessions').deleteMany({ user: id });
  }
  async removeUser(id) {
    const d = await this.#open();
    await d.collection('users').deleteOne({ _id: id }); // first, so they are out at once
    await Promise.all(['sessions', 'links', 'previews'].map((c) => d.collection(c).deleteMany({ user: id })));
  }

  // ---- Logins and one-time links (ids are already scrambled by auth.js) ----
  async addSession(id, user, expires) { await (await this.#in('sessions')).insertOne({ _id: id, user, expires: new Date(expires) }); }
  async endSession(id) { await (await this.#in('sessions')).deleteOne({ _id: id }); }
  async #userOf(kind, id) {
    const row = await (await this.#in(kind)).findOne({ _id: id, expires: { $gt: new Date() } });
    return row ? this.user(row.user) : null;
  }
  async userBySession(id) {
    const u = await this.#userOf('sessions', id);
    return u && { id: u.id, email: u.email, name: u.name, role: u.role };
  }
  async addLink(id, user, expires) {
    const links = await this.#in('links');
    await links.deleteMany({ user });
    await links.insertOne({ _id: id, user, expires: new Date(expires) });
  }
  async userByLink(id) { return this.#userOf('links', id); }

  /** Counts a try. False when one of the [key, most] pairs is used up. One at a time, so nobody slips past. */
  tries(pairs, windowMs) {
    const run = async () => {
      const attempts = await this.#in('attempts'), now = Date.now();
      const counts = await Promise.all(pairs.map(([key]) => attempts.countDocuments({ key, at: { $gt: now - windowMs } })));
      if (counts.some((n, i) => n >= pairs[i][1])) return false;
      await attempts.insertMany(pairs.map(([key]) => ({ key, at: now, expires: new Date(now + windowMs) })));
      return true;
    };
    const mine = this.#turn.then(run);
    this.#turn = mine.catch(() => {});
    return mine;
  }
  async forgetTries(key) { await (await this.#in('attempts')).deleteMany({ key }); }

  // ---- Photos and audio (the files are on Cloudinary) ----
  async photos() { return (await (await this.#in('media')).find({ kind: 'photo' }).sort({ at: -1 }).limit(500).toArray()).map(out); }
  async hasMedia(id) { return Boolean(await (await this.#in('media')).findOne({ _id: id }, { projection: { _id: 1 } })); }
  async addMedia({ id, ...file }) { await (await this.#in('media')).updateOne({ _id: id }, { $setOnInsert: { ...file, at: Date.now() } }, { upsert: true }); }
  async removeMedia(id) { await (await this.#in('media')).deleteOne({ _id: id }); }

  // ---- Previews ----
  async addPreview(id, user, draft, expires) { await (await this.#in('previews')).insertOne({ _id: id, user, draft, expires: new Date(expires) }); }
  async preview(id, user) { return (await (await this.#in('previews')).findOne({ _id: String(id), user, expires: { $gt: new Date() } }))?.draft || null; }
}
