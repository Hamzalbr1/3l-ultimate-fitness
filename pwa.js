/* 3L — The Ultimate Fitness Guide — installable web version only (not in the downloadable file).
 * - Registers the service worker (sw.js) so the app keeps working with no internet.
 * - Asks the browser to keep the saved data (persistent storage).
 * - Shows a small "Add to your Home Screen" hint on phones and tablets, until it is installed or dismissed.
 *   Why it matters: on iPhone and iPad, the Home Screen app keeps its OWN data, separate from Safari,
 *   and Safari may erase website data that is not used for a few weeks; the Home Screen app is not affected.
 */
(function () {
  'use strict';
  var HINT_KEY = 'ufg-web-install-hint-dismissed';
  var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  if ('serviceWorker' in navigator && secure) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* the app still works online */ });
    });
  }
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then(function (yes) { if (!yes) return navigator.storage.persist(); }).catch(function () {});
  }

  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var ua = navigator.userAgent || '';
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var touch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ios || /Android/.test(ua);
  var deferred = null;

  function dismissed() { try { return localStorage.getItem(HINT_KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(HINT_KEY, '1'); } catch (e) { /* ignore */ } }

  var css = '.ufg-install{position:fixed;z-index:1000;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:520px;margin:0 auto;' +
    'background:#101713;color:#EEF3EF;border:1px solid #2B3830;border-radius:16px;padding:14px 16px;box-shadow:0 18px 48px rgba(0,0,0,.45);' +
    'font:500 15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;display:flex;gap:12px;align-items:flex-start}' +
    '.ufg-install img{width:44px;height:44px;border-radius:10px;flex:none}' +
    '.ufg-install b{display:block;font-size:16px;font-weight:700;margin-bottom:2px}' +
    '.ufg-install p{margin:0;color:#C9D3CC}' +
    '.ufg-install .ufg-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '.ufg-install button{font:700 15px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;border:0;border-radius:999px;padding:10px 18px;min-height:44px;cursor:pointer}' +
    '.ufg-install .ufg-go{background:#22C55E;color:#06220F}.ufg-install .ufg-no{background:rgba(255,255,255,.12);color:#EEF3EF}' +
    'body:has(.welcome) .ufg-install{bottom:auto;top:calc(12px + env(safe-area-inset-top))}' +          // never over the first buttons
    '@media (min-width:901px){.ufg-install{left:auto;right:24px;bottom:24px;max-width:420px}}' +
    '.ufg-share{display:inline-block;vertical-align:-3px;width:16px;height:18px}';

  var shareIcon = '<svg class="ufg-share" viewBox="0 0 16 20" aria-label="Share" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V2M4.5 5.5 8 2l3.5 3.5M5 8.5H3v9.5h10V8.5h-2"/></svg>';

  function show() {
    if (dismissed() || document.querySelector('.ufg-install')) return;
    var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
    var box = document.createElement('div');
    box.className = 'ufg-install'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Install the app');
    var how = deferred
      ? '<p>Install it, then always open it from its icon. It works offline and your data stays on this device.</p>'
      : '<p>In Safari, tap ' + shareIcon + ' <b style="display:inline">Share</b>, then <b style="display:inline">Add to Home Screen</b>. Then always open it from its new icon: data entered here in Safari stays in Safari.</p>';
    box.innerHTML = '<img src="icons/icon-192.png" alt="">' +
      '<div><b>Add the app to your Home Screen</b>' + how +
      '<div class="ufg-row">' + (deferred ? '<button type="button" class="ufg-go">Install</button>' : '') +
      '<button type="button" class="ufg-no">' + (deferred ? 'Not now' : 'Got it') + '</button></div></div>';
    document.body.appendChild(box);
    var go = box.querySelector('.ufg-go');
    if (go) go.addEventListener('click', function () {
      var p = deferred; deferred = null; box.remove();
      p.prompt();
      p.userChoice.then(function (c) { if (c && c.outcome === 'accepted') remember(); }).catch(function () {});
    });
    box.querySelector('.ufg-no').addEventListener('click', function () { remember(); box.remove(); });
  }

  // Android / Chrome / Edge: the browser offers its own install prompt.
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    var old = document.querySelector('.ufg-install'); if (old) old.remove();
    if (touch) show();
  });
  window.addEventListener('appinstalled', function () { remember(); var b = document.querySelector('.ufg-install'); if (b) b.remove(); });

  // iPhone / iPad: no install prompt exists, so explain the two taps.
  if (ios) window.addEventListener('load', function () { setTimeout(show, 1500); });
})();
