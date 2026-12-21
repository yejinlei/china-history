/* 总站统一顶栏注入器：插入总站导航并隐藏本子站 Vue 顶栏 */
(function(){
  var BOOKS=[["shiji", "史记", 1], ["hanshu", "汉书", 2], ["houhanshu", "后汉书", 3], ["sanguozhi", "三国志", 4], ["jinshu", "晋书", 5], ["songshu", "宋书", 6], ["nanqishu", "南齐书", 7], ["liangshu", "梁书", 8], ["chenshu", "陈书", 9], ["weishu", "魏书", 10], ["beiqishu", "北齐书", 11], ["zhoushu", "周书", 12], ["suishu", "隋书", 13], ["nanshi", "南史", 14], ["beishi", "北史", 15], ["jiutangshu", "旧唐书", 16], ["xintangshu", "新唐书", 17], ["jiuwudaishi", "旧五代史", 18], ["xinwudaishi", "新五代史", 19], ["songshi", "宋史", 20], ["liaoshi", "辽史", 21], ["jinshi", "金史", 22], ["yuanshi", "元史", 23], ["mingshi", "明史", 24]];
  var ZIZHI="https://yejinlei.github.io/history/pages/zizhitongjian.html", ZONGGANG="https://yejinlei.github.io/history/", GITHUB="https://github.com/yejinlei/china-history";
  function cur(){var m=location.pathname.match(/books\/([^/]+)\//);return m?m[1]:"";}
  function esc(s){return s;}
  function build(){
    if(document.getElementById('tn-header'))return;
    var c=cur();
    var rows=BOOKS.map(function(b){
      var cls=b[0]===c?' class="tn-current"':'';
      return '<a href="../'+b[0]+'/corpus.html"'+cls+'><b>'+b[2]+'</b>'+b[1]+'</a>';
    }).join('');
    var html=
    '<header id="tn-header">'+
      '<a class="tn-brand" href="../../index.html" title="回到门厅"><span class="tn-seal">中国通史</span>'+
      '<span class="tn-sub">本体论 · 上古 → 民国</span></a>'+
      '<nav class="tn-nav">'+
        '<a href="../../index.html">门厅</a>'+
        '<a href="../../map.html">时空舆图</a>'+
        '<a href="../../ontology.html">本体库</a>'+
        '<a href="../../sites.html">文献目录</a>'+
        '<div class="tn-drop">'+
          '<a class="tn-parent tn-on" href="../../history.html" aria-haspopup="true">正史·通鉴 &#9662;</a>'+
          '<div class="tn-menu">'+
            '<span class="tn-group">二十四史 · 版本阅读</span>'+rows+
            '<span class="tn-group tn-group2">编年通史</span>'+
            '<a class="tn-special" href="'+ZIZHI+'" target="_blank" rel="noopener"><b>鑑</b>资治通鉴<span class="tn-tag">胡三省注</span></a>'+
          '</div>'+
        '</div>'+
        '<a href="'+ZONGGANG+'" target="_blank" rel="noopener">本体总纲</a>'+
        '<a href="'+GITHUB+'" target="_blank" rel="noopener">GitHub</a>'+
      '</nav>'+
    '</header>';
    document.body.insertAdjacentHTML('afterbegin',html);
  }
  function relocateSwitcher(){
    var nav=document.querySelector('#tn-header .tn-nav');
    var sw=document.getElementById('themeSwitcher');
    if(nav&&sw&&sw.parentElement!==nav){nav.appendChild(sw);}
  }
  function hideVueNav(){
    var n=document.querySelector('#app > nav.topnav');
    if(n){n.style.setProperty('display','none','important');return true;}
    return false;
  }
  function start(){
    build();
    hideVueNav();
    relocateSwitcher();
    // 子站 theme-switch.js 可能稍后才挂出风格按钮，轮询迁移到新顶栏
    var tries=0;
    var timer=setInterval(function(){
      tries++;
      hideVueNav(); relocateSwitcher();
      if(tries>24) clearInterval(timer);
    },250);
    var mo=new MutationObserver(function(){ hideVueNav(); relocateSwitcher(); });
    mo.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect();clearInterval(timer);},8000);
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',start);}
  else{start();}
})();
