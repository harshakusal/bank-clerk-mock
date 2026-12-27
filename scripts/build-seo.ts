// @ts-nocheck
// Technical SEO build step: homepage crawlable content + WebSite schema,
// meta fixes on static pages, sitemap.xml, robots.txt and IndexNow key file.
// Run via: npm run seo:build (after blog:build and exam pages).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { EXAMS, CATEGORIES, totalQs } from '../src/p/exams';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://getrighthire.in';
const PUB = path.join(ROOT, 'public');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s);

// ---------- 1. Homepage ----------
{
  const f = path.join(ROOT, 'index.html');
  let s = read(f);
  const desc = 'PrepNova is your shortcut finder for any exam problem: free mock tests for ' + EXAMS.length + '+ Indian exams on real TCS iON, NTA, OMR and GATE screens, fresh papers, AI explanations in English and Telugu.';
  s = s.replace(/(<meta name="description" content=")[^"]*(")/, '$1' + esc(desc) + '$2');
  s = s.replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + esc(desc) + '$2');
  s = s.replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + esc(desc) + '$2');
  s = s.replace(/189\+/g, EXAMS.length + '+');
  // ItemList links: point crawlers at the crawlable static exam pages.
  s = s.replace(/"url":"https:\/\/getrighthire\.in\/#\/exam\/([a-z0-9-]+)"/g, '"url":"https://getrighthire.in/exams/$1.html"');

  // WebSite schema (once)
  if (!s.includes('data-seo="website"')) {
    const ws = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', name: 'PrepNova', alternateName: 'PrepNova — Free Mock Tests', url: SITE + '/', inLanguage: 'en-IN', publisher: { '@type': 'Organization', name: 'PrepNova', url: SITE + '/', logo: SITE + '/icon-512.png' } };
    s = s.replace('</head>', '    <script type="application/ld+json" data-seo="website">' + JSON.stringify(ws) + '</script>\n  </head>');
  }

  // Minimal styling for the crawlable content so the first paint (before React mounts) looks tidy.
  // The content stays visible in normal flow; nothing is hidden. React replaces #root on load.
  {
    // Match the redesigned landing hero (light background, same heading size/weight) so the
    // first paint before React mounts does not flash a different-looking page.
    const css = '#seo-prerender{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;line-height:1.6;font-size:16px}'
      + '#seo-prerender .sp-in{max-width:1160px;margin:0 auto;padding:0 24px}'
      + '#seo-prerender .sp-top{border-bottom:1px solid #e2e8f0;background:#fff}#seo-prerender .sp-top .sp-in{display:flex;align-items:center;height:64px;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;font-weight:800;font-size:20px;color:#0f172a}'
      + '#seo-prerender .sp-hero{background:linear-gradient(180deg,#f8fafc 0%,#ffffff 82%);border-bottom:1px solid #e2e8f0;padding:40px 0 36px}'
      + '#seo-prerender .sp-badge{display:inline-block;padding:5px 12px;border-radius:999px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:12.5px;font-weight:600;margin:0 0 16px}'
      + '#seo-prerender h1{font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;font-weight:800;font-size:clamp(32px,4.1vw,48px);line-height:1.12;letter-spacing:-.032em;margin:0 0 14px;max-width:760px}'
      + '#seo-prerender h1 .sp-hl{color:#4338ca}'
      + '#seo-prerender .sp-hero p{font-size:16.5px;line-height:1.62;color:#475569;max-width:640px}'
      + '#seo-prerender .sp-body{max-width:1160px;margin:0 auto;padding:8px 24px 40px}'
      + '@media (max-width:640px){#seo-prerender .sp-in,#seo-prerender .sp-body{padding-left:16px;padding-right:16px}#seo-prerender .sp-hero{padding:28px 0 24px}}'
      + '#seo-prerender h2{font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;font-size:20px;margin:28px 0 10px;letter-spacing:-.01em}'
      + '#seo-prerender p{margin:0 0 12px;color:#3a4163}'
      + '#seo-prerender ul{margin:0 0 12px;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}'
      + '#seo-prerender li{background:#fff;border:1px solid #e4e7f1;border-radius:12px;padding:10px 14px;font-size:15px;color:#3a4163}'
      + '#seo-prerender li a{display:block}'
      + '#seo-prerender a{color:#4338ca;text-decoration:none;font-weight:600}'
      + '#seo-prerender a:hover{text-decoration:underline}'
      + 'body:has(#seo-prerender){margin:0;background:#f5f6fb}';
    const tag = '    <style data-seo="prerender-style">' + css + '</style>\n';
    if (s.includes('data-seo="prerender-style"')) s = s.replace(/ *<style data-seo="prerender-style">[\s\S]*?<\/style>\n/, tag);
    else s = s.replace('</head>', tag + '  </head>');
  }

  // Crawlable content inside #root. React replaces it on load, so users see the normal app.
  const blogDir = path.join(ROOT, 'content', 'blog');
  const legacy = JSON.parse(read(path.join(blogDir, 'posts.json')));
  const gen = fs.readdirSync(path.join(blogDir, 'posts')).filter((x) => x.endsWith('.json')).flatMap((x) => JSON.parse(read(path.join(blogDir, 'posts', x))));
  const posts = [...gen, ...legacy].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const popular = ['ap-police-constable-pre', 'ap-police-constable-final', 'ibps-rrb-clerk-pre', 'ibps-rrb-clerk-mains', 'ibps-clerk-pre', 'ibps-clerk-mains', 'ibps-po-pre', 'sbi-po-pre', 'sbi-clerk-pre', 'ssc-cgl-t1', 'ssc-chsl-t1', 'ssc-gd', 'ssc-mts', 'rrb-ntpc-cbt1', 'rrb-group-d', 'rpf-constable', 'up-police-constable', 'tspsc-g4-p1', 'appsc-g2-pre', 'upsc-cse-gs1', 'neet-ug', 'jee-main'];
  const pop = popular.map((id) => EXAMS.find((e) => e.id === id)).filter(Boolean);
  const cats = CATEGORIES.map((c) => ({ c, n: EXAMS.filter((e) => e.cat === c.id).length })).filter((x) => x.n);
  const pre = `<div id="root"><div id="seo-prerender">
      <div class="sp-top"><div class="sp-in">PrepNova</div></div>
      <div class="sp-hero"><div class="sp-in">
      <p class="sp-badge">Free forever · Shortcut finder + ${EXAMS.length}+ exams</p>
      <h1>The <span class="sp-hl">shortcut finder</span> for any problem — on real exam screens.</h1>
      <p>Get the fastest method for any quant, reasoning, or grammar problem, then practise full-length mocks for ${EXAMS.length}+ Indian exams on real TCS iON, NTA, OMR &amp; GATE screens. Every attempt builds a fresh paper, with AI explanations in English and Telugu. Free mock tests, reports and AI help. Operated by Harsha Vardhan Ramisetty &amp; Team.</p>
      </div></div>
      <div class="sp-body">
      <h2>Popular free mock tests</h2>
      <ul>${pop.map((e) => '<li><a href="./exams/' + e.id + '.html">' + esc(e.name) + ' — free mock test (' + totalQs(e) + ' questions, ' + e.minutes + ' min)</a></li>').join('')}</ul>
      <h2>Exam categories</h2>
      <ul>${cats.map((x) => '<li>' + esc(x.c.id) + ' — ' + x.n + ' exam papers</li>').join('')}</ul>
      <p><a href="./exams/">See all ${EXAMS.length} exam pages with pattern details</a></p>
      <h2>Latest exam updates and guides</h2>
      <ul>${posts.map((p) => '<li><a href="./blog/' + p.slug + '.html">' + esc(p.title) + '</a></li>').join('')}</ul>
      <p><a href="./blog/">All blog posts and exam guides</a> · <a href="./about.html">About &amp; Team</a> · <a href="./contact.html">Contact Us</a></p>
      </div>
    </div></div>`;
  if (s.includes('id="seo-prerender"')) s = s.replace(/<div id="root"><div id="seo-prerender">[\s\S]*?\n    <\/div><\/div>\n/, pre + '\n');
  else s = s.replace('<div id="root"></div>', pre);
  write(f, s);
}

