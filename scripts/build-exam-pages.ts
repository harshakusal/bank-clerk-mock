// @ts-nocheck
// Generates crawlable static pages for every PrepNova exam in public/exams/,
// plus public/exams/index.html. Run via: npm run seo:build
import fs from 'node:fs';
import path from 'node:path';
import { EXAMS, CATEGORIES, totalQs, totalMarks } from '../src/p/exams';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://getrighthire.in';
const OUT = path.join(ROOT, 'public', 'exams');
fs.mkdirSync(OUT, { recursive: true });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Map exam -> blog guides (internal links both ways).
const BLOGS = {};
const blogDir = path.join(ROOT, 'content', 'blog');
const legacy = JSON.parse(fs.readFileSync(path.join(blogDir, 'posts.json'), 'utf8'));
const gen = fs.readdirSync(path.join(blogDir, 'posts')).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(blogDir, 'posts', f), 'utf8')));
const legacyExam = { 'ap-police-constable-2027-guide': ['ap-police-constable-pre', 'ap-police-constable-final'], 'ibps-rrb-clerk-cutoff-strategy': ['ibps-rrb-clerk-pre', 'ibps-rrb-clerk-mains'], 'ssc-cgl-chsl-syllabus-plan': ['ssc-cgl-t1', 'ssc-chsl-t1'], 'tcs-ion-cbt-time-management': [] };
for (const p of gen) if (p.exam && p.exam.id) (BLOGS[p.exam.id] ||= []).push(p);
for (const p of legacy) for (const id of legacyExam[p.slug] || []) (BLOGS[id] ||= []).push(p);

