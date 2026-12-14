'use strict';
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const db = require('../db');
const config = require('../config');
const { collections, settingsSections, LEAD_STATUSES, LEAD_BUDGETS } = require('../config/collections');
const { requireAdmin, rateLimit, csrf } = require('../middleware');
const { lines, slugify, waLink } = require('../utils/text');

const router = express.Router();

// ---------- uploads ----------

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(config.uploadDir, { recursive: true });
      cb(null, config.uploadDir);
    },
    filename: (req, file, cb) => {
      const base = slugify(path.parse(file.originalname).name).slice(0, 40) || 'image';
      cb(null, `${base}-${crypto.randomBytes(4).toString('hex')}${IMAGE_TYPES[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 30 },
  fileFilter: (req, file, cb) => {
    if (IMAGE_TYPES[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPG, PNG, WebP or GIF pictures can be uploaded.');
    err.status = 400;
    cb(err);
  },
});

// YYYY-MM-DD in the server's time zone (India time by default).
const localDay = (d) => d.toLocaleDateString('en-CA');

const uploadUrl = (file) => `/uploads/${file.filename}`;

const adminPage = (res, view, data = {}) => res.page(`admin/${view}`, { pageTitle: `${data.title || 'Admin'} | EBAH Admin`, ...data }, 'layouts/admin');

function flash(req, type, message) {
  req.session.flash = { type, message };
}

router.use((req, res, next) => {
  res.locals.flash = req.session.flash;
  delete req.session.flash;
  res.locals.collections = collections;
  res.locals.adminPath = req.path;
  res.locals.newLeads = db.collection('leads').find((l) => l.status === 'new').length;
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// ---------- login ----------

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many login attempts. Please wait 15 minutes and try again.' });

router.get('/login', csrf, (req, res) => {
  if (req.session.userId && db.collection('users').get(req.session.userId)) return res.redirect('/admin');
  res.page('admin/login', { pageTitle: 'Admin login | EBAH', error: null }, 'layouts/admin-bare');
});

router.post('/login', loginLimiter, csrf, (req, res) => {
  const user = db.findUser(req.body.username);
  if (!db.verifyPassword(user, req.body.password)) {
    return res.status(401).page('admin/login', { pageTitle: 'Admin login | EBAH', error: 'Wrong username or password.', username: req.body.username }, 'layouts/admin-bare');
  }
  const returnTo = req.session.returnTo;
  req.session = { userId: user.id }; // new session on login
  db.collection('users').update(user.id, { lastLoginAt: new Date().toISOString() });
  res.redirect(returnTo && returnTo.startsWith('/admin') ? returnTo : '/admin');
});

router.post('/logout', csrf, (req, res) => {
  req.session = null;
  res.redirect('/admin/login');
});

// Everything below needs a logged-in admin. Multer runs after the login check (so strangers
// cannot upload) and before the CSRF check (so the token inside multipart forms can be read).
router.use(requireAdmin, (req, res, next) => (req.is('multipart/form-data') ? upload.any()(req, res, next) : next()), csrf);

// ---------- dashboard ----------

router.get('/', (req, res) => {
  const leads = db.collection('leads').all().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const weekAgo = Date.now() - 7 * 864e5;
  const monthAgo = Date.now() - 30 * 864e5;
  const countBy = (key) =>
    Object.entries(leads.reduce((acc, l) => ((acc[l[key] || '—'] = (acc[l[key] || '—'] || 0) + 1), acc), {})).sort((a, b) => b[1] - a[1]);
  // Leads per day for the last 14 days.
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5);
    const key = localDay(d);
    return { key, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), count: leads.filter((l) => localDay(new Date(l.createdAt)) === key).length };
  });
  adminPage(res, 'dashboard', {
    title: 'Dashboard',
    stats: {
      total: leads.length,
      fresh: leads.filter((l) => l.status === 'new').length,
      week: leads.filter((l) => Date.parse(l.createdAt) > weekAgo).length,
      month: leads.filter((l) => Date.parse(l.createdAt) > monthAgo).length,
      won: leads.filter((l) => l.status === 'won').length,
    },
    byStatus: LEAD_STATUSES.map((s) => ({ ...s, count: leads.filter((l) => l.status === s.key).length })),
    byService: countBy('service').slice(0, 6),
    bySource: countBy('source'),
    days,
    recent: leads.slice(0, 8),
    counts: Object.fromEntries(Object.keys(collections).map((k) => [k, db.collection(k).all().length])),
    statuses: LEAD_STATUSES,
  });
});

// ---------- leads ----------

function filterLeads(query) {
  let leads = db.collection('leads').all().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (query.status) leads = leads.filter((l) => l.status === query.status);
  if (query.service) leads = leads.filter((l) => l.service === query.service);
  if (query.q) {
    const q = String(query.q).toLowerCase();
    leads = leads.filter((l) => [l.name, l.phone, l.email, l.location, l.message].join(' ').toLowerCase().includes(q));
  }
  return leads;
}

router.get('/leads', (req, res) => {
  const all = filterLeads(req.query);
  const perPage = 25;
  const pages = Math.max(1, Math.ceil(all.length / perPage));
  const page = Math.min(pages, Math.max(1, parseInt(req.query.page, 10) || 1));
  adminPage(res, 'leads', {
    title: 'Leads',
    leads: all.slice((page - 1) * perPage, page * perPage),
    total: all.length,
    page,
    pages,
    statuses: LEAD_STATUSES,
    services: [...new Set(db.collection('leads').all().map((l) => l.service).filter(Boolean))].sort(),
    filters: { status: req.query.status || '', service: req.query.service || '', q: req.query.q || '' },
  });
});

router.get('/leads/export.csv', (req, res) => {
  const leads = filterLeads(req.query);
  const cols = ['createdAt', 'name', 'phone', 'email', 'service', 'location', 'budget', 'message', 'status', 'source', 'page', 'lang'];
  const cell = (v) => {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(','), ...leads.map((l) => cols.map((c) => cell(l[c])).join(','))].join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="ebah-leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`﻿${csv}`);
});

router.get('/leads/new', (req, res) => {
  adminPage(res, 'lead-new', { title: 'Add lead', services: db.published('services'), budgets: LEAD_BUDGETS });
});

router.post('/leads/new', (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 80);
  const phone = String(req.body.phone || '').replace(/[^\d+]/g, '').slice(0, 15);
  if (!name || !phone) {
    flash(req, 'error', 'Name and phone are required.');
    return res.redirect('/admin/leads/new');
  }
  const lead = db.collection('leads').insert({
    name,
    phone,
    email: String(req.body.email || '').trim().slice(0, 120),
    service: String(req.body.service || '').slice(0, 120),
    location: String(req.body.location || '').slice(0, 120),
    budget: String(req.body.budget || '').slice(0, 40),
    message: String(req.body.message || '').slice(0, 2000),
    source: String(req.body.source || 'manual').slice(0, 40),
    status: 'new',
    notes: [],
  });
  flash(req, 'success', 'Lead added.');
  res.redirect(`/admin/leads/${lead.id}`);
});

router.get('/leads/:id', (req, res, next) => {
  const lead = db.collection('leads').get(req.params.id);
  if (!lead) return next();
  if (lead.status === 'new' && !lead.viewedAt) db.collection('leads').update(lead.id, { viewedAt: new Date().toISOString() });
  const s = res.locals.settings;
  adminPage(res, 'lead', {
    title: lead.name,
    lead,
    statuses: LEAD_STATUSES,
    replyLink: waLink(lead.phone, `Namaskar ${lead.name}, this is ${s.shortName || 'EBAH'} (${s.companyName}). Thank you for your enquiry${lead.service ? ` about ${lead.service}` : ''}. When is a good time to talk?`),
  });
});

router.post('/leads/:id', (req, res, next) => {
  const lead = db.collection('leads').get(req.params.id);
  if (!lead) return next();
  const patch = {};
  if (LEAD_STATUSES.some((s) => s.key === req.body.status) && req.body.status !== lead.status) {
    patch.status = req.body.status;
    patch.notes = [...(lead.notes || []), { at: new Date().toISOString(), by: req.user.username, text: `Status changed to "${LEAD_STATUSES.find((s) => s.key === req.body.status).label}"`, system: true }];
  }
  const note = String(req.body.note || '').trim().slice(0, 2000);
  if (note) patch.notes = [...(patch.notes || lead.notes || []), { at: new Date().toISOString(), by: req.user.username, text: note }];
  if (req.body.followUp !== undefined) patch.followUp = String(req.body.followUp).slice(0, 10);
  db.collection('leads').update(lead.id, patch);
  flash(req, 'success', 'Lead updated.');
  res.redirect(`/admin/leads/${lead.id}`);
});

router.post('/leads/:id/delete', (req, res) => {
  db.collection('leads').remove(req.params.id);
  flash(req, 'success', 'Lead deleted.');
  res.redirect('/admin/leads');
});

// ---------- generic content (articles, services, projects, team, testimonials, faqs) ----------

function getDef(req, res, next) {
  const def = collections[req.params.collection];
  if (!def) return next('route');
  req.def = def;
  req.colName = req.params.collection;
  res.locals.def = def;
  res.locals.colName = req.colName;
  next();
}

/** Turn submitted form values into a record, following the field definitions. */
function parseForm(def, body, files, existing = {}) {
  const doc = {};
  const errors = [];
  const fileFor = (name) => (files || []).filter((f) => f.fieldname === `${name}__file`);
  for (const f of def.fields) {
    const raw = body[f.name];
    let v;
    switch (f.type) {
      case 'number':
        v = raw === '' || raw == null ? (f.default != null ? f.default : 0) : Number(raw);
        if (Number.isNaN(v)) v = 0;
        break;
      case 'checkbox':
        v = raw === 'on' || raw === 'true' || raw === '1' || (Array.isArray(raw) && raw.includes('on'));
        break;
      case 'list':
        v = lines(raw);
        break;
      case 'images':
        v = [...lines(raw), ...fileFor(f.name).map(uploadUrl)];
        break;
      case 'faqs':
        v = lines(raw)
          .map((line) => {
            const i = line.indexOf('|');
            return i > 0 ? { q: line.slice(0, i).trim(), a: line.slice(i + 1).trim() } : null;
          })
          .filter(Boolean);
        break;
      case 'image': {
        const up = fileFor(f.name)[0];
        v = up ? uploadUrl(up) : String(raw || '').trim();
        break;
      }
      case 'select':
        v = String(raw || '').trim();
        if (v && f.options && !f.options.includes(v)) v = '';
        break;
      default:
        v = String(raw == null ? '' : raw).replace(/\r\n/g, '\n').trim();
    }
    if (f.required && (v === '' || v == null || (Array.isArray(v) && !v.length))) errors.push(`${f.label} is required.`);
    doc[f.name] = v;
  }
  return { doc, errors };
}

function rowsFor(name, def, q) {
  let rows = db.collection(name).all();
  if (def.sort) rows.sort(def.sort);
  if (q) {
    const needle = q.toLowerCase();
    rows = rows.filter((r) => def.columns.some((c) => String(r[c.key] || '').toLowerCase().includes(needle)));
  }
  return rows;
}

router.get('/content/:collection', getDef, (req, res) => {
  const q = String(req.query.q || '').trim();
  adminPage(res, 'list', { title: req.def.label, rows: rowsFor(req.colName, req.def, q), q });
});

router.get('/content/:collection/new', getDef, (req, res) => {
  const item = Object.fromEntries(req.def.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default]));
  if (req.colName === 'articles') item.date = new Date().toISOString().slice(0, 10);
  adminPage(res, 'form', { title: `New ${req.def.singular.toLowerCase()}`, item, isNew: true, errors: [] });
});

router.post('/content/:collection/new', getDef, (req, res) => {
  const { doc, errors } = parseForm(req.def, req.body, req.files);
  if (errors.length) return adminPage(res, 'form', { title: `New ${req.def.singular.toLowerCase()}`, item: doc, isNew: true, errors });
  if (req.def.slugFrom) doc.slug = db.uniqueSlug(req.colName, doc.slug || doc[req.def.slugFrom]);
  const row = db.collection(req.colName).insert(db.derive(req.colName, doc));
  flash(req, 'success', `${req.def.singular} created.`);
  res.redirect(req.body._after === 'new' ? `/admin/content/${req.colName}/new` : `/admin/content/${req.colName}/${row.id}`);
});

router.get('/content/:collection/:id', getDef, (req, res, next) => {
  const item = db.collection(req.colName).get(req.params.id);
  if (!item) return next();
  adminPage(res, 'form', { title: `Edit ${req.def.singular.toLowerCase()}`, item, isNew: false, errors: [] });
});

router.post('/content/:collection/:id', getDef, (req, res, next) => {
  const existing = db.collection(req.colName).get(req.params.id);
  if (!existing) return next();
  const { doc, errors } = parseForm(req.def, req.body, req.files, existing);
  if (errors.length) return adminPage(res, 'form', { title: `Edit ${req.def.singular.toLowerCase()}`, item: { ...existing, ...doc }, isNew: false, errors });
  if (req.def.slugFrom) doc.slug = db.uniqueSlug(req.colName, doc.slug || doc[req.def.slugFrom], existing.id);
  db.collection(req.colName).update(existing.id, db.derive(req.colName, doc));
  flash(req, 'success', 'Changes saved.');
  res.redirect(`/admin/content/${req.colName}/${existing.id}`);
});

router.post('/content/:collection/:id/toggle', getDef, (req, res) => {
  const item = db.collection(req.colName).get(req.params.id);
  if (item) db.collection(req.colName).update(item.id, { published: item.published === false });
  res.redirect(`/admin/content/${req.colName}`);
});

router.post('/content/:collection/:id/delete', getDef, (req, res) => {
  db.collection(req.colName).remove(req.params.id);
  flash(req, 'success', `${req.def.singular} deleted.`);
  res.redirect(`/admin/content/${req.colName}`);
});

// ---------- settings ----------

router.get('/settings', (req, res) => {
  adminPage(res, 'settings', { title: 'Site settings', sections: settingsSections, item: db.settings(), errors: [] });
});

router.post('/settings', (req, res) => {
  const fields = settingsSections.flatMap((s) => s.fields);
  const { doc, errors } = parseForm({ fields }, req.body, req.files);
  if (errors.length) return adminPage(res, 'settings', { title: 'Site settings', sections: settingsSections, item: { ...db.settings(), ...doc }, errors });
  doc.whatsapp = String(doc.whatsapp).replace(/\D/g, '');
  doc.popupDelay = Math.min(120, Math.max(1, doc.popupDelay || 6));
  db.store.document('settings').set(doc);
  flash(req, 'success', 'Settings saved.');
  res.redirect('/admin/settings');
});

// ---------- media library ----------

router.get('/media', (req, res) => {
  fs.mkdirSync(config.uploadDir, { recursive: true });
  const files = fs
    .readdirSync(config.uploadDir)
    .filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f))
    .map((f) => ({ name: f, url: `/uploads/${f}`, time: fs.statSync(path.join(config.uploadDir, f)).mtimeMs }))
    .sort((a, b) => b.time - a.time);
  adminPage(res, 'media', { title: 'Pictures', files });
});

router.post('/media', (req, res) => {
  const n = (req.files || []).length;
  flash(req, n ? 'success' : 'error', n ? `${n} picture${n > 1 ? 's' : ''} uploaded.` : 'Choose at least one picture.');
  res.redirect('/admin/media');
});

router.post('/media/delete', (req, res) => {
  const name = path.basename(String(req.body.name || ''));
  const file = path.join(config.uploadDir, name);
  if (name && fs.existsSync(file)) fs.unlinkSync(file);
  flash(req, 'success', 'Picture deleted.');
  res.redirect('/admin/media');
});

// ---------- account ----------

router.get('/account', (req, res) => {
  adminPage(res, 'account', { title: 'My account' });
});

router.post('/account', (req, res) => {
  const { current, password, confirm, username } = req.body;
  if (!db.verifyPassword(req.user, current)) {
    flash(req, 'error', 'Your current password is not correct.');
    return res.redirect('/admin/account');
  }
  const newName = String(username || '').trim().toLowerCase();
  if (newName && newName !== req.user.username) {
    if (!/^[a-z0-9._-]{3,30}$/.test(newName)) {
      flash(req, 'error', 'Username: 3–30 letters, numbers, dots, dashes or underscores.');
      return res.redirect('/admin/account');
    }
    if (db.findUser(newName)) {
      flash(req, 'error', 'That username is already taken.');
      return res.redirect('/admin/account');
    }
    db.collection('users').update(req.user.id, { username: newName });
  }
  if (password) {
    if (String(password).length < 8) {
      flash(req, 'error', 'The new password must be at least 8 characters.');
      return res.redirect('/admin/account');
    }
    if (password !== confirm) {
      flash(req, 'error', 'The two new passwords do not match.');
      return res.redirect('/admin/account');
    }
    db.setPassword(req.user.id, password);
  }
  flash(req, 'success', 'Account updated.');
  res.redirect('/admin/account');
});

module.exports = router;
