/* EBAH site script — no libraries needed. */
(function () {
  'use strict';
  var cfg = window.EBAH || {};
  var root = document.documentElement;
  root.classList.add('js');

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* ---------- header shadow ---------- */
  var header = $('#site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile navigation ---------- */
  var toggle = $('.nav-toggle');
  var backdrop;
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      backdrop.addEventListener('click', function () { setNav(false); });
      document.body.appendChild(backdrop);
    } else if (backdrop) {
      backdrop.remove();
      backdrop = null;
    }
  }
  if (toggle) toggle.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) setNav(false); });
  $$('.main-nav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });

  /* ---------- dialogs ---------- */
  function openDialog(d) {
    if (!d || d.open) return;
    $$('dialog[open]').forEach(function (o) { if (o !== d) closeDialog(o); });
    setNav(false);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.classList.add('modal-open');
  }
  function closeDialog(d) {
    if (!d || !d.open) return;
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () {
      if (!$('dialog[open]')) document.body.classList.remove('modal-open');
      if (d.id === 'lead-modal') store.set('ebah_popup_seen', '1', true);
    });
    // click on the dark backdrop closes
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
    $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', function () { closeDialog(d); }); });
  });

  /* ---------- service pop-ups ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-service]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var d = document.getElementById('svc-' + link.getAttribute('data-service'));
    if (!d) return;
    e.preventDefault();
    openDialog(d);
    if (history.replaceState) history.replaceState(null, '', '#' + d.id);
  });
  // open a service pop-up from a shared link like /services#svc-interior-design
  if (location.hash.indexOf('#svc-') === 0) {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.tagName === 'DIALOG') setTimeout(function () { openDialog(target); }, 300);
  }
  $$('dialog.modal--service').forEach(function (d) {
    d.addEventListener('close', function () {
      if (location.hash === '#' + d.id && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  /* ---------- lead pop-up ---------- */
  var leadModal = $('#lead-modal');
  function openLead(service) {
    if (!leadModal) return false;
    var form = $('form', leadModal);
    var success = $('.lead-success', leadModal);
    if (form && form.hidden && success) { form.hidden = false; success.hidden = true; form.reset(); }
    if (service) {
      var select = $('select[name="service"]', leadModal);
      if (select) {
        var match = $$('option', select).filter(function (o) { return o.value === service; })[0];
        select.value = match ? service : 'Other';
      }
      var src = $('input[name="source"]', leadModal);
      if (src) src.value = 'service-popup';
    }
    openDialog(leadModal);
    // Don't focus the first field on phones: it pops the keyboard over the form.
    if (!window.matchMedia('(pointer: coarse)').matches) setTimeout(function () { var n = $('input[name="name"]', leadModal); if (n) n.focus(); }, 60);
    return true;
  }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-lead]');
    if (!trigger || e.metaKey || e.ctrlKey) return;
    if (openLead(trigger.getAttribute('data-lead'))) e.preventDefault();
  });

  // Show the enquiry pop-up automatically after a few seconds, once per visit,
  // and never again after the visitor has sent an enquiry or closed it in the last 3 days.
  (function autoPopup() {
    if (!leadModal || !cfg.popupEnabled) return;
    if (/^\/(contact|thank-you)/.test(location.pathname)) return;
    if (store.get('ebah_lead_done')) return;
    if (store.get('ebah_popup_seen', true)) return;
    var dismissed = Number(store.get('ebah_popup_closed_at') || 0);
    if (Date.now() - dismissed < 3 * 864e5) return;
    var tries = 0;
    var show = function () {
      // don't interrupt someone typing or looking at another pop-up
      var busy = $('dialog[open]') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
      if (busy && tries++ < 6) return setTimeout(show, 5000);
      if (busy) return;
      openLead();
      store.set('ebah_popup_seen', '1', true);
      leadModal.addEventListener('close', function onClose() {
        if (!store.get('ebah_lead_done')) store.set('ebah_popup_closed_at', String(Date.now()));
        leadModal.removeEventListener('close', onClose);
      });
    };
    setTimeout(show, (cfg.popupDelay || 6) * 1000);
  })();

  /* ---------- lead forms ---------- */
  var i18n = cfg.i18n || {};
  function setError(form, name, msg) {
    var el = $('[data-error="' + name + '"]', form);
    if (el) el.textContent = msg || '';
    var input = form.elements[name];
    if (input && input.closest) {
      var field = input.closest('.field');
      if (field) field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
  }
  function validPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d);
  }
  $$('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var email = form.elements.email ? form.elements.email.value.trim() : '';
      setError(form, 'name', name.length < 2 ? i18n.errName : ''); if (name.length < 2) ok = false;
      setError(form, 'phone', !validPhone(phone) ? i18n.errPhone : ''); if (!validPhone(phone)) ok = false;
      if (form.elements.email) { var bad = email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email); setError(form, 'email', bad ? i18n.errEmail : ''); if (bad) ok = false; }
      if (!ok) { var first = $('[aria-invalid="true"]', form); if (first) first.focus(); return; }

      var btn = $('button[type="submit"]', form);
      var label = btn && $('span', btn);
      var status = $('.lead-form__status', form);
      if (btn) btn.disabled = true;
      if (label) label.textContent = i18n.sending || 'Sending…';
      if (status) status.textContent = '';

      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) { if (el.name) data[el.name] = el.value; });

      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': cfg.csrf || '' },
        credentials: 'same-origin',
        body: JSON.stringify(data),
      })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j.status = r.status; return j; }); })
        .then(function (res) {
          if (res.ok) {
            store.set('ebah_lead_done', String(Date.now()));
            var success = form.nextElementSibling;
            if (success && success.classList.contains('lead-success')) {
              var wa = $('[data-wa-continue]', success);
              if (wa && res.whatsappUrl) wa.href = res.whatsappUrl;
              form.hidden = true;
              success.hidden = false;
            }
            if (window.gtag) window.gtag('event', 'generate_lead', { source: data.source });
            return;
          }
          if (res.errors) Object.keys(res.errors).forEach(function (k) { setError(form, k, res.errors[k]); });
          else if (status) status.textContent = res.error || i18n.error;
        })
        .catch(function () { if (status) status.textContent = i18n.error; })
        .then(function () {
          if (btn) btn.disabled = false;
          if (label) label.textContent = i18n.submit || 'Send';
        });
    });
    // clear an error as soon as the visitor fixes the field
    form.addEventListener('input', function (e) { if (e.target.name) setError(form, e.target.name, ''); });
  });

  /* ---------- project filters ---------- */
  $$('[data-filter-group]').forEach(function (group) {
    var items = $$('[data-category]', group.nextElementSibling);
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      var f = b.getAttribute('data-filter');
      $$('[data-filter]', group).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      items.forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-category') === f); });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('img', lb), lbCap = $('figcaption', lb), prev = $('.lightbox__prev', lb), next = $('.lightbox__next', lb);
    var list = [], idx = 0;
    var render = function () {
      var item = list[idx];
      lbImg.src = item.src;
      lbImg.alt = item.caption || '';
      lbCap.textContent = (item.caption || '') + (list.length > 1 ? '  (' + (idx + 1) + ' / ' + list.length + ')' : '');
      prev.hidden = next.hidden = list.length < 2;
    };
    var go = function (d) { idx = (idx + d + list.length) % list.length; render(); };
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-gallery]');
      if (!t) return;
      try { list = JSON.parse(t.getAttribute('data-gallery')); } catch (err) { return; }
      if (!list.length) return;
      idx = 0; render(); openDialog(lb);
    });
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
  }

  /* ---------- copy link ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
      b.classList.add('is-copied');
      b.setAttribute('aria-label', 'Copied');
      setTimeout(function () { b.classList.remove('is-copied'); }, 1500);
    });
  });

  /* ---------- reveal and counters ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var raw = el.getAttribute('data-count') || '';
    var m = raw.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduce) return;
    var end = parseInt(m[2], 10), start = null, dur = 1400;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = m[1] + Math.round(end * (1 - Math.pow(1 - p, 3))) + m[3];
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        if (en.target.hasAttribute('data-count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    $$('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
