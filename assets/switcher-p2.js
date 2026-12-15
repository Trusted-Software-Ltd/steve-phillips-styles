// Dedicated Phase 2 top switcher bar (picker/assets/switcher-p2.js).
// Completely separate from Phase 1's switcher.js (so Phase 1 stays locked and unchanged).
// Includes a clean Light | Dark toggle persisted via sessionStorage + ?theme= across all 5A..5E pages.
(function () {
  if (window.self !== window.top) return;
  if (new URLSearchParams(location.search).get('noswitch') === '1') return;

  var path = location.pathname;
  var m = path.match(/\/phase-2\/([^/]+)\//);
  if (!m) return;
  var currentSlug = m[1];
  var file = (path.split('/').pop() || 'index.html');
  if (!/\.html$/i.test(file)) file = 'index.html';

  var ITEMS = [
    { slug: '5a-the-brochure', code: '5A', label: '5A. The brochure' },
    { slug: '5b-the-price-list', code: '5B', label: '5B. The price list' },
    { slug: '5c-the-road-test', code: '5C', label: '5C. The road test' },
    { slug: '5d-the-black-plates', code: '5D', label: '5D. The black plates' },
    { slug: '5e-the-handbook', code: '5E', label: '5E. The handbook' },
  ];

  var idx = ITEMS.findIndex(function (x) { return x.slug === currentSlug; });
  if (idx < 0) return;
  var cur = ITEMS[idx];
  var prev = ITEMS[(idx - 1 + ITEMS.length) % ITEMS.length];
  var next = ITEMS[(idx + 1) % ITEMS.length];

  var SHARED_WITH_P1 = {
    'index.html': 1, 'history.html': 1, 'what-we-do.html': 1, 'whats-the-word.html': 1,
    'finance.html': 1, 'contact.html': 1, 'showroom.html': 1,
    'profile-mitsubishi.html': 1, 'profile-subaru.html': 1, 'profile-nissan.html': 1,
  };
  var p1File = SHARED_WITH_P1[file] ? file : 'index.html';

  var getTheme = function () {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  };
  var themeQs = function () {
    return getTheme() === 'dark' ? '?theme=dark' : '';
  };

  var style = document.createElement('style');
  style.textContent = [
    'html{scroll-padding-top:46px}',
    '#sp-p2-spacer{height:42px;width:100%;flex:none}',
    '#sp-sw2{position:fixed;top:0;left:0;right:0;z-index:2147483000;height:42px;background:#0e0e10;color:#e8e6e1;border-bottom:1px solid #2b2b30;font:13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px}',
    '#sp-sw2 *{box-sizing:border-box}',
    '#sp-sw2 a,#sp-sw2 button{font:inherit;color:#d6d4cf;text-decoration:none;background:transparent;border:1px solid #2e2e34;padding:6px 9px;cursor:pointer;white-space:nowrap;line-height:1}',
    '#sp-sw2 a:hover,#sp-sw2 button:hover{color:#fff;border-color:#666}',
    '#sp-sw2 .sw-grp{display:flex;align-items:center;gap:5px;min-width:0}',
    '#sp-sw2 .sw-tabs a[aria-current="true"]{background:#fff;color:#0e0e10;border-color:#fff;font-weight:600}',
    '#sp-sw2 .sw-ref{color:#a8a6a0;border-color:#26262b}',
    '#sp-sw2 .sw-theme{display:inline-flex;gap:0}',
    '#sp-sw2 .sw-theme button:first-child{border-right:0}',
    '#sp-sw2 .sw-theme button[aria-pressed="true"]{background:#2a2a32;color:#fff;border-color:#777;font-weight:600}',
    '#sp-sw2 .sw-choose{background:#fff!important;color:#0e0e10!important;border-color:#fff!important;font-weight:600}',
    '#sp-sw2 .sw-mob{display:none;align-items:center;gap:5px}',
    '#sp-sw2 .sw-pos{color:#fff;font-weight:600;padding:0 4px;font-size:12.5px}',
    '@media(max-width:1240px){#sp-sw2 .sw-tabs,#sp-sw2 .sw-ref{display:none}#sp-sw2 .sw-mob{display:flex}}',
    '@media(max-width:520px){#sp-sw2{padding:0 8px;font-size:12px}#sp-sw2 a,#sp-sw2 button{padding:5px 7px}}',
  ].join('');
  document.head.appendChild(style);

  var spacer = document.createElement('div');
  spacer.id = 'sp-p2-spacer';
  spacer.setAttribute('aria-hidden', 'true');

  var waHref = function () {
    var mode = getTheme() === 'dark' ? ' (dark mode)' : ' (light mode)';
    return 'https://wa.me/447378276560?text=' + encodeURIComponent("Hi, it's Steve. I like " + cur.label + mode + '.');
  };

  var bar = document.createElement('div');
  bar.id = 'sp-sw2';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Switch catalogue variation and theme');
  bar.innerHTML =
    '<div class="sw-grp">' +
      '<a href="../../index.html">&larr; All</a>' +
      '<a class="sw-ref" href="../../original/' + p1File + '" title="Your original site">Original</a>' +
      '<a class="sw-ref" href="../../live/5-the-catalogue/' + p1File + '" title="First version of #5">First #5</a>' +
      '<div class="sw-grp sw-tabs">' +
        ITEMS.map(function (it) {
          return '<a data-p2slug="' + it.slug + '" href="../' + it.slug + '/' + file + themeQs() + '" aria-current="' + (it.slug === currentSlug ? 'true' : 'false') + '">' + it.label + '</a>';
        }).join('') +
      '</div>' +
      '<div class="sw-mob">' +
        '<a data-p2slug="' + prev.slug + '" href="../' + prev.slug + '/' + file + themeQs() + '" aria-label="Previous">&lsaquo;</a>' +
        '<span class="sw-pos">' + cur.code + '</span>' +
        '<a data-p2slug="' + next.slug + '" href="../' + next.slug + '/' + file + themeQs() + '" aria-label="Next">&rsaquo;</a>' +
      '</div>' +
    '</div>' +
    '<div class="sw-grp">' +
      '<div class="sw-theme" role="group" aria-label="Page theme">' +
        '<button type="button" data-th="light">Light</button>' +
        '<button type="button" data-th="dark">Dark</button>' +
      '</div>' +
      '<a class="sw-choose" href="' + waHref() + '" target="_blank" rel="noopener">Choose ' + cur.code + '</a>' +
    '</div>';

  document.body.insertBefore(spacer, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);

  function syncThemeUI() {
    var t = getTheme();
    bar.querySelectorAll('.sw-theme button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-th') === t));
    });
    bar.querySelectorAll('a[data-p2slug]').forEach(function (a) {
      var s = a.getAttribute('data-p2slug');
      a.setAttribute('href', '../' + s + '/' + file + (t === 'dark' ? '?theme=dark' : ''));
    });
    var ch = bar.querySelector('.sw-choose');
    if (ch) ch.setAttribute('href', waHref());
  }

  bar.querySelectorAll('.sw-theme button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-th');
      document.documentElement.setAttribute('data-theme', t);
      try { sessionStorage.setItem('wk_p2_theme', t); } catch (e) {}
      try {
        var u = new URL(location.href);
        if (t === 'dark') u.searchParams.set('theme', 'dark');
        else u.searchParams.delete('theme');
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) {}
      syncThemeUI();
    });
  });

  syncThemeUI();
})();
