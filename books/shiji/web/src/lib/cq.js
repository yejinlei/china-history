/* 能力问题作答台：各题正文的 HTML 组装，逐点对应老站 assets/app.js 的 cq* 函数。
 * 参数统一用 ctx 传入已装载数据，便于 Vue 侧复用同一份内存实例。 */

export function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export const CQ_STATUS = {
  answerable: { lab: '站内可答', cls: 'is-ok' },
  partial: { lab: '部分可答', cls: 'is-part' },
  gap: { lab: '数据待补', cls: 'is-gap' },
};

export const FIG_ROLE_LABEL = { main: '本传', support: '附见', minor: '旁见' };

export const BODY_LABEL = { benji: '本纪', biao: '表', shu: '书', shijia: '世家', liezhuan: '列传' };
export const BODY_ORDER = ['benji', 'biao', 'shu', 'shijia', 'liezhuan'];

export function cqFigureFind(kw, figures) {
  const k = String(kw == null ? '' : kw).trim();
  if (!k) return null;
  let hit = figures.find((f) => f.name === k);
  if (hit) return hit;
  hit = figures.find((f) => (f.alias || []).indexOf(k) >= 0 || f.style === k);
  if (hit) return hit;
  return figures.find((f) => f.name.indexOf(k) >= 0) || null;
}

/* ---- CQ1 某篇属五体何体、居第几卷 ---- */
export function cqChapterResult(cid, ctx) {
  const c = ctx.idx.ch.get(cid);
  if (!c) return '';
  const bd = (ctx.bodies || []).find((x) => x.id === c.body) || {};
  const figs = (c.figures || []).map((n) => {
    const f = (ctx.figures || []).find((x) => x.name === n);
    return f ? `<span class="cq-chip sj-jump" data-fig="${f.id}">${esc(n)}</span>` : `<span class="cq-chip">${esc(n)}</span>`;
  }).join('');
  const all = ctx.chapters || [];
  return `
    <div class="cq-res-head"><span class="cq-badge">${esc(BODY_LABEL[c.body] || c.body)}</span><b>卷${c.volume} · ${esc(c.title)}</b></div>
    <div class="cq-fields">
      <div><span>五体</span><b>${esc(BODY_LABEL[c.body] || c.body)}</b>${bd.volumeRange ? '<i>' + esc(bd.volumeRange) + '</i>' : ''}</div>
      <div><span>卷次</span><b>第 ${c.volume} 卷</b></div>
      <div><span>篇序</span><b>五体之内第 ${c.seq} 篇</b></div>
      <div><span>全书次第</span><b>第 ${all.findIndex((x) => x.id === c.id) + 1} 篇</b></div>
      <div><span>时代范围</span><b>${esc(c.scope || '—')}</b></div>
    </div>
    <p class="cq-brief"><b>篇旨</b>${esc(c.brief || '—')}</p>
    ${bd.desc ? `<p class="cq-dim">五体之义：${esc(bd.desc)}　<a class="cq-link" href="corpus.html#c=${c.id}">打开本篇 ›</a></p>` : `<p class="cq-dim"><a class="cq-link" href="corpus.html#c=${c.id}">打开本篇 ›</a></p>`}
    ${figs ? `<div class="cq-block"><b>本篇人物</b><div class="cq-chiplist">${figs}</div></div>` : ''}`;
}

/* ---- CQ3 某人见于哪些篇目、身份为何 ---- */
export function cqFigureResult(f, ctx) {
  const rl = (ctx.labels && ctx.labels.role) || {};
  const rel = (ctx.labels && ctx.labels.rel) || {};
  const chs = (f.chapters || []).map((c) => {
    const ch = ctx.idx.ch.get(c.id);
    if (!ch) return '';
    return `<a class="cq-chlink" href="corpus.html#c=${ch.id}"><span>卷${ch.volume} 《${esc(ch.title)}》</span><b>${esc(FIG_ROLE_LABEL[c.role] || c.role || '')}</b></a>`;
  }).join('');
  const relHtml = (f.relations || []).map((r) => {
    const t = ctx.idx.fig.get(r.target);
    return t ? `<span class="cq-chip sj-jump" data-fig="${t.id}">${esc(rel[r.type] || r.type)} · ${esc(t.name)}</span>` : '';
  }).join('');
  return `
    <div class="cq-res-head"><span class="cq-badge">${esc(rl[f.role] || f.role || '—')}</span><b>${esc(f.name)}${f.style ? '<i>字' + esc(f.style) + '</i>' : ''}</b></div>
    <div class="cq-fields">
      <div><span>身份类目</span><b>${esc(rl[f.role] || f.role || '—')}</b></div>
      <div><span>时代</span><b>${esc(f.era || '—')}</b></div>
      <div><span>官职爵位</span><b>${esc(f.title || '—')}</b></div>
      <div><span>见于篇目</span><b>${(f.chapters || []).length} 篇</b></div>
      <div><span>跨史统一键</span><b class="cq-key">${esc(f.globalKey || '—')}</b></div>
    </div>
    <div class="cq-block"><b>所涉篇目</b><div class="cq-chlinks">${chs || '<span class="sj-dim">无</span>'}</div></div>
    ${relHtml ? `<div class="cq-block"><b>人物关系</b><div class="cq-chiplist">${relHtml}</div></div>` : ''}
    ${f.note ? `<p class="cq-brief"><b>小传</b>${esc(f.note)}</p>` : ''}`;
}

