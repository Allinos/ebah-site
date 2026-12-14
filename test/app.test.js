'use strict';
// End-to-end tests: start the real app on a random port with a throw-away data folder.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ebah-test-'));
process.env.DATA_DIR = path.join(tmp, 'data');
process.env.UPLOAD_DIR = path.join(tmp, 'uploads');

const { createApp } = require('../src/app');
const { markdown } = require('../src/utils/text');
const { validateLead } = require('../src/utils/leads');

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Tiny cookie-keeping client. */
function client() {
  const jar = {};
  const cookie = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
  return async function req(p, opts = {}) {
    const res = await fetch(base + p, { redirect: 'manual', ...opts, headers: { cookie: cookie(), ...(opts.headers || {}) } });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      jar[pair.slice(0, i)] = pair.slice(i + 1);
    }
    res.text_ = await res.text();
    return res;
  };
}
const csrfFrom = (html) => (html.match(/name="_csrf" value="([^"]+)"/) || html.match(/"csrf":"([^"]+)"/) || [])[1];
const form = (obj) => new URLSearchParams(obj).toString();
const FORM = { 'content-type': 'application/x-www-form-urlencoded' };

async function login(req, password = 'Ebah@2026') {
  const page = await req('/admin/login');
  const res = await req('/admin/login', { method: 'POST', headers: FORM, body: form({ _csrf: csrfFrom(page.text_), username: 'admin', password }) });
  return res;
}

test('public pages render', async () => {
  const req = client();
  for (const p of ['/', '/about', '/services', '/projects', '/team', '/articles', '/contact', '/services/interior-design', '/thank-you']) {
    const res = await req(p);
    assert.equal(res.status, 200, p);
    assert.match(res.text_, /<\/html>/, p);
  }
});

test('there are at least 20 published articles and each one opens', async () => {
  const articles = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR, 'articles.json'), 'utf8'));
  assert.ok(articles.length >= 20, `only ${articles.length} articles`);
  const req = client();
  for (const a of articles) {
    const res = await req(`/articles/${a.slug}`);
    assert.equal(res.status, 200, a.slug);
  }
});

test('unknown pages return a real 404', async () => {
  const res = await client()('/this-does-not-exist');
  assert.equal(res.status, 404);
});

test('Assamese language switch', async () => {
  const req = client();
  const res = await req('/?lang=as');
  assert.match(res.text_, /<html lang="as">/);
  assert.match(res.text_, /যোগাযোগ/);
  const next = await req('/about');
  assert.match(next.text_, /<html lang="as">/, 'language is remembered');
});

test('every service has a pop-up on the page', async () => {
  const res = await client()('/services');
  const services = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR, 'services.json'), 'utf8'));
  for (const s of services) assert.match(res.text_, new RegExp(`id="svc-${s.slug}"`));
});

test('lead form: validates, saves and returns a WhatsApp link', async () => {
  const req = client();
  const page = await req('/contact');
  const token = csrfFrom(page.text_);
  const headers = { 'content-type': 'application/json', accept: 'application/json', 'x-csrf-token': token };

  const bad = await req('/leads', { method: 'POST', headers, body: JSON.stringify({ name: 'A', phone: '123' }) });
  assert.equal(bad.status, 422);
  const badJson = JSON.parse(bad.text_);
  assert.ok(badJson.errors.name && badJson.errors.phone);

  const ok = await req('/leads', { method: 'POST', headers, body: JSON.stringify({ name: 'Test Person', phone: '+91 98640 12345', service: 'Interior Design', location: 'Nagaon', source: 'popup' }) });
  assert.equal(ok.status, 200);
  const json = JSON.parse(ok.text_);
  assert.equal(json.ok, true);
  assert.match(json.whatsappUrl, /^https:\/\/wa\.me\/917637999607\?text=/);

  const leads = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR, 'leads.json'), 'utf8'));
  const saved = leads.find((l) => l.name === 'Test Person');
  assert.ok(saved);
  assert.equal(saved.phone, '9864012345');
  assert.equal(saved.status, 'new');
});

test('lead form without JavaScript redirects to the thank-you page', async () => {
  const req = client();
  const page = await req('/contact');
  const res = await req('/leads', { method: 'POST', headers: FORM, body: form({ _csrf: csrfFrom(page.text_), name: 'No JS', phone: '9876543210' }) });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/thank-you');
});

test('posts without a CSRF token are rejected', async () => {
  const res = await client()('/leads', { method: 'POST', headers: FORM, body: form({ name: 'Spam', phone: '9876543210' }) });
  assert.equal(res.status, 403);
});

test('admin pages need a login', async () => {
  const res = await client()('/admin');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/admin/login');
});

test('wrong password is refused', async () => {
  const res = await login(client(), 'wrong');
  assert.equal(res.status, 401);
});

