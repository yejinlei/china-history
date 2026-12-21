/* 中国通史本体论 · 页面渲染（数据与页面分离：只读 data/*.json，不内联数据） */
(function () {
  'use strict';

  function atYear(n) {
    return n < 0 ? '前' + (-n) + ' 年' : String(n) + ' 年';
  }

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function loadJSON(path) {
    return fetch(path, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' 载入失败（HTTP ' + r.status + '）');
      return r.json();
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function markActive() {
    var page = document.body.getAttribute('data-page');
    qa('.th-nav a').forEach(function (a) {
      if (a.getAttribute('data-nav') === page) a.classList.add('on');
    });
  }

  /* ── 门厅 ─────────────────────────────────────────── */
  function renderHome() {
    return Promise.all([loadJSON('data/timeline.json'), loadJSON('data/sites.json')]).then(function (res) {
      var timeline = res[0], sites = res[1];
      var eras = (timeline && timeline.eras) || [];
      var books = (sites && sites.books) || [];
      var subs = (sites && sites.sites) || [];
      var snapEras = eras.filter(function (e) { return e.snapshot; });

      var meta = timeline.meta || {};
      var heroS = q('#hero-span');
      if (heroS) heroS.textContent = (meta.span || '上古 — 民国') + ' · 二十四史与资治通鉴 · 时间与地理两轴';

      q('#era-note').textContent = eras.length + ' 个分期，其中 ' + snapEras.length + ' 期有疆域快照；点击任一期进入时空舆图对应年代。';
      q('#era-grid').innerHTML = eras.map(function (e) {
        var href = 'map.html?year=' + e.from;
        return '<a class="era-card' + (e.snapshot ? '' : ' plain') + '" href="' + href + '" title="' + esc(e.blurb) + '">' +
          '<span class="era-name">' + esc(e.title) + '</span>' +
          '<span class="era-span">' + atYear(e.from) + ' — ' + atYear(e.to) + '</span>' +
          '<span class="era-badge' + (e.snapshot ? '' : ' off') + '">' + (e.snapshot ? '有快照' : '无快照') + '</span>' +
          '</a>';
      }).join('');

      var zsBooks = books.filter(function (b) { return b.kind !== 'chronicle'; });
      var cnBooks = books.filter(function (b) { return b.kind === 'chronicle'; });
      q('#book-note').textContent = '共 ' + zsBooks.length + ' 部正史，其中 ' + zsBooks.filter(function (b) { return b.baihua; }).length + ' 部另有白话译本；另收编年通史《资治通鉴》。逐部阅读入口见「文献目录」。';
      q('#book-strip').innerHTML = zsBooks.map(function (b) {
        return '<a class="book-chip" href="sites.html#b' + b.no + '" title="' + esc(b.author + ' · ' + b.era) + '">' +
          '<b>' + b.no + '</b>' + esc(b.name) + (b.baihua ? '<i>白话</i>' : '') + '</a>';
      }).join('') + cnBooks.map(function (b) {
        return '<a class="book-chip cn" href="' + esc(b.url) + '" target="_blank" rel="noopener" title="' + esc(b.author + ' · ' + b.era) + '">' +
          '<b>鑑</b>' + esc(b.name) + '<i>编年</i></a>';
      }).join('');

      q('#sub-note').textContent = '各史书／朝代可单独建站：本站以注册表登记、以链接跳转，不复制子站正文与语料。';
      q('#sub-cards').innerHTML = subs.map(function (s) {
        return '<a class="card" href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
          '<h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p>' +
          '<div class="chips"><span class="chip hot">' + esc(s.status || '已上线') + '</span><span class="chip">' + esc(s.prefix || '') + '</span></div></a>';
      }).join('');
    });
  }

  /* ── 文献目录 ─────────────────────────────────────── */
  function bookUrl(dir, name) {
    if (!dir) return '';
    var root = 'https://yejinlei.github.io/china-history/';
    return root + encodeURIComponent(dir) + '/' + encodeURIComponent(name) + '.html';
  }

  function renderSites() {
    return loadJSON('data/sites.json').then(function (sites) {
      var books = (sites && sites.books) || [];
      var subs = (sites && sites.sites) || [];
      var meta = (sites && sites.meta) || {};
      q('#site-note').textContent = meta.note || '';

      var list = q('#book-list');
      var zsBooks = books.filter(function (b) { return b.kind !== 'chronicle'; });
      var cnBooks = books.filter(function (b) { return b.kind === 'chronicle'; });
      function paint(kw) {
        kw = (kw || '').trim();
        function hit(b) {
          return !kw || (b.name + '').indexOf(kw) >= 0 || (b.author + '').indexOf(kw) >= 0 || (b.era + '').indexOf(kw) >= 0;
        }
        var rows = zsBooks.filter(hit);
        var cnRows = cnBooks.filter(hit);
        q('#book-count').textContent = '正史 ' + rows.length + ' / ' + zsBooks.length + ' 部 · 白话 ' +
          zsBooks.filter(function (b) { return b.baihua; }).length + ' 部 · 编年 ' + cnRows.length + ' 部';
        list.innerHTML = rows.map(function (b) {
          return '<div class="book-row" id="b' + b.no + '">' +
            '<span class="bk-no">' + b.no + '</span>' +
            '<div class="bk-main"><h3 class="bk-name">' + esc(b.name) + '<span class="bk-vol">' + b.volumes + ' 卷</span></h3>' +
            '<p class="bk-meta">' + esc(b.author + ' · ' + b.era) + '</p>' +
            '<p class="bk-note">' + esc(b.note) + '</p></div>' +
            '<div class="bk-links">' +
            '<a class="bk-link" href="' + bookUrl(b.dir, b.name) + '" target="_blank" rel="noopener">原文</a>' +
            (b.baihua
              ? '<a class="bk-link baihua" href="' + bookUrl(b.baihua, b.name) + '" target="_blank" rel="noopener">白话</a>'
              : '<span class="bk-link off">无白话</span>') +
            '</div></div>';
        }).join('') + cnRows.map(function (b) {
          return '<div class="book-row bk-cn">' +
            '<span class="bk-no">鑑</span>' +
            '<div class="bk-main"><h3 class="bk-name">' + esc(b.name) + '<span class="bk-vol">' + b.volumes + ' 卷 · 编年通史</span></h3>' +
            '<p class="bk-meta">' + esc(b.author + ' · ' + b.era) + '</p>' +
            '<p class="bk-note">' + esc(b.note) + '</p></div>' +
            '<div class="bk-links">' +
            '<a class="bk-link baihua" href="' + esc(b.url) + '" target="_blank" rel="noopener">通鉴本体</a>' +
            '</div></div>';
        }).join('');
      }
      paint('');
      var input = q('#bk-q');
      if (input) input.addEventListener('input', function () { paint(input.value); });

      q('#sub-cards').innerHTML = subs.map(function (s) {
        var tag = s.kind === 'chronicle' ? '编年通史' : (s.status || '已上线');
        return '<a class="card' + (s.kind === 'chronicle' ? ' card-cn' : '') + '" href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
          '<h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p>' +
          '<div class="chips"><span class="chip hot">' + esc(tag) + '</span><span class="chip">' + esc(s.url.replace(/^https:\/\//, '')) + '</span></div></a>';
      }).join('');
    });
  }

  function boot() {
    markActive();
    var page = document.body.getAttribute('data-page');
    var task = page === 'sites' ? renderSites() : renderHome();
    task.catch(function (e) {
      var box = q('#th-error');
      if (box) { box.textContent = String((e && e.message) || e); box.classList.add('on'); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
