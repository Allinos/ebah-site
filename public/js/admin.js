/* EBAH admin panel helpers */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Mobile sidebar
  $$('[data-sidebar-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { document.body.classList.toggle('sidebar-open'); });
  });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('sidebar-open') && !e.target.closest('.sidebar, [data-sidebar-toggle]')) document.body.classList.remove('sidebar-open');
  });

  // Ask before deleting
  $$('form[data-confirm]').forEach(function (f) {
    f.addEventListener('submit', function (e) { if (!window.confirm(f.getAttribute('data-confirm'))) e.preventDefault(); });
  });

  // Picture fields: preview a chosen file or typed path
  $$('[data-image-field]').forEach(function (box) {
    var preview = box.querySelector('.img-field__preview');
    var path = box.querySelector('[data-image-path]');
    var file = box.querySelector('[data-image-file]');
    var show = function (src) { preview.innerHTML = src ? '<img alt="">' : '<span>No picture</span>'; if (src) preview.firstChild.src = src; };
    if (file) file.addEventListener('change', function () {
      if (file.files && file.files[0]) { show(URL.createObjectURL(file.files[0])); path.value = ''; path.placeholder = 'New picture will be uploaded: ' + file.files[0].name; }
    });
    if (path) path.addEventListener('change', function () { show(path.value.trim()); });
  });

  // Show how many files were chosen
  $$('[data-files-count]').forEach(function (input) {
    input.addEventListener('change', function () {
      var label = input.parentNode;
      var n = input.files ? input.files.length : 0;
      if (n) label.firstChild.nodeValue = '';
      var tag = label.querySelector('.count') || label.appendChild(document.createElement('span'));
      tag.className = 'count';
      tag.textContent = n ? n + ' file' + (n > 1 ? 's' : '') + ' chosen' : '';
    });
  });

  // Icon preview in service form
  $$('select[name="icon"]').forEach(function (sel) {
    var prev = sel.parentNode.querySelector('[data-icon-preview] use');
    if (prev) sel.addEventListener('change', function () { prev.setAttribute('href', '#i-' + (sel.value || 'hard-hat')); });
  });

  // Copy buttons
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    var text = b.getAttribute('data-copy');
    var done = function () { var t = b.textContent; b.textContent = 'Copied!'; setTimeout(function () { b.textContent = t; }, 1200); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done);
    else { var i = document.createElement('input'); i.value = text; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); done(); }
  });

  // Warn before leaving a form with unsaved changes
  $$('form[data-unsaved]').forEach(function (f) {
    var dirty = false;
    f.addEventListener('input', function () { dirty = true; });
    f.addEventListener('change', function () { dirty = true; });
    f.addEventListener('submit', function () { dirty = false; });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  });
})();
