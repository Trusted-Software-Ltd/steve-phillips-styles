// Slim floating top bar for navigating between the Selector, the Original mirror, and Variations 1-5
// while staying on the exact same page (e.g. history.html -> history.html) and carrying ?brand=.
(function () {
  if (window.self !== window.top) return; // stay hidden if ever framed
  if (new URLSearchParams(location.search).get('noswitch') === '1') return;
  var path = location.pathname;
  var file = (path.split('/').pop() || 'index.html');
  if (!/\.html$/i.test(file)) file = 'index.html';

  var inOriginal = /\/original\//.test(path);
  var liveMatch = path.match(/\/(?:live|prototypes)\/([^/]+)\//);
  var currentSlug = inOriginal ? 'original' : (liveMatch ? liveMatch[1] : null);
  if (!currentSlug) return;

  var isProtos = /\/prototypes\//.test(path);
  var homeHref = isProtos ? '../../picker/index.html' : (inOriginal ? '../index.html' : '../../index.html');
  var siteBase = function (slug) {
    if (slug === 'original') {
      return isProtos ? '../../picker/original/' : (inOriginal ? './' : '../../original/');
    }
    if (isProtos) return '../' + slug + '/';
    return inOriginal ? '../live/' + slug + '/' : '../' + slug + '/';
  };

  var ITEMS = [
    { slug: 'original', short: 'Original', label: 'Original site', n: 0 },
    { slug: '1-restored', short: '1', label: '1. Restored', n: 1 },
    { slug: '2-opened-up', short: '2', label: '2. Opened up', n: 2 },
    { slug: '3-whats-the-word', short: '3', label: "3. What's the word", n: 3 },
    { slug: '4-the-album', short: '4', label: '4. The album', n: 4 },
    { slug: '5-the-catalogue', short: '5', label: '5. The catalogue', n: 5 },
  ];

  var idx = ITEMS.findIndex(function (x) { return x.slug === currentSlug; });
  if (idx < 0) return;
  var cur = ITEMS[idx];
  var prev = ITEMS[(idx - 1 + ITEMS.length) % ITEMS.length];
  var next = ITEMS[(idx + 1) % ITEMS.length];

  var getBrand = function () {
    return document.documentElement.getAttribute('data-brand') || new URLSearchParams(location.search).get('brand') || 'wickedkit';
  };
  var qs = function (slug) {
    if (slug === 'original') return '';
    return '?brand=' + getBrand();
  };

  var style = document.createElement('style');
  style.textContent = [
    'html{scroll-padding-top:46px}',
    'body{padding-top:calc(var(--sw-pad-top,0px) + 42px)!important}',
    '#sp-sw{position:fixed;top:0;left:0;right:0;z-index:2147483000;height:42px;background:#0d0d0f;color:#e8e6e1;border-bottom:1px solid #2b2b30;font:13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px}',
    '#sp-sw *{box-sizing:border-box}',
    '#sp-sw a,#sp-sw button{font:inherit;color:#d6d4cf;text-decoration:none;background:transparent;border:1px solid #2e2e34;padding:6px 9px;cursor:pointer;white-space:nowrap;line-height:1}',
    '#sp-sw a:hover,#sp-sw button:hover{color:#fff;border-color:#666}',
    '#sp-sw .sw-grp{display:flex;align-items:center;gap:5px;min-width:0}',
    '#sp-sw .sw-tabs a[aria-current="true"]{background:#fff;color:#0d0d0f;border-color:#fff;font-weight:600}',
    '#sp-sw .sw-brand button[aria-pressed="true"]{background:#26262c;color:#fff;border-color:#777;font-weight:600}',
    '#sp-sw .sw-choose{background:#fff!important;color:#0d0d0f!important;border-color:#fff!important;font-weight:600}',
    '#sp-sw .sw-mob{display:none;align-items:center;gap:5px}',
    '#sp-sw .sw-pos{color:#fff;font-weight:600;padding:0 4px;font-size:12.5px}',
    '@media(max-width:1080px){#sp-sw .sw-tabs,#sp-sw .sw-brand-lbl{display:none}#sp-sw .sw-mob{display:flex}}',
    '@media(max-width:520px){#sp-sw{padding:0 8px;font-size:12px}#sp-sw a,#sp-sw button{padding:5px 7px}#sp-sw .sw-brand{display:none}}',
  ].join('');
  document.head.appendChild(style);

  var cs = getComputedStyle(document.body);
  var existingTop = parseFloat(cs.paddingTop) || 0;
  document.documentElement.style.setProperty('--sw-pad-top', existingTop + 'px');

  var bar = document.createElement('div');
  bar.id = 'sp-sw';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Switch website style');

  var waHref = cur.n > 0
    ? 'https://wa.me/447378276560?text=' + encodeURIComponent("Hi, it's Steve. I like " + cur.label + '.')
    : 'https://wa.me/447378276560?text=' + encodeURIComponent("Hi, it's Steve. Looking at the options now.");

  bar.innerHTML =
    '<div class="sw-grp">' +
      '<a class="sw-all" href="' + homeHref + '">&larr; All</a>' +
      '<div class="sw-grp sw-tabs">' +
        ITEMS.map(function (it) {
          return '<a data-slug="' + it.slug + '" href="' + siteBase(it.slug) + file + qs(it.slug) + '" aria-current="' + (it.slug === currentSlug ? 'true' : 'false') + '" title="' + it.label + '">' + (it.n === 0 ? 'Original' : it.label) + '</a>';
        }).join('') +
      '</div>' +
      '<div class="sw-mob">' +
        '<a data-slug="' + prev.slug + '" href="' + siteBase(prev.slug) + file + qs(prev.slug) + '" aria-label="Previous style">&lsaquo;</a>' +
        '<span class="sw-pos">' + (cur.n === 0 ? 'Original' : cur.n + ' of 5') + '</span>' +
        '<a data-slug="' + next.slug + '" href="' + siteBase(next.slug) + file + qs(next.slug) + '" aria-label="Next style">&rsaquo;</a>' +
      '</div>' +
    '</div>' +
    '<div class="sw-grp">' +
      (inOriginal ? '' :
        '<div class="sw-grp sw-brand">' +
          '<span class="sw-brand-lbl" style="color:#8f8d87;font-size:12px">Name:</span>' +
          '<button type="button" data-b="wickedkit">Wicked Kit</button>' +
          '<button type="button" data-b="steve">Steve Phillips</button>' +
        '</div>') +
      '<a class="sw-choose" href="' + waHref + '" target="_blank" rel="noopener">' + (cur.n > 0 ? 'Choose ' + cur.n : 'Message us') + '</a>' +
    '</div>';

  document.body.insertBefore(bar, document.body.firstChild);

  function syncBrandButtons() {
    var b = getBrand();
    bar.querySelectorAll('.sw-brand button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-b') === b));
    });
    bar.querySelectorAll('a[data-slug]').forEach(function (a) {
      var s = a.getAttribute('data-slug');
      a.setAttribute('href', siteBase(s) + file + (s === 'original' ? '' : '?brand=' + b));
    });
  }

  bar.querySelectorAll('.sw-brand button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var b = btn.getAttribute('data-b');
      if (typeof window.__setBrand === 'function') window.__setBrand(b);
      else document.documentElement.setAttribute('data-brand', b);
      syncBrandButtons();
    });
  });
  syncBrandButtons();
})();
