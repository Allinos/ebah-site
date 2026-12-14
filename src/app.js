'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const cookieSession = require('cookie-session');
const config = require('./config');
const db = require('./db');
const mw = require('./middleware');

function sessionSecret() {
  if (config.sessionSecret) return config.sessionSecret;
  const file = path.join(config.dataDir, '.session-secret');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  fs.mkdirSync(config.dataDir, { recursive: true });
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}

function createApp() {
  db.ensureSeeded();

  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(config.ROOT, 'views'));
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  if (config.isProd) app.set('view cache', true);

  app.use(compression());
  app.use(mw.securityHeaders);

  const staticOpts = { maxAge: config.isProd ? '7d' : 0 };
  app.use(express.static(path.join(config.ROOT, 'public'), staticOpts));
  app.use('/uploads', express.static(config.uploadDir, staticOpts));

  app.use(express.urlencoded({ extended: false, limit: '200kb' }));
  app.use(express.json({ limit: '100kb' }));
  app.use(mw.cookies);
  app.use(
    cookieSession({
      name: 'ebah_sess',
      secret: sessionSecret(),
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProd && process.env.INSECURE_COOKIES !== '1',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    }),
  );
  app.use(mw.language);
  app.use(mw.locals);
  app.use(mw.layouts);

  // Admin router applies its own CSRF check (after file uploads are read).
  app.use('/admin', require('./routes/admin'));
  app.use(mw.csrf, require('./routes/public'));

  // 404
  app.use((req, res) => {
    res.status(404);
    if (req.path.startsWith('/admin') && req.session.userId) {
      return res.page('admin/error', { pageTitle: 'Not found', title: 'Not found', message: 'This page does not exist.' }, 'layouts/admin');
    }
    res.locals.allServices = res.locals.allServices || db.published('services');
    res.locals.budgets = res.locals.budgets || require('./config/collections').LEAD_BUDGETS;
    res.page('pages/404', { pageTitle: `${res.locals.t('notFound.title')} | EBAH`, noindex: true });
  });

  // Errors
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
    if (status >= 500) console.error(err);
    const message = status >= 500 ? 'Something went wrong on our side. Please try again.' : err.code === 'LIMIT_FILE_SIZE' ? 'That picture is too large (8 MB maximum).' : err.message;
    res.status(status);
    if (req.is('application/json') || (req.get('accept') || '').includes('application/json')) {
      return res.json({ ok: false, error: message });
    }
    res.type('html').send(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Error ${status}</title>` +
        `<link rel="stylesheet" href="/css/site.css"><main class="error-page"><div class="container narrow center"><p class="eyebrow">Error ${status}</p>` +
        `<h1>${require('./utils/text').escapeHtml(message)}</h1><p><a class="btn btn-primary" href="javascript:history.back()">Go back</a> <a class="btn btn-ghost" href="/">Home</a></p></div></main>`,
    );
  });

  return app;
}

module.exports = { createApp };
