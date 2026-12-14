'use strict';
const crypto = require('crypto');
const config = require('../config');
const db = require('../db');
const { translator, localizer } = require('../i18n');
const text = require('../utils/text');

// Changes on every restart so browsers fetch updated CSS/JS.
const ASSET_VERSION = Date.now().toString(36);

/** Basic security headers. */
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

/** Language from ?lang=, then cookie, then English. */
function language(req, res, next) {
  let lang = req.query.lang;
  if (config.languages.includes(lang)) {
    res.cookie('lang', lang, { maxAge: 365 * 24 * 3600 * 1000, sameSite: 'lax', httpOnly: false });
  } else {
    lang = config.languages.includes(req.cookies.lang) ? req.cookies.lang : 'en';
  }
  req.lang = lang;
  next();
}

/** Minimal cookie parser (avoids an extra dependency). */
function cookies(req, res, next) {
  req.cookies = {};
  const header = req.headers.cookie;
  if (header) {
    for (const part of header.split(';')) {
      const i = part.indexOf('=');
      if (i > 0) {
        try {
          req.cookies[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
        } catch (e) {
          /* ignore malformed cookie */
        }
      }
    }
  }
  next();
}

/** CSRF protection: a random token kept in the session, required on every POST. */
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrfToken = req.session.csrf;
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const sent = (req.body && req.body._csrf) || req.get('x-csrf-token') || req.query._csrf;
    const ok =
      typeof sent === 'string' &&
      sent.length === req.session.csrf.length &&
      crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(req.session.csrf));
    if (!ok) {
      const err = new Error('Your session expired. Please reload the page and try again.');
      err.status = 403;
      return next(err);
    }
  }
  next();
}

/** Values every template can use. */
function locals(req, res, next) {
  const settings = db.settings();
  const t = translator(req.lang);
  const L = localizer(req.lang);
  Object.assign(res.locals, {
    lang: req.lang,
    t,
    L,
    settings,
    text,
    path: req.path,
    query: req.query,
    siteUrl: config.siteUrl,
    year: new Date().getFullYear(),
    assetVersion: ASSET_VERSION,
    // Built-in pictures have a small "-sm" version for cards; uploaded pictures use the original.
    thumb: (src) => (/^\/images\/(projects|art|services)\/[^/]+\.webp$/.test(src || '') ? src.replace(/\.webp$/, '-sm.webp') : src),
    waLink: (msg) => text.waLink(settings.whatsapp, msg || settings.whatsappMessage),
    telLink: (p) => `tel:+${text.waNumber(p || settings.phone)}`,
    langUrl: (code) => {
      const params = new URLSearchParams(req.query);
      params.set('lang', code);
      return `${req.path}?${params.toString()}`;
    },
    formatDate: (iso, opts) => {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleDateString(req.lang === 'as' ? 'as-IN' : 'en-IN', opts || { day: 'numeric', month: 'long', year: 'numeric' });
    },
  });
  next();
}

/** res.page(view, data): render a view inside a layout (EJS has no layouts built in). */
function layouts(req, res, next) {
  res.page = (view, data = {}, layout = 'layouts/main') => {
    res.render(view, data, (err, body) => {
      if (err) return next(err);
      res.render(layout, { ...data, body }, (err2, html) => {
        if (err2) return next(err2);
        res.send(html);
      });
    });
  };
  next();
}

function requireAdmin(req, res, next) {
  const user = req.session.userId && db.collection('users').get(req.session.userId);
  if (!user) {
    if (req.method === 'GET') req.session.returnTo = req.originalUrl;
    return res.redirect('/admin/login');
  }
  req.user = user;
  res.locals.user = user;
  next();
}

/** Simple in-memory rate limiter, keyed by IP. */
function rateLimit({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }, windowMs).unref();
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset < now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      const err = new Error(message || 'Too many requests. Please try again later.');
      err.status = 429;
      return next(err);
    }
    next();
  };
}

module.exports = { securityHeaders, language, cookies, csrf, locals, layouts, requireAdmin, rateLimit };
