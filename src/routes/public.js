'use strict';
const express = require('express');
const db = require('../db');
const config = require('../config');
const { rateLimit } = require('../middleware');
const { validateLead } = require('../utils/leads');
const { ARTICLE_CATEGORIES, PROJECT_CATEGORIES, TEAM_DEPARTMENTS, LEAD_BUDGETS } = require('../config/collections');
const { stripMarkdown, escapeHtml } = require('../utils/text');

const router = express.Router();
const ARTICLES_PER_PAGE = 9;

// Data the header, footer, lead form and service pop-ups need on every page.
router.use((req, res, next) => {
  res.locals.allServices = db.published('services');
  res.locals.budgets = LEAD_BUDGETS;
  next();
});

function seo(res, { title, description, image, type }) {
  const s = res.locals.settings;
  return {
    pageTitle: title ? `${title} | ${s.shortName || 'EBAH'}` : `${s.companyName} — ${s.tagline || ''}`.trim(),
    metaDescription: description || s.seoDescription,
    ogImage: image || s.heroImage,
    ogType: type || 'website',
  };
}

router.get('/', (req, res) => {
  const services = res.locals.allServices;
  const projects = db.published('projects');
  const articles = db.published('articles');
  res.page('pages/home', {
    ...seo(res, {}),
    services: services.filter((s) => s.featured).length ? services.filter((s) => s.featured) : services.slice(0, 6),
    projects: (projects.filter((p) => p.featured).length ? projects.filter((p) => p.featured) : projects).slice(0, 6),
    testimonials: db.published('testimonials'),
    articles: articles.slice(0, 3),
    faqs: db.published('faqs').slice(0, 6),
    isHome: true,
  });
});

router.get('/about', (req, res) => {
  const team = db.published('team');
  res.page('pages/about', {
    ...seo(res, { title: res.locals.t('about.title'), description: res.locals.t('about.lead') }),
    leaders: team.filter((m) => m.department === 'Leadership').slice(0, 4),
    testimonials: db.published('testimonials').slice(0, 3),
  });
});

router.get('/services', (req, res) => {
  res.page('pages/services', {
    ...seo(res, { title: res.locals.t('services.title'), description: res.locals.t('services.lead') }),
    faqs: db.published('faqs'),
  });
});

router.get('/services/:slug', (req, res, next) => {
  const service = db.bySlug('services', req.params.slug);
  if (!service) return next();
  res.page('pages/service', {
    ...seo(res, { title: res.locals.L(service, 'title'), description: service.short, image: service.image }),
    service,
    others: res.locals.allServices.filter((s) => s.id !== service.id).slice(0, 3),
    projects: db.published('projects').slice(0, 3),
  });
});

router.get('/projects', (req, res) => {
  const all = db.published('projects');
  const categories = PROJECT_CATEGORIES.filter((c) => all.some((p) => p.category === c));
  res.page('pages/projects', {
    ...seo(res, { title: res.locals.t('projects.title'), description: res.locals.t('projects.lead') }),
    projects: all,
    categories,
  });
});

router.get('/gallery', (req, res) => res.redirect(301, '/projects'));

router.get('/team', (req, res) => {
  const team = db.published('team');
  const groups = TEAM_DEPARTMENTS.map((d) => ({ name: d, members: team.filter((m) => m.department === d) })).filter((g) => g.members.length);
  res.page('pages/team', {
    ...seo(res, { title: res.locals.t('team.title'), description: res.locals.t('team.lead') }),
    groups,
  });
});

