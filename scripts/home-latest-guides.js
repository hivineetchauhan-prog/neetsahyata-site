/**
 * Homepage: 3 latest guide cards from /blog/posts.json
 * Drop this script before </body> on the homepage.
 * The grid container must exist: <div class="home-blog-grid" id="latestGuidesGrid"></div>
 */
(function () {
  var grid = document.getElementById('latestGuidesGrid');
  if (!grid) return;

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }

  function shortTitle(title) {
    return String(title || '').replace(/^How to /i, '').replace(/:$/, '');
  }

  fetch('/blog/posts.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (posts) {
      if (!Array.isArray(posts) || !posts.length) return;
      var latest = posts.slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      }).slice(0, 3);

      grid.innerHTML = latest.map(function (p) {
        var href = '/blog/posts/' + encodeURIComponent(p.slug);
        var img = p.image ? p.image.replace(/^\.\.\//, '') : 'assets/feature-target-v13.webp';
        var cat = esc((p.category || '').toUpperCase());
        var title = esc(shortTitle(p.title));
        var blurb = esc((p.description || '').split('.').shift() || 'Read guide');
        return '<a class="home-blog-card" href="' + href + '">' +
          '<img alt="' + esc(p.alt || p.title) + '" decoding="async" loading="lazy" src="' + esc(img) + '"/>' +
          '<span class="home-blog-card-body"><small>' + cat + '</small>' +
          '<strong>' + title + '</strong>' +
          '<span>' + blurb + ' ↗</span></span></a>';
      }).join('');
    })
    .catch(function () {
      /* keep static fallback cards if fetch fails */
    });
})();
