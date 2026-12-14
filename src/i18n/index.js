'use strict';
const dictionaries = {
  en: require('./en'),
  as: require('./as'),
};

function lookup(dict, key) {
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), dict);
}

/** Returns a t(key) function for a language; missing keys fall back to English, then to the key. */
function translator(lang) {
  const dict = dictionaries[lang] || dictionaries.en;
  return (key) => {
    const v = lookup(dict, key);
    if (v !== undefined) return v;
    const en = lookup(dictionaries.en, key);
    return en !== undefined ? en : key;
  };
}

/** Pick the Assamese version of a field (field_as) when the visitor chose Assamese and it is filled in. */
function localizer(lang) {
  return (item, field) => {
    if (!item) return '';
    if (lang !== 'en') {
      const v = item[`${field}_${lang}`];
      if (v && (!Array.isArray(v) || v.length)) return v;
    }
    return item[field];
  };
}

module.exports = { translator, localizer, dictionaries };
