-- Everything the admin saves. Photos and sermon audio are files on Cloudinary, listed in `media`.
CREATE TABLE sections (key TEXT PRIMARY KEY, json TEXT NOT NULL DEFAULT '{}', rev INTEGER NOT NULL DEFAULT 0);
CREATE TABLE changes (id INTEGER PRIMARY KEY AUTOINCREMENT, section TEXT NOT NULL, label TEXT NOT NULL, patch TEXT NOT NULL, by_id TEXT, by_name TEXT NOT NULL, at INTEGER NOT NULL, undone INTEGER NOT NULL DEFAULT 0);
CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'media')), pass TEXT, created INTEGER NOT NULL);
CREATE TABLE sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX sessions_user ON sessions (user_id);
CREATE TABLE links (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE attempts (key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_key ON attempts (key, at);
CREATE TABLE media (id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, size INTEGER NOT NULL, by_name TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE previews (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, json TEXT NOT NULL, expires INTEGER NOT NULL);
