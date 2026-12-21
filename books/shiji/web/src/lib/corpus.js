/* 语料层：清单装载、按篇取文、三家注切分、白话注。
 * 口径与老站 assets/app.js 的 ref* 系列函数保持一致，保证迁移后行为逐点相同。 */

const JSON_BASE = './data/json/';

/* ---- 三家注分家（集解 / 索隐 / 正义） ---- */
export const REF_HOUSES = [
  { k: 'jj', re: /集解/, label: '集解' },
  { k: 'sy', re: /索隱|索隐/, label: '索隐' },
  { k: 'zy', re: /正義|正义/, label: '正义' },
];

export function refHouseOf(label) {
  return REF_HOUSES.find((h) => h.re.test(label)) || null;
}
export function refHouseLabel(k) {
  const h = REF_HOUSES.find((x) => x.k === k);
  return h ? h.label : k;
}
export function refAnyHouse(h) { return REF_HOUSES.some((x) => h[x.k]); }
export function refHouseKeys(h) {
  return REF_HOUSES.filter((x) => h[x.k]).map((x) => x.k).join('');
}

/* ---- 附录·序例七篇（仅三家注合编本增收） ---- */
export const SJZ_UNITS = [
  ['sjz01', '史記集解序'], ['sjz02', '補史記序'], ['sjz03', '史記索隱序'],
  ['sjz04', '史記索隱後序'], ['sjz05', '史記正義序'], ['sjz06', '史記正義論例謚法解'],
  ['sjz07', '補史記・三皇本紀'],
];

export const BODY_MODE_LABEL = {
  fan: '繁体白文', jian: '简体白文', baihua: '白话今译', parallel: '简白对照',
  kanripo: 'Kanripo 校本', kanripo_cn: 'Kanripo 校本·简',
};
export const BODY_MODES = ['fan', 'jian', 'baihua', 'parallel'];

/* 当前正文态是否承载注疏层：白话今译与 Kanripo 校本为独立无注本 */
export function refHousesApply(mode, chapter) {
  if (/^sjz/.test(chapter)) return true;
  return mode === 'fan' || mode === 'jian' || mode === 'parallel' || mode === 'baihua';
}