/* ---- CQ4 太史公曰 ---- */
export function cqTaishigongBody(ctx) {
  const d = ctx.cq.cq4;
  const withRows = d.chapters.filter((x) => x.count > 0).map((x) =>
    `<tr><td>卷${x.volume}</td><td>${esc(x.title)}</td><td>${esc(x.bodyLabel)}</td><td class="cq-num">${x.count}</td><td class="sj-dim">${esc(x.roles.join('、'))}</td></tr>`).join('');
  const noList = d.noComment.map((x) => `<span class="cq-chip">卷${x.id.slice(3).replace(/^0+/, '')}—${esc(x.title)}<i>${esc(x.bodyLabel)}</i></span>`).join('');
  const multiList = d.multi.map((x) => `<span class="cq-chip">${esc(x.title)}<i>${x.count} 处</i></span>`).join('');
  const concepts = d.concepts.map((t) => `
    <div class="cq-concept">
      <b>${esc(t.title)}</b>
      <p>${esc(t.thesis)}</p>
      <div class="cq-chiplist">${(t.chapters || []).map((c) => c.id ? `<a class="cq-chlink" href="corpus.html#c=${c.id}"><span>《${esc(c.title)}》</span></a>` : '').join('')}</div>
    </div>`).join('');
  return `
    <div class="sj-stats">
      <div class="stat-pill"><b>${d.total}</b><span>「太史公曰」处数</span></div>
      <div class="stat-pill"><b>${d.chaptersWith}</b><span>含有此论之篇</span></div>
      <div class="stat-pill"><b>${d.noComment.length}</b><span>全篇无论赞</span></div>
      <div class="stat-pill"><b>${d.multi.length}</b><span>一篇多处</span></div>
    </div>
    <p class="cq-dim">检索底本：${esc(d.source)}。${esc(d.crossCheck.note)}</p>
    ${d.crossCheck.diff.length ? `<div class="cq-block"><b>两本互异之篇（校本／白文本）</b><div class="cq-chiplist">${d.crossCheck.diff.map((x) => `<span class="cq-chip">${esc(x.title)}<i>${x.kanripo} / ${x.baiwen}</i></span>`).join('')}</div></div>` : ''}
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
export function cqBookBody(ctx) {
  const rows = ctx.cq.cq5.books.map((b) => `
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
    <p class="cq-dim">${esc(ctx.cq.cq5.basis)}</p>`;
}

/* ---- CQ6 诸侯国世系与大事 ---- */
export function cqStateResult(lid, ctx) {
  const l = ctx.cq.cq6.lineages.find((x) => x.id === lid);
  if (!l) return '';
  const rl = (ctx.labels && ctx.labels.role) || {};
  const members = l.members.map((m) => `<span class="cq-chip sj-jump" data-fig="${m.id}">${esc(m.name)}<i>${esc(rl[m.role] || m.era || '')}</i></span>`).join('');
  const evs = l.events.map((e) => `<div class="cq-evrow"><span class="cq-ev-year">${esc(e.year)}</span><span class="sj-jump" data-ev="${e.id}">${esc(e.name)}</span><i>${esc(e.kind)}</i></div>`).join('') || '<p class="sj-dim">库内无该世系成员所涉大事。</p>';
  const chs = l.chapters.map((c) => `<a class="cq-chlink" href="corpus.html#c=${c.id}"><span>《${esc(c.title)}》</span></a>`).join('');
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
export function cqIntertextBody(ctx) {
  const rows = ctx.cq.cq8.汉书.map((m) => `
    <tr>
      <td><b>《${esc(m.sjTitle)}》</b><i class="sj-dim"> · ${esc(m.sjChapter)}</i></td>
      <td>${m.counterparts.length ? m.counterparts.map((c) => '《' + esc(c.title) + '》<i class="sj-dim">（' + esc(c.chapterId) + '）</i>').join('、') : '<span class="sj-dim">《汉书》无对应专篇</span>'}</td>
      <td class="sj-dim">${esc(m.note)}</td>
    </tr>`).join('');
  const books = ctx.cq.cq8.books.map((b) =>
    `<div class="cq-bk ${b.status === 'gap' ? 'is-gap' : 'is-ok'}"><b>${esc(b.label)}</b><span class="cq-status ${b.status === 'gap' ? 'is-gap' : 'is-ok'}">${b.status === 'gap' ? '待建' : '已列对照'}</span><p>${esc(b.note)}</p></div>`).join('');
  return `
    <div class="cq-tablewrap"><table class="sj-table">
      <thead><tr><th>《史记》篇</th><th>对应篇目</th><th>体例之变</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="cq-dim">${esc(ctx.cq.cq8.note)}</p>
    <div class="cq-books">${books}</div>`;
}

/* ---- 缺口问（CQ2 / CQ7） ---- */
export function cqGapBody(q) {
  return `
    <div class="cq-gapbox">
      <p class="cq-gap-t">本站现状：${esc(q.answer)}</p>
      <p class="cq-gap-k"><b>所需数据</b>${esc(q.dataset)}</p>
    </div>`;
}