router.get('/articles', (req, res) => {
  const all = db.published('articles');
  const category = ARTICLE_CATEGORIES.includes(req.query.category) ? req.query.category : '';
  const q = String(req.query.q || '').trim().slice(0, 80);
  let list = category ? all.filter((a) => a.category === category) : all;
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((a) =>
      [a.title, a.title_as, a.excerpt, a.excerpt_as, stripMarkdown(a.body), (a.tags || []).join(' ')].join(' ').toLowerCase().includes(needle),
    );
  }
  const pages = Math.max(1, Math.ceil(list.length / ARTICLES_PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(req.query.page, 10) || 1));
  const categories = ARTICLE_CATEGORIES.filter((c) => all.some((a) => a.category === c));
  res.page('pages/articles', {
    ...seo(res, { title: res.locals.t('articles.title'), description: res.locals.t('articles.lead') }),
    articles: list.slice((page - 1) * ARTICLES_PER_PAGE, page * ARTICLES_PER_PAGE),
    total: list.length,
    page,
    pages,
    category,
    q,
    categories,
  });
});

router.get('/articles/:slug', (req, res, next) => {
  const article = db.bySlug('articles', req.params.slug);
  if (!article) return next();
  const all = db.published('articles');
  const related = all.filter((a) => a.id !== article.id && a.category === article.category);
  const fill = all.filter((a) => a.id !== article.id && a.category !== article.category);
  res.page('pages/article', {
    ...seo(res, { title: res.locals.L(article, 'title'), description: article.excerpt, image: article.image, type: 'article' }),
    article,
    related: [...related, ...fill].slice(0, 3),
  });
});

router.get('/contact', (req, res) => {
  res.page('pages/contact', {
    ...seo(res, { title: res.locals.t('contact.title'), description: res.locals.t('contact.lead') }),
    preselect: String(req.query.service || ''),
  });
});

router.get('/thank-you', (req, res) => {
  res.page('pages/thank-you', { ...seo(res, { title: res.locals.t('thanks.title') }), noindex: true });
});

// ---------- lead capture ----------

const leadLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 8, message: 'Too many requests. Please call or WhatsApp us.' });

router.post('/leads', leadLimiter, (req, res) => {
  const wantsJson = req.is('application/json') || (req.get('accept') || '').includes('application/json');
  // Honeypot: real visitors never see or fill the "website" field.
  if (req.body.website) {
    return wantsJson ? res.json({ ok: true }) : res.redirect('/thank-you');
  }
  const titles = res.locals.allServices.map((s) => s.title);
  const { lead, errors } = validateLead(req.body, titles);
  const t = res.locals.t;
  if (errors) {
    const messages = Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, t(`form.${v}`)]));
    if (wantsJson) return res.status(422).json({ ok: false, errors: messages });
    return res.status(422).page('pages/contact', {
      ...seo(res, { title: t('contact.title') }),
      errors: messages,
      values: req.body,
      preselect: req.body.service,
    });
  }
  db.collection('leads').insert({
    ...lead,
    lang: req.lang,
    status: 'new',
    notes: [],
    userAgent: String(req.get('user-agent') || '').slice(0, 200),
  });
  const s = res.locals.settings;
  const msg = `Hello ${s.shortName || 'EBAH'}, I am ${lead.name}. I just sent an enquiry on your website${lead.service ? ` about ${lead.service}` : ''}.${lead.location ? ` Site: ${lead.location}.` : ''}`;
  const whatsappUrl = res.locals.waLink(msg);
  if (wantsJson) return res.json({ ok: true, whatsappUrl });
  res.redirect('/thank-you');
});

// ---------- old URLs from the previous site ----------
router.get(['/post', '/gallery.html', '/news'], (req, res) => res.redirect(301, '/articles'));

// ---------- SEO files ----------

router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
});

router.get('/sitemap.xml', (req, res) => {
  const urls = ['/', '/about', '/services', '/projects', '/team', '/articles', '/contact']
    .map((p) => ({ loc: p }))
    .concat(db.published('services').map((s) => ({ loc: `/services/${s.slug}`, lastmod: s.updatedAt })))
    .concat(db.published('articles').map((a) => ({ loc: `/articles/${a.slug}`, lastmod: a.updatedAt || a.date })));
  const body = urls
    .map((u) => `<url><loc>${escapeHtml(config.siteUrl + u.loc)}</loc>${u.lastmod ? `<lastmod>${String(u.lastmod).slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`);
});

module.exports = router;
