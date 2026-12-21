/* ============================================================
 * 《史记》深度本体论 · 前端渲染（app.js v0.2）
 * 四页：home（导论·总览）/ chapters（篇目·五体）
 *       entities（实体·索引：人物·事件·战役·地理·世系·跨史对照）
 *       ontology（本体架构）
 * 数据来自 SHIJI_DATA、SHIJI_ONTOLOGY、SHIJI_FIGURES_1/2/3、SHIJI_EVENTS。
 * ============================================================ */

const SHIJI_APP = (function () {

  const BODY_LABEL = { benji: '本纪', biao: '表', shu: '书', shijia: '世家', liezhuan: '列传' };
  const BODY_ORDER = ['benji', 'biao', 'shu', 'shijia', 'liezhuan'];
  const BODY_COLOR = {
    benji: '#a33333', biao: '#7a6a4f', shu: '#0f6b52',
    shijia: '#1d4ed8', liezhuan: '#7c2d12'
  };
  const BOOK_LABEL = { sj: '史记', hs: '汉书', hhs: '后汉书', sgz: '三国志' };

  /* ---- 词表标签 ---- */
  function termLabels(name) {
    const o = {};
    try {
      (SHIJI_ONTOLOGY.vocabularies[name].terms || []).forEach(t => { o[t.id] = t.label; });
    } catch (e) { /* 词表缺失时退化为 id */ }
    return o;
  }
  const ROLE_LABEL = termLabels('roleCategory');
  const KIND_LABEL = termLabels('eventKind');
  const REL_LABEL = termLabels('relationType');

  /* ---- 实体集合（数据文件缺省时退化为空） ---- */
  let FIG = (typeof SHIJI_FIGURES_1 !== 'undefined' ? SHIJI_FIGURES_1 : [])
    .concat(typeof SHIJI_FIGURES_2 !== 'undefined' ? SHIJI_FIGURES_2 : [])
    .concat(typeof SHIJI_FIGURES_3 !== 'undefined' ? SHIJI_FIGURES_3 : []);
  let EV = (typeof SHIJI_EVENTS !== 'undefined' ? SHIJI_EVENTS
    : { events: [], battles: [], places: [], lineages: [], crossBookMap: [] });

  /* 系列命名空间（跨史聚合依据），随 JSON 一并加载，此处给缺省 */
  let SERIES = { keyPrefixes: [], overlap: {}, aggregators: {} };
  let ATLAS = null, PLACES = null, NAMES = null;

  function buildIdx() {
    return {
      fig: new Map(FIG.map(x => [x.id, x])),
      ev: new Map(EV.events.map(x => [x.id, x])),
      bt: new Map(EV.battles.map(x => [x.id, x])),
      pl: new Map(EV.places.map(x => [x.id, x])),
      ln: new Map(EV.lineages.map(x => [x.id, x])),
      ch: new Map(SHIJI_DATA.chapters.map(x => [x.id, x]))
    };
  }
  let IDX = buildIdx();

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function volText(ch) { return '卷' + ch.volume; }

  /* ========================= 首页 · 导论 ========================= */
  function renderHome() {
    const d = SHIJI_DATA, o = SHIJI_ONTOLOGY;
    const edCards = d.editions.filter(e => e.role === '底本' || e.role === '底本来源' || e.role === '参校本' || e.role === '注疏参考' || e.role === '今注参考')
      .map(e => `
      <div class="card">
        <h3>${esc(e.name)}${e.role === '底本' ? ' <span class="sj-tag sj-tag-base">底本</span>' : ''}</h3>
        <p>${esc(e.publisher || e.author || '')}${e.year ? ' · ' + e.year : ''}</p>
        <p>${esc(e.note || '')}</p>
        ${e.features ? '<p class="sj-feat">' + e.features.map(f => '<span class="sj-chip">' + esc(f) + '</span>').join('') + '</p>' : ''}
      </div>`).join('');

    const bodyStats = BODY_ORDER.map(b => {
      const n = d.stats.byBody[b], pct = Math.round(n / d.stats.totalChapters * 100);
      return `<div class="stat-row">
        <span class="stat-label">${BODY_LABEL[b]}</span>
        <span class="stat-track"><span class="stat-bar" style="width:${pct}%;background:${BODY_COLOR[b]}"></span></span>
        <span class="stat-value">${n} 篇</span>
      </div>`;
    }).join('');

    el('main-content').innerHTML = `
      <section class="sj-hero">
        <h1 class="sj-hero-title">《史记》深度本体论</h1>
        <p class="sj-hero-sub">Records of the Grand Historian · Deep Ontology</p>
        <p class="sj-hero-desc">${esc(o.meta.scope)}</p>
        <div class="sj-hero-meta">
          <span class="sj-meta-item"><b>4</b> 轴 × <b>7</b> 层正交本体</span>
          <span class="sj-meta-item"><b>${d.stats.totalChapters}</b> 篇 · <b>${d.stats.totalVolumes}</b> 卷</span>
          <span class="sj-meta-item"><b>${FIG.length}</b> 位人物 · <b>${EV.events.length}</b> 事件</span>
          <span class="sj-meta-item">三家注 · <b>${d.stats.editions}</b> 种版本</span>
          <span class="sj-meta-item">系列：${esc(o.series.title)}</span>
        </div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">五体结构</h2>
        <p class="sj-note">《史记》立纪传体之规模，以本纪、表、书、世家、列传五体统摄全书一百三十篇。</p>
        <div class="sj-body-grid">
          ${BODY_ORDER.map(b => {
            const body = d.bodies.find(x => x.id === b);
            return `<div class="sj-body-card" style="border-top-color:${BODY_COLOR[b]}">
              <div class="sj-body-name">${BODY_LABEL[b]} <span class="sj-body-count">${body.count} 篇</span></div>
              <div class="sj-body-range">${esc(body.volumeRange)}</div>
              <div class="sj-body-desc">${esc(body.desc)}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="sj-stats">${bodyStats}</div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">版本体系</h2>
        <p class="sj-note">以中华书局点校本《史记》修订本（2014）为底本，广校宋刻至清刻诸本及日本古钞、敦煌写本；三家注合刊。</p>
        <div class="card-grid">${edCards}</div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">本站结构</h2>
        <div class="card-grid">
          <a class="card sj-navcard" href="chapters.html">
            <h3>篇目 · 五体</h3>
            <p>按本纪 / 表 / 书 / 世家 / 列传分类浏览一百三十篇，含卷次、提要、主要人物。</p>
          </a>
          <a class="card sj-navcard" href="entities.html">
            <h3>实体 · 索引</h3>
            <p>${FIG.length} 位人物、${EV.events.length} 起事件、${EV.battles.length} 场战役，兼及地理、世系与跨史书对照；附力导向关系图谱。</p>
          </a>
          <a class="card sj-navcard" href="atlas.html">
            <h3>时空地图</h3>
            <p>时间轴与地理坐标两轴定位全部实体，底图随时代切换；人物、事件、战役各自落到现代经纬度。</p>
          </a>
          <a class="card sj-navcard" href="corpus.html">
            <h3>版本阅读</h3>
            <p>一百三十篇逐篇阅读，顶部分层开关条四层：正文四态·繁简白话对照、三家注按家切换、序例七篇入口、影印与考订资料索引。</p>
          </a>
          <a class="card sj-navcard" href="ontology.html">
            <h3>本体架构</h3>
            <p>6 轴 × 7 层正交本体：版本注疏、篇章体例、人物谱系、时代典制、时间、地理六轴与七层抽象阶梯。</p>
          </a>
          <a class="card sj-navcard" href="themes.html">
            <h3>主题研究</h3>
            <p>天人之际、通古今之变等八个思想史议题，据本文与三家注立说；附人物群像、十七役编年与世系结构。</p>
          </a>
          <a class="card sj-navcard" href="series.html">
            <h3>系列串联</h3>
            <p>二十四史统一命名空间与跨史统一键；本书实体已落锚点，四史同指即自动挂接成图。</p>
          </a>
        </div>
      </section>`;
  }

  /* ========================= 篇目 · 五体 ========================= */
  let chapterFilter = 'all';

  function renderChapters() {
    const d = SHIJI_DATA;
    const list = d.chapters.filter(c => chapterFilter === 'all' || c.body === chapterFilter);

    const tabs = [['all', '全部 ' + d.stats.totalChapters]]
      .concat(BODY_ORDER.map(b => [b, BODY_LABEL[b] + ' ' + d.stats.byBody[b]]))
      .map(([k, t]) => `<div class="subtab${chapterFilter === k ? ' active' : ''}" data-f="${k}">${t}</div>`).join('');

    const cards = list.map(c => `
      <div class="ov-card ov-chapter" data-ch="${c.id}">
        <div class="ov-head">
          <span class="ov-no">${volText(c)}</span>
          <span class="ov-kind" style="color:${BODY_COLOR[c.body]};border-color:${BODY_COLOR[c.body]}">${BODY_LABEL[c.body]}</span>
          <span class="ov-title">${esc(c.title)}</span>
          <span class="sj-scope">${esc(c.scope || '')}</span>
        </div>
        <div class="ov-brief">${esc(c.brief)}</div>
        ${c.figures && c.figures.length ? '<div class="ov-chips"><span class="ov-capt">主要人物</span>' +
          c.figures.map(f => '<span class="ov-chip">' + esc(f) + '</span>').join('') + '</div>' : ''}
        <div class="ov-foot"><a class="ov-read" href="corpus.html#ed=baiwen&c=${c.id}&s=t">对读正文 →</a></div>
      </div>`).join('');

    el('main-content').innerHTML = `
      <section class="sj-block">
        <h2 class="ink-title">篇目 · 五体</h2>
        <p class="sj-note">共 ${d.stats.totalChapters} 篇 · 当前显示 <b>${list.length}</b> 篇 · <a href="corpus.html" style="color:#a33333;text-decoration:underline">前往语料库逐篇对读全文 →</a></p>
        <div class="subtabs" id="sj-tabs">${tabs}</div>
        <div class="ov-list">${cards}</div>
      </section>`;

    el('sj-tabs').addEventListener('click', function (e) {
      const t = e.target.closest('.subtab');
      if (!t) return;
      chapterFilter = t.dataset.f;
      renderChapters();
    });
  }

  /* ========================= 实体 · 索引 ========================= */
  const ENT_TABS = [
    ['figure', '人物'], ['graph', '关系图谱'], ['event', '事件'], ['battle', '战役'],
    ['place', '地理'], ['lineage', '世系'], ['crossbook', '跨史对照']
  ];
  let entTab = 'figure';
  let figQuery = '';
  let entBound = false;

  function roleTag(role) {
    const label = ROLE_LABEL[role] || role || '其他';
    return `<span class="ec-kind ec-kind-person">${esc(label)}</span>`;
  }

  function figureCard(f) {
    return `<div class="ov-card sj-click" data-fig="${f.id}">
      <div class="ov-head">
        <span class="ov-no">${f.id}</span>
        ${roleTag(f.role)}
        <span class="ov-title">${esc(f.name)}</span>
        <span class="sj-scope">${esc(f.era || '')}</span>
      </div>
      <div class="ov-brief">${esc([f.title, f.style ? '字' + f.style : '', (f.birth || '?') + '—' + (f.death || '?'), f.nativePlace].filter(Boolean).join(' · '))}</div>
      <div class="ov-chips"><span class="ov-capt">出处</span>${(f.chapters || []).map(c => `<span class="ov-chip">${esc(chapterTitle(c.id))}</span>`).join('')}</div>
    </div>`;
  }

  function chapterTitle(id) {
    const c = IDX.ch.get(id);
    return c ? c.title : id;
  }

  function eventCard(e) {
    const ps = (e.persons || []).map(p => IDX.fig.get(p) ? IDX.fig.get(p).name : p);
    return `<div class="ov-card sj-click" data-ev="${e.id}">
      <div class="ov-head">
        <span class="ov-no">${esc(e.year)}</span>
        <span class="ec-kind ec-kind-event">${esc(KIND_LABEL[e.kind] || e.kind)}</span>
        <span class="ov-title">${esc(e.name)}</span>
        <span class="sj-scope">${esc(e.era || '')}</span>
      </div>
      <div class="ov-brief">${esc(e.note || '')}</div>
      <div class="ov-chips"><span class="ov-capt">人物</span>${ps.slice(0, 6).map(n => `<span class="ov-chip">${esc(n)}</span>`).join('')}${ps.length > 6 ? `<span class="ov-capt">等 ${ps.length} 人</span>` : ''}</div>
    </div>`;
  }

  function battleCard(b) {
    const place = IDX.pl.get(b.place);
    const sideText = (b.sides || []).map(s => esc(s.side) + '（' + (s.persons || []).map(p => IDX.fig.get(p) ? IDX.fig.get(p).name : p).join('、') + '）').join(' 对 ');
    return `<div class="ov-card">
      <div class="ov-head">
        <span class="ov-no">${esc(b.year)}</span>
        <span class="ec-kind ec-kind-event">战役</span>
        <span class="ov-title">${esc(b.name)}</span>
        <span class="sj-scope">${esc(place ? place.name : '')}</span>
      </div>
      <div class="ov-brief">${sideText}</div>
      <div class="ov-brief">结果：${esc(b.result)}。${esc(b.note || '')}</div>
      <div class="ov-chips"><span class="ov-capt">出处</span>${(b.chapters || []).map(c => `<span class="ov-chip">${esc(chapterTitle(c))}</span>`).join('')}</div>
    </div>`;
  }

  function placeCard(g) {
    return `<div class="ov-card">
      <div class="ov-head">
        <span class="ov-no">${g.id}</span>
        <span class="ec-kind ec-kind-place">${esc(g.level || '地')}</span>
        <span class="ov-title">${esc(g.name)}</span>
        ${g.capitalOf ? `<span class="sj-scope">${esc(g.capitalOf)} 都</span>` : ''}
      </div>
      <div class="ov-brief">今地：${esc(g.modernName || '待考')}。${esc(g.note || '')}</div>
    </div>`;
  }

  function lineageCard(l) {
    const anc = IDX.fig.get(l.ancestor);
    return `<div class="ov-card">
      <div class="ov-head">
        <span class="ov-no">${l.id}</span>
        <span class="ec-kind ec-kind-person">${esc(l.polity || '世系')}</span>
        <span class="ov-title">${esc(l.name)}</span>
        <span class="sj-scope">始祖 ${esc(anc ? anc.name : l.ancestor)}</span>
      </div>
      <div class="ov-brief">${esc(l.note || '')}</div>
      <div class="ov-chips"><span class="ov-capt">成员 ${(l.members || []).length} 人</span>${(l.members || []).map(m => { const x = IDX.fig.get(m); return `<span class="ov-chip sj-click" data-fig="${m}">${esc(x ? x.name : m)}</span>`; }).join('')}</div>
    </div>`;
  }

  function renderEntities() {
    stopNet();
    const tabs = ENT_TABS.map(([k, t]) => {
      const n = k === 'figure' ? FIG.length : k === 'event' ? EV.events.length : k === 'battle' ? EV.battles.length : k === 'place' ? EV.places.length : k === 'lineage' ? EV.lineages.length : k === 'graph' ? FIG.length : EV.crossBookMap.length;
      return `<div class="subtab${entTab === k ? ' active' : ''}" data-t="${k}">${t} ${n}</div>`;
    }).join('');

    let body = '';
    let bar = '';

    if (entTab === 'figure') {
      const q = figQuery.trim();
      const list = FIG.filter(f => !q || f.name.indexOf(q) >= 0 || (f.alias || []).some(a => a.indexOf(q) >= 0) || (f.style || '').indexOf(q) >= 0);
      bar = `<div class="sj-ef-bar">
        <input class="sj-input" id="sj-fig-search" placeholder="搜人物名 / 字 / 别名，如：项羽、孔丘" value="${esc(q)}">
        <span class="sj-count">共 ${list.length} / ${FIG.length} 位</span>
      </div>`;
      body = namePanel() + `<div class="sj-grid">${list.map(figureCard).join('')}</div>`;
    } else if (entTab === 'event') {
      bar = `<div class="sj-ef-bar"><span class="sj-count">共 ${EV.events.length} 起 · 依纪年先后排列</span></div>`;
      body = `<div class="sj-grid">${EV.events.map(eventCard).join('')}</div>`;
    } else if (entTab === 'battle') {
      bar = `<div class="sj-ef-bar"><span class="sj-count">共 ${EV.battles.length} 场</span></div>`;
      body = `<div class="sj-grid">${EV.battles.map(battleCard).join('')}</div>`;
    } else if (entTab === 'place') {
      bar = `<div class="sj-ef-bar"><span class="sj-count">共 ${EV.places.length} 处</span></div>`;
      body = `<div class="sj-grid">${EV.places.map(placeCard).join('')}</div>`;
    } else if (entTab === 'lineage') {
      bar = `<div class="sj-ef-bar"><span class="sj-count">共 ${EV.lineages.length} 系</span></div>`;
      body = `<div class="sj-grid">${EV.lineages.map(lineageCard).join('')}</div>`;
    } else if (entTab === 'graph') {
      const net = relNetData();
      bar = `<div class="sj-ef-bar"><span class="sj-count">${net.nodes.length} 节点 · ${net.links.length} 条关系边</span></div>`;
      body = `<div class="sj-net-wrap">
        <canvas id="sj-relnet" class="relnet-chart"></canvas>
        <div id="sj-net-tip" class="sj-net-tip"><span class="sj-dim">悬停节点查看；点击节点打开档案卡。连线：红=亲缘，蓝=事功。</span></div>
        <div class="sj-net-legend">${Object.keys(GROUP_COLOR).map(k => `<span class="sj-net-key"><i style="background:${GROUP_COLOR[k]}"></i>${esc(ROLE_LABEL[k] || k)}</span>`).join('')}</div>
      </div>`;
    } else {
      const rows = EV.crossBookMap.map(m => `
        <tr>
          <td><b>${esc(m.sjTitle)}</b><br><span class="sj-dim">${esc(m.sjChapter)}</span></td>
          <td>${(m.counterparts || []).map(c => `<span class="sj-chip">${esc(BOOK_LABEL[c.bookCode] || c.bookCode)}·${esc(c.title)}</span>`).join('') || '<span class="sj-dim">他书无对应篇目</span>'}</td>
          <td>${esc(m.note || '')}</td>
        </tr>`).join('');
      bar = `<div class="sj-ef-bar"><span class="sj-count">以《史记》篇目为纲，列出其在《汉书》等书中的对应篇目</span></div>`;
      body = `<table class="sj-table"><thead><tr><th>《史记》篇目</th><th>他书对应</th><th>说明</th></tr></thead><tbody>${rows}</tbody></table>`;
    }

    el('main-content').innerHTML = `
      <section class="sj-block">
        <h2 class="ink-title">实体 · 索引</h2>
        <p class="sj-note">以 ${FIG.length} 位人物、${EV.events.length} 起事件、${EV.battles.length} 场战役、${EV.places.length} 处地理、${EV.lineages.length} 条世系为实例，逐一挂接篇目。</p>
        <div class="subtabs" id="sj-ent-tabs">${tabs}</div>
        ${bar}
        ${body}
      </section>`;

    el('sj-ent-tabs').addEventListener('click', function (e) {
      const t = e.target.closest('.subtab');
      if (!t) return;
      entTab = t.dataset.t;
      renderEntities();
    });

    const search = el('sj-fig-search');
    if (search) search.addEventListener('input', function (e) { figQuery = e.target.value; renderEntities(); });

    if (entTab === 'graph') startRelNet(el('main-content'));

    if (!entBound) {
      entBound = true;
      el('main-content').addEventListener('click', function (e) {
        const figEl = e.target.closest('[data-fig]');
        if (figEl) { openFigureCard(figEl.dataset.fig); return; }
        const evEl = e.target.closest('[data-ev]');
        if (evEl) { openEventCard(evEl.dataset.ev); return; }
      });
    }
  }

  /* ========================= 人物档案卡 ========================= */
  function overlay(inner) {
    if (!document.body) return;
    const wrap = document.createElement('div');
    wrap.className = 'pc-overlay';
    wrap.innerHTML = inner;
    wrap.addEventListener('click', function (e) {
      const jump = e.target.closest('.sj-jump');
      if (jump) {
        const fig = jump.dataset.fig, ev = jump.dataset.ev;
        wrap.remove();
        if (fig) openFigureCard(fig);
        else if (ev) openEventCard(ev);
        return;
      }
      if (e.target === wrap || e.target.closest('.pc-close')) wrap.remove();
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  function openFigureCard(id) {
    const f = IDX.fig.get(id);
    if (!f) return;
    const kinHtml = (f.kin || []).map(k => `<span class="pc-rel-item sj-jump" data-fig="${k.target}">${esc(IDX.fig.get(k.target) ? IDX.fig.get(k.target).name : k.target)}<b> · ${esc(k.label || '')}</b></span>`).join('') || '<span class="sj-dim">无</span>';
    const relHtml = (f.relations || []).map(r => `<span class="pc-rel-item sj-jump" data-fig="${r.target}">${esc(REL_LABEL[r.type] || r.type)} · ${esc(IDX.fig.get(r.target) ? IDX.fig.get(r.target).name : r.target)}<b> ${esc(r.label || '')}</b></span>`).join('') || '<span class="sj-dim">无</span>';
    const evHtml = (f.events || []).map(e => { const x = IDX.ev.get(e); return x ? `<span class="pc-rel-item sj-jump" data-ev="${e}">${esc(x.year)} · ${esc(x.name)}</span>` : ''; }).join('') || '<span class="sj-dim">无</span>';
    const chHtml = (f.chapters || []).map(c => `<span class="pc-rel-item">${esc(chapterTitle(c.id))}<b> · ${c.role === 'main' ? '本传' : c.role === 'support' ? '参见' : '旁及'}</b></span>`).join('') || '<span class="sj-dim">无</span>';
    const cbHtml = (f.crossRefs || []).map(c => `<span class="pc-rel-item">${esc(BOOK_LABEL[c.bookCode] || c.bookCode)}：${(c.chapters || []).map(esc).join('、')}${c.note ? '（' + esc(c.note) + '）' : ''}</span>`).join('') || '<span class="sj-dim">无</span>';

    overlay(`
      <div class="pc-card">
        <div class="pc-head" style="background:#a33333">
          <div class="pc-title">${esc(f.name)}${f.style ? `<span class="pc-style">字 ${esc(f.style)}</span>` : ''}</div>
          <div class="pc-sub">${esc(f.id)} · ${esc(ROLE_LABEL[f.role] || f.role || '')}${f.title ? ' · ' + esc(f.title) : ''}</div>
        </div>
        <div class="pc-body">
          <div class="pc-sec"><span class="pc-k">时代</span><span class="pc-v">${esc(f.era || '—')}</span></div>
          <div class="pc-sec"><span class="pc-k">生卒</span><span class="pc-v">${esc((f.birth || '?') + ' — ' + (f.death || '?'))}</span></div>
          <div class="pc-sec"><span class="pc-k">籍贯</span><span class="pc-v">${esc(f.nativePlace || '—')}</span></div>
          <div class="pc-sec"><span class="pc-k">别称</span><span class="pc-v">${esc((f.alias || []).join('、') || '—')}</span></div>
          <div class="pc-sec"><span class="pc-k">篇目</span><span class="pc-v pc-rel">${chHtml}</span></div>
          <div class="pc-sec"><span class="pc-k">亲属</span><span class="pc-v pc-rel">${kinHtml}</span></div>
          <div class="pc-sec"><span class="pc-k">关系</span><span class="pc-v pc-rel">${relHtml}</span></div>
          <div class="pc-sec"><span class="pc-k">事件</span><span class="pc-v pc-rel">${evHtml}</span></div>
          <div class="pc-sec"><span class="pc-k">跨史</span><span class="pc-v pc-rel">${cbHtml}</span></div>
        </div>
        <div class="pc-foot"><button class="pc-close">关闭</button></div>
      </div>`);
  }

  function openEventCard(id) {
    const e = IDX.ev.get(id);
    if (!e) return;
    const ps = (e.persons || []).map(p => IDX.fig.get(p) ? `<span class="pc-rel-item sj-jump" data-fig="${p}">${esc(IDX.fig.get(p).name)}</span>` : '').join('') || '<span class="sj-dim">无</span>';
    const gs = (e.places || []).map(g => IDX.pl.get(g) ? `<span class="pc-rel-item">${esc(IDX.pl.get(g).name)}</span>` : '').join('') || '<span class="sj-dim">无</span>';
    const chs = (e.chapters || []).map(c => `<span class="pc-rel-item">${esc(chapterTitle(c))}</span>`).join('') || '<span class="sj-dim">无</span>';
    const bt = EV.battles.filter(b => b.event === id).map(b => `<span class="pc-rel-item">${esc(b.year)} · ${esc(b.name)} — ${esc(b.result)}</span>`).join('');

    overlay(`
      <div class="pc-card">
        <div class="pc-head" style="background:#b45309">
          <div class="pc-title">${esc(e.name)}</div>
          <div class="pc-sub">${esc(e.id)} · ${esc(e.year)} · ${esc(KIND_LABEL[e.kind] || e.kind)}</div>
        </div>
        <div class="pc-body">
          <div class="pc-sec"><span class="pc-k">时代</span><span class="pc-v">${esc(e.era || '—')}</span></div>
          <div class="pc-sec"><span class="pc-k">释义</span><span class="pc-v">${esc(e.note || '—')}</span></div>
          <div class="pc-sec"><span class="pc-k">涉及人物</span><span class="pc-v pc-rel">${ps}</span></div>
          <div class="pc-sec"><span class="pc-k">地点</span><span class="pc-v pc-rel">${gs}</span></div>
          ${bt ? `<div class="pc-sec"><span class="pc-k">关联战役</span><span class="pc-v pc-rel">${bt}</span></div>` : ''}
          <div class="pc-sec"><span class="pc-k">出处</span><span class="pc-v pc-rel">${chs}</span></div>
        </div>
        <div class="pc-foot"><button class="pc-close">关闭</button></div>
      </div>`);
  }

  /* ========================= 本体架构 ========================= */
  function renderOntology() {
    const o = SHIJI_ONTOLOGY;

    const axisCards = o.axes.map(a => `
      <div class="card sj-axis-card">
        <h3><span class="sj-axis-id">${a.id}</span> ${esc(a.label)}</h3>
        <p class="sj-axis-en">${esc(a.en)}</p>
        <p>${esc(a.desc)}</p>
        <p class="sj-feat">${a.classes.map(c => '<span class="sj-chip">' + esc(c) + '</span>').join('')}</p>
      </div>`).join('');

    const layerRows = o.layers.map(l => `
      <tr>
        <td class="sj-layer-id">${l.id}</td>
        <td><b>${esc(l.label)}</b><br><span class="sj-dim">${esc(l.en)}</span></td>
        <td>${esc(l.desc)}</td>
      </tr>`).join('');

    const classRows = o.classes.map(c => `
      <tr>
        <td><b>${esc(c.label)}</b><br><span class="sj-dim">${esc(c.id)}</span></td>
        <td><span class="sj-axis-id">${c.axis}</span> / <span class="sj-layer-id">${c.layer}</span></td>
        <td>${esc(c.def)}</td>
      </tr>`).join('');

    const propRows = o.properties.filter(p => p.type === 'object').map(p => `
      <tr>
        <td><b>${esc(p.label)}</b><br><span class="sj-dim">${esc(p.id)}</span></td>
        <td>${esc(p.domain)} → ${esc(p.range)}</td>
        <td>${esc(p.def || '')}</td>
      </tr>`).join('');

    const cqRows = o.competencyQuestions.map(q => `
      <tr><td class="sj-layer-id">${q.id}</td><td>${esc(q.q)}</td><td><span class="sj-dim">${esc(q.by)}</span></td></tr>`).join('');

    const CLASS_LABEL = { Figure: '人物 Figure', Event: '事件 Event', Battle: '战役 Battle', Place: '地理 Place', Lineage: '世系 Lineage' };
    const specFields = (o.instanceSpec && o.instanceSpec.fields) ? o.instanceSpec.fields : {};
    const specSections = Object.keys(specFields).map(function (cls) {
      const rows = specFields[cls].map(function (r) {
        const req = r.req ? '<span class="sj-req">必填</span>' : '<span class="sj-dim">选填</span>';
        return `<tr>
          <td><code class="sj-code">${esc(r.k)}</code></td>
          <td><span class="sj-type">${esc(r.t || '')}</span></td>
          <td>${req}</td>
          <td>${esc(r.def || '')}</td>
        </tr>`;
      }).join('');
      return `<h3 class="sj-spec-class">${esc(CLASS_LABEL[cls] || cls)}<span class="sj-dim"> · ${specFields[cls].length} 字段</span></h3>
        <table class="sj-table"><thead><tr><th>字段</th><th>类型</th><th>必选</th><th>说明</th></tr></thead>
        <tbody>${rows}</tbody></table>`;
    }).join('');

    const specIntro = (o.instanceSpec && o.instanceSpec.note)
      ? `<p class="sj-note">${esc(o.instanceSpec.note)}</p>` : '';
    const specIdScheme = (o.instanceSpec && o.instanceSpec.idScheme)
      ? `<p class="sj-note"><b>ID 规则：</b>${esc(o.instanceSpec.idScheme.pattern)}　例：${esc(o.instanceSpec.idScheme.example)}</p>` : '';
    const specGlobalKey = (o.instanceSpec && o.instanceSpec.globalKey)
      ? `<p class="sj-note"><b>跨史键：</b>${esc(o.instanceSpec.globalKey.pattern)}　例：${esc(o.instanceSpec.globalKey.example)}</p>` : '';

    el('main-content').innerHTML = `
      <section class="sj-block">
        <h2 class="ink-title">本体架构 · ${esc(o.meta.architecture)}</h2>
        <p class="sj-note">${esc(o.meta.formalism)}</p>
        <div class="card-grid">${axisCards}</div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">七层抽象阶梯</h2>
        <table class="sj-table"><thead><tr><th>层</th><th>名称</th><th>说明</th></tr></thead>
        <tbody>${layerRows}</tbody></table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">类（Classes）</h2>
        <table class="sj-table"><thead><tr><th>类</th><th>坐标</th><th>定义</th></tr></thead>
        <tbody>${classRows}</tbody></table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">对象属性（Object Properties）</h2>
        <table class="sj-table"><thead><tr><th>属性</th><th>定义域 → 值域</th><th>说明</th></tr></thead>
        <tbody>${propRows}</tbody></table>
      </section>

      ${specSections ? `<section class="sj-block">
        <h2 class="ink-title">实例字段规范（Instance Spec）</h2>
        ${specIntro}${specIdScheme}${specGlobalKey}
        <div class="sj-spec-sections">${specSections}</div>
      </section>` : ''}

      <section class="sj-block">
        <h2 class="ink-title">能力问题（Competency Questions）</h2>
        <p class="sj-note">下列八问即本体的验收标准，逐条作答见 <a class="cq-link" href="cq.html">能力问题 · 作答台</a>：可答者由站内数据实时计算，数据未备者如实标缺并列出所缺之类与属性。</p>
        <table class="sj-table"><thead><tr><th>编号</th><th>问题</th><th>回答路径</th></tr></thead>
        <tbody>${cqRows}</tbody></table>
      </section>`;
  }

  /* ========================= 版本阅读 · 多版本对读 ========================= */
  /* 版式仿《世说新语》深度本体论「版本阅读」：子页签 + 分层开关条 + 书目跳转
   * + 单篇 prev/next 阅读；正文四态互斥单选，三家注可叠加按家显示。
   * 数据来自 SHIJI_CORPUS（语料清单），正文按篇自 corpus/texts/chapters/<版本>/<篇id>.txt 拉取。 */
  const CORPUS = (typeof SHIJI_CORPUS !== 'undefined') ? SHIJI_CORPUS : { texts: [], materials: [], statusVocab: [] };
  const CORPUS_CACHE = {};                 // '版本id|篇id' -> { id, title, blocks }（按篇缓存）
  let rdBound = false;

  const STATUS_LABEL = {};
  (CORPUS.statusVocab || []).forEach(s => { STATUS_LABEL[s.id] = s.label; });

  /* ---- 三家注分家（集解/索隐/正义） ---- */
  const REF_HOUSES = [
    { k: 'jj', re: /集解/, label: '集解' },
    { k: 'sy', re: /索隱|索隐/, label: '索隐' },
    { k: 'zy', re: /正義|正义/, label: '正义' }
  ];
  function refHouseOf(label) {
    for (let i = 0; i < REF_HOUSES.length; i++) { if (REF_HOUSES[i].re.test(label)) return REF_HOUSES[i]; }
    return null;
  }
  function refAnyHouse(h) { return REF_HOUSES.some(function (x) { return h[x.k]; }); }
  function refHouseKeys(h) { return REF_HOUSES.filter(function (x) { return h[x.k]; }).map(function (x) { return x.k; }).join(''); }

  /* 当前正文态是否承载注疏层：白话今译／Kanripo 校本为独立无注本；
     附录·序例七篇恒以三家注合编本呈现，恒可显示。 */
  function refHousesApply(mode, chapter) {
    if (/^sjz/.test(chapter)) return true;
    return mode === 'fan' || mode === 'jian' || mode === 'parallel' || mode === 'baihua';
  }

  /* ---- 附录·序例七篇（仅三家注合编本增收） ---- */
  const SJZ_UNITS = [
    ['sjz01', '史記集解序'], ['sjz02', '補史記序'], ['sjz03', '史記索隱序'],
    ['sjz04', '史記索隱後序'], ['sjz05', '史記正義序'], ['sjz06', '史記正義論例謚法解'],
    ['sjz07', '補史記・三皇本紀']
  ];

  const BODY_MODE_LABEL = { fan: '繁体白文', jian: '简体白文', baihua: '白话今译', parallel: '简白对照', kanripo: 'Kanripo 校本', kanripo_cn: 'Kanripo 校本·简' };
  const BODY_MODES = ['fan', 'jian', 'baihua', 'parallel'];

  /* ---- 阅读状态（正文四态单选 + 三家注可叠加 + 面板，localStorage 持久化） ---- */
  const REF_LS = 'shiji_ref_reader_v1';
  const refState = {
    tab: 'reader', body: 'fan',
    houses: { jj: false, sy: false, zy: false },
    panel: '', chapter: 'sj001', query: ''
  };
  function refSave() {
    try { localStorage.setItem(REF_LS, JSON.stringify({ body: refState.body, houses: refState.houses, panel: refState.panel })); } catch (e) {}
  }
  function refRestore() {
    try {
      const o = JSON.parse(localStorage.getItem(REF_LS) || '{}');
      if (o.body && BODY_MODE_LABEL[o.body]) refState.body = o.body;
      if (o.houses) REF_HOUSES.forEach(function (h) { if (typeof o.houses[h.k] === 'boolean') refState.houses[h.k] = o.houses[h.k]; });
      if (o.panel === 'appendix' || o.panel === 'materials') refState.panel = o.panel;
    } catch (e) {}
  }

  /* 深链格式：#c=sj001&b=fan&h=jjsy&t=catalog&panel=materials
   * 同时兼容旧链接 #ed=sanjiazhu&c=sj001&s=t&n=sy&p=1 的形式。 */
  function parseRefHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h) return;
    h.split('&').forEach(function (kv) {
      const i = kv.indexOf('='); if (i < 0) return;
      const k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1));
      if (k === 'c' && /^sj(?:z\d{2}|\d{3})$/.test(v)) refState.chapter = v;
      else if (k === 'b' && BODY_MODE_LABEL[v]) refState.body = v;
      else if (k === 'h') { refState.houses = { jj: false, sy: false, zy: false }; REF_HOUSES.forEach(function (x) { if (v.indexOf(x.k) >= 0) refState.houses[x.k] = true; }); }
      else if (k === 't') { refState.tab = (v === 'catalog' || v === 'editions') ? v : 'reader'; }
      else if (k === 'panel') { refState.panel = (v === 'appendix' || v === 'materials') ? v : ''; }
      else if (k === 'ed') {
        const map = { baiwen: 'fan', baiwen_cn: 'jian', zh: 'baihua', kanripo: 'kanripo', kanripo_cn: 'kanripo_cn' };
        if (map[v]) refState.body = map[v];
        else if (v === 'sanjiazhu') { refState.body = 'fan'; refState.houses = { jj: true, sy: true, zy: true }; }
        else if (v === 'sanjiazhu_cn') { refState.body = 'jian'; refState.houses = { jj: true, sy: true, zy: true }; }
      }
      else if (k === 'n') { refState.houses = { jj: v.indexOf('jj') >= 0, sy: v.indexOf('sy') >= 0, zy: v.indexOf('zy') >= 0 }; }
      else if (k === 'p' && v === '1') { refState.body = 'parallel'; }
    });
  }
  function refHash() {
    let h = '#c=' + refState.chapter + '&b=' + refState.body;
    const hs = refHouseKeys(refState.houses);
    h += '&h=' + (hs || '0');
    if (refState.tab !== 'reader') h += '&t=' + refState.tab;
    if (refState.panel) h += '&panel=' + refState.panel;
    return h;
  }
  /* 改状态 → 写回 hash（hashchange 会触发整页重绘；hash 不变时直接重绘） */
  function refGo(patch) {
    Object.keys(patch).forEach(function (k) { refState[k] = patch[k]; });
    refSave();
    const h = refHash();
    if (location.hash === h) renderCorpus();
    else location.hash = h;
  }

  /* ---- 篇目元数据 ---- */
  function sjzIndex(id) { return SJZ_UNITS.findIndex(function (u) { return u[0] === id; }); }
  function chapterMeta(id) {
    if (/^sjz/.test(id)) {
      const i = sjzIndex(id);
      return { title: i >= 0 ? SJZ_UNITS[i][1] : id, body: 'appendix', no: null };
    }
    const c = IDX.ch.get(id);
    return c ? { title: c.title, body: c.body, no: c.volume } : { title: id, body: 'benji', no: null };
  }
  /* 阅读次序：百三十篇按卷次 + 附录七篇（附录恒由三家注本呈现） */
  const REF_SEQ = SHIJI_DATA.chapters.map(function (c) { return c.id; }).concat(SJZ_UNITS.map(function (u) { return u[0]; }));

  /* ---- 按篇取文 ---- */
  function parseCorpusText(txt) {
    const map = {};
    let cur = null;
    txt.split('\n').forEach(function (ln) {
      const s = ln.replace(/\s+$/, '');
      if (!s || s.indexOf('@@META@') === 0) return;
      const m = s.match(/^@@CH@(sj(?:z\d{2}|\d{3}))@(.*)$/);
      if (m) { cur = map[m[1]] = { id: m[1], title: m[2], blocks: [] }; return; }
      if (!cur) return;
      if (s.indexOf('@@Q@@') === 0) cur.blocks.push({ t: 'q', v: s.slice(5) });
      else if (s.indexOf('@@TB@@') === 0) cur.blocks.push({ t: 't', v: s.slice(6) });
      else cur.blocks.push({ t: 'p', v: s });
    });
    return map;
  }
  function corpusDir(ed) {
    return (ed && ed.chapterDir) ? ed.chapterDir : ('corpus/texts/chapters/' + ((ed && ed.id) || ''));
  }
  function loadCorpusUnit(edId, chapterId) {
    const key = edId + '|' + chapterId;
    if (CORPUS_CACHE[key]) return Promise.resolve(CORPUS_CACHE[key]);
    const ed = (CORPUS.texts || []).find(function (t) { return t.id === edId; });
    if (!ed) return Promise.reject(new Error('未知版本 ' + edId));
    const url = corpusDir(ed) + '/' + chapterId + '.txt';
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + ' 载入失败（HTTP ' + res.status + '）');
      return res.text();
    }).then(function (txt) {
      CORPUS_CACHE[key] = parseCorpusText(txt)[chapterId] || null;
      return CORPUS_CACHE[key];
    });
  }

  /* ---- 三家注：把 〔集解〕…〔索隱〕…〔正義〕… 切成「白文 + 注文」两截 ---- */
  const REF_MARK_RE = /〔([^〕]{1,16})〕/g;
  function refSplitNotes(text) {
    const segs = [];
    const re = new RegExp(REF_MARK_RE.source, 'g');
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) segs.push({ p: text.slice(last, m.index) });
      const h = refHouseOf(m[1]);
      if (h) {
        const rest = text.slice(m.index + m[0].length);
        const nx = rest.search(REF_MARK_RE);
        const body = (nx < 0) ? rest : rest.slice(0, nx);
        segs.push({ note: { label: m[1], k: h.k, body: body } });
        re.lastIndex = m.index + m[0].length + body.length;
        last = re.lastIndex;
      } else {
        segs.push({ mark: m[0] });
        last = m.index + m[0].length;
      }
    }
    if (last < text.length) segs.push({ p: text.slice(last) });
    return segs;
  }

  /* ---- 白话注疏（三家注今译，按篇自 data/notes/chapters/<篇id>.json 拉取） ---- */
  const NOTES_CACHE = {};
  function loadChapterNotes(chapter) {
    if (Object.prototype.hasOwnProperty.call(NOTES_CACHE, chapter)) return Promise.resolve(NOTES_CACHE[chapter]);
    if (/^sjz/.test(chapter)) { NOTES_CACHE[chapter] = null; return Promise.resolve(null); }
    const url = 'data/notes/chapters/' + chapter + '.json';
    return fetch(url).then(function (res) { return res.ok ? res.json() : null; }).then(function (o) {
      NOTES_CACHE[chapter] = (o && o.notes) ? o.notes : null;
      return NOTES_CACHE[chapter];
    }).catch(function () { NOTES_CACHE[chapter] = null; return null; });
  }
  function refHouseLabel(k) {
    const h = REF_HOUSES.filter(function (x) { return x.k === k; })[0];
    return h ? h.label : k;
  }
  /* 段落下方的注疏块：先按开关过滤家别，白话今译常显，文言原注可折叠 */
  function refNoteBoxHtml(items, houses) {
    if (!items || !items.length) return '';
    const sel = items.filter(function (x) { return houses && houses[x.h]; });
    if (!sel.length) return '';
    const list = sel.map(function (x) {
      const tr = (x.tr && x.tr.replace(/\s+/g, '')) ? x.tr : '（此条注本站未作今译）';
      return '<div class="rd-bnote rd-bn-' + x.h + '">'
        + '<span class="rd-bn-label">' + esc(refHouseLabel(x.h)) + '</span>'
        + '<div class="rd-bn-body"><div class="rd-bn-zh">' + esc(tr) + '</div>'
        + (x.t ? '<details class="rd-bn-src"><summary>原注</summary><div>' + esc(x.t) + '</div></details>' : '')
        + '</div></div>';
    }).join('');
    return '<div class="rd-notebox"><div class="rd-notebox-h">注疏 · 白话今译'
      + '<button class="rd-nb-toggle" type="button" aria-expanded="true">收起</button></div>'
      + '<div class="rd-nb-list">' + list + '</div></div>';
  }
  function refParaHtml(text, houses) {
    return refSplitNotes(text).map(function (s) {
      if (s.p != null) return esc(s.p);
      if (s.mark != null) return '<span class="rd-foreign-mark">' + esc(s.mark) + '</span>';
      const on = houses && houses[s.note.k];
      return on
        ? '<span class="rd-note rd-n-' + s.note.k + '"><span class="rd-n-label">' + esc(s.note.label) + '</span>' + esc(s.note.body) + '</span>'
        : '';
    }).join('');
  }
  /* 十表表体（HTML 表格）内的注文同样按家过滤：逐个文本节点改写，不动标签结构 */
  function refTableHtml(html, houses) {
    try {
      const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
      const root = doc.body.firstChild;
      if (!root) return html;
      const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        const t = node.nodeValue;
        if (!t || t.indexOf('〔') < 0) return;
        const frag = doc.createDocumentFragment();
        refSplitNotes(t).forEach(function (s) {
          if (s.p != null) { if (s.p) frag.appendChild(doc.createTextNode(s.p)); return; }
          if (s.mark != null) {
            const sp = doc.createElement('span'); sp.className = 'rd-foreign-mark'; sp.textContent = s.mark; frag.appendChild(sp); return;
          }
          if (houses && houses[s.note.k]) {
            const sp = doc.createElement('span'); sp.className = 'rd-note rd-n-' + s.note.k;
            const lb = doc.createElement('span'); lb.className = 'rd-n-label'; lb.textContent = s.note.label;
            sp.appendChild(lb); sp.appendChild(doc.createTextNode(s.note.body));
            frag.appendChild(sp);
          }
        });
        node.parentNode.replaceChild(frag, node);
      });
      return root.innerHTML;
    } catch (e) { return html; }
  }
  function refBlocksHtml(unit, houses, plain, notesMap) {
    return unit.blocks.map(function (b, i) {
      let base;
      if (b.t === 'q') base = '<blockquote class="rd-quote">' + (plain ? esc(b.v) : refParaHtml(b.v, houses)) + '</blockquote>';
      else if (b.t === 't') base = '<div class="rd-table-wrap">' + (plain ? b.v : refTableHtml(b.v, houses)) + '</div>';
      else base = '<p>' + (plain ? esc(b.v) : refParaHtml(b.v, houses)) + '</p>';
      if (notesMap) base += refNoteBoxHtml(notesMap[i], houses);
      return base;
    }).join('');
  }

  /* 按实际显示的层统计字数（收起某家后，字数随之变化） */
  function refCountChars(unit, houses) {
    let n = 0;
    unit.blocks.forEach(function (b) {
      if (b.t === 't') return;
      refSplitNotes(b.v).forEach(function (s) {
        if (s.p != null) n += s.p.length;
        else if (s.mark != null) n += s.mark.length;
        else if (houses && houses[s.note.k]) n += s.note.body.length;
      });
    });
    return n;
  }

  /* ---- 正文四态 / 参校本 → 实际文本 ---- */
  function refEditionIds(mode, houses, chapter) {
    const isApp = /^sjz/.test(chapter);
    const any = refAnyHouse(houses);
    if (isApp) return [mode === 'fan' ? 'sanjiazhu' : 'sanjiazhu_cn'];
    if (mode === 'kanripo') return ['kanripo'];
    if (mode === 'kanripo_cn') return ['kanripo_cn'];
    if (mode === 'baihua') return ['zh'];
    if (mode === 'parallel') return [any ? 'sanjiazhu_cn' : 'baiwen_cn', 'zh'];
    if (mode === 'jian') return [any ? 'sanjiazhu_cn' : 'baiwen_cn'];
    return [any ? 'sanjiazhu' : 'baiwen'];
  }

  /* ---- 单篇正文渲染 ---- */
  function refRenderReader() {
    const host = el('ref-reader');
    if (!host) return;
    if (refState.query) { refRenderResults(host); return; }
    const mode = refState.body, houses = refState.houses, chapter = refState.chapter;
    const meta = chapterMeta(chapter);
    const isApp = /^sjz/.test(chapter);
    const ids = refEditionIds(mode, houses, chapter);
    host.innerHTML = '<div class="rd-loading">正在载入《' + esc(meta.title) + '》…</div>';
    const notesP = ((mode === 'baihua' || mode === 'parallel') && !isApp) ? loadChapterNotes(chapter) : Promise.resolve(null);
    Promise.all([Promise.all(ids.map(function (id) { return loadCorpusUnit(id, chapter); })), notesP]).then(function (r) {
      const res = r[0], notes = r[1];
      const c = res[0], zhC = res[1] || null;
      if (!c) { host.innerHTML = '<div class="empty-state"><p>该篇在本版本文本中暂缺。</p></div>'; return; }
      const ann = (ids[0] === 'sanjiazhu' || ids[0] === 'sanjiazhu_cn');
      const nSel = REF_HOUSES.filter(function (h) { return houses[h.k]; }).length;
      /* 附录·序例无独立白文本，恒以完整三家注本呈现，避免按家收起时丢字 */
      const useHouses = !ann ? {} : (isApp ? { jj: true, sy: true, zy: true } : houses);
      const chars = refCountChars(c, useHouses);
      const ed = (CORPUS.texts || []).find(function (t) { return t.id === ids[0]; }) || {};
      const housesApply = refHousesApply(mode, chapter);
      const isBh = (mode === 'baihua') || (mode === 'parallel' && !ann);
      const noteLabel = !housesApply ? '无注疏'
        : (isApp ? '三家注全编'
          : (nSel ? (isBh ? '白话注：' : '三家注：') + REF_HOUSES.filter(function (h) { return houses[h.k]; }).map(function (h) { return h.label; }).join('·') : (isBh ? '白话无注' : '白文无注')));

      let notesMap = null;
      if (notes && notes.length) {
        notesMap = {};
        notes.forEach(function (x) { (notesMap[x.b] = notesMap[x.b] || []).push(x); });
      }
      let article = '';
      if (mode === 'parallel' && !isApp) {
        article = '<div class="ref-parallel">'
          + '<div class="ref-pcol ref-pcol-src"><div class="ref-pcol-h">简体原文' + (ann && nSel ? '（三家注）' : '') + '</div>' + refBlocksHtml(c, useHouses, false) + '</div>'
          + '<div class="ref-pcol ref-pcol-zh"><div class="ref-pcol-h">现代白话（本站今译）</div>'
          + (zhC ? refBlocksHtml(zhC, (notesMap ? houses : {}), false, notesMap) : '<div class="ref-layer-empty">本篇白话今译暂缺。</div>') + '</div>'
          + '</div>';
      } else {
        article = '<article class="reader-content ancient-text">' + refBlocksHtml(c, (notesMap ? houses : useHouses), !ann, notesMap) + '</article>';
      }

      let hint = '';
      if (isApp) {
        hint += '<div class="ref-hint">附录·序例七篇无独立白文本，此处径以完整三家注本（集解·索隐·正义）呈现。</div>';
      } else if (ann && nSel > 0 && nSel < 3) {
        hint += '<div class="ref-hint">三家注本中注文与正文交错编排、原书未加分隔：收起某家时，该家所辖段落内的文字（含夹带的正文）会一并收起。欲读完整白文，可切到「繁体白文」「简体白文」，或把三家一齐点开。</div>';
      } else if (isBh) {
        hint += '<div class="ref-hint">当前为本站白话今译；每一段之下按家嵌入该处注疏的<strong>白话今译</strong>，点开「原注」可对照三家注文言原文。三家注开关在此态下控制白话注的显隐，与原文态各自独立。</div>';
      } else if (nSel > 0 && !housesApply) {
        hint += '<div class="ref-hint">当前正文为「' + BODY_MODE_LABEL[mode] + '」，不含注文；注疏开关已置灰。切到「繁体白文」「简体白文」或「简白对照」，即可按家显示或隐藏注文。</div>';
      }

      const idx = REF_SEQ.indexOf(chapter);
      const prev = idx > 0 ? REF_SEQ[idx - 1] : null;
      const next = (idx >= 0 && idx < REF_SEQ.length - 1) ? REF_SEQ[idx + 1] : null;
      const jumpBtn = function (id, dir) {
        const m = chapterMeta(id);
        return '<button class="btn btn-sm" data-c="' + id + '">' + (dir === 'prev' ? '← ' + esc(m.title) : esc(m.title) + ' →') + '</button>';
      };
      const loc = (meta.no != null) ? '卷 ' + meta.no + ' / 130' : '附录·序例';
      const kindColor = BODY_COLOR[meta.body] || '#7a6a4f';

      host.innerHTML =
        '<div class="rd-head">'
        + '<div class="rd-head-line"><span class="ov-kind" style="color:' + kindColor + ';border-color:' + kindColor + '">' + (BODY_LABEL[meta.body] || '序例') + '</span>'
        + '<h3 class="rd-title">' + esc(meta.title) + '</h3></div>'
        + '<div class="rd-head-sub">' + loc + ' · ' + esc(ed.abbr || ids[0]) + ' · 约 ' + chars + ' 字 · ' + esc(noteLabel) + '</div>'
        + '</div>'
        + hint
        + article
        + '<nav class="rd-pager">'
        + (prev ? jumpBtn(prev, 'prev') : '<span></span>')
        + '<span class="rd-page-pos">' + (idx >= 0 ? (idx + 1) + ' / ' + REF_SEQ.length : '') + '</span>'
        + (next ? jumpBtn(next, 'next') : '<span></span>')
        + '</nav>';
      bindRefDynamic(host);
    }).catch(function (err) {
      host.innerHTML = '<div class="empty-state"><h3>正文未能载入</h3><p>' + esc(String(err.message || err)) +
        '</p><p class="text-sm">本页正文以独立文件保存（corpus/texts/），请通过 http(s) 访问本页。</p></div>';
    });
  }

  /* ---- 检索：篇目 / 人物 / 事件（用已入库索引即时匹配，不整卷拉取） ---- */
  function refSearchHits(q) {
    const out = [];
    const low = q.toLowerCase();
    SHIJI_DATA.chapters.forEach(function (c) {
      if (c.title.indexOf(q) >= 0 || c.id.indexOf(low) >= 0) out.push({ kind: 'chapter', id: c.id, label: c.title, sub: BODY_LABEL[c.body] + ' · 卷 ' + c.volume });
    });
    FIG.forEach(function (f) {
      if (f.name.indexOf(q) >= 0 || (f.alias || []).some(function (a) { return a.indexOf(q) >= 0; })) {
        out.push({ kind: 'fig', id: f.id, label: f.name, sub: (ROLE_LABEL[f.role] || '') + (f.era ? ' · ' + f.era : '') });
      }
    });
    EV.events.forEach(function (e) {
      if (e.name.indexOf(q) >= 0) out.push({ kind: 'ev', id: e.id, label: e.name, sub: (e.year || '') + ' · ' + (KIND_LABEL[e.kind] || '') });
    });
    EV.battles.forEach(function (b) {
      if (b.event && b.name.indexOf(q) >= 0) out.push({ kind: 'ev', id: b.event, label: b.name, sub: '战役 · ' + (b.year || '') });
    });
    return out;
  }
  function refRenderResults(host) {
    const q = refState.query;
    const hits = refSearchHits(q);
    const shown = hits.slice(0, 80);
    const KIND = { chapter: '篇目', fig: '人物', ev: '事件' };
    host.innerHTML = '<div class="ref-layer-block"><div class="ref-search-sum">检索“<strong>' + esc(q) + '</strong>”命中 <strong>' + hits.length +
      '</strong> 条' + (hits.length > 80 ? '，先列前 80 条' : '') + '。篇目点击即读，人物／事件点击看档案卡。</div>'
      + (shown.length ? shown.map(function (h) {
          const act = h.kind === 'chapter'
            ? '<button class="btn btn-sm" data-c="' + h.id + '" style="margin-left:auto;">阅读 →</button>'
            : (h.kind === 'fig'
              ? '<button class="btn btn-sm" data-fig="' + h.id + '" style="margin-left:auto;">档案卡 →</button>'
              : '<button class="btn btn-sm" data-ev="' + h.id + '" style="margin-left:auto;">档案卡 →</button>');
          return '<div class="ref-search-row"><div class="ref-search-row-h">'
            + '<span class="ref-search-row-kind">' + (KIND[h.kind] || '') + '</span>'
            + '<span class="ref-search-row-cite">' + esc(h.label) + '</span>'
            + '<span class="ref-search-row-sub">' + esc(h.sub || '') + '</span>'
            + act + '</div></div>';
        }).join('') : '<div class="ref-layer-empty">未找到匹配条目。可试篇题（如「本纪」「淮阴侯」）、人物名或事件名（如「鸿门」）。</div>')
      + '</div>';
    bindRefDynamic(host);
  }

  /* ---- 动态绑定：跳篇 / 人物卡 / 事件卡 ---- */
  function bindRefDynamic(scope) {
    scope.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () { refGo({ chapter: b.dataset.c, tab: 'reader', query: '' }); };
    });
    scope.querySelectorAll('[data-fig]').forEach(function (b) {
      b.onclick = function () { openFigureCard(b.dataset.fig); };
    });
    scope.querySelectorAll('[data-ev]').forEach(function (b) {
      b.onclick = function () { openEventCard(b.dataset.ev); };
    });
    scope.querySelectorAll('.rd-nb-toggle').forEach(function (b) {
      b.onclick = function () {
        const box = b.closest ? b.closest('.rd-notebox') : null;
        if (!box) return;
        const off = box.classList.toggle('collapsed');
        b.textContent = off ? '展开' : '收起';
        b.setAttribute('aria-expanded', off ? 'false' : 'true');
      };
    });
  }

  /* ---- 资料卡（影印与考订） ---- */
  function materialCard(m) {
    const cls = 'mat-status mat-' + (m.status || 'absent');
    const files = m.files || [];
    const fileHtml = files.length
      ? '<details class="sj-mat-files"><summary>影印件 ' + files.length + ' 件 · 在线查阅</summary>' +
        files.map(function (f) { return '<a class="sj-mat-file" href="' + encodeURI(f.path) + '" target="_blank" rel="noopener">' + esc(f.label) + '</a>'; }).join('') +
        '</details>'
      : '';
    return '<div class="card sj-mat-card">' +
      '<h3>' + esc(m.title) + ' <span class="' + cls + '">' + esc(STATUS_LABEL[m.status] || m.status) + '</span></h3>' +
      '<p class="sj-mat-sub">' + esc([m.author, m.form, m.extent, m.size].filter(Boolean).join(' · ')) + '</p>' +
      '<p>' + esc(m.note || '') + '</p>' +
      fileHtml +
      '<p class="sj-mat-src">底本/来源：' + esc(m.edition || '—') + (m.source ? '（' + esc(m.source) + '）' : '') + '</p>' +
      '</div>';
  }
  function refAppendixHtml() {
    return '<div class="ref-layer-block">'
      + '<div class="ref-layer-h">附录 · 序例七篇（三家注合编本增收）</div>'
      + '<div class="ref-app-btns">' + SJZ_UNITS.map(function (u) {
          return '<button class="btn btn-sm' + (u[0] === refState.chapter ? ' active' : '') + '" data-c="' + u[0] + '">' + esc(u[1]) + '</button>';
        }).join('') + '</div>'
      + '<div class="ref-layer-empty">集解序、补史记序、索隐序与后序、正义序与论例，及补史记·三皇本纪，共七篇；仅三家注合编本收录，点击即在上方阅读区翻开。</div>'
      + '</div>';
  }
  function refMaterialsHtml() {
    return '<div class="ref-layer-block">'
      + '<div class="ref-layer-h">影印与考订资料（已随站入库 · 可在线查阅与下载）</div>'
      + '<div class="card-grid">' + (CORPUS.materials || []).map(materialCard).join('') + '</div>'
      + '<div class="ref-layer-empty">与正文相关的影印善本、注疏与考订著作；影印件已随站入库，可就地查阅与下载；未获全文者仅列目以志待补。</div>'
      + '</div>';
  }
  function refRenderPanels() {
    const host = el('ref-panels');
    if (!host) return;
    let html = '';
    if (refState.panel === 'appendix') html += refAppendixHtml();
    if (refState.panel === 'materials') html += refMaterialsHtml();
    host.innerHTML = html;
    bindRefDynamic(host);
  }

  /* ---- 阅读器外壳 ---- */
  /* 分层开关条：层1 正文四态·繁简白话对照 / 层2 三家注按家切换 /
     层3 序例七篇入口 / 层4 影印·考订资料索引，另附参校本一行 */
  function refLayerBarHtml() {
    const housesApply = refHousesApply(refState.body, refState.chapter);
    const nMats = (CORPUS.materials || []).length;
    return '<div class="ref-layer-bar" id="ref-layer-bar">'
      /* 层 1 · 正文四态 */
      + '<div class="ref-layer-row is-layer" data-layer="L1">'
      + '<span class="ref-layer-idx">层 1</span><span class="ref-layer-tag">正文四态</span>'
      + '<div class="ref-layer-group">'
      + BODY_MODES.map(function (k) { return '<button class="ref-layer-btn' + (refState.body === k ? ' on' : '') + '" data-body="' + k + '">' + BODY_MODE_LABEL[k] + '</button>'; }).join('')
      + '</div><span class="ref-layer-note">繁·简·白话·对照，四态互斥单选；三家注附于繁体·简体原文</span></div>'
      /* 层 2 · 三家注按家 */
      + '<div class="ref-layer-row is-layer" data-layer="L2">'
      + '<span class="ref-layer-idx">层 2</span><span class="ref-layer-tag">三家注按家</span>'
      + '<div class="ref-layer-group">'
      + REF_HOUSES.map(function (h) {
        const dis = !housesApply, on = refState.houses[h.k];
        return '<button class="ref-layer-btn' + (on && !dis ? ' on' : '') + '" data-house="' + h.k + '"'
          + (dis ? ' disabled aria-disabled="true" title="白话今译／Kanripo 校本（繁简）为独立无注本，切回原文态即可按家显示注文"' : '')
          + '>' + h.label + '</button>';
      }).join('')
      + '</div><span class="ref-layer-note">' + (housesApply
        ? '可按家叠加显隐：集解·索隐·正义各自独立开关'
        : '当前「' + BODY_MODE_LABEL[refState.body] + '」为独立无注本，注疏开关暂不生效') + '</span></div>'
      /* 层 3 · 序例七篇入口 */
      + '<div class="ref-layer-row is-layer" data-layer="L3">'
      + '<span class="ref-layer-idx">层 3</span><span class="ref-layer-tag">序例七篇</span>'
      + '<div class="ref-layer-group">'
      + SJZ_UNITS.map(function (u) {
        return '<button class="ref-layer-btn' + (u[0] === refState.chapter ? ' on' : '') + '" data-c="' + u[0] + '">' + esc(u[1]) + '</button>';
      }).join('')
      + '<button class="ref-layer-btn' + (refState.panel === 'appendix' ? ' on' : '') + '" data-panel="appendix">七篇说明</button>'
      + '</div><span class="ref-layer-note">集解序·补史记序·索隐序与后序·正义序与论例·三皇本纪，共 ' + SJZ_UNITS.length + ' 篇，点击即读</span></div>'
      /* 层 4 · 影印·考订资料索引 */
      + '<div class="ref-layer-row is-layer" data-layer="L4">'
      + '<span class="ref-layer-idx">层 4</span><span class="ref-layer-tag">影印·考订</span>'
      + '<div class="ref-layer-group">'
      + '<button class="ref-layer-btn' + (refState.panel === 'materials' ? ' on' : '') + '" data-panel="materials">资料索引（' + nMats + ' 种）</button>'
      + '</div><span class="ref-layer-note">影印善本 · 注疏 · 考订著作，已随站入库者可在线查阅与下载</span></div>'
      /* 附 · 参校本 */
      + '<div class="ref-layer-row" data-layer="L0">'
      + '<span class="ref-layer-idx">参校</span><span class="ref-layer-tag">参校本</span>'
      + '<div class="ref-layer-group">'
      + '<button class="ref-layer-btn' + (refState.body === 'kanripo' ? ' on' : '') + '" data-body="kanripo">Kanripo 校本</button>'
      + '<button class="ref-layer-btn' + (refState.body === 'kanripo_cn' ? ' on' : '') + '" data-body="kanripo_cn">Kanripo 校本·简</button>'
      + '</div><span class="ref-layer-note">独立无注校本，繁简两态，供异文比勘</span></div>'
      + '</div>';
  }
  function refCatalogOptions() {
    let html = '<option value="">— 选择篇目，直接跳转 —</option>';
    BODY_ORDER.forEach(function (b) {
      const items = SHIJI_DATA.chapters.filter(function (c) { return c.body === b; });
      if (!items.length) return;
      html += '<optgroup label="' + BODY_LABEL[b] + ' · ' + items.length + ' 篇">'
        + items.map(function (c) { return '<option value="' + c.id + '"' + (c.id === refState.chapter ? ' selected' : '') + '>' + esc(c.title) + '（卷 ' + c.volume + '）</option>'; }).join('')
        + '</optgroup>';
    });
    html += '<optgroup label="附录 · 序例">'
      + SJZ_UNITS.map(function (u) { return '<option value="' + u[0] + '"' + (u[0] === refState.chapter ? ' selected' : '') + '>' + esc(u[1]) + '</option>'; }).join('')
      + '</optgroup>';
    return html;
  }
  function refReaderShellHtml() {
    return '<div class="ancient-border ref-panel">'
      + refLayerBarHtml()
      + '<div class="ref-tools">'
      + '<input id="ref-search" class="ref-search" value="' + esc(refState.query) + '" placeholder="检索百三十篇篇目 · 人物 · 事件（如「淮阴侯」「鸿门」）">'
      + '<select id="ref-catalog" class="rd-select">' + refCatalogOptions() + '</select>'
      + '</div>'
      + '<div id="ref-reader"></div>'
      + '<div id="ref-panels"></div>'
      + '</div>';
      + '<input id="ref-search" class="ref-search" value="' + esc(refState.query) + '" placeholder="检索百三十篇篇目 · 人物 · 事件（如「淮阴侯」「鸿门」）">'
      + '<select id="ref-catalog" class="rd-select">' + refCatalogOptions() + '</select>'
      + '</div>'
      + '<div id="ref-reader"></div>'
      + '<div id="ref-panels"></div>'
      + '</div>';
  }
  function bindRefReader(host) {
    /* 层 3 · 序例七篇入口：点击即在上方阅读区翻开该篇 */
    host.querySelectorAll('#ref-layer-bar [data-c]').forEach(function (b) {
      b.onclick = function () { refGo({ chapter: b.dataset.c, tab: 'reader', query: '' }); };
    });
    host.querySelectorAll('[data-body]').forEach(function (b) {
      b.onclick = function () { refGo({ body: b.dataset.body }); };
    });
    host.querySelectorAll('[data-house]').forEach(function (b) {
      b.onclick = function () {
        const k = b.dataset.house;
        const nh = { jj: refState.houses.jj, sy: refState.houses.sy, zy: refState.houses.zy };
        nh[k] = !nh[k];
        refGo({ houses: nh });
      };
    });
    host.querySelectorAll('[data-panel]').forEach(function (b) {
      b.onclick = function () { refGo({ panel: refState.panel === b.dataset.panel ? '' : b.dataset.panel }); };
    });
    const sel = el('ref-catalog');
    if (sel) sel.onchange = function (e) { if (e.target.value) refGo({ chapter: e.target.value, query: '' }); };
    const inp = el('ref-search');
    if (inp) {
      let composing = false, timer = null;
      inp.addEventListener('compositionstart', function () { composing = true; clearTimeout(timer); });
      inp.addEventListener('compositionend', function () { composing = false; clearTimeout(timer); timer = setTimeout(refRenderReader, 260); });
      inp.addEventListener('input', function () {
        refState.query = inp.value.trim();
        if (composing) return;
        clearTimeout(timer);
        timer = setTimeout(refRenderReader, 260);
      });
    }
  }

  /* ---- 目录页（五体编次） ---- */
  function refCatalogTabHtml() {
    const groups = BODY_ORDER.map(function (b) {
      const items = SHIJI_DATA.chapters.filter(function (c) { return c.body === b; });
      if (!items.length) return '';
      return '<div class="ref-cat-group">'
        + '<div class="ref-cat-h" style="border-left-color:' + BODY_COLOR[b] + '">' + BODY_LABEL[b]
        + '<span class="ref-cat-meta">' + items.length + ' 篇 · 卷 ' + items[0].volume + '—' + items[items.length - 1].volume + '</span></div>'
        + '<div class="ref-cat-list">' + items.map(function (c) {
            return '<button class="ref-cat-item' + (c.id === refState.chapter ? ' active' : '') + '" data-c="' + c.id + '"><span class="rd-toc-no">' + c.volume + '</span>' + esc(c.title) + '</button>';
          }).join('') + '</div></div>';
    }).join('');
    const app = '<div class="ref-cat-group"><div class="ref-cat-h" style="border-left-color:#7a6a4f">附录 · 序例'
      + '<span class="ref-cat-meta">7 篇 · 仅三家注本收录</span></div><div class="ref-cat-list">'
      + SJZ_UNITS.map(function (u) {
          return '<button class="ref-cat-item' + (u[0] === refState.chapter ? ' active' : '') + '" data-c="' + u[0] + '"><span class="rd-toc-no">附</span>' + esc(u[1]) + '</button>';
        }).join('') + '</div></div>';
    return '<div class="ancient-border ref-panel"><h2 class="ink-title">百三十篇目录 · 依五体编次</h2>'
      + '<p class="sj-note">点击篇名即回阅读器翻开该篇；阅读器现置「' + BODY_MODE_LABEL[refState.body] + '」'
      + (refHousesApply(refState.body, refState.chapter)
        ? (refAnyHouse(refState.houses) ? '、三家注按家显示' : '')
        : '（三家注开关已留待原文态生效）') + '。</p>'
      + groups + app + '</div>';
  }

  /* ---- 版本源流页 ---- */
  function refEditionsTabHtml() {
    const cards = (CORPUS.texts || []).map(function (t) {
      return '<div class="card ref-ed-card">'
        + '<h3>' + esc(t.title) + ' <span class="badge">' + (t.primary ? '底本' : '参校本') + '</span></h3>'
        + '<p class="sj-mat-sub">' + esc([t.kind, t.dynasty, t.editor].filter(Boolean).join(' · ')) + '</p>'
        + '<p>' + esc(t.note || '') + '</p>'
        + '<p class="sj-mat-src">来源：' + esc(t.source || '—') + ' · ' + esc(t.license || '') + ' · 约 ' + t.units + ' 篇 ' + (t.chars / 10000).toFixed(1) + ' 万字</p>'
        + (t.caveat ? '<p class="rd-caveat">' + esc(t.caveat) + '</p>' : '')
        + '</div>';
    }).join('');
    const rows = SHIJI_DATA.editions.map(function (e) {
      const h = ED_HOST[e.id] || 'listed';
      return '<tr><td><b>' + esc(e.name) + '</b></td><td>' + esc(e.role || '') + '</td><td>' + esc(e.dynasty || e.publisher || '') + (e.year ? ' ' + e.year : '') + '</td><td>' + esc(ED_HOST_LABEL[h] || h) + '</td><td>' + esc(e.note || '') + '</td></tr>';
    }).join('');
    return '<div class="ancient-border ref-panel">'
      + '<h2 class="ink-title">文本版本 · 站内可读七种</h2>'
      + '<p class="sj-note">繁体白文、简体白文、白话今译，Kanripo 校本繁体与简体二本，及「三家注」（集解·索隐·正义）合编本繁体与简体二本，凡七本；底本仍以中华书局点校本《史记》修订本（2014）为准。</p>'
      + '<div class="card-grid">' + cards + '</div>'
      + '<h2 class="ink-title" style="margin-top:26px;">版本谱系总表（性质 · 入藏 · 出处）</h2>'
      + '<p class="sj-note">下表为版本谱系与入藏状况：影印入藏者可就地查阅原件，「仅列目」者因在版权或未获可入库件而暂缺。本站尚未逐篇比勘异文，故以版本谱系与入藏为限，不标作「校勘依据」。</p>'
      + '<table class="sj-table"><thead><tr><th>版本</th><th>性质</th><th>时代/刊者</th><th>入藏</th><th>说明</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '</div>';
  }

  /* ---- 版本谱系 · 入藏状态（与语料清单的影印资料口径对齐） ---- */
  const ED_HOST = {
    revised2014: 'listed', jiaoben1959: 'listed', jinling: 'listed', huangshanfu: 'listed',
    jingyou: 'listed', baina: 'listed', pinglin: 'facsimile', japanese: 'listed',
    dunhuang: 'listed', kaozheng: 'absent', jinzhu: 'absent', sanquan: 'listed'
  };
  const ED_HOST_LABEL = { readable: '全文入库', facsimile: '影印入藏', listed: '仅列目', absent: '未获' };

  /* ---- 子页签分发 ---- */
  function renderRefTab() {
    const host = el('ref-host');
    if (!host) return;
    if (refState.tab === 'catalog') { host.innerHTML = refCatalogTabHtml(); bindRefDynamic(host); return; }
    if (refState.tab === 'editions') { host.innerHTML = refEditionsTabHtml(); return; }
    host.innerHTML = refReaderShellHtml();
    bindRefReader(host);
    refRenderReader();
    refRenderPanels();
  }

  function renderCorpus() {
    refRestore();
    parseRefHash();
    const host = el('main-content');
    if (!host) return;
    const total = SHIJI_DATA.chapters.length;
    host.innerHTML = '<section class="sj-block">'
      + '<div class="subtabs" id="ref-tabs">'
      + '<button class="subtab' + (refState.tab === 'reader' ? ' active' : '') + '" data-tab="reader">📖 全本阅读器（' + total + ' 篇 · 繁/简/白话/三家注）</button>'
      + '<button class="subtab' + (refState.tab === 'catalog' ? ' active' : '') + '" data-tab="catalog">📑 百三十篇目录（五体）</button>'
      + '<button class="subtab' + (refState.tab === 'editions' ? ' active' : '') + '" data-tab="editions">📚 版本源流与入藏状况</button>'
      + '</div>'
      + '<div id="ref-host"></div>'
      + '</section>';
    el('ref-tabs').addEventListener('click', function (e) {
      const b = e.target.closest('[data-tab]');
      if (b) refGo({ tab: b.dataset.tab, query: '' });
    });
    renderRefTab();
    if (!rdBound) {
      rdBound = true;
      window.addEventListener('hashchange', function () { if (el('ref-host')) renderCorpus(); });
    }
  }
  /* ========================= 关系图谱 · 力导向 ========================= */
  const GROUP_COLOR = {
    emperor: '#a33333', feudalLord: '#b45309', general: '#1d4ed8', literati: '#0f6b52',
    diplomat: '#7c3aed', assassin: '#4b5563', knightErrant: '#0891b2', merchant: '#a16207',
    xunli: '#15803d', kuli: '#7c2d12', confucian: '#1e40af', physician: '#0ea5e9',
    diviner: '#6d28d9', flatterer: '#b91c1c', hegemon: '#c2410c', recluse: '#059669',
    xiongnu: '#92400e', woman: '#be185d'
  };
  function groupColor(role) { return GROUP_COLOR[role] || '#6b5a3a'; }

  /* 图谱状态（每个页面独立，切页重建） */
  let netRAF = null;
  function stopNet() { if (netRAF) { cancelAnimationFrame(netRAF); netRAF = null; } }

  function relNetData() {
    const nodes = FIG.map(f => ({ id: f.id, name: f.name, role: f.role, era: f.era, x: 0, y: 0, vx: 0, vy: 0, deg: 0 }));
    const by = new Map(nodes.map(n => [n.id, n]));
    const links = [];
    FIG.forEach(f => {
      (f.relations || []).forEach(r => {
        if (by.has(r.target)) links.push({ s: f.id, t: r.target, kind: 'rel', label: REL_LABEL[r.type] || r.type });
      });
      (f.kin || []).forEach(k => {
        if (by.has(k.target)) links.push({ s: f.id, t: k.target, kind: 'kin', label: k.label });
      });
    });
    links.forEach(l => { by.get(l.s).deg++; by.get(l.t).deg++; });
    return { nodes, links, by };
  }

  function startRelNet(host) {
    stopNet();
    const canvas = host.querySelector('#sj-relnet');
    if (!canvas || !canvas.getContext) return;
    const ctx2d = canvas.getContext('2d');
    const tip = host.querySelector('#sj-net-tip');
    const G = relNetData();
    const W = canvas.clientWidth || 900, H = canvas.clientHeight || 560;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx2d.scale(dpr, dpr);
    const N = G.nodes.length;
    G.nodes.forEach((n, i) => {
      const a = (i / N) * Math.PI * 2;
      n.x = W / 2 + Math.cos(a) * Math.min(W, H) * 0.34;
      n.y = H / 2 + Math.sin(a) * Math.min(W, H) * 0.34;
    });
    let hover = null, alpha = 1;
    const R = 120 * 120;

    function step() {
      // 斥力（两两）
      for (let i = 0; i < N; i++) {
        const a = G.nodes[i];
        for (let j = i + 1; j < N; j++) {
          const b = G.nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy || 0.01;
          if (d2 > R * 6) continue;
          const f = R / d2;
          const d = Math.sqrt(d2);
          dx /= d; dy /= d;
          a.vx += dx * f; a.vy += dy * f;
          b.vx -= dx * f; b.vy -= dy * f;
        }
      }
      // 弹簧（边）
      G.links.forEach(l => {
        const a = G.by.get(l.s), b = G.by.get(l.t);
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const rest = l.kind === 'kin' ? 46 : 66;
        const f = (d - rest) * 0.035;
        dx /= d; dy /= d;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      });
      // 向心 + 阻尼
      G.nodes.forEach(n => {
        n.vx += (W / 2 - n.x) * 0.0016;
        n.vy += (H / 2 - n.y) * 0.0016;
        n.vx *= 0.86; n.vy *= 0.86;
        n.x += n.vx; n.y += n.vy;
        n.x = Math.max(8, Math.min(W - 8, n.x));
        n.y = Math.max(8, Math.min(H - 8, n.y));
      });
      alpha *= 0.995;

      ctx2d.clearRect(0, 0, W, H);
      // 边
      G.links.forEach(l => {
        const a = G.by.get(l.s), b = G.by.get(l.t);
        const on = hover && (l.s === hover.id || l.t === hover.id);
        ctx2d.strokeStyle = on ? (l.kind === 'kin' ? '#a33333' : '#1d4ed8')
          : (l.kind === 'kin' ? 'rgba(163,51,51,.32)' : 'rgba(29,78,216,.22)');
        ctx2d.lineWidth = on ? 1.6 : 0.8;
        ctx2d.beginPath(); ctx2d.moveTo(a.x, a.y); ctx2d.lineTo(b.x, b.y); ctx2d.stroke();
      });
      // 节点
      G.nodes.forEach(n => {
        const r = 2.6 + Math.min(4, n.deg * 0.5) + (n === hover ? 2 : 0);
        ctx2d.beginPath();
        ctx2d.fillStyle = (hover && (n === hover)) ? '#fff'
          : (hover && (n.era === hover.era)) ? groupColor(n.role) : groupColor(n.role);
        ctx2d.globalAlpha = (hover && !(n === hover) && n.era !== hover.era) ? 0.28 : 1;
        ctx2d.arc(n.x, n.y, r, 0, Math.PI * 2); ctx2d.fill();
        ctx2d.globalAlpha = 1;
        if (hover && (n === hover || (n.deg >= 4 && alpha < 0.06))) {
          ctx2d.fillStyle = '#2a1e0f';
          ctx2d.font = '12px system-ui,sans-serif';
          ctx2d.fillText(n.name, n.x + r + 3, n.y + 4);
        }
      });
      if (alpha > 0.008) netRAF = requestAnimationFrame(step);
    }
    netRAF = requestAnimationFrame(step);

    // 交互
    canvas.onmousemove = function (e) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let best = null, bd = 14 * 14;
      G.nodes.forEach(n => { const d = (n.x - mx) ** 2 + (n.y - my) ** 2; if (d < bd) { bd = d; best = n; } });
      hover = best;
      canvas.style.cursor = best ? 'pointer' : 'default';
      if (tip) {
        tip.innerHTML = best
          ? `<b>${esc(best.name)}</b> <span class="sj-dim">${esc(ROLE_LABEL[best.role] || '')} · ${esc(best.era || '')} · ${best.deg} 度</span>`
          : '<span class="sj-dim">悬停节点查看；点击节点打开档案卡。连线：红=亲缘，蓝=事功。</span>';
      }
    };
    canvas.onclick = function () {
      if (hover) { const id = hover.id; stopNet(); openFigureCard(id); }
    };
  }

  /* ========================= 系列串联 · 跨史聚合 ========================= */
  function renderSeries() {
    const S = SERIES;
    const slots = (S.keyPrefixes || []).map(k => `
      <div class="card ${k.built ? '' : 'sj-dim-card'}" style="border-top:4px solid ${k.built ? '#a33333' : '#c9b48a'}">
        <h3>${esc(k.book)} <span class="sj-chip">${esc(k.prefix)}</span></h3>
        <p class="sj-dim">${esc(k.era)} · 第 ${k.order} 部 · ${k.chapters} 篇</p>
        <p>ID 前缀：${(k.slots || []).map(s => '<span class="sj-chip">' + esc(s) + '###</span>').join(' ')}</p>
        <p>${k.built ? '<span class="sj-tag sj-tag-base">已建站</span>' : '<span class="sj-chip">未建站 · 预留槽位</span>'}</p>
      </div>`).join('');

    const anchorStats = [
      ['人物', FIG.length, FIG.filter(f => f.sameAs).length],
      ['事件', EV.events.length, EV.events.filter(e => e.sameAs).length],
      ['战役', EV.battles.length, EV.battles.filter(b => b.sameAs).length],
      ['地理', EV.places.length, EV.places.filter(g => g.sameAs).length],
      ['世系', EV.lineages.length, EV.lineages.filter(l => l.sameAs).length]
    ].map(r => `<div class="stat-row">
        <span class="stat-label">${r[0]}</span>
        <span class="stat-track"><span class="stat-bar" style="width:${Math.round(r[2] / r[1] * 100)}%;background:#a33333"></span></span>
        <span class="stat-value">${r[2]} / ${r[1]}</span>
      </div>`).join('');

    const cbRows = EV.crossBookMap.map(m => `
      <tr>
        <td><b>${esc(m.sjTitle)}</b><br><span class="sj-dim">${esc(m.sjChapter)}</span></td>
        <td>${(m.counterparts || []).map(c => `<span class="sj-chip">${esc(BOOK_LABEL[c.bookCode] || c.bookCode)}·${esc(c.title)}</span>`).join('') || '<span class="sj-dim">他书无对应篇目</span>'}</td>
        <td>${esc(m.note || '')}</td>
      </tr>`).join('');

    const keySamples = FIG.slice(0, 3).map(f => `<span class="sj-chip">${esc(f.sameAs || f.globalKey)}</span>`).join('');

    el('main-content').innerHTML = `
      <section class="sj-block">
        <h2 class="ink-title">二十四史系列 · 跨史聚合</h2>
        <p class="sj-note">${esc(S.desc || '')}</p>
        <div class="card-grid">${slots}</div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">跨史统一键（sameAs 锚点）</h2>
        <p class="sj-note">同一实体在各史书子站沿用同一键，图谱即自动合并节点；下表为本站已落键的实体比例。</p>
        <div class="sj-stats">${anchorStats}</div>
        <p class="sj-note">键示例：${keySamples}</p>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">篇目级跨史对照</h2>
        <table class="sj-table"><thead><tr><th>《史记》篇目</th><th>他书对应篇目</th><th>说明</th></tr></thead>
        <tbody>${cbRows}</tbody></table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">时代重叠说明</h2>
        <p class="sj-note">${esc((S.overlap && S.overlap.note) || '')}</p>
        <p class="sj-note">${esc((S.overlap && S.overlap.figureBasis) || '')}</p>
        <p class="sj-dim">登记日期：${esc((S.overlap && S.overlap.asOf) || '')}</p>
      </section>`;
  }

  /* ========================= 主题研究 ========================= */
  /* 议题卡片据 themes.json 的学术论述渲染；群像/战争/世系虽来自同一份数据，
   * 但成员姓名、年序、世系统计均由 build_themes.py 从实体库客观派生。
   * 人物 / 事件点击复用实体档案卡（data-fig / data-ev 委托）。 */
  function figChip(id) {
    const f = IDX.fig.get(id);
    return f ? `<span class="th-chip sj-jump" data-fig="${id}" title="${esc(f.id)}">${esc(f.name)}</span>` : '';
  }
  function evChip(id) {
    const e = IDX.ev.get(id);
    return e ? `<span class="th-chip th-chip-ev sj-jump" data-ev="${id}" title="${esc(e.id)}">${esc(e.name)}</span>` : '';
  }
  function chapterRef(cid) {
    const c = IDX.ch.get(cid);
    return c ? `<span class="th-chip th-chip-ch" title="${esc(c.id)}">《${esc(c.title)}》</span>` : '';
  }

  /* 事件类型分布：纯 Canvas 横向条形图（零依赖，配色沿用站点五体色） */
  function drawKindBar(host, dist) {
    const wrap = document.createElement('div');
    wrap.className = 'th-bars';
    const canvas = document.createElement('canvas');
    canvas.className = 'th-bars-canvas';
    wrap.appendChild(canvas);
    host.appendChild(wrap);
    requestAnimationFrame(function () {
      const cssW = wrap.clientWidth || 720;
      const W = Math.round(cssW * 2), H = Math.max(40 * dist.length + 20, 120) * 2;
      canvas.width = W; canvas.height = H;
      canvas.style.width = (W / 2) + 'px';
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      const cw = W / 2, rowH = (H / 2 - 20) / dist.length;
      const max = Math.max.apply(null, dist.map(d => d.count));
      const labelW = 64, padR = 48, barH = 18;
      const colors = ['#a33333', '#7a6a4f', '#0f6b52', '#1d4ed8', '#7c2d12', '#5b4636', '#4a4a4a', '#2f4f7a'];
      ctx.font = '13px serif';
      ctx.textBaseline = 'middle';
      dist.forEach(function (d, i) {
        const y = 10 + i * rowH + rowH / 2;
        ctx.fillStyle = '#5b4636';
        ctx.textAlign = 'right';
        ctx.fillText(d.label, labelW - 8, y);
        const x0 = labelW, w = (cw - labelW - padR) * d.count / max;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(x0, y - barH / 2, w, barH);
        ctx.fillStyle = '#a33333';
        ctx.textAlign = 'left';
        ctx.fillText(String(d.count), x0 + w + 6, y);
      });
    });
  }

  function renderThemes() {
    if (!THEMES) {
      el('main-content').innerHTML = '<section class="sj-block"><p class="sj-note">主题数据载入中；若直开本地文件，请改用 HTTP 访问或确认 data/shiji-themes.js 存在。</p></section>';
      return;
    }
    const M = THEMES.meta;
    const c = M.counts;

    /* 议题导航 */
    const nav = THEMES.themes.map((t, i) =>
      `<a class="th-anchor" href="#${esc(t.id)}"><span class="th-anchor-no">${String(i + 1).padStart(2, '0')}</span>${esc(t.title.split('：')[0])}</a>`
    ).join('');

    /* 议题正文 */
    const cards = THEMES.themes.map((t, i) => {
      const paras = t.paras.map(p => `<p>${esc(p)}</p>`).join('');
      const evi = (t.evidence || []).map(q => `<li>${esc(q)}</li>`).join('');
      const refs = (t.refs || []).map(figChip).join('');
      const evs = (t.evs || []).map(evChip).join('');
      const chs = (t.chapters || []).map(chapterRef).join('');
      return `
      <article class="th-card" id="${esc(t.id)}">
        <header class="th-card-head">
          <span class="th-no">${String(i + 1).padStart(2, '0')}</span>
          <div>
            <h3 class="th-title">${esc(t.title)}</h3>
            <p class="th-thesis">${esc(t.thesis)}</p>
          </div>
        </header>
        <div class="th-body">${paras}</div>
        ${evi ? `<div class="th-evidence"><b>原文据</b><ul>${evi}</ul></div>` : ''}
        <div class="th-links">
          ${refs ? `<div class="th-link-row"><span>相关人物</span><div>${refs}</div></div>` : ''}
          ${evs ? `<div class="th-link-row"><span>相关事件</span><div>${evs}</div></div>` : ''}
          ${chs ? `<div class="th-link-row"><span>本证篇目</span><div>${chs}</div></div>` : ''}
        </div>
      </article>`;
    }).join('');

    /* 人物群像：按 role 分组 */
    const groupHtml = THEMES.groups.map(g => {
      const chips = g.members.map(m =>
        `<span class="th-chip sj-jump" data-fig="${m.id}" title="${esc(m.id)}">${esc(m.name)}</span>`).join('');
      return `<div class="th-group">
        <div class="th-group-head"><b>${esc(g.title)}</b><span class="th-group-count">${g.count} 人</span></div>
        <p class="th-group-intro">${esc(g.intro)}</p>
        <div class="th-group-chips">${chips}</div>
      </div>`;
    }).join('');

    /* 战争长编 */
    const battleRows = THEMES.battles.map(b => `
      <tr>
        <td class="th-year">${esc(b.year)}</td>
        <td>${b.eventId ? `<span class="sj-jump th-evlink" data-ev="${b.eventId}">${esc(b.name)}</span>` : esc(b.name)}</td>
        <td>${esc(b.placeName || '—')}</td>
        <td class="th-result">${esc(b.result || '—')}</td>
      </tr>`).join('');

    /* 王朝世系（ancestor 为人物 ID，转姓名） */
    const lnRows = THEMES.lineages.map(l => {
      const anc = l.ancestor ? (IDX.fig.get(l.ancestor) ? IDX.fig.get(l.ancestor).name : l.ancestor) : '—';
      return `
      <tr>
        <td><b>${esc(l.name)}</b></td>
        <td>${esc(l.polity || '—')}</td>
        <td>${esc(anc)}</td>
        <td>${l.members} 人</td>
        <td class="sj-dim">${esc(l.note || '')}</td>
      </tr>`;
    }).join('');

    const method = M.method.map(x => `<li>${esc(x)}</li>`).join('');

    el('main-content').innerHTML = `
      <section class="sj-block th-hero">
        <h2 class="ink-title">${esc(M.title)}</h2>
        <p class="sj-note">${esc(M.subtitle)}</p>
        <div class="sj-stats">
          <div class="stat-pill"><b>${c.themes}</b><span>思想议题</span></div>
          <div class="stat-pill"><b>${c.figures}</b><span>库内人物</span></div>
          <div class="stat-pill"><b>${c.events}</b><span>大事</span></div>
          <div class="stat-pill"><b>${c.battles}</b><span>战役</span></div>
          <div class="stat-pill"><b>${c.lineages}</b><span>世系</span></div>
        </div>
        <nav class="th-nav">${nav}</nav>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">议题：司马迁的八个核心追问</h2>
        ${cards}
      </section>

      <section class="sj-block">
        <h2 class="ink-title">事件类型分布</h2>
        <p class="sj-note">库内 ${c.events} 件大事按本体 eventKind 词表统计；战争与嗣统两类最密，正见三千年"国之大事在祀与戎"。</p>
        <div id="th-kind-host"></div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">人物群像：十五类入史者</h2>
        <p class="sj-note">依本体身份词表自动分组，点击姓名可开人物档案卡；分组口径即《史记》列传的社会覆盖面。</p>
        <div class="th-groups">${groupHtml}</div>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">战争长编：十七役编年</h2>
        <table class="sj-table">
          <thead><tr><th>时间</th><th>战役</th><th>地</th><th>结局</th></tr></thead>
          <tbody>${battleRows}</tbody>
        </table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">王朝世系：二十家</h2>
        <table class="sj-table">
          <thead><tr><th>世系</th><th>国 / 朝</th><th>始祖或首封</th><th>入谱</th><th>说明</th></tr></thead>
          <tbody>${lnRows}</tbody>
        </table>
      </section>

      <section class="sj-block">
        <h2 class="ink-title">方法与依据</h2>
        <ul class="th-method">${method}</ul>
        <p class="sj-dim">${esc(M.sourceNote)}</p>
      </section>`;

    drawKindBar(document.getElementById('th-kind-host'), THEMES.eventKindDist);

    if (!thBound) {
      thBound = true;
      el('main-content').addEventListener('click', function (e) {
        const figEl = e.target.closest('[data-fig]');
        if (figEl) { openFigureCard(figEl.dataset.fig); return; }
        const evEl = e.target.closest('[data-ev]');
        if (evEl) { openEventCard(evEl.dataset.ev); }
      });
    }
  }
  let thBound = false;

  /* ========================= 能力问题 · 作答台 ========================= */
  /* 八问（CQ1–CQ8）逐条作答：可答者由站内既有数据实时计算，未备者标缺。
   * 数据源 data/json/cq.json（主）/ data/shiji-cq.js（file:// 兜底）。 */
  let CQ = (typeof window !== 'undefined' && window.SHIJI_CQ) ? window.SHIJI_CQ : null;
  let cqBound = false;
  const CQ_STATUS = {
    answerable: { lab: '站内可答', cls: 'is-ok' },
    partial: { lab: '部分可答', cls: 'is-part' },
    gap: { lab: '数据待补', cls: 'is-gap' }
  };
  const FIG_ROLE_LABEL = { main: '本传', support: '附见', minor: '旁见' };

  function cqFigureFind(kw) {
    const k = String(kw == null ? '' : kw).trim();
    if (!k) return null;
    let hit = FIG.find(f => f.name === k);
    if (hit) return hit;
    hit = FIG.find(f => (f.alias || []).indexOf(k) >= 0 || f.style === k);
    if (hit) return hit;
    return FIG.find(f => f.name.indexOf(k) >= 0) || null;
  }

  /* ---- CQ1 某篇属五体何体、居第几卷 ---- */
  function cqChapterResult(cid) {
    const c = IDX.ch.get(cid);
    if (!c) return '';
    const bd = (SHIJI_DATA.bodies || []).find(x => x.id === c.body) || {};
    const figs = (c.figures || []).map(n => {
      const f = FIG.find(x => x.name === n);
      return f ? `<span class="cq-chip sj-jump" data-fig="${f.id}">${esc(n)}</span>` : `<span class="cq-chip">${esc(n)}</span>`;
    }).join('');
    return `
      <div class="cq-res-head"><span class="cq-badge">${esc(BODY_LABEL[c.body] || c.body)}</span><b>卷${c.volume} · ${esc(c.title)}</b></div>
      <div class="cq-fields">
        <div><span>五体</span><b>${esc(BODY_LABEL[c.body] || c.body)}</b>${bd.volumeRange ? '<i>' + esc(bd.volumeRange) + '</i>' : ''}</div>
        <div><span>卷次</span><b>第 ${c.volume} 卷</b></div>
        <div><span>篇序</span><b>五体之内第 ${c.seq} 篇</b></div>
        <div><span>全书次第</span><b>第 ${SHIJI_DATA.chapters.findIndex(x => x.id === c.id) + 1} 篇</b></div>
        <div><span>时代范围</span><b>${esc(c.scope || '—')}</b></div>
      </div>
      <p class="cq-brief"><b>篇旨</b>${esc(c.brief || '—')}</p>
      ${bd.desc ? `<p class="cq-dim">五体之义：${esc(bd.desc)}　<a class="cq-link" href="corpus.html#c=${c.id}">打开本篇 ›</a></p>` : `<p class="cq-dim"><a class="cq-link" href="corpus.html#c=${c.id}">打开本篇 ›</a></p>`}
      ${figs ? `<div class="cq-block"><b>本篇人物</b><div class="cq-chiplist">${figs}</div></div>` : ''}`;
  }

  /* ---- CQ3 某人见于哪些篇目、身份为何 ---- */
  function cqFigureResult(f) {
    const chs = (f.chapters || []).map(c => {
      const ch = IDX.ch.get(c.id);
      if (!ch) return '';
      return `<a class="cq-chlink" href="corpus.html#c=${ch.id}"><span>卷${ch.volume} 《${esc(ch.title)}》</span><b>${esc(FIG_ROLE_LABEL[c.role] || c.role || '')}</b></a>`;
    }).join('');
    const rel = (f.relations || []).map(r => {
      const t = IDX.fig.get(r.target);
      return t ? `<span class="cq-chip sj-jump" data-fig="${t.id}">${esc(REL_LABEL[r.type] || r.type)} · ${esc(t.name)}</span>` : '';
    }).join('');
    return `
      <div class="cq-res-head"><span class="cq-badge">${esc(ROLE_LABEL[f.role] || f.role || '—')}</span><b>${esc(f.name)}${f.style ? '<i>字' + esc(f.style) + '</i>' : ''}</b></div>
      <div class="cq-fields">
        <div><span>身份类目</span><b>${esc(ROLE_LABEL[f.role] || f.role || '—')}</b></div>
        <div><span>时代</span><b>${esc(f.era || '—')}</b></div>
        <div><span>官职爵位</span><b>${esc(f.title || '—')}</b></div>
        <div><span>见于篇目</span><b>${(f.chapters || []).length} 篇</b></div>
        <div><span>跨史统一键</span><b class="cq-key">${esc(f.globalKey || '—')}</b></div>
      </div>
      <div class="cq-block"><b>所涉篇目</b><div class="cq-chlinks">${chs || '<span class="sj-dim">无</span>'}</div></div>
      ${rel ? `<div class="cq-block"><b>人物关系</b><div class="cq-chiplist">${rel}</div></div>` : ''}
      ${f.note ? `<p class="cq-brief"><b>小传</b>${esc(f.note)}</p>` : ''}`;
  }

  /* ---- CQ4 太史公曰 ---- */
  function cqTaishigongBody() {
    const d = CQ.cq4;
    const withRows = d.chapters.filter(x => x.count > 0).map(x =>
      `<tr><td>卷${x.volume}</td><td>${esc(x.title)}</td><td>${esc(x.bodyLabel)}</td><td class="cq-num">${x.count}</td><td class="sj-dim">${esc(x.roles.join('、'))}</td></tr>`).join('');
    const noList = d.noComment.map(x => `<span class="cq-chip">卷${x.id.slice(3).replace(/^0+/, '')}—${esc(x.title)}<i>${esc(x.bodyLabel)}</i></span>`).join('');
    const multiList = d.multi.map(x => `<span class="cq-chip">${esc(x.title)}<i>${x.count} 处</i></span>`).join('');
    const concepts = d.concepts.map(t => `
      <div class="cq-concept">
        <b>${esc(t.title)}</b>
        <p>${esc(t.thesis)}</p>
        <div class="cq-chiplist">${(t.chapters || []).map(c => c.id ? `<a class="cq-chlink" href="corpus.html#c=${c.id}"><span>《${esc(c.title)}》</span></a>` : '').join('')}</div>
      </div>`).join('');
    return `
      <div class="sj-stats">
        <div class="stat-pill"><b>${d.total}</b><span>「太史公曰」处数</span></div>
        <div class="stat-pill"><b>${d.chaptersWith}</b><span>含有此论之篇</span></div>
        <div class="stat-pill"><b>${d.noComment.length}</b><span>全篇无论赞</span></div>
        <div class="stat-pill"><b>${d.multi.length}</b><span>一篇多处</span></div>
      </div>
      <p class="cq-dim">检索底本：${esc(d.source)}。${esc(d.crossCheck.note)}</p>
      ${d.crossCheck.diff.length ? `<div class="cq-block"><b>两本互异之篇（校本／白文本）</b><div class="cq-chiplist">${d.crossCheck.diff.map(x => `<span class="cq-chip">${esc(x.title)}<i>${x.kanripo} / ${x.baiwen}</i></span>`).join('')}</div></div>` : ''}
      <div class="cq-block"><b>逐篇分布（按卷次）</b>
        <div class="cq-tablewrap"><table class="sj-table cq-table"><thead><tr><th>卷</th><th>篇名</th><th>体</th><th>处数</th><th>位置</th></tr></thead><tbody>${withRows}</tbody></table></div>
      </div>
      <div class="cq-two">
        <div class="cq-block"><b>全篇无论赞者（${d.noComment.length} 篇）</b><div class="cq-chiplist">${noList}</div></div>
        <div class="cq-block"><b>一篇两见以上者（${d.multi.length} 篇）</b><div class="cq-chiplist">${multiList}</div></div>
      </div>
      <div class="cq-block"><b>史义概念层（以主题研究八议题为归属）</b>
        <p class="cq-dim">${esc(d.conceptNote)}</p>
        <div class="cq-concepts">${concepts}</div>
      </div>`;
  }

  /* ---- CQ5 八书 ---- */
  function cqBookBody() {
    const rows = CQ.cq5.books.map(b => `
      <tr>
        <td><b>卷${b.volume} ${esc(b.title)}</b>${b.scope ? '<i class="sj-dim"> · ' + esc(b.scope) + '</i>' : ''}</td>
        <td>${esc(b.institution)}</td>
        <td>${esc(b.brief)}</td>
        <td class="cq-num">${b.taishigong}</td>
        <td><a class="cq-link" href="corpus.html#c=${b.id}">阅读 ›</a></td>
      </tr>`).join('');
    return `
      <div class="cq-tablewrap"><table class="sj-table">
        <thead><tr><th>篇目</th><th>所记典制</th><th>沿革（篇旨）</th><th>论赞</th><th>正文</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="cq-dim">${esc(CQ.cq5.basis)}</p>`;
  }

  /* ---- CQ6 诸侯国世系与大事 ---- */
  function cqStateResult(lid) {
    const l = CQ.cq6.lineages.find(x => x.id === lid);
    if (!l) return '';
    const members = l.members.map(m => `<span class="cq-chip sj-jump" data-fig="${m.id}">${esc(m.name)}<i>${esc(ROLE_LABEL[m.role] || m.era || '')}</i></span>`).join('');
    const evs = l.events.map(e => `<div class="cq-evrow"><span class="cq-ev-year">${esc(e.year)}</span><span class="sj-jump" data-ev="${e.id}">${esc(e.name)}</span><i>${esc(e.kind)}</i></div>`).join('') || '<p class="sj-dim">库内无该世系成员所涉大事。</p>';
    const chs = l.chapters.map(c => `<a class="cq-chlink" href="corpus.html#c=${c.id}"><span>《${esc(c.title)}》</span></a>`).join('');
    return `
      <div class="cq-res-head"><span class="cq-badge">${esc(l.polity)}</span><b>${esc(l.name)}</b></div>
      <div class="cq-fields">
        <div><span>国 / 朝</span><b>${esc(l.polity)}</b></div>
        <div><span>始祖或首封</span><b>${esc(l.ancestorName || '—')}</b></div>
        <div><span>入谱人数</span><b>${l.memberCount} 人</b></div>
        <div><span>所涉大事</span><b>${l.eventCount} 件</b></div>
      </div>
      ${l.note ? `<p class="cq-brief"><b>世系说明</b>${esc(l.note)}</p>` : ''}
      <div class="cq-block"><b>世系成员</b><div class="cq-chiplist">${members || '<span class="sj-dim">无</span>'}</div></div>
      <div class="cq-block"><b>大事编年</b>${evs}</div>
      ${chs ? `<div class="cq-block"><b>所涉篇目</b><div class="cq-chlinks">${chs}</div></div>` : ''}`;
  }

  /* ---- CQ8 互文对应 ---- */
  function cqIntertextBody() {
    const rows = CQ.cq8.汉书.map(m => `
      <tr>
        <td><b>《${esc(m.sjTitle)}》</b><i class="sj-dim"> · ${esc(m.sjChapter)}</i></td>
        <td>${m.counterparts.length ? m.counterparts.map(c => '《' + esc(c.title) + '》<i class="sj-dim">（' + esc(c.chapterId) + '）</i>').join('、') : '<span class="sj-dim">《汉书》无对应专篇</span>'}</td>
        <td class="sj-dim">${esc(m.note)}</td>
      </tr>`).join('');
    const books = CQ.cq8.books.map(b =>
      `<div class="cq-bk ${b.status === 'gap' ? 'is-gap' : 'is-ok'}"><b>${esc(b.label)}</b><span class="cq-status ${b.status === 'gap' ? 'is-gap' : 'is-ok'}">${b.status === 'gap' ? '待建' : '已列对照'}</span><p>${esc(b.note)}</p></div>`).join('');
    return `
      <div class="cq-tablewrap"><table class="sj-table">
        <thead><tr><th>《史记》篇</th><th>对应篇目</th><th>体例之变</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="cq-dim">${esc(CQ.cq8.note)}</p>
      <div class="cq-books">${books}</div>`;
  }

  /* ---- 缺口问（CQ2 / CQ7） ---- */
  function cqGapBody(q) {
    return `
      <div class="cq-gapbox">
        <p class="cq-gap-t">本站现状：${esc(q.answer)}</p>
        <p class="cq-gap-k"><b>所需数据</b>${esc(q.dataset)}</p>
      </div>`;
  }

  /* ---- 单问卡片 ---- */
  function cqCard(q) {
    const st = CQ_STATUS[q.status] || CQ_STATUS.gap;
    let body = '';
    if (q.ui === 'chapter') {
      const groups = BODY_ORDER.map(b => {
        const opts = SHIJI_DATA.chapters.filter(c => c.body === b)
          .map(c => `<option value="${c.id}">卷${c.volume} ${esc(c.title)}</option>`).join('');
        return `<optgroup label="${esc(BODY_LABEL[b])}">${opts}</optgroup>`;
      }).join('');
      body = `<div class="cq-pickrow"><label>篇目<select class="cq-select" data-pick="chapter">
        <option value="">— 选择篇目（130 篇）—</option>${groups}</select></label></div>
        <div class="cq-result" data-result="chapter"><p class="cq-hint">选择篇目后，显示其五体归属、卷次与篇旨。</p></div>`;
    } else if (q.ui === 'figure') {
      const opts = FIG.map(f => `<option value="${esc(f.name)}"></option>`).join('');
      body = `<div class="cq-pickrow"><label>人物<input class="cq-input" list="cq-fig-list" data-pick="figure" placeholder="输入姓名，如 项羽、孔子、卫青"><datalist id="cq-fig-list">${opts}</datalist></label></div>
        <div class="cq-result" data-result="figure"><p class="cq-hint">输入或选择人物姓名（库内 245 人），显示其身份与所涉篇目。</p></div>`;
    } else if (q.ui === 'taishigong') {
      body = cqTaishigongBody();
    } else if (q.ui === 'book') {
      body = cqBookBody();
    } else if (q.ui === 'state') {
      const opts = CQ.cq6.lineages.map(l => `<option value="${l.id}">${esc(l.polity)} · ${esc(l.name)}</option>`).join('');
      body = `<div class="cq-pickrow"><label>国 / 朝<select class="cq-select" data-pick="state">
        <option value="">— 选择诸侯国或朝代（20 家）—</option>${opts}</select></label></div>
        <div class="cq-result" data-result="state"><p class="cq-hint">选择后，显示世系成员、始祖与所涉大事编年。</p></div>
        <div class="cq-gapbox cq-gap-inline"><p class="cq-gap-k"><b>都城缺口</b>${esc(CQ.cq6.gap)}</p></div>`;
    } else if (q.ui === 'intertext') {
      body = cqIntertextBody();
    } else {
      body = cqGapBody(q);
    }
    return `
      <article class="cq-card ${st.cls}" id="${q.id}">
        <header class="cq-head">
          <span class="cq-no">${q.id}</span>
          <div class="cq-qwrap">
            <h3 class="cq-q">${esc(q.q)}</h3>
            <div class="cq-meta"><span class="cq-coord">${esc(q.by)}</span><span class="cq-status ${st.cls}">${st.lab}</span></div>
          </div>
        </header>
        <p class="cq-dataset"><b>数据源</b>${esc(q.dataset)}</p>
        <div class="cq-answer">${body}</div>
      </article>`;
  }

  function cqBind() {
    if (cqBound) return;
    cqBound = true;
    const host = el('main-content');
    host.addEventListener('change', function (e) {
      const sc = e.target.closest('[data-pick="chapter"]');
      if (sc) {
        const r = host.querySelector('[data-result="chapter"]');
        if (r) r.innerHTML = sc.value ? cqChapterResult(sc.value)
          : '<p class="cq-hint">选择篇目后，显示其五体归属、卷次与篇旨。</p>';
        return;
      }
      const ss = e.target.closest('[data-pick="state"]');
      if (ss) {
        const r = host.querySelector('[data-result="state"]');
        if (r) r.innerHTML = ss.value ? cqStateResult(ss.value)
          : '<p class="cq-hint">选择后，显示世系成员、始祖与所涉大事编年。</p>';
      }
    });
    host.addEventListener('input', function (e) {
      const fi = e.target.closest('[data-pick="figure"]');
      if (!fi) return;
      const r = host.querySelector('[data-result="figure"]');
      if (!r) return;
      if (!fi.value) { r.innerHTML = '<p class="cq-hint">输入或选择人物姓名（库内 245 人），显示其身份与所涉篇目。</p>'; return; }
      const f = cqFigureFind(fi.value);
      r.innerHTML = f ? cqFigureResult(f) : '<p class="cq-hint">未找到该人物，请改用候选列表中的姓名（或表字、别称）。</p>';
    });
    host.addEventListener('click', function (e) {
      const figEl = e.target.closest('[data-fig]');
      if (figEl && !e.target.closest('a')) { openFigureCard(figEl.dataset.fig); return; }
      const evEl = e.target.closest('[data-ev]');
      if (evEl && !e.target.closest('a')) openEventCard(evEl.dataset.ev);
    });
  }

  function renderCq() {
    const host = el('main-content');
    if (!CQ) {
      host.innerHTML = '<section class="sj-block"><p class="sj-note">能力问题数据载入中；若直开本地文件，请改用 HTTP 访问或确认 data/shiji-cq.js 存在。</p></section>';
      return;
    }
    const M = CQ.meta, Q = CQ.questions;
    const nav = Q.map(q => {
      const st = CQ_STATUS[q.status] || CQ_STATUS.gap;
      return `<a class="cq-anchor ${st.cls}" href="#${q.id}"><span class="cq-anchor-no">${q.id}</span>${esc(q.short || '')}</a>`;
    }).join('');
    const cards = Q.map(cqCard).join('');
    const method = (M.method || []).map(x => `<li>${esc(x)}</li>`).join('');
    host.innerHTML = `
      <section class="sj-block cq-hero">
        <h2 class="ink-title">${esc(M.title)}</h2>
        <p class="sj-note">${esc(M.subtitle)}</p>
        <div class="sj-stats">
          <div class="stat-pill"><b>${M.counts.total}</b><span>能力问题</span></div>
          <div class="stat-pill"><b>${M.counts.answerable}</b><span>站内可答</span></div>
          <div class="stat-pill"><b>${M.counts.partial}</b><span>部分可答</span></div>
          <div class="stat-pill"><b>${M.counts.gap}</b><span>数据待补</span></div>
        </div>
        <nav class="cq-nav">${nav}</nav>
      </section>
      <section class="sj-block"><div class="cq-list">${cards}</div></section>
      <section class="sj-block">
        <h2 class="ink-title">口径与方法</h2>
        <ul class="cq-method">${method}</ul>
        <p class="sj-dim">${esc(M.sourceNote)}</p>
      </section>`;
    cqBind();
  }

  /* ========================= 数据加载（JSON 主数据源 / JS 兜底） ========================= */
  /* 主题研究数据（独立于五件套，缺失时主题页退化为空态） */
  let THEMES = (typeof window !== 'undefined' && window.SHIJI_THEMES)
    ? window.SHIJI_THEMES : null;

  async function loadJson() {
    if (typeof fetch !== 'function') return;
    const J = './data/json/';
    try {
      const names = ['schema.json', 'catalog.json', 'figures.json', 'events.json', 'series.json'];
      const res = await Promise.all(names.map(n => fetch(J + n).then(r => {
        if (!r.ok) throw new Error(n);
        return r.text();
      }).then(t => JSON.parse(t))));
      SHIJI_ONTOLOGY = res[0];
      SHIJI_DATA = res[1];
      FIG = res[2].items;
      EV = res[3];
      SERIES = res[4];
      IDX = buildIdx();
    } catch (e) { /* 保留全局兜底数据 */ }
    try {
      if (typeof fetch === 'function' && !THEMES) {
        const r = await fetch(J + 'themes.json');
        if (r.ok) THEMES = await r.json();
      }
    } catch (e) { /* 主题兜底缺失时主题页显示空态 */ }
    try {
      if (typeof fetch === 'function' && !CQ) {
        const r = await fetch(J + 'cq.json');
        if (r.ok) CQ = await r.json();
      }
    } catch (e) { /* 能力问题兜底缺失时作答台显示空态 */ }
    try {
      if (typeof fetch === 'function' && !ATLAS) {
        const rs = await Promise.all(['atlas.json', 'places.json', 'names.json']
          .map(n => fetch(J + n).then(r => r.ok ? r.json() : null)));
        ATLAS = rs[0] || (typeof window !== 'undefined' ? window.SHIJI_ATLAS : null) || null;
        PLACES = rs[1] || (typeof window !== 'undefined' ? window.SHIJI_PLACES : null) || null;
        NAMES = rs[2] || (typeof window !== 'undefined' ? window.SHIJI_NAMES : null) || null;
      }
    } catch (e) { /* 时空数据缺失时地图页显示空态 */ }
  }


  /* ========================= 时空地图（atlas） ========================= */
  const ATLAS_VIEW = { lon0: 96, lon1: 135, lat0: 16, lat1: 49 };
  /* 底图阶段表：18 阶段（政权疆域层 polity），年份区间用于时间轴定位 */
  const AT_PERIOD = [
    ['zhanguo', '战国', -403, -222, 'zhanguo/s_zhanguo_a.geojson'],
    ['qin', '秦', -221, -202, 'qin/s_qin.geojson'],
    ['xihan', '西汉', -202, 24, 'xihan/s_xihan_a.geojson'],
    ['donghan', '东汉', 25, 220, 'donghan/s_donghan.geojson'],
    ['sanguo', '三国', 220, 280, 'sanguo/s_sanguo.geojson'],
    ['xijin', '西晋', 280, 316, 'xijin/s_xijin.geojson'],
    ['dongjin', '东晋', 317, 420, 'dongjin/s_dongjin_317.geojson'],
    ['nanbei', '南北朝', 420, 581, 'nanbei/s_nanbei_0.geojson'],
    ['sui', '隋', 581, 618, 'sui/s_sui.geojson'],
    ['tang', '唐', 618, 907, 'tang/s_tang_0.geojson'],
    ['wudai', '五代十国', 907, 960, 'wudai/s_wudai_955.geojson'],
    ['beisong', '北宋', 960, 1127, 'beisong/s_beisong_a.geojson'],
    ['nansong', '南宋', 1127, 1279, 'nansong/s_nansong_1127.geojson'],
    ['yuan', '元', 1279, 1367, 'yuan/s_yuan.geojson'],
    ['ming', '明', 1368, 1644, 'ming/s_ming_0a.geojson'],
    ['qing', '清', 1644, 1912, 'qing/s_qing_1652.geojson'],
    ['roc', '民国', 1912, 1949, 'roc/s_roc.geojson'],
    ['prc', '当代', 1949, 9999, 'prc/s_prc.geojson']
  ];
  const AT_PERIOD_LABEL = {}, AT_PERIOD_FILE = {};
  AT_PERIOD.forEach(r => { AT_PERIOD_LABEL[r[0]] = r[1]; AT_PERIOD_FILE[r[0]] = r[4]; });
  const AT_COLOR = { figure: '#8b5a2b', event: '#b03a2c', battle: '#6a3d9a' };
  let ATLAS_STATE = { t: -1000, base: null, basePeriod: null, pts: [] };

  function atPeriod(t) {
    if (t == null) return 'xihan';
    for (const r of AT_PERIOD) { if (t <= r[3]) return r[0]; }
    return 'prc';
  }
  function atInSpan(t, a, b) {
    if (t == null) return false;
    const lo = (a == null ? -99999 : a), hi = (b == null ? 99999 : b);
    return t >= lo && t <= hi;
  }
  function atYear(v) {
    if (v == null) return '—';
    return v < 0 ? '前' + (-v) : String(v);
  }
  function atProj(W, H, lon, lat) {
    const v = ATLAS_VIEW;
    return [(lon - v.lon0) / (v.lon1 - v.lon0) * W,
            (v.lat1 - lat) / (v.lat1 - v.lat0) * H];
  }

  async function atLoadBase(period) {
    if (ATLAS_STATE.basePeriod === period && ATLAS_STATE.base) return ATLAS_STATE.base;
    try {
      const r = await fetch('./data/geo/' + AT_PERIOD_FILE[period]);
      if (r.ok) { ATLAS_STATE.base = await r.json(); ATLAS_STATE.basePeriod = period; }
    } catch (e) { /* 底图缺失时仅绘点位 */ }
    return ATLAS_STATE.base;
  }

  function atDrawBase(ctx, W, H, gj) {
    if (!gj) return;
    (gj.features || []).forEach(f => {
      const g = f.geometry; if (!g) return;
      const role = (f.properties || {}).role;
      const polys = g.type === 'Polygon' ? [g.coordinates]
        : (g.type === 'MultiPolygon' ? g.coordinates : []);
      polys.forEach(rings => {
        ctx.beginPath();
        rings.forEach(ring => {
          ring.forEach((c, i) => {
            const pt = atProj(W, H, c[0], c[1]);
            i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]);
          });
          ctx.closePath();
        });
        ctx.fillStyle = role === 'main' ? 'rgba(176,58,44,.15)' : 'rgba(188,172,140,.20)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(122,90,50,.38)'; ctx.lineWidth = .6; ctx.stroke();
      });
    });
  }

  function atCollect(t) {
    const out = [];
    (ATLAS.figures || []).forEach(f => {
      if (atInSpan(t, f.tFrom, f.tTo) && f.lon != null)
        out.push({ k: 'figure', id: f.id, name: f.name, lon: f.lon, lat: f.lat,
                   sub: f.era + ' · ' + (f.nativePlace || '籍贯未详') });
    });
    (ATLAS.events || []).forEach(e => {
      if (atInSpan(t, e.tFrom, e.tTo) && e.lon != null)
        out.push({ k: 'event', id: e.id, name: e.name, lon: e.lon, lat: e.lat,
                   sub: e.year + ' · ' + (e.placeNames || '') });
    });
    (ATLAS.battles || []).forEach(b => {
      if (b.yearNum != null && Math.abs(b.yearNum - t) <= 30 && b.lon != null)
        out.push({ k: 'battle', id: b.id, name: b.name, lon: b.lon, lat: b.lat,
                   sub: b.year + ' · ' + (b.result || '') });
    });
    return out;
  }

  function atRender() {
    const cv = document.getElementById('at-canvas'); if (!cv) return;
    const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
    atDrawBase(ctx, W, H, ATLAS_STATE.base);
    ctx.strokeStyle = 'rgba(120,90,50,.12)'; ctx.lineWidth = .5;
    for (let lon = 100; lon <= 130; lon += 5) {
      const x = atProj(W, H, lon, 0)[0];
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let lat = 20; lat <= 45; lat += 5) {
      const y = atProj(W, H, 0, lat)[1];
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const pts = atCollect(ATLAS_STATE.t);
    ATLAS_STATE.pts = [];
    pts.forEach(p => {
      const xy = atProj(W, H, p.lon, p.lat);
      ATLAS_STATE.pts.push({ x: xy[0], y: xy[1], p: p });
      ctx.beginPath();
      ctx.arc(xy[0], xy[1], p.k === 'battle' ? 4.6 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = AT_COLOR[p.k]; ctx.globalAlpha = .82; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = .8; ctx.stroke();
    });
    const lab = document.getElementById('at-count');
    if (lab) lab.textContent = pts.length;
  }

  function atHit(cv, ev) {
    const r = cv.getBoundingClientRect();
    const x = (ev.clientX - r.left) * cv.width / r.width;
    const y = (ev.clientY - r.top) * cv.height / r.height;
    let best = null, bd = 1e9;
    ATLAS_STATE.pts.forEach(o => {
      const d = (o.x - x) * (o.x - x) + (o.y - y) * (o.y - y);
      if (d < bd) { bd = d; best = o; }
    });
    return (best && bd < 90) ? best : null;
  }

  function atBind() {
    const cv = document.getElementById('at-canvas'); if (!cv) return;
    const tip = document.getElementById('at-tip');
    cv.onmousemove = ev => {
      const hit = atHit(cv, ev);
      if (hit) {
        const r = cv.getBoundingClientRect();
        tip.style.display = 'block';
        tip.style.left = (ev.clientX - r.left + 12) + 'px';
        tip.style.top = (ev.clientY - r.top + 12) + 'px';
        tip.innerHTML = '<b>' + hit.p.name + '</b><br>' + hit.p.sub;
        cv.style.cursor = 'pointer';
      } else { tip.style.display = 'none'; cv.style.cursor = 'default'; }
    };
    cv.onmouseleave = () => { tip.style.display = 'none'; };
    cv.onclick = ev => {
      const hit = atHit(cv, ev);
      if (!hit) return;
      if (hit.p.k === 'figure') openFigureCard(hit.p.id);
      else openEventCard(hit.p.id);
    };
    const rg = document.getElementById('at-range');
    if (rg) {
      rg.oninput = () => {
        ATLAS_STATE.t = parseInt(rg.value, 10);
        const t = document.getElementById('at-tval');
        if (t) t.textContent = atYear(ATLAS_STATE.t);
        const p = atPeriod(ATLAS_STATE.t);
        const bp = document.getElementById('at-period');
        if (bp) bp.textContent = AT_PERIOD_LABEL[p];
        atRender();
        atLoadBase(p).then(() => atRender());
      };
    }
  }

  /* 地名规范化表：数据来自 places.json（DuckDB 导出） */
  function atPlacesInit() {
    const body = document.getElementById('at-place-body');
    if (!body || !PLACES) return;
    const q = document.getElementById('at-place-q');
    const render = () => {
      const key = (q ? q.value : '').trim();
      const list = (PLACES.places || []).filter(x => !key || (x.key || '').indexOf(key) >= 0 || (x.key || '').indexOf(key) >= 0 || (x.modern || '').indexOf(key) >= 0);
      const cnt = document.getElementById('at-place-n');
      if (cnt) cnt.textContent = '共 ' + list.length + ' / ' + PLACES.places.length + ' 条';
      body.innerHTML = list.map(x => {
        const ql = ({ unique: '双源一致', multi: '多候选同址', diverge: '多候选取近', conflict: '史籍为准', stated: '史籍独证' })[x.quality] || x.quality || '—';
        const tip = (x.quality === 'conflict' && x.conflictKm != null) ? ' title="与史籍坐标约差 ' + Math.round(x.conflictKm) + ' km，已取史籍坐标为准"' : '';
        const qcell = x.quality === 'conflict' ? '<b' + tip + '>' + ql + '</b>' : '<span class="sj-dim"' + tip + '>' + ql + '</span>';
        return '<tr><td><b>' + esc(x.key || '') + '</b></td><td>' + esc(x.locType || '') + '</td><td>' + esc(x.modern || '') + '</td>'
          + '<td>' + (x.lon != null && x.lat != null ? x.lon.toFixed(3) + ', ' + x.lat.toFixed(3) : '—') + '</td>'
          + '<td>' + qcell + '</td>'
          + '<td class="sj-dim">' + esc(x.src || '') + '</td></tr>';
      }).join('');
    };
    if (q) q.addEventListener('input', render);
    render();
  }

  /* 称谓清洗与同名消歧：数据来自 names.json（DuckDB 导出） */
  function namePanel() {
    if (!NAMES) return '';
    const ts = NAMES.typeStats || [];
    const cf = NAMES.conflicts || [];
    return '<div class="sj-block sj-name-panel">'
      + '<p class="sj-note">称谓清洗：' + NAMES.stats.figures + ' 位人物共 ' + NAMES.stats.tokens + ' 个称谓，按 ' + ts.length + ' 类归一（主名 · 身份 · 号／别称 · 封爵 · 称号 · 名 · 字 · 官称 · 子称 · 氏族称 · 关系）。</p>'
      + '<div class="sj-chips">' + ts.map(t => '<span class="sj-chip">' + esc(t.type) + ' <b>' + t.n + '</b></span>').join('') + '</div>'
      + (cf.length ? '<p class="sj-note">同名封号 ' + cf.length + ' 组已标消歧：'
          + cf.map(c => '<span class="sj-chip sj-chip-warn">' + esc(c.token) + ' × ' + c.nFigures + '（' + esc(String(c.figureIds)) + '）</span>').join('') + '</p>' : '')
      + '</div>';
  }

  function renderAtlas() {
    const host = document.getElementById('main-content');
    if (!ATLAS) {
      host.innerHTML = '<section class="sj-block"><p class="sj-note">时空数据载入中；若直开本地文件，请改用 HTTP 方式访问，或确认 data/shiji-atlas.js 存在。</p></section>';
      return;
    }
    const S = ATLAS.stats;
    ATLAS_STATE.t = -1000;
    host.innerHTML = ''
      + '<section class="sj-block">'
      + '<h2 class="ink-title">时空地图 · 时间与地理两轴</h2>'
      + '<p class="sj-note">以时间轴（前 2900 — 公元 25）与地理坐标两轴定位站内实体；底图取历朝政区面，随时代自动切换。点位可悬停查看、点击开实体档案。</p>'
      + '<div class="at-stats">'
      + '<div class="stat-pill"><b>' + S.figuresLocated + '</b><span>人物落点 / ' + S.figures + '</span></div>'
      + '<div class="stat-pill"><b>' + S.eventsLocated + '</b><span>事件落点 / ' + S.events + '</span></div>'
      + '<div class="stat-pill"><b>' + S.battlesLocated + '</b><span>战役落点 / ' + S.battles + '</span></div>'
      + '<div class="stat-pill"><b id="at-count">0</b><span>当前时段可见</span></div>'
      + '</div>'
      + '<div class="at-controls">'
      + '<label class="at-tl">时间轴 <input type="range" id="at-range" min="-2900" max="25" step="5" value="-1000"></label>'
      + '<span class="at-tnow">当前 <b id="at-tval">前1000</b> · 底图 <b id="at-period">战国</b></span>'
      + '</div>'
      + '<div class="at-mapwrap"><canvas id="at-canvas" width="1180" height="560"></canvas>'
      + '<div id="at-tip" class="at-tip"></div></div>'
      + '<div class="at-legend">'
      + '<span><i style="background:#8b5a2b"></i>人物</span>'
      + '<span><i style="background:#b03a2c"></i>事件</span>'
      + '<span><i style="background:#6a3d9a"></i>战役</span>'
      + '<span class="at-tip-inline">悬停看点名，点击开档案</span></div>'
      + '</section>'
      + '<section class="sj-block">'
      + '<h2 class="ink-title">时代分布 · 时间维一览</h2>'
      + '<table class="sj-table"><thead><tr><th>时代</th><th>纪年区间</th><th>人物</th><th>事件</th></tr></thead><tbody id="at-era-body"></tbody></table>'
      + '</section>'
      + '<section class="sj-block">'
      + '<h2 class="ink-title">地名规范化 · 古名与今地对照</h2>'
      + '<p class="sj-note">共 ' + (PLACES ? PLACES.places.length : 0) + ' 条地名，按 CHGIS V6 点位与史注核定今地、经纬与依据；区域型地名（匈奴、漠北、狄等）无点坐标，不落点。</p>'
      + '<div class="sj-ef-bar"><input class="sj-input" id="at-place-q" placeholder="搜古名 / 今地，如：平阳、洛阳、邯郸"><span class="sj-count" id="at-place-n">共 ' + (PLACES ? PLACES.places.length : 0) + ' 条</span></div>'
      + '<div class="sj-tablewrap"><table class="sj-table"><thead><tr><th>古名</th><th>类型</th><th>今地</th><th>经纬</th><th>互校</th><th>依据</th></tr></thead><tbody id="at-place-body"></tbody></table></div>'
      + '</section>';
    const tbody = document.getElementById('at-era-body');
    (ATLAS.era || []).forEach(er => {
      const nf = (ATLAS.figures || []).filter(f => f.era === er.era).length;
      const ne = (ATLAS.events || []).filter(e => e.era === er.era).length;
      tbody.insertAdjacentHTML('beforeend',
        '<tr><td>' + er.era + '</td><td>' + atYear(er.fromYear) + ' — ' + atYear(er.toYear)
        + '</td><td>' + nf + '</td><td>' + ne + '</td></tr>');
    });
    atBind();
    atPlacesInit();
    atRender();
    atLoadBase(atPeriod(ATLAS_STATE.t)).then(() => atRender());
  }

  /* ========================= 入口 ========================= */
  function appInit(page) {
    if (page === 'home') renderHome();
    else if (page === 'chapters') renderChapters();
    else if (page === 'entities') renderEntities();
    else if (page === 'ontology') renderOntology();
    else if (page === 'corpus') renderCorpus();
    else if (page === 'series') renderSeries();
    else if (page === 'themes') renderThemes();
    else if (page === 'cq') renderCq();
    else if (page === 'atlas') renderAtlas();
  }

  async function boot(page) {
    await loadJson();
    appInit(page);
    return { figures: FIG.length, events: EV.events.length };
  }

  return {
    appInit, boot, loadJson, openFigureCard, openEventCard,
    stats: { figures: FIG.length, events: EV.events.length, battles: EV.battles.length, places: EV.places.length, lineages: EV.lineages.length },
    cqStats: CQ ? CQ.meta.counts : null
  };
})();
