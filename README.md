# EBAH website and admin panel

Website for **Engineers Build & Architect Hut (EBAH)**, Nagaon, Assam, with an admin panel for leads and content.

Built with Node.js, Express and EJS. Data is stored in JSON files in `data/`, so there is **no MySQL or other database to install or connect**.

## Run it

```bash
npm install
npm start          # http://localhost:3006
```

Use `npm run dev` while editing code: the server restarts automatically.

The first start creates the `data/` folder and fills it with the default content: 11 services, 25 articles, 30 projects, 14 team members, testimonials and FAQs.

## Admin panel

Open **`/admin`**, for example http://localhost:3006/admin

| | |
|---|---|
| Username | `admin` |
| Password | `Ebah@2026` |

The panel shows a warning until you change the password under **My account**. Forgot it? Run `npm run reset-admin` on the server.

From the admin panel you can:

- **Leads**: see every enquiry from the website pop-up, contact page and service pages. Change the status (New → Contacted → Site visit → Quotation sent → Won / Lost), add notes and follow-up dates, and reply on WhatsApp with one click. You can also add phone or walk-in enquiries by hand and export leads to Excel (CSV).
- **Dashboard**: new leads, leads per day, the lead pipeline, where leads come from and the most requested services.
- **Services, Articles, Projects, Team, Testimonials, FAQs**: add, edit, hide or delete. Every text has an English field and an Assamese (অসমীয়া) field.
- **Pictures**: upload images and copy their path into any picture field (pictures can also be uploaded directly inside each form).
- **Site settings**: phone, WhatsApp number, email, address, map, home page headline and picture, the numbers on the site, the lead pop-up (on/off, delay in seconds, text) and social links.

## Website features

- White design with the logo's yellow as the main colour and black as the second colour
- **Lead pop-up** that opens 6 seconds after a visitor arrives (the delay can be changed in settings). It shows once per visit, never again after the visitor has sent an enquiry, and waits 3 days after they close it.
- **WhatsApp everywhere**: a floating button, a bottom bar on phones, a WhatsApp button on every service with a ready-made message, and a "continue on WhatsApp" link after the form is sent
- **Service pop-ups** with the full details of each service: what's included, steps, who it's for, timeline, questions and answers, plus quote, WhatsApp and call buttons. Each service also has its own page for Google.
- **English / অসমীয়া** switch in the top bar. The Assamese version mixes Assamese with common English words.
- Projects gallery with category filters and a full-screen photo viewer
- 25 articles with search, categories and pages
- Search-engine extras: page descriptions, social sharing previews, business details for Google (structured data), `sitemap.xml` and `robots.txt`
- Security: hashed passwords, protection against forged form submissions (CSRF), limits on login attempts and form spam, safe image-only uploads, and HTML-safe article formatting

## Where things are

```
server.js                 starts the server
src/
  app.js                  Express setup
  config/index.js         port, folders, default admin login (can be set with environment variables)
  config/collections.js   ← the fields of every content type; the admin forms are built from this file
  db/store.js             the JSON-file database
  db/seed/                default content (articles, services, projects, team …)
  i18n/en.js, as.js       English and Assamese interface text
  routes/public.js        website pages and the lead form
  routes/admin.js         admin panel
  middleware/             language, security, login checks
views/
  layouts/                page frames (website, admin)
  pages/                  website pages
  partials/               header, footer, lead form, pop-ups, cards
  admin/                  admin panel pages
public/
  css/site.css            website styles (colours and fonts at the top in :root)
  css/admin.css           admin styles
  js/site.js              pop-ups, lead form, filters, photo viewer, mobile menu
  images/                 optimised pictures (WebP)
data/                     the live data (created automatically, not in git)
public/uploads/           pictures uploaded in the admin (not in git)
```

### Common changes

- **Colours**: edit `--brand` (yellow) and `--ink` (black) at the top of `public/css/site.css`.
- **A new field** on articles, services and other content: add it to `src/config/collections.js`. It appears in the admin form automatically. Then show it in the matching file in `views/`.
- **Interface text** (menus, buttons, headings): `src/i18n/en.js` and `src/i18n/as.js`.
- **Reset all content to the defaults**: `npm run seed:force`. This also deletes leads; admin users are kept.

## Deploying

- Run with `NODE_ENV=production npm start` behind HTTPS.
- **Keep the `data/` and `public/uploads/` folders on persistent storage and back them up.** They hold all leads and edits. On hosts with temporary disks (some free plans), point `DATA_DIR` and `UPLOAD_DIR` at a persistent volume.
- Optional environment variables: `PORT`, `SITE_URL` (for example `https://ebah.co.in`), `SESSION_SECRET`, `ADMIN_USERNAME` / `ADMIN_PASSWORD` (used only when the first admin is created), `DATA_DIR`, `UPLOAD_DIR`.

## Tests

```bash
npm test
```

The tests cover every page, 404s, the language switch, lead validation and saving, CSRF protection, admin login, editing leads, creating content with a picture upload, settings, changing the password and upload checks.
