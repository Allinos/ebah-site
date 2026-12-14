'use strict';
// Points existing services at the new service illustrations without touching
// anything else. Only replaces an image that is still one of the old defaults,
// so images uploaded through the admin panel are kept.
const db = require('../src/db/store');
const { slugify } = require('../src/utils/text');
const fs = require('fs');
const path = require('path');

const OLD_DEFAULTS = new Set([
  '/images/projects/residence-puranigudam-contemporary.webp',
  '/images/projects/apartment-amoni-nagaon.webp',
  '/images/projects/residence-bokolia-karbi-anglong.webp',
  '/images/projects/interior-living-room.webp',
  '/images/projects/residence-nagaon-modern.webp',
  '/images/projects/residence-fauzzaipatty-nagaon.webp',
  '/images/projects/residence-digaru-kamrup.webp',
  '/images/projects/residence-dodora-kamrup.webp',
  '/images/projects/residence-haibargaon-nagaon.webp',
  '/images/art/hornbill-mural.webp',
  '/images/projects/apartment-nagaon.webp',
]);

const services = db.collection('services');
let changed = 0;
for (const s of services.all()) {
  const target = `/images/services/${s.slug || slugify(s.title)}.webp`;
  const exists = fs.existsSync(path.join(__dirname, '..', 'public', target));
  if ((!s.image || OLD_DEFAULTS.has(s.image)) && exists) {
    services.update(s.id, { image: target });
    changed++;
    console.log(`  ${s.title} -> ${target}`);
  }
}
console.log(`Updated ${changed} service image(s).`);