// ---------- 2. Static pages: canonical, OG, Twitter ----------
const pages = {
  'contact.html': ['Contact Us · PrepNova', 'Contact the PrepNova team for support, feedback or partnership questions about free mock tests on getrighthire.in.'],
  'privacy.html': ['Privacy Policy · PrepNova', 'How PrepNova collects, uses and protects your information on getrighthire.in.'],
  'terms.html': ['Terms & Conditions · PrepNova', 'Terms and conditions for using PrepNova free mock tests on getrighthire.in.'],
  'refund.html': ['Cancellation & Refund Policy · PrepNova', 'Cancellation and refund policy for PrepNova on getrighthire.in.'],
  'shipping.html': ['Shipping & Delivery Policy · PrepNova', 'Shipping and delivery policy for PrepNova on getrighthire.in.'],
  'about.html': null,
};
for (const [file, meta] of Object.entries(pages)) {
  const f = path.join(PUB, file);
  let s = read(f);
  const url = SITE + '/' + file;
  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || 'PrepNova';
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || (meta ? meta[1] : 'PrepNova');
  let add = '';
  if (!/rel="canonical"/.test(s)) add += '\n<link rel="canonical" href="' + url + '" />';
  if (!/name="robots"/.test(s)) add += '\n<meta name="robots" content="index, follow" />';
  if (!/property="og:title"/.test(s)) add += '\n<meta property="og:type" content="website" />\n<meta property="og:site_name" content="PrepNova" />\n<meta property="og:title" content="' + title + '" />\n<meta property="og:description" content="' + desc + '" />\n<meta property="og:url" content="' + url + '" />\n<meta property="og:image" content="' + SITE + '/og-banner.png" />\n<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />';
  if (!/name="twitter:card"/.test(s)) add += '\n<meta name="twitter:card" content="summary_large_image" />';
  if (!/name="twitter:title"/.test(s)) add += '\n<meta name="twitter:title" content="' + title + '" />\n<meta name="twitter:description" content="' + desc + '" />';
  if (!/name="twitter:image"/.test(s)) add += '\n<meta name="twitter:image" content="' + SITE + '/og-banner.png" />';
  if (add) s = s.replace('</head>', add + '\n</head>');
  write(f, s);
}
{
  const f = path.join(ROOT, 'classic.html');
  let s = read(f);
  if (!/rel="canonical"/.test(s)) {
    const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || 'PrepNova';
    const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    s = s.replace('</head>', '\n<link rel="canonical" href="' + SITE + '/classic.html" />\n<meta name="robots" content="index, follow" />\n<meta property="og:type" content="website" />\n<meta property="og:site_name" content="PrepNova" />\n<meta property="og:title" content="' + title + '" />\n<meta property="og:description" content="' + desc + '" />\n<meta property="og:url" content="' + SITE + '/classic.html" />\n<meta property="og:image" content="' + SITE + '/og-banner.png" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="' + title + '" />\n<meta name="twitter:description" content="' + desc + '" />\n<meta name="twitter:image" content="' + SITE + '/og-banner.png" />\n</head>');
    write(f, s);
  }
}
// Legacy blog posts: twitter title/description
for (const f of fs.readdirSync(path.join(PUB, 'blog')).filter((x) => x.endsWith('.html'))) {
  const p = path.join(PUB, 'blog', f);
  let s = read(p);
  if (!/name="twitter:title"/.test(s)) {
    const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || 'PrepNova';
    const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    s = s.replace('<meta name="twitter:card" content="summary_large_image" />', '<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="' + title + '" />\n<meta name="twitter:description" content="' + desc + '" />');
    write(p, s);
  }
}

