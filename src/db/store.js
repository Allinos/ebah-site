'use strict';
/**
 * A tiny file-based database. Every collection is one JSON file in the data directory
 * (data/articles.json, data/leads.json ...). No MySQL or other server is needed.
 *
 * Reads come from memory; every change is written to disk straight away using
 * write-to-temp-then-rename, so a crash mid-write never leaves a half-written file.
 * This suits a single Node process and a site of this size (thousands of records).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../config');

const cache = new Map();

function fileFor(name) {
  return path.join(config.dataDir, `${name}.json`);
}

function ensureDir() {
  fs.mkdirSync(config.dataDir, { recursive: true });
}

function readFile(name, fallback) {
  const file = fileFor(name);
  if (!fs.existsSync(file)) return fallback;
  const raw = fs.readFileSync(file, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    // Keep the broken file for inspection and fail loudly rather than silently losing data.
    const backup = `${file}.corrupt-${Date.now()}`;
    fs.copyFileSync(file, backup);
    throw new Error(`Data file ${file} is not valid JSON (copied to ${backup}): ${err.message}`);
  }
}

function writeFile(name, data) {
  ensureDir();
  const file = fileFor(name);
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

function exists(name) {
  return fs.existsSync(fileFor(name));
}

function newId() {
  return crypto.randomBytes(8).toString('hex');
}

class Collection {
  constructor(name) {
    this.name = name;
  }

  _load() {
    if (!cache.has(this.name)) cache.set(this.name, readFile(this.name, []));
    return cache.get(this.name);
  }

  _save(rows) {
    cache.set(this.name, rows);
    writeFile(this.name, rows);
  }

  all() {
    return this._load().slice();
  }

  find(predicate) {
    return this._load().filter(predicate);
  }

  get(id) {
    return this._load().find((r) => r.id === id) || null;
  }

  findOne(predicate) {
    return this._load().find(predicate) || null;
  }

  insert(doc) {
    const now = new Date().toISOString();
    const row = { id: newId(), ...doc, createdAt: now, updatedAt: now };
    this._save([...this._load(), row]);
    return row;
  }

  update(id, patch) {
    const rows = this._load();
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) return null;
    const row = { ...rows[i], ...patch, id, createdAt: rows[i].createdAt, updatedAt: new Date().toISOString() };
    const next = rows.slice();
    next[i] = row;
    this._save(next);
    return row;
  }

  remove(id) {
    const rows = this._load();
    const next = rows.filter((r) => r.id !== id);
    if (next.length === rows.length) return false;
    this._save(next);
    return true;
  }

  replaceAll(rows) {
    this._save(rows);
  }
}

/** A single JSON object (used for site settings). */
class Document {
  constructor(name) {
    this.name = name;
  }

  get() {
    if (!cache.has(this.name)) cache.set(this.name, readFile(this.name, {}));
    return { ...cache.get(this.name) };
  }

  set(patch) {
    const next = { ...this.get(), ...patch, updatedAt: new Date().toISOString() };
    cache.set(this.name, next);
    writeFile(this.name, next);
    return next;
  }

  replace(data) {
    cache.set(this.name, data);
    writeFile(this.name, data);
  }
}

const collections = {};
function collection(name) {
  if (!collections[name]) collections[name] = new Collection(name);
  return collections[name];
}

const documents = {};
function document(name) {
  if (!documents[name]) documents[name] = new Document(name);
  return documents[name];
}

/** Drop the in-memory cache (used by tests and the seed script). */
function resetCache() {
  cache.clear();
}

module.exports = { collection, document, exists, newId, resetCache, readFile, writeFile };
