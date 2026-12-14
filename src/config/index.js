'use strict';
const path = require('path');

// Show dates and times in Indian Standard Time unless the server is told otherwise.
process.env.TZ = process.env.TZ || 'Asia/Kolkata';

const ROOT = path.join(__dirname, '..', '..');

module.exports = {
  ROOT,
  port: Number(process.env.PORT) || 3006,
  isProd: process.env.NODE_ENV === 'production',
  // Where the JSON "database" files live. Point this at a persistent disk in production.
  dataDir: process.env.DATA_DIR || path.join(ROOT, 'data'),
  uploadDir: process.env.UPLOAD_DIR || path.join(ROOT, 'public', 'uploads'),
  // Optional: set SESSION_SECRET in the environment. Otherwise one is generated and stored in dataDir.
  sessionSecret: process.env.SESSION_SECRET || null,
  // Default admin login, created only when no admin user exists yet.
  defaultAdmin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'Ebah@2026',
  },
  // Public base URL, used for canonical links, sitemap and social previews.
  siteUrl: (process.env.SITE_URL || 'https://ebah.co.in').replace(/\/$/, ''),
  languages: ['en', 'as'],
};
