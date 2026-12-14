'use strict';
const bcrypt = require('bcryptjs');
const store = require('./store');
const config = require('../config');
const { collections } = require('../config/collections');
const { slugify, readingTime } = require('../utils/text');

const CONTENT = Object.keys(collections);

function sorted(name, rows) {
  const def = collections[name];
  return def && def.sort ? rows.sort(def.sort) : rows;
}

function published(name) {
  return sorted(name, store.collection(name).find((r) => r.published !== false));
}

function bySlug(name, slug) {
  return store.collection(name).findOne((r) => r.slug === slug && r.published !== false);
}

function settings() {
  return store.document('settings').get();
}

/** Make a slug unique inside a collection. */
function uniqueSlug(name, wanted, ignoreId) {
  const base = slugify(wanted) || 'item';
  let slug = base;
  let n = 2;
  while (store.collection(name).findOne((r) => r.slug === slug && r.id !== ignoreId)) slug = `${base}-${n++}`;
  return slug;
}

/** Values derived from other fields, recalculated on every save. */
function derive(name, doc) {
  if (name === 'articles') doc.readTime = readingTime(doc.body);
  return doc;
}

// ---------- seeding ----------

function stamp(rows) {
  const now = new Date().toISOString();
  return rows.map((r) => ({ id: store.newId(), createdAt: now, updatedAt: now, ...r }));
}

/**
 * Create any data file that does not exist yet from src/db/seed.
 * Existing files are never touched unless force is true.
 */
function ensureSeeded({ force = false } = {}) {
  const seed = require('./seed');
  const created = [];
  for (const name of CONTENT) {
    if (force || !store.exists(name)) {
      const rows = (seed[name] || []).map((r) => {
        const def = collections[name];
        const doc = { published: true, ...r };
        if (def.slugFrom && !doc.slug) doc.slug = slugify(doc[def.slugFrom]);
        return derive(name, doc);
      });
      store.collection(name).replaceAll(stamp(rows));
      created.push(name);
    }
  }
  if (force || !store.exists('settings')) {
    store.document('settings').replace({ ...seed.settings });
    created.push('settings');
  }
  if (force || !store.exists('leads')) {
    store.collection('leads').replaceAll([]);
    created.push('leads');
  }
  if (!store.exists('users') || store.collection('users').all().length === 0) {
    createUser(config.defaultAdmin.username, config.defaultAdmin.password, { isDefault: true });
    created.push('users');
  }
  return created;
}

// ---------- users ----------

function createUser(username, password, extra = {}) {
  return store.collection('users').insert({
    username: String(username).trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'admin',
    ...extra,
  });
}

function findUser(username) {
  return store.collection('users').findOne((u) => u.username === String(username || '').trim().toLowerCase());
}

function verifyPassword(user, password) {
  return !!user && bcrypt.compareSync(String(password || ''), user.passwordHash);
}

function setPassword(id, password) {
  return store.collection('users').update(id, { passwordHash: bcrypt.hashSync(password, 10), isDefault: false });
}

module.exports = {
  store,
  collection: store.collection,
  published,
  bySlug,
  settings,
  uniqueSlug,
  derive,
  ensureSeeded,
  createUser,
  findUser,
  verifyPassword,
  setPassword,
  CONTENT,
};
