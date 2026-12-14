'use strict';
/**
 * Fill the data folder with the default content.
 *   npm run seed         creates only the files that are missing
 *   npm run seed:force   REPLACES all content, settings and leads with the defaults (users are kept)
 */
const db = require('../src/db');

const force = process.argv.includes('--force');
const created = db.ensureSeeded({ force });
console.log(created.length ? `Created: ${created.join(', ')}` : 'All data files already exist. Use --force to reset them.');