// ---------- 3. Sitemap ----------
{
  const blogDir = path.join(ROOT, 'content', 'blog');
  const legacy = JSON.parse(read(path.join(blogDir, 'posts.json')));
  const gen = fs.readdirSync(path.join(blogDir, 'posts')).filter((x) => x.endsWith('.json')).flatMap((x) => JSON.parse(read(path.join(blogDir, 'posts', x))));
  const posts = [...gen, ...legacy];
  const today = '2026-12-28';
  const u = (loc, lastmod, freq, pri) => '  <url><loc>' + loc + '</loc><lastmod>' + lastmod + '</lastmod><changefreq>' + freq + '</changefreq><priority>' + pri + '</priority></url>';
  const lines = [
    u(SITE + '/', today, 'weekly', '1.0'),
    u(SITE + '/exams/', today, 'weekly', '0.9'),
    u(SITE + '/blog/', today, 'daily', '0.8'),
    ...posts.map((p) => u(SITE + '/blog/' + p.slug + '.html', p.updated || p.date, 'weekly', '0.7')),
    ...EXAMS.map((e) => u(SITE + '/exams/' + e.id + '.html', today, 'weekly', e.popular ? '0.8' : '0.6')),
    u(SITE + '/classic.html', '2026-12-13', 'monthly', '0.5'),
    u(SITE + '/about.html', '2026-12-22', 'monthly', '0.5'),
    ...['contact', 'privacy', 'terms', 'refund', 'shipping'].map((x) => u(SITE + '/' + x + '.html', '2026-12-22', 'monthly', '0.4')),
  ];
  write(path.join(PUB, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + lines.join('\n') + '\n</urlset>\n');
  console.log('Sitemap entries: ' + lines.length);
}

// ---------- 4. robots.txt ----------
write(path.join(PUB, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + '/sitemap.xml\n');

// ---------- 5. IndexNow key ----------
{
  const keyFile = path.join(ROOT, 'content', 'indexnow-key.txt');
  let key;
  if (fs.existsSync(keyFile)) key = read(keyFile).trim();
  else { key = crypto.randomBytes(16).toString('hex'); write(keyFile, key + '\n'); }
  write(path.join(PUB, key + '.txt'), key);
  console.log('IndexNow key file: public/' + key + '.txt');
}
console.log('SEO build done.');
