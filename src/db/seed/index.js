'use strict';
// Default content used the first time the site starts (or with `npm run seed:force`).
// After that, everything is edited from the admin panel and stored in /data.
module.exports = {
  settings: require('./settings'),
  services: require('./services'),
  articles: [...require('./articles-1'), ...require('./articles-2'), ...require('./articles-3')],
  projects: require('./projects'),
  team: require('./team'),
  testimonials: require('./testimonials'),
  faqs: require('./faqs'),
};
