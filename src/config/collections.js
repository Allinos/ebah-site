'use strict';
/**
 * Content types managed from the admin panel.
 *
 * The admin list, the add/edit forms and form validation are all generated from this file,
 * so adding a field here makes it editable in the admin straight away.
 *
 * Field types:
 *   text, textarea, markdown, number, date, checkbox, select (needs `options`),
 *   image (single picture: upload or path), images (several pictures, one path per line),
 *   list (one item per line), faqs (one "Question | Answer" per line), slug.
 * Fields ending in _as hold the Assamese text. When one is empty the English text is shown.
 */

const ARTICLE_CATEGORIES = [
  'Planning & Design',
  'Structural & Safety',
  'Construction Tips',
  'Materials',
  'Cost & Budget',
  'Interior & Exterior',
  'Survey & Engineering',
  'Art & Craft',
  'Company News',
];

const PROJECT_CATEGORIES = ['Residential', 'Commercial', 'Interior', 'Art & Craft'];

const TEAM_DEPARTMENTS = ['Leadership', 'Technical Team', 'Art & Craft', 'Digital Team', 'Operations'];

const SERVICE_ICONS = [
  'drafting-compass',
  'building-2',
  'sofa',
  'building',
  'hard-hat',
  'calculator',
  'scan-line',
  'layers-3',
  'brick-wall',
  'paintbrush',
  'file-check-2',
  'ruler',
  'hammer',
  'truck',
];

