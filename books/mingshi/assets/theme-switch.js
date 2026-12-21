/**
 * 多主题切换系统（中国通史本体论 / 《史记》深度本体论 通用）
 * 五套风格：star 星象罗盘 / bronze 青铜吉金 / bamboo 竹简汉简 / ink 水墨山水 / paper 宣纸古籍（默认）
 *
 * 持久化三层防线（解决「切页跳回老主题」）：
 *   1) theme-init.js：每个页面 <head> 首行、所有 CSS 之前同步执行，第一帧 data-theme 就正确；
 *   2) 本文件立即 apply(get())：DOM 渲染阶段主题即一致；
 *   3) MutationObserver + storage 事件 + pageshow：兜底防覆盖、跨标签页同步、往返缓存恢复。
 * 通史站与史记站同 origin，共用 localStorage 键 yhs_theme，主题跨站延续。
 */
(function () {
  var THEMES = [
    { id: 'star',   name: '星象罗盘', icon: '✦', desc: '深空蓝 · 星图分野' },
    { id: 'bronze', name: '青铜吉金', icon: '鼎', desc: '玄黑金 · 商周铜器' },
    { id: 'bamboo', name: '竹简汉简', icon: '⺮', desc: '青竹墨 · 汉简书风' },
    { id: 'ink',    name: '水墨山水', icon: '☁', desc: '素白淡墨 · 文人写意' },
    { id: 'paper',  name: '宣纸古籍', icon: '卷', desc: '米黄朱红 · 今本注疏' }
  ];
  var KEY = 'yhs_theme';
  var VALID = { star: 1, bronze: 1, bamboo: 1, ink: 1, paper: 1 };
  var COLOR = { star: '#0a1628', bronze: '#0a0a08', bamboo: '#1f2a1e', ink: '#f5f2ea', paper: '#f3eee4' };

  function sanitize(t) { return (t && VALID[t]) ? t : 'paper'; }
  function get() { try { return sanitize(localStorage.getItem(KEY)); } catch (e) { return 'paper'; } }

  function apply(t) {
    t = sanitize(t);
    var d = document.documentElement;
    if (d.getAttribute('data-theme') === t && d.classList.contains('theme-' + t)) { updateBtn(); return; }
    d.setAttribute('data-theme', t);
    d.classList.remove('theme-star', 'theme-bronze', 'theme-bamboo', 'theme-ink', 'theme-paper');
    d.classList.add('theme-' + t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', COLOR[t] || COLOR.paper);
    updateBtn();
  }

  function set(t, opts) {
    t = sanitize(t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
    apply(t);
    if (!opts || !opts.silent) {
      try { window.dispatchEvent(new CustomEvent('yhs:themechange', { detail: { theme: t } })); } catch (e) {}
    }
  }

  function host() {
    return document.getElementById('themeHost')
      || document.querySelector('.theme-host')
      || document.querySelector('.control-strip')
      || document.querySelector('.th-nav')
      || document.querySelector('.topnav-links')
      || document.querySelector('.topnav-inner')
      || document.querySelector('nav')
      || document.querySelector('header')
      || document.body;
  }

  function injectSwitcher() {
    if (document.getElementById('themeSwitcher')) { updateBtn(); return true; }
    var h = host();
    if (!h) return false;

    var wrap = document.createElement('div');
    wrap.id = 'themeSwitcher';
    wrap.className = 'theme-switcher';
    wrap.innerHTML =
      '<button type="button" class="theme-toggle" id="themeToggleBtn" title="切换界面风格" aria-haspopup="true" aria-expanded="false">' +
      '<span class="theme-ico" aria-hidden="true">✦</span><span class="theme-name">纸</span></button>' +
      '<div class="theme-panel" id="themePanel" role="menu" aria-label="界面风格"></div>';
    if (h === document.body) { wrap.classList.add('theme-switcher-floating'); }

    var panel = wrap.querySelector('#themePanel');
    THEMES.forEach(function (t) {
      var i = document.createElement('button');
      i.type = 'button';
      i.className = 'theme-item';
      i.setAttribute('role', 'menuitemradio');
      i.dataset.theme = t.id;
      i.innerHTML = '<span class="ti-ico" aria-hidden="true">' + t.icon + '</span>' +
        '<span class="ti-main"><span class="ti-name">' + t.name + '</span><span class="ti-desc">' + t.desc + '</span></span>' +
        '<span class="ti-swatch" aria-hidden="true"><i style="background:var(--t-zhu)"></i><i style="background:var(--t-gold)"></i><i style="background:var(--t-ink)"></i></span>';
      i.addEventListener('click', function () { set(t.id); panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
      panel.appendChild(i);
    });

    var btn = wrap.querySelector('#themeToggleBtn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });

    h.appendChild(wrap);
    updateBtn();
    return true;
  }

  function updateBtn() {
    var cur = get();
    var meta = THEMES.filter(function (t) { return t.id === cur; })[0] || THEMES[0];
    var btn = document.getElementById('themeToggleBtn');
    if (btn) {
      var ic = btn.querySelector('.theme-ico');
      var nm = btn.querySelector('.theme-name');
      if (ic) ic.textContent = meta.icon;
      if (nm) nm.textContent = meta.name;
    }
    var items = document.querySelectorAll('.theme-item');
    for (var i = 0; i < items.length; i++) {
      var on = items[i].dataset.theme === cur;
      items[i].classList.toggle('active', on);
      items[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  // —— 立即应用（theme-init.js 已在 <head> 做过一次，这里是二次保险）——
  apply(get());

  function boot() {
    if (!injectSwitcher()) {
      // 宿主可能稍后才由脚本/前端框架挂出（如史记载入后的 Vite 应用顶栏），短时轮询补挂。
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        if (injectSwitcher() || tries > 20) clearInterval(timer);
      }, 250);
      try {
        var mo = new MutationObserver(function () {
          if (injectSwitcher()) mo.disconnect();
        });
        mo.observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // —— 兜底 1：防止其他脚本误改 data-theme ——
  try {
    var guard = new MutationObserver(function () {
      var want = get();
      if (document.documentElement.getAttribute('data-theme') !== want) apply(want);
    });
    guard.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  } catch (e) {}

  // —— 兜底 2：跨标签页同步 ——
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(sanitize(e.newValue)); });

  // —— 兜底 3：往返缓存恢复 ——
  window.addEventListener('pageshow', function () { apply(get()); });

  window.YHS_Theme = { get: get, set: set, apply: apply, THEMES: THEMES, injectSwitcher: injectSwitcher };
})();
