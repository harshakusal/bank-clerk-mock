#!/usr/bin/env node
// Builds the PrepNova blog from data files in content/blog/.
//   content/blog/posts.json     -> posts written before this system (existing HTML kept as-is; metadata only)
//   content/blog/posts/*.json   -> data-driven posts (HTML generated)
//   content/blog/template.html  -> shared page template
// Also regenerates public/blog/index.html (hub), public/sitemap.xml and the "More exam guides" lists.
// Usage: npm run blog:build
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://getrighthire.in';
const BLOG = path.join(ROOT, 'public', 'blog');
const DATA = path.join(ROOT, 'content', 'blog');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').trim();

const legacy = JSON.parse(fs.readFileSync(path.join(DATA, 'posts.json'), 'utf8'));
const generated = fs.readdirSync(path.join(DATA, 'posts')).filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(DATA, 'posts', f), 'utf8')));
const all = [...generated, ...legacy].sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.slug.localeCompare(b.slug));
const bySlug = new Map(all.map((p) => [p.slug, p]));
const href = (slug) => './' + slug + '.html';

const template = fs.readFileSync(path.join(DATA, 'template.html'), 'utf8');

function relatedList(p) {
  const picks = (p.related || []).filter((s) => bySlug.has(s) && s !== p.slug);
  for (const o of all) { if (picks.length >= 4) break; if (o.slug !== p.slug && !picks.includes(o.slug)) picks.push(o.slug); }
  return '<ul class="related">' + picks.slice(0, 4).map((s) => '<li><a href="' + href(s) + '">' + esc(bySlug.get(s).title) + '</a></li>').join('') + '</ul>';
}

function examLinks(p) {
  if (!p.exam || !p.exam.id) return '';
  return '<p class="exam-links"><b>Practise this exam:</b> <a href="../exams/' + p.exam.id + '.html">' + esc(p.exam.label) + ' details &amp; pattern</a> · <a href="../#/exam/' + p.exam.id + '">open the free mock</a></p>';
}

function renderPost(p) {
  const url = SITE + '/blog/' + p.slug + '.html';
  const toc = (p.toc || []).length ? '<nav class="toc" aria-label="On this page"><b>In this guide</b><ol>' + p.toc.map(([id, t]) => '<li><a href="#' + id + '">' + esc(t) + '</a></li>').join('') + '</ol></nav>' : '';
  const faq = (p.faq || []).length ? '<h2 id="faq">Frequently asked questions</h2>' + p.faq.map(([q, a]) => '<h3>' + esc(q) + '</h3><p>' + esc(a) + '</p>').join('\n') : '';
  const cta = p.cta ? '<div class="cta-band"><h2>' + esc(p.cta.title) + '</h2><p>' + esc(p.cta.text) + '</p><div class="cta-row"><a class="cta p" href="' + p.cta.href + '">' + esc(p.cta.label) + '</a>' + (p.exam && p.exam.id ? '<a class="cta s" href="../exams/' + p.exam.id + '.html">Exam pattern &amp; details</a>' : '<a class="cta s" href="./">See all guides</a>') + '</div></div>' : '';
  const graph = [
    { '@type': p.tag === 'Announcement' ? 'BlogPosting' : 'BlogPosting', '@id': url + '#article', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'en-IN', mainEntityOfPage: url, image: SITE + '/og-banner.png', keywords: (p.keywords || []).join(', '), author: { '@type': 'Organization', name: 'PrepNova Team', url: SITE + '/about.html' }, publisher: { '@type': 'Organization', name: 'PrepNova', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } } },
    { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'PrepNova', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: SITE + '/blog/' }, { '@type': 'ListItem', position: 3, name: p.title, item: url } ] },
  ];
  if ((p.faq || []).length) graph.push({ '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const article = '<p class="meta">PrepNova ' + (p.tag === 'Announcement' ? 'Announcements' : 'Exam Guides') + ' · ' + esc(p.tag) + ' · Published ' + p.date + (p.updated && p.updated !== p.date ? ' · Updated ' + p.updated : '') + '</p>\n'
    + (p.intro || '') + '\n' + examLinks(p) + '\n' + toc + '\n' + p.body.trim() + '\n' + faq + '\n' + cta + '\n<h2>More exam guides</h2>' + relatedList(p);
  return template
    .replaceAll('{{TITLE}}', esc(p.seoTitle || p.title + ' · PrepNova'))
    .replaceAll('{{DESC}}', esc(p.description))
    .replaceAll('{{URL}}', url)
    .replaceAll('{{H1}}', esc(p.h1 || p.title))
    .replaceAll('{{SUBTITLE}}', esc(p.subtitle || ''))
    .replaceAll('{{KEYWORDS}}', esc((p.keywords || []).join(', ')))
    .replaceAll('{{JSONLD}}', JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }))
    .replaceAll('{{ARTICLE}}', article);
}

for (const p of generated) fs.writeFileSync(path.join(BLOG, p.slug + '.html'), renderPost(p));

// Legacy posts: refresh only the "More exam guides" list so new posts get internal links.
for (const p of legacy) {
  const f = path.join(BLOG, p.slug + '.html');
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<h2>More exam guides<\/h2><ul class="related">[\s\S]*?<\/ul>/, '<h2>More exam guides</h2>' + relatedList({ ...p, related: p.related || [] }));
  fs.writeFileSync(f, s);
}

// Hub
{
  const f = path.join(BLOG, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  const cards = all.map((p) => '<section class="guide"><span class="tag">' + esc(p.tag) + '</span><h2><a href="' + href(p.slug) + '">' + esc(p.title) + '</a></h2><p>' + esc(p.card || p.description) + '</p><a class="read" href="' + href(p.slug) + '">Read the guide →</a></section>').join('');
  s = s.replace(/<div class="guides">[\s\S]*?<\/div>\n(?=<div class="note">)/, '<div class="guides">' + cards + '</div>\n');
  const desc = 'Free exam guides and updates from PrepNova: AP Police Constable, IBPS RRB Clerk, IBPS Clerk, SSC CHSL, RRB NTPC results, admit cards, answer keys, shortcuts and preparation plans.';
  s = s.replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="' + esc(desc) + '" />').replace(/<meta property="og:description" content="[^"]*" \/>/, '<meta property="og:description" content="' + esc(desc) + '" />');
  const hubLd = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Blog', '@id': SITE + '/blog/#blog', name: 'PrepNova Blog & Exam Guides', url: SITE + '/blog/', inLanguage: 'en-IN', publisher: { '@type': 'Organization', name: 'PrepNova', url: SITE + '/' }, blogPost: all.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + '/blog/' + p.slug + '.html', datePublished: p.date })) },
    { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'PrepNova', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: SITE + '/blog/' } ] },
  ] };
  s = s.replace(/<script type="application\/ld\+json" data-blog>[\s\S]*?<\/script>\n?/, '');
  s = s.replace('</head>', '<script type="application/ld+json" data-blog>' + JSON.stringify(hubLd) + '</script>\n</head>');
  fs.writeFileSync(f, s);
}
console.log('Blog built: ' + generated.length + ' generated posts, ' + legacy.length + ' legacy posts, ' + all.length + ' on hub.');
fs.writeFileSync(path.join(DATA, '.last-build.json'), JSON.stringify({ posts: all.map((p) => ({ slug: p.slug, date: p.date, updated: p.updated || p.date })) }, null, 2));