test('admin: log in, see leads, update a lead, create and edit content', async () => {
  const req = client();
  const res = await login(req);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/admin');

  const dash = await req('/admin');
  assert.equal(dash.status, 200);
  assert.match(dash.text_, /default password/);

  const leadsPage = await req('/admin/leads');
  assert.match(leadsPage.text_, /Test Person/);
  const leadId = leadsPage.text_.match(/href="\/admin\/leads\/([a-f0-9]{16})"/)[1];
  const token = csrfFrom(leadsPage.text_) || csrfFrom(dash.text_);

  const upd = await req(`/admin/leads/${leadId}`, { method: 'POST', headers: FORM, body: form({ _csrf: token, status: 'contacted', note: 'Called, visiting Monday' }) });
  assert.equal(upd.status, 302);
  const leadPage = await req(`/admin/leads/${leadId}`);
  assert.match(leadPage.text_, /Called, visiting Monday/);
  assert.match(leadPage.text_, /status--contacted/);

  const csv = await req('/admin/leads/export.csv');
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  assert.match(csv.text_, /Test Person/);

  // create an article through the generic content form (multipart, like the browser sends)
  const fd = new FormData();
  fd.append('_csrf', token);
  fd.append('title', 'A brand new test article');
  fd.append('category', 'Construction Tips');
  fd.append('date', '2026-12-01');
  fd.append('excerpt', 'Short summary');
  fd.append('body', '## Hello\n\nThis is **bold**.');
  fd.append('published', 'false');
  fd.append('published', 'on');
  fd.append('image__file', new Blob([Buffer.from('89504e470d0a1a0a', 'hex')], { type: 'image/png' }), 'cover photo.png');
  const created = await req('/admin/content/articles/new', { method: 'POST', body: fd });
  assert.equal(created.status, 302, created.text_);
  const live = await req('/articles/a-brand-new-test-article');
  assert.equal(live.status, 200);
  assert.match(live.text_, /<h2>Hello<\/h2>/);
  assert.match(live.text_, /\/uploads\/cover-photo-[a-f0-9]+\.png/);

  // required fields are enforced
  const fd2 = new FormData();
  fd2.append('_csrf', token);
  fd2.append('title', '');
  const invalid = await req('/admin/content/articles/new', { method: 'POST', body: fd2 });
  assert.equal(invalid.status, 200);
  assert.match(invalid.text_, /is required/);

  // settings change shows on the site
  const settingsPage = await req('/admin/settings');
  assert.equal(settingsPage.status, 200);
  const sfd = new FormData();
  sfd.append('_csrf', token);
  for (const [k, v] of Object.entries({ companyName: 'Engineers Build & Architect Hut', phone: '+91 70000 00000', whatsapp: '91 70000 00000', email: 'a@b.co', popupDelay: '5' })) sfd.append(k, v);
  const saved = await req('/admin/settings', { method: 'POST', body: sfd });
  assert.equal(saved.status, 302);
  const home = await req('/');
  assert.match(home.text_, /\+91 70000 00000/);
  assert.match(home.text_, /wa\.me\/917000000000/);
  assert.match(home.text_, /"popupDelay":5/);
});

test('admin: change password, then old password stops working', async () => {
  const req = client();
  await login(req);
  const acc = await req('/admin/account');
  const token = csrfFrom(acc.text_);
  const r = await req('/admin/account', { method: 'POST', headers: FORM, body: form({ _csrf: token, current: 'Ebah@2026', password: 'NewPass#2027', confirm: 'NewPass#2027', username: 'admin' }) });
  assert.equal(r.status, 302);
  assert.equal((await login(client())).status, 401);
  assert.equal((await login(client(), 'NewPass#2027')).status, 302);
});

test('uploads reject non-images', async () => {
  const req = client();
  await login(req, 'NewPass#2027');
  const page = await req('/admin/media');
  const fd = new FormData();
  fd.append('_csrf', csrfFrom(page.text_));
  fd.append('files__file', new Blob(['<script>alert(1)</script>'], { type: 'text/html' }), 'x.html');
  const res = await req('/admin/media', { method: 'POST', body: fd });
  assert.equal(res.status, 400);
});

test('markdown escapes HTML and blocks javascript: links', () => {
  const html = markdown('<script>alert(1)</script>\n\n[x](javascript:alert(1)) [ok](/contact)');
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /javascript:/);
  assert.match(html, /href="\/contact"/);
});

test('phone validation accepts Indian mobile formats', () => {
  for (const p of ['9876543210', '+91 98765 43210', '09876543210', '91-98765-43210']) assert.ok(validateLead({ name: 'Ab', phone: p }).lead, p);
  for (const p of ['12345', '1234567890', '']) assert.ok(validateLead({ name: 'Ab', phone: p }).errors, p);
});
