/**
 * 主题早初始化（theme-init.js）
 * 必须放在 <head> 最前、先于任何 <link rel=stylesheet> 引用。
 * 同步读取 localStorage 的 yhs_theme，立即给 <html> 设好 data-theme 与 theme-xxx class，
 * 保证 CSS 第一帧就用对主题，消除跨页面跳转「先闪纸色再跳到选中主题」的问题。
 * 通史站与史记站同处 yejinlei.github.io 一个 origin，共用一个键，主题可跨站延续。
 */
(function () {
  var KEY = 'yhs_theme';
  var OK = { star: 1, bronze: 1, bamboo: 1, ink: 1, paper: 1 };
  var t;
  try { t = localStorage.getItem(KEY); } catch (e) {}
  if (!t || !OK[t]) t = 'paper';           // 默认：宣纸古籍
  var d = document.documentElement;
  d.setAttribute('data-theme', t);
  d.classList.remove('theme-star', 'theme-bronze', 'theme-bamboo', 'theme-ink', 'theme-paper');
  d.classList.add('theme-' + t);
})();