/* ---- 正文四态 / 参校本 → 实际文本 id ---- */
export function refEditionIds(mode, houses, chapter) {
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

/* ---- 语料文本文件 → 篇 blocks ---- */
export function parseCorpusText(txt) {
  const map = {};
  let cur = null;
  txt.split('\n').forEach((ln) => {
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

export function corpusDir(ed) {
  return (ed && ed.chapterDir) ? ed.chapterDir : ('corpus/texts/chapters/' + ((ed && ed.id) || ''));
}

/* ---- 三家注切分：〔集解〕…〔索隱〕…〔正義〕… → 白文与注文两截 ---- */
const REF_MARK_SRC = '〔([^〕]{1,16})〕';

export function refSplitNotes(text) {
  const segs = [];
  const re = new RegExp(REF_MARK_SRC, 'g');
  const markRe = new RegExp(REF_MARK_SRC, 'g');
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) segs.push({ p: text.slice(last, m.index) });
    const h = refHouseOf(m[1]);
    if (h) {
      const rest = text.slice(m.index + m[0].length);
      const nx = rest.search(markRe);
      const body = (nx < 0) ? rest : rest.slice(0, nx);
      segs.push({ note: { label: m[1], k: h.k, body } });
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

/* ---- 简白对照左栏：三家注夹注本提纯为「干净简体白文 + 段下注疏」 ----
 * 与右栏白话态形式统一：正文不再内联高亮注文，注文全部收到段下注卡。
 * 返回与 blocks 同构的数组：p/q 块得 plain 文本与 notes[{h,body}]；
 * 整段皆注（提纯后无正文）的块，其注并入前一正文段，避免空段；t 表体保持 HTML 按家过滤。 */
export function refPurifyRows(unit, houses) {
  const rows = [];
  const pushNotes = (notes) => {
    if (!notes || !notes.length) return;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i].kind === 'p' || rows[i].kind === 'q') { rows[i].notes.push(...notes); return; }
    }
  };
  (unit.blocks || []).forEach((b) => {
    if (b.t === 't') {
      rows.push({ kind: 't', html: refTableHtml(b.v, houses) });
      return;
    }
    let plain = '';
    const notes = [];
    refSplitNotes(b.v).forEach((s) => {
      if (s.p != null) plain += s.p;
      else if (s.mark != null) plain += s.mark;
      else notes.push({ h: s.note.k, t: s.note.body });
    });
    plain = plain.replace(/[ \t\r\u3000]+/g, '').trim();
    const isOrphan = !plain
      || /^(礼云|正义云|正義云|集解|索隱|索隐|正義|正义|案[:：])/.test(plain)
      || /^太史公曰[:：]?$/.test(plain);
    if (isOrphan) {
      pushNotes(notes);
      return;
    }
    rows.push({ kind: b.t === 'q' ? 'q' : 'p', text: plain, notes });
  });
  return rows;
}

/* ---- 十表表体（HTML 表格）内的注文按家过滤：逐个文本节点改写，不动标签结构 ---- */
export function refTableHtml(html, houses) {
  try {
    const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    const root = doc.body.firstChild;
    if (!root) return html;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach((node) => {
      const t = node.nodeValue;
      if (!t || t.indexOf('〔') < 0) return;
      const frag = doc.createDocumentFragment();
      refSplitNotes(t).forEach((s) => {
        if (s.p != null) { if (s.p) frag.appendChild(doc.createTextNode(s.p)); return; }
        if (s.mark != null) {
          const sp = doc.createElement('span');
          sp.className = 'rd-foreign-mark';
          sp.textContent = s.mark;
          frag.appendChild(sp);
          return;
        }
        if (houses && houses[s.note.k]) {
          const sp = doc.createElement('span');
          sp.className = 'rd-note rd-n-' + s.note.k;
          const lb = doc.createElement('span');
          lb.className = 'rd-n-label';
          lb.textContent = s.note.label;
          sp.appendChild(lb);
          sp.appendChild(doc.createTextNode(s.note.body));
          frag.appendChild(sp);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
    return root.innerHTML;
  } catch (e) { return html; }
}

/* 按实际显示的层统计字数（收起某家后，字数随之变化） */
export function refCountChars(unit, houses) {
  let n = 0;
  unit.blocks.forEach((b) => {
    if (b.t === 't') return;
    refSplitNotes(b.v).forEach((s) => {
      if (s.p != null) n += s.p.length;
      else if (s.mark != null) n += s.mark.length;
      else if (houses && houses[s.note.k]) n += s.note.body.length;
    });
  });
  return n;
}

/* ---- 装载：按篇缓存 ---- */
const CORPUS_CACHE = {};
const NOTES_CACHE = {};

export async function loadCorpusManifest() {
  const r = await fetch(JSON_BASE + 'corpus-manifest.json');
  if (!r.ok) throw new Error('语料清单缺失：corpus-manifest.json');
  return r.json();
}

export function loadCorpusUnit(texts, edId, chapterId) {
  const key = edId + '|' + chapterId;
  if (CORPUS_CACHE[key]) return Promise.resolve(CORPUS_CACHE[key]);
  const ed = (texts || []).find((t) => t.id === edId);
  if (!ed) return Promise.reject(new Error('未知版本 ' + edId));
  const url = './' + corpusDir(ed) + '/' + chapterId + '.txt';
  return fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(url + ' 载入失败（HTTP ' + res.status + '）');
      return res.text();
    })
    .then((txt) => {
      CORPUS_CACHE[key] = parseCorpusText(txt)[chapterId] || null;
      return CORPUS_CACHE[key];
    });
}

/* 白话注疏（三家注今译，按篇自 data/notes/chapters/<篇id>.json 拉取） */
export function loadChapterNotes(chapter) {
  if (Object.prototype.hasOwnProperty.call(NOTES_CACHE, chapter)) return Promise.resolve(NOTES_CACHE[chapter]);
  if (/^sjz/.test(chapter)) { NOTES_CACHE[chapter] = null; return Promise.resolve(null); }
  const url = './data/notes/chapters/' + chapter + '.json';
  return fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((o) => {
      NOTES_CACHE[chapter] = (o && o.notes) ? o.notes : null;
      return NOTES_CACHE[chapter];
    })
    .catch(() => { NOTES_CACHE[chapter] = null; return null; });
}

/* 语料清单 → 阅读次序（百三十篇按卷次 + 附录七篇） */
export function buildRefSeq(chapters) {
  return (chapters || []).map((c) => c.id).concat(SJZ_UNITS.map((u) => u[0]));
}