const collections = {
  services: {
    label: 'Services',
    singular: 'Service',
    icon: 'hard-hat',
    slugFrom: 'title',
    sort: (a, b) => (a.order || 0) - (b.order || 0),
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'order', label: 'Order' },
      { key: 'featured', label: 'On home page', type: 'checkbox' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'title', label: 'Title (English)', type: 'text', required: true },
      { name: 'title_as', label: 'Title (Assamese)', type: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', help: 'Leave empty to create it from the title.' },
      { name: 'icon', label: 'Icon', type: 'select', options: SERVICE_ICONS },
      { name: 'image', label: 'Picture', type: 'image' },
      { name: 'short', label: 'Short description (English)', type: 'textarea', required: true, help: 'One or two sentences, shown on the service card.' },
      { name: 'short_as', label: 'Short description (Assamese)', type: 'textarea' },
      { name: 'description', label: 'Full description (English)', type: 'markdown', help: 'Shown in the service pop-up and page.' },
      { name: 'description_as', label: 'Full description (Assamese)', type: 'markdown' },
      { name: 'features', label: "What's included", type: 'list', help: 'One item per line.' },
      { name: 'features_as', label: "What's included (Assamese)", type: 'list' },
      { name: 'process', label: 'How it works (steps)', type: 'list', help: 'One step per line.' },
      { name: 'idealFor', label: 'Ideal for', type: 'list', help: 'One per line, e.g. "New homes".' },
      { name: 'timeline', label: 'Typical timeline', type: 'text' },
      { name: 'startingFrom', label: 'Starting price (optional)', type: 'text', help: 'Leave empty to hide pricing.' },
      { name: 'faqs', label: 'Questions & answers', type: 'faqs', help: 'One per line: Question | Answer' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'featured', label: 'Show on home page', type: 'checkbox' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },

  articles: {
    label: 'Articles',
    singular: 'Article',
    icon: 'newspaper',
    slugFrom: 'title',
    sort: (a, b) => String(b.date || '').localeCompare(String(a.date || '')),
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'date', label: 'Date' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'title', label: 'Title (English)', type: 'text', required: true },
      { name: 'title_as', label: 'Title (Assamese)', type: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', help: 'Leave empty to create it from the title.' },
      { name: 'category', label: 'Category', type: 'select', options: ARTICLE_CATEGORIES, required: true },
      { name: 'date', label: 'Publish date', type: 'date', required: true },
      { name: 'author', label: 'Author', type: 'text' },
      { name: 'image', label: 'Cover picture', type: 'image' },
      { name: 'excerpt', label: 'Summary (English)', type: 'textarea', required: true, help: 'Shown on the article list and in search results.' },
      { name: 'excerpt_as', label: 'Summary (Assamese)', type: 'textarea' },
      { name: 'body', label: 'Article text (English)', type: 'markdown', required: true },
      { name: 'body_as', label: 'Article text (Assamese)', type: 'markdown', help: 'Optional. When empty, the English text is shown.' },
      { name: 'tags', label: 'Tags', type: 'list', help: 'One per line.' },
      { name: 'featured', label: 'Feature on home page', type: 'checkbox' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },

  projects: {
    label: 'Projects',
    singular: 'Project',
    icon: 'image',
    sort: (a, b) => (a.order || 0) - (b.order || 0),
    columns: [
      { key: 'image', label: '', type: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'location', label: 'Location' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'title', label: 'Title (English)', type: 'text', required: true },
      { name: 'title_as', label: 'Title (Assamese)', type: 'text' },
      { name: 'category', label: 'Category', type: 'select', options: PROJECT_CATEGORIES, required: true },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'client', label: 'Client (optional)', type: 'text' },
      { name: 'year', label: 'Year', type: 'text' },
      { name: 'image', label: 'Main picture', type: 'image', required: true },
      { name: 'images', label: 'More pictures', type: 'images', help: 'Shown in the gallery viewer. One per line.' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'featured', label: 'Show on home page', type: 'checkbox' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },

  team: {
    label: 'Team',
    singular: 'Team member',
    icon: 'users',
    sort: (a, b) => (a.order || 0) - (b.order || 0),
    columns: [
      { key: 'photo', label: '', type: 'image' },
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role' },
      { key: 'department', label: 'Department' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'role', label: 'Role (English)', type: 'text', required: true },
      { name: 'role_as', label: 'Role (Assamese)', type: 'text' },
      { name: 'qualification', label: 'Qualification', type: 'text' },
      { name: 'department', label: 'Department', type: 'select', options: TEAM_DEPARTMENTS, required: true },
      { name: 'photo', label: 'Photo', type: 'image', help: 'Square photos look best.' },
      { name: 'bio', label: 'Short bio', type: 'textarea' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },

  testimonials: {
    label: 'Testimonials',
    singular: 'Testimonial',
    icon: 'quote',
    sort: (a, b) => (a.order || 0) - (b.order || 0),
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'source', label: 'Source' },
      { key: 'rating', label: 'Stars' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'name', label: 'Customer name', type: 'text', required: true },
      { name: 'designation', label: 'Designation / place', type: 'text' },
      { name: 'source', label: 'Where the review was posted', type: 'text', help: 'e.g. Google Maps' },
      { name: 'quote', label: 'Review (English)', type: 'textarea', required: true },
      { name: 'quote_as', label: 'Review (Assamese)', type: 'textarea' },
      { name: 'rating', label: 'Stars (1-5)', type: 'number', default: 5 },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },

  faqs: {
    label: 'FAQs',
    singular: 'FAQ',
    icon: 'message-circle',
    sort: (a, b) => (a.order || 0) - (b.order || 0),
    columns: [
      { key: 'question', label: 'Question' },
      { key: 'order', label: 'Order' },
      { key: 'published', label: 'Live', type: 'checkbox' },
    ],
    fields: [
      { name: 'question', label: 'Question (English)', type: 'text', required: true },
      { name: 'question_as', label: 'Question (Assamese)', type: 'text' },
      { name: 'answer', label: 'Answer (English)', type: 'textarea', required: true },
      { name: 'answer_as', label: 'Answer (Assamese)', type: 'textarea' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox', default: true },
    ],
  },
};

/** Site-wide settings, edited on the admin Settings page. Grouped into sections. */
const settingsSections = [
  {
    title: 'Business details',
    fields: [
      { name: 'companyName', label: 'Company name', type: 'text', required: true },
      { name: 'shortName', label: 'Short name / logo text', type: 'text' },
      { name: 'tagline', label: 'Tagline (English)', type: 'text' },
      { name: 'tagline_as', label: 'Tagline (Assamese)', type: 'text' },
      { name: 'phone', label: 'Phone number', type: 'text', required: true },
      { name: 'phone2', label: 'Second phone (optional)', type: 'text' },
      { name: 'whatsapp', label: 'WhatsApp number', type: 'text', required: true, help: 'With country code, e.g. 917637999607' },
      { name: 'email', label: 'Email', type: 'text', required: true },
      { name: 'address', label: 'Office address', type: 'textarea' },
      { name: 'address_as', label: 'Office address (Assamese)', type: 'textarea' },
      { name: 'hours', label: 'Office hours', type: 'text' },
      { name: 'hours_as', label: 'Office hours (Assamese)', type: 'text' },
      { name: 'mapEmbedUrl', label: 'Google Maps embed URL', type: 'text', help: 'From Google Maps: Share → Embed a map → copy the src="..." link.' },
      { name: 'mapLink', label: 'Google Maps link (for directions and reviews)', type: 'text' },
      { name: 'certification', label: 'Certification', type: 'text' },
    ],
  },
  {
    title: 'Home page',
    fields: [
      { name: 'heroTitle', label: 'Headline (English)', type: 'text' },
      { name: 'heroTitle_as', label: 'Headline (Assamese)', type: 'text' },
      { name: 'heroSubtitle', label: 'Sub-headline (English)', type: 'textarea' },
      { name: 'heroSubtitle_as', label: 'Sub-headline (Assamese)', type: 'textarea' },
      { name: 'heroImage', label: 'Hero picture', type: 'image' },
      { name: 'aboutImage', label: 'About section picture', type: 'image' },
    ],
  },
  {
    title: 'Numbers shown on the site',
    fields: [
      { name: 'statYears', label: 'Years of experience', type: 'text' },
      { name: 'statProjects', label: 'Projects completed', type: 'text' },
      { name: 'statClients', label: 'Client satisfaction', type: 'text' },
      { name: 'statTeam', label: 'Team members', type: 'text' },
      { name: 'statDistricts', label: 'Districts served', type: 'text' },
    ],
  },
  {
    title: 'Lead pop-up and WhatsApp',
    fields: [
      { name: 'popupEnabled', label: 'Show the enquiry pop-up', type: 'checkbox' },
      { name: 'popupDelay', label: 'Show the pop-up after (seconds)', type: 'number' },
      { name: 'popupTitle', label: 'Pop-up title (English)', type: 'text' },
      { name: 'popupTitle_as', label: 'Pop-up title (Assamese)', type: 'text' },
      { name: 'popupText', label: 'Pop-up text (English)', type: 'textarea' },
      { name: 'popupText_as', label: 'Pop-up text (Assamese)', type: 'textarea' },
      { name: 'whatsappMessage', label: 'Default WhatsApp message', type: 'textarea' },
    ],
  },
  {
    title: 'Social media and search',
    fields: [
      { name: 'facebook', label: 'Facebook page', type: 'text' },
      { name: 'instagram', label: 'Instagram', type: 'text' },
      { name: 'youtube', label: 'YouTube', type: 'text' },
      { name: 'seoDescription', label: 'Search engine description', type: 'textarea' },
    ],
  },
];

const LEAD_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'site-visit', label: 'Site visit / meeting' },
  { key: 'quoted', label: 'Quotation sent' },
  { key: 'won', label: 'Won' },
  { key: 'lost', label: 'Lost' },
];

const LEAD_BUDGETS = ['Below ₹5 lakh', '₹5 – 15 lakh', '₹15 – 30 lakh', '₹30 – 50 lakh', 'Above ₹50 lakh', 'Not sure yet'];

module.exports = {
  collections,
  settingsSections,
  ARTICLE_CATEGORIES,
  PROJECT_CATEGORIES,
  TEAM_DEPARTMENTS,
  LEAD_STATUSES,
  LEAD_BUDGETS,
};