const css = '../blog/blog.css';
function head({ title, desc, url, type = 'website', ld }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="${type}" />
<meta property="og:site_name" content="PrepNova" />
<meta property="og:locale" content="en_IN" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og-banner.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="PrepNova — free mock tests on the real exam interface · getrighthire.in" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${SITE}/og-banner.png" />
<link rel="icon" href="../icon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${css}" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>`;
}
const header = (crumb) => `<body>
<header class="top">
  <div class="top-in">
    <a class="brand" href="../"><span class="m"><svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 26l18-9 18 9-18 9z" fill="#fff"/><path d="M22 31v9c0 3 5 6 10 6s10-3 10-6v-9" stroke="#fff" stroke-width="4" fill="none"/></svg></span>PrepNova</a>
    <span class="spacer"></span>
    <div class="topnav"><a class="back" href="../">← PrepNova Home</a><a class="back" href="./">All exams</a><a class="back" href="../blog/">Blog / Guides</a></div>
  </div>
  ${crumb}
</header>`;
const footer = `<footer>
  <nav class="foot-in" aria-label="Legal and contact"><a href="../">PrepNova Home</a><a href="./">All Exams</a><a href="../blog/">Blog / Guides</a><a href="../about.html">About &amp; Team</a><a href="../contact.html">Contact Us</a><a href="../privacy.html">Privacy Policy</a><a href="../terms.html">Terms &amp; Conditions</a><a href="../refund.html">Cancellation &amp; Refund Policy</a><a href="../shipping.html">Shipping &amp; Delivery Policy</a></nav>
  <div class="foot-bot">© 2026 PrepNova · <a class="op-badge" href="../about.html">Operated by Harsha Vardhan Ramisetty &amp; Team</a> · Hyderabad, India</div>
</footer>
</body>
</html>
`;

const fmtNeg = (n) => (n ? '−' + (Math.round(n * 1000) / 1000) : 'None');
for (const e of EXAMS) {
  const url = SITE + '/exams/' + e.id + '.html';
  const q = totalQs(e), m = totalMarks(e);
  const title = e.name + ' — Free Mock Test (' + q + ' Qs, ' + e.minutes + ' min) | PrepNova';
  const desc = ('Free ' + e.short + ' mock test on PrepNova: ' + q + ' questions, ' + e.minutes + ' minutes, ' + e.desc + '. Fresh paper every attempt, with explanations.').slice(0, 300);
  const cat = CATEGORIES.find((c) => c.id === e.cat);
  const rows = e.sections.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + s.count + '</td><td>+' + s.pos + '</td><td>' + fmtNeg(s.neg) + '</td><td>' + (s.time ? s.time + ' min' : '—') + '</td></tr>').join('');
  const faqs = [
    ['Is the ' + e.short + ' mock test free?', 'Yes. PrepNova mock tests are free. The ' + e.name + ' mock has ' + q + ' questions and ' + e.minutes + ' minutes.'],
    ['How many questions are in the ' + e.short + ' mock?', q + ' questions across ' + e.sections.length + ' section' + (e.sections.length > 1 ? 's' : '') + ': ' + e.sections.map((s) => s.name + ' (' + s.count + ')').join(', ') + '.'],
    ['Does every attempt have new questions?', 'Yes. PrepNova builds a fresh paper for every attempt instead of repeating one fixed question list.'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: 'en-IN', isPartOf: { '@type': 'WebSite', name: 'PrepNova', url: SITE + '/' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'PrepNova', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'All Exams', item: SITE + '/exams/' },
      { '@type': 'ListItem', position: 3, name: e.name, item: url } ] },
    { '@type': 'FAQPage', mainEntity: faqs.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) },
  ] };
  const related = EXAMS.filter((x) => x.cat === e.cat && x.id !== e.id).slice(0, 6);
  const blogs = BLOGS[e.id] || [];
  const hero = '<div class="hero"><div class="eyebrow">PrepNova · ' + esc(e.cat) + ' · Free mock test</div><h1>' + esc(e.name) + ' — Free Mock Test</h1><p>' + esc(e.desc) + '</p></div>';
  const body = `<main><article class="card">
<p>Practise the <b>${esc(e.name)}</b> on PrepNova for free. The mock follows the exam pattern used on PrepNova: <b>${q} questions</b>, <b>${m} marks</b>, <b>${e.minutes} minutes</b>${e.sectional ? ', with sectional timers' : ''}. Every attempt builds a fresh paper, and after submitting you get a detailed report with explanations.${e.approx ? ' This mock is an approximate practice format; always confirm the official pattern in the latest notification.' : ''}</p>
<div class="cta-row"><a class="cta p" href="../#/exam/${e.id}">Start free ${esc(e.short)} mock test</a><a class="cta s" href="../#/exams">Browse all exams</a></div>
<h2>Exam pattern on PrepNova</h2>
<div class="tablewrap"><table class="plans"><thead><tr><th>Section</th><th>Questions</th><th>Marks per correct answer</th><th>Negative marking</th><th>Section time</th></tr></thead><tbody>${rows}
<tr><td><b>Total</b></td><td><b>${q}</b></td><td colspan="2"><b>${m} marks</b></td><td><b>${e.minutes} min</b></td></tr></tbody></table></div>
<p><b>Conducting body:</b> ${esc(e.body)} · <b>Category:</b> ${esc(e.cat)}</p>
${e.note ? '<div class="note">' + esc(e.note) + '</div>' : ''}
<h2>How to use this mock</h2>
<ol><li>Open the mock and start it. Your first full mock needs no sign-up.</li><li>Answer under the real timer, using the question palette to mark questions for review.</li><li>Submit and read the report: score, accuracy, time per section and explanations.</li><li>Re-attempt the questions you got wrong, and try again with a fresh paper.</li></ol>
${blogs.length ? '<h2>Guides and updates for this exam</h2><ul class="related">' + blogs.map((p) => '<li><a href="../blog/' + p.slug + '.html">' + esc(p.title) + '</a></li>').join('') + '</ul>' : ''}
<h2>Frequently asked questions</h2>
${faqs.map(([a, b]) => '<h3>' + esc(a) + '</h3><p>' + esc(b) + '</p>').join('\n')}
${related.length ? '<h2>More ' + esc(e.cat) + ' mock tests</h2><ul class="related">' + related.map((x) => '<li><a href="./' + x.id + '.html">' + esc(x.name) + '</a></li>').join('') + '</ul>' : ''}
<div class="cta-band"><h2>Ready to practise?</h2><p>Start a free ${esc(e.short)} mock on the real exam screen.</p><div class="cta-row"><a class="cta p" href="../#/exam/${e.id}">Start free mock test</a><a class="cta s" href="../blog/">Read exam guides</a></div></div>
</article></main>`;
  fs.writeFileSync(path.join(OUT, e.id + '.html'), head({ title, desc, url, ld }) + '\n' + header(hero) + '\n' + body + '\n' + footer);
}

// Index of all exams by category
{
  const url = SITE + '/exams/';
  const title = 'All ' + EXAMS.length + ' Free Mock Test Exams — Pattern & Details | PrepNova';
  const desc = 'Browse free PrepNova mock tests for ' + EXAMS.length + ' Indian exams: Banking, SSC, Railways, Police, UPSC, State PSC, Teaching, JEE, NEET, GATE and more, with pattern details for each exam.';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', url, name: title, description: desc },
    { '@type': 'ItemList', numberOfItems: EXAMS.length, itemListElement: EXAMS.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/exams/' + e.id + '.html', name: e.name })) },
    { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'PrepNova', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'All Exams', item: url } ] },
  ] };
  const cats = CATEGORIES.map((c) => ({ c, list: EXAMS.filter((e) => e.cat === c.id) })).filter((x) => x.list.length);
  const other = EXAMS.filter((e) => !CATEGORIES.some((c) => c.id === e.cat));
  const hero = '<div class="hero"><div class="eyebrow">PrepNova · Exam pages</div><h1>All Free Mock Test Exams</h1><p>' + esc(desc) + '</p></div>';
  const body = '<main><article class="card">' + cats.map(({ c, list }) => '<h2 id="' + esc(String(c.id).toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '">' + esc(c.id) + ' (' + list.length + ')</h2><ul class="related">' + list.map((e) => '<li><a href="./' + e.id + '.html">' + esc(e.name) + '</a></li>').join('') + '</ul>').join('\n') + (other.length ? '<h2>Other</h2><ul>' + other.map((e) => '<li><a href="./' + e.id + '.html">' + esc(e.name) + '</a></li>').join('') + '</ul>' : '') + '</article></main>';
  fs.writeFileSync(path.join(OUT, 'index.html'), head({ title, desc, url, ld }) + '\n' + header(hero) + '\n' + body + '\n' + footer);
}
console.log('Exam pages built: ' + EXAMS.length + ' exams + index.');
