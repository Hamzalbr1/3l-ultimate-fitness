/* 3L — The Ultimate Fitness Guide — buyer password screen, installable web version only (same idea as 3L Coach Pro).
 * Asks once per browser for the password included with the purchase, then remembers it on this device.
 * A simple lock for people who only have the link: the code is public, so it is not real security.
 * The password is set in tools/web-access.mjs; tools/build_web.mjs writes only its SHA-256 here. After a change,
 * everyone is asked once for the new one. The user's saved data is never touched. */
(function () {
  'use strict';
  var HASH = '095d479cbc4ca9261f2eac030dc3c033ae420e780fd8b3ceacbf4a3b536961b7';
  var KEY = 'ufg-web-access';
  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) { /* storage blocked: ask */ }

  var app = document.getElementById('app');
  app.inert = true;
  document.documentElement.classList.add('ufg-locked');
  var style = document.createElement('style');
  style.textContent = '.ufg-locked,.ufg-locked body{overflow:hidden}.ufg-locked .ufg-install,.ufg-locked .skip-link{display:none}' +
    '.ufg-gate{position:fixed;inset:0;z-index:2000;overflow:auto;display:grid;place-items:center;padding:24px;background:#101713;color:#EEF3EF}' +
    '.ufg-gate form{width:100%;max-width:400px;display:flex;flex-direction:column;gap:14px}' +
    '.ufg-gate img{width:84px;height:84px;border-radius:18px}' +
    '.ufg-gate h1{font-family:var(--font-display);text-transform:uppercase;font-size:2.1rem;line-height:1.1;margin:0;color:#fff}' +
    '.ufg-gate p{margin:0;color:#C9D3CC}.ufg-gate label{font-weight:700}' +
    '.ufg-gate input{width:100%;min-height:50px;padding:10px 14px;border-radius:12px;border:1px solid #5B6B61;background:#18211C;color:#fff;font-size:18px}' +
    '.ufg-gate button{min-height:50px;border:0;border-radius:12px;background:#22C55E;color:#06220F;font-size:17px;font-weight:700;cursor:pointer}' +
    '.ufg-gate .ufg-err{color:#FDA29B;font-weight:600}.ufg-gate small{color:#A9B5AD}';
  document.head.appendChild(style);
  var box = document.createElement('div');
  box.className = 'ufg-gate';
  box.innerHTML = '<form novalidate><img src="icons/icon-192.png" alt="3L"><h1>The Ultimate Fitness Guide</h1>' +
    '<p>Enter the password included with your purchase to open the app.</p>' +
    '<label for="ufg-pw">Password</label><input id="ufg-pw" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="ufg-err">' +
    '<p class="ufg-err" id="ufg-err" role="alert"></p><button type="submit">Open the app</button>' +
    '<small>You only need to do this once here. The password is in the Read Me file of your download.</small></form>';
  document.body.appendChild(box);
  var pw = box.querySelector('input'); var err = box.querySelector('.ufg-err');
  window.addEventListener('load', function () { pw.focus(); });

  box.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    e.stopPropagation();
    var text = pw.value.trim().toUpperCase();
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      if (hex !== HASH) { err.textContent = 'This password is not correct. Check it and try again.'; pw.setAttribute('aria-invalid', 'true'); pw.select(); return; }
      try { localStorage.setItem(KEY, HASH); } catch (x) { /* still open this time */ }
      box.remove(); app.inert = false; document.documentElement.classList.remove('ufg-locked');
    }).catch(function () { err.textContent = 'This browser cannot check the password. Update it, or use Safari or Chrome.'; });
  });
})();
