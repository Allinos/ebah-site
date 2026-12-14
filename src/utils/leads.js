'use strict';
const { LEAD_BUDGETS } = require('../config/collections');

const MAX = { name: 80, phone: 20, email: 120, service: 120, location: 120, budget: 40, message: 2000, source: 40, page: 200 };

function clean(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
}

/** Normalise an Indian mobile number to 10 digits; returns '' if it is not valid. */
function normalisePhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

/**
 * Validate a lead submitted from the website.
 * Returns { lead } or { errors: { field: 'messageKey' } } (keys are i18n keys under form.*).
 */
function validateLead(body, serviceTitles = []) {
  const errors = {};
  const lead = {
    name: clean(body.name, MAX.name),
    phone: normalisePhone(body.phone),
    email: clean(body.email, MAX.email).toLowerCase(),
    service: clean(body.service, MAX.service),
    location: clean(body.location, MAX.location),
    budget: clean(body.budget, MAX.budget),
    message: clean(body.message, MAX.message),
    source: clean(body.source, MAX.source) || 'website',
    page: clean(body.page, MAX.page),
  };
  if (lead.name.length < 2) errors.name = 'errName';
  if (!lead.phone) errors.phone = 'errPhone';
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) errors.email = 'errEmail';
  if (lead.budget && !LEAD_BUDGETS.includes(lead.budget)) lead.budget = '';
  if (lead.service && serviceTitles.length && !serviceTitles.includes(lead.service)) lead.service = 'Other';
  return Object.keys(errors).length ? { errors } : { lead };
}

module.exports = { validateLead, normalisePhone };
