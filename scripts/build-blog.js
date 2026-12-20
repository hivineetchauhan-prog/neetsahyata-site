#!/usr/bin/env node
/**
 * NEET Sahyata blog builder
 * Reads /blog/posts.json and writes:
 *   - /blog/posts/<slug>.html  (served clean as /blog/posts/<slug>)
 *   - /sitemap.xml
 *
 * Canonical and sitemap URLs drop the .html suffix to match Cloudflare clean URLs.
 */
const fs = require('fs');
const path = require('path');

const root = process.argv.includes('--root')
  ? process.argv[process.argv.indexOf('--root') + 1]
  : path.resolve(__dirname, '..');

const postsPath = path.join(root, 'blog', 'posts.json');
const postsDir = path.join(root, 'blog', 'posts');
const sitemapPath = path.join(root, 'sitemap.xml');

if (!fs.existsSync(postsPath)) {
  console.error('Missing', postsPath);
  process.exit(1);
}

const posts = JSON.parse(fs.readFileSync(postsPath, 'utf8'));
fs.mkdirSync(postsDir, { recursive: true });

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanUrl(slug) {
  return 'https://neetsahyata.in/blog/posts/' + slug;
}

function renderPost(post) {
  const title = escapeHtml(post.title);
  const description = escapeHtml(post.description || '');
  const category = escapeHtml(post.category || '');
  const canonical = cleanUrl(post.slug);
  const date = post.date || '';
  const dateLabel = date
    ? new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  const sourceBlock = (post.sourceName && post.sourceUrl)
    ? '<p class="source-credit">Adapted for NEET preparation. Original: <a href="' + escapeHtml(post.sourceUrl) + '" rel="noopener noreferrer" target="_blank">' + escapeHtml(post.sourceName) + ' ↗</a></p>'
    : (post.sourceName
      ? '<p class="source-credit">Adapted for NEET preparation. Source: ' + escapeHtml(post.sourceName) + '.</p>'
      : '');

  const sections = (post.sections || []).map(function (pair) {
    const h = pair[0];
    const paras = pair[1] || [];
    const body = paras.map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('');
    return '<h2>' + escapeHtml(h) + '</h2>' + body;
  }).join('\n');

  const takeaways = (post.takeaways || []).length
    ? '<div class="takeaways"><h2>Key takeaways</h2><ul>' + post.takeaways.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') + '</ul></div>'
    : '';

  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8"/>\n<meta name="viewport" content="width=device-width, initial-scale=1"/>\n<title>' + title + ' | NEET Sahyata</title>\n<meta name="description" content="' + description + '"/>\n<link rel="canonical" href="' + canonical + '"/>\n<meta property="og:type" content="article"/>\n<meta property="og:site_name" content="NEET Sahyata"/>\n<meta property="og:url" content="' + canonical + '"/>\n<meta property="og:title" content="' + title + ' | NEET Sahyata"/>\n<meta property="og:description" content="' + description + '"/>\n<meta name="twitter:card" content="summary_large_image"/>\n<meta name="twitter:url" content="' + canonical + '"/>\n</head>\n<body>\n<header class="article-head"><div class="wrap"><a href="/">NEET Sahyata</a> · <a href="/blog/">Study guides</a></div></header>\n<main>\n<section class="article-hero"><div class="wrap">\n<span class="category">' + category + '</span>\n<h1>' + title + '</h1>\n' + (post.intro ? '<p class="article-deck">' + escapeHtml(post.intro) + '</p>' : '') + '\n<div class="meta"><span>By NEET Sahyata Editorial Team</span><span>·</span><time datetime="' + date + '">' + dateLabel + '</time><span>·</span><span>' + escapeHtml(post.readTime || '') + '</span></div>\n' + sourceBlock + '\n</div></section>\n<div class="wrap article-layout">\n<article class="article-body">\n' + sections + '\n' + takeaways + '\n</article>\n</div>\n</main>\n<footer class="article-footer"><div class="wrap">© 2026 NEET Sahyata</div></footer>\n</body>\n</html>\n';
}

const urls = [];
for (const post of posts) {
  if (!post.slug) continue;
  const html = renderPost(post);
  const out = path.join(postsDir, post.slug + '.html');
  fs.writeFileSync(out, html);
  urls.push({ loc: cleanUrl(post.slug), lastmod: post.modified || post.date || '' });
  console.log('wrote', path.relative(root, out));
}

const extra = [
  'https://neetsahyata.in/',
  'https://neetsahyata.in/blog/'
];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  extra.map(function (u) { return '  <url><loc>' + u + '</loc></url>'; }).join('\n') + '\n' +
  urls.map(function (u) { return '  <url><loc>' + u.loc + '</loc>' + (u.lastmod ? '<lastmod>' + u.lastmod + '</lastmod>' : '') + '</url>'; }).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(sitemapPath, sitemap);
console.log('wrote', path.relative(root, sitemapPath));
console.log('done', posts.length, 'posts');
