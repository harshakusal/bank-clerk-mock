/* PrepNova basic analytics for classic.html and /demo/ (anonymous; respects Do Not Track and ?notrack). Never throws. */
(function () {
  try {
    var API = 'https://challenge-api-production-c2326a1c.up.railway.app/a/collect';
    var L = localStorage, S = sessionStorage;
    var q = new URLSearchParams(location.search); var nt = q.get('notrack');
    if (nt === '0') L.removeItem('lp.notrack'); else if (nt !== null) L.setItem('lp.notrack', '1');
    if (navigator.webdriver || L.getItem('lp.notrack') === '1' || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    function rnd() { var b = crypto.getRandomValues(new Uint8Array(12)); return btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    var ok = /^[A-Za-z0-9_-]{6,40}$/;
    var vid = L.getItem('lp.vid'); if (!ok.test(vid || '')) { vid = rnd(); L.setItem('lp.vid', vid); }
    var now = Date.now(); var sid = S.getItem('lp.sid'); var lt = +(S.getItem('lp.sid.t') || 0);
    if (!ok.test(sid || '') || now - lt > 1800000) { sid = rnd(); S.setItem('lp.sid', sid); } S.setItem('lp.sid.t', String(now));
    var ua = navigator.userAgent; var dev = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'phone' : 'desktop';
    var br = /EdgA?\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
    var ref = ''; try { var h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; } catch (e) {}
    var s = (q.get('utm_source') || q.get('src') || '').toLowerCase(); var src = s ? (s === 'whatsapp' || s === 'wa' ? 'WhatsApp' : s) : /whatsapp|wa\.me/.test(ref) ? 'WhatsApp' : /t\.me|telegram/.test(ref) ? 'Telegram' : /google\./.test(ref) ? 'Google' : ref || 'Direct';
    var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, ''); if (path.indexOf('/bank-clerk-mock/') === 0) path = path.slice(16); else if (path === '/bank-clerk-mock') path = '/'; var page = path.replace(/^\/+/, '').replace(/\/+$/, '') || 'home'; if (page === 'demo') page = 'demo';
    var meta = { dev: dev, br: br, src: src.slice(0, 40), med: q.get('utm_medium') || '', cmp: q.get('utm_campaign') || '', ref: ref, entry: page };
    var buf = [{ t: 'view', r: page }], last = Date.now();
    function send(beacon) {
      var t = Date.now(), d = Math.min(60, Math.round((t - last) / 1000)); if (document.visibilityState === 'visible' && d >= 1) buf.push({ t: 'time', r: page, d: d }); last = t;
      if (!buf.length) return; var body = JSON.stringify({ vid: vid, sid: sid, m: meta, e: buf }); buf = [];
      try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return; fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: body, keepalive: true }).catch(function () {}); } catch (e) {}
    }
    window.pnTrack = function (name, p) { try { buf.push({ t: 'ev', n: name, r: page, p: p }); setTimeout(function () { send(false); }, 300); } catch (e) {} };
    setTimeout(function () { send(false); }, 800);
    setInterval(function () { if (document.visibilityState === 'visible') send(false); }, 15000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(true); else last = Date.now(); });
    addEventListener('pagehide', function () { send(true); });
  } catch (e) {}
})();
