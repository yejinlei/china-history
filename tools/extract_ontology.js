#!/usr/bin/env node
/**
 * 中国通史本体论 · 本体提取器（无损版 v0.2）
 *
 * 从时空舆图（江山时序 Jiangshan Atlas, GPL-3.0）的前端数据脚本中
 * 抽取结构化实体，产出与《史记》深度本体论一致的「六轴 × 七层」JSONL 本体库。
 *
 * v0.2 相对 v0.1 的变化（为「让舆图改用新数据渲染」而做）：
 *   1. 无损化：补回渲染必需的字段 —— 英文名（en/en*）、行迹逐站细节
 *      （era/labelPos/quote/persons…）、地标 siteEn、政权 summaryEn 等；
 *   2. 新增三类实体（原老数据里有、本体库此前未收）：
 *        Audio       语音音轨（古琴曲，assets/audio/*.mp3）
 *        Pinyin      事件注音包（按朝代的读音切分，供检索与朗读）
 *        RegionalEra 并立政权纪年轨道（如蜀汉、北魏）
 *   3. 补充 render hints：Period.badge、Event.siteText、Reign.personalName 等，
 *      使 tools/build_dataset.js 能从本库 1:1 重建地图引擎所需的数据结构。
 *
 * 设计目标：
 *   1. 数据与渲染分离 —— 地图引擎只读 JS，本体库只读 JSONL；
 *   2. 可扩展 —— 后续从更多史书提取时，追加写入同目录、同 schema 即可，
 *      每条实体带 source/provenance/confidence/refs，支持多来源互校；
 *   3. ID 稳定 —— ID 由实体内容哈希或上游稳定键派生，重跑不漂移。
 *
 * 用法：node tools/extract_ontology.js
 * 输出：ontology/*.jsonl + ontology/index.json + ontology/bundle.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const JS = path.join(ROOT, 'js');
const OUT = path.join(ROOT, 'ontology');

const DATASET = {
  id: 'jiangshan-atlas',
  name: '江山时序 Jiangshan Atlas',
  url: 'https://github.com/DeanChensj/jiangshan-map',
  license: 'GPL-3.0',
  extractedAt: new Date().toISOString().slice(0, 10),
  note: '疆域与政区为示意性近似，非测绘边界',
};

function loadWindow(files) {
  const sandbox = { window: {}, document: {}, navigator: { language: 'zh-CN' }, console };
  vm.createContext(sandbox);
  for (const f of files) {
    try {
      vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), sandbox, { filename: f });
    } catch (e) {
      console.warn(`[load-skip] ${f}: ${e.message}`);
    }
  }
  return sandbox.window;
}

const win = loadWindow([
  'map_data.js',
  'lore_core.js',
  'lore_detail.js',
  'milestone_sources.js',
  'atlas_person.js',
  'atlas_genealogy.js',
  'event_pinyin.js',
]);
const DYNS = win.DYNASTY_DATA;
const LORE = win.ATLAS_LORE_DATA;
const SRC = win.ATLAS_MILESTONE_SOURCES || {};
const PERSON_SRC = win.ATLAS_PERSON_SOURCES || {};
const PINYIN = win.ATLAS_EVENT_PINYIN || {};

const hash10 = (...parts) =>
  'h' + crypto.createHash('md5').update(parts.join('|')).digest('hex').slice(0, 9);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');

/** 通用实体壳：L2=实体层；轴在各实体 axes 字段标注 */
function ent(id, type, label, axes, extra) {
  return Object.assign(
    {
      id,
      type,
      label,
      axes,
      layer: 'L2',
      source: DATASET.id,
      provenance: { dataset: DATASET.id },
      confidence: 1.0,
    },
    extra
  );
}

const periods = [];
const phases = [];
const polities = [];
const persons = [];
const places = [];
const events = [];
const reigns = [];
const journeys = [];
const corridors = [];
const audios = [];
const pinyins = [];
const regionalEras = [];
const relations = [];
const seenPlace = new Map(); // ancient|lng|lat -> id
const rel = (s, p, o, extra) => relations.push(Object.assign({ subject: s, predicate: p, object: o }, extra || {}));

const dynKeyToId = new Map();

/* ---------- 1. 朝代/时期（A2 篇章体例 · A4 时代典制 · A5 时间轴） ---------- */
for (const d of DYNS) {
  const pid = `ch_per_${d.key}`;
  dynKeyToId.set(d.key, pid);
  periods.push(
    ent(pid, 'Period', { zh: d.title }, ['A2', 'A4', 'A5'], {
      badge: d.badge || null,
      time: { from: d.fromYear, to: d.toYear, focus: d.focusYear, era: 'CE/BCE integer year' },
      seat: d.seat || null,
      summary: d.summary || null,
      tint: d.tint || null,
      provenance: { dataset: DATASET.id, file: 'map_data.js', key: d.key },
    })
  );

  /* ---------- 2. 分期/疆域快照（A2 · A6 地理轴） ---------- */
  (d.phases || []).forEach((ph, i) => {
    const phid = `ch_pha_${String(ph.snap || (d.key + '_' + i)).replace(/^s_/, '')}`;
    phases.push(
      ent(phid, 'Phase', { zh: ph.overview || ('第 ' + (i + 1) + ' 分期 · 讫于 ' + (ph.until < 0 ? '前' + (-ph.until) : ph.until) + ' 年') }, ['A2', 'A5', 'A6'], {
        time: { until: ph.until },
        snapshot: ph.snap || null,
        overview: ph.overview || null,
        provenance: { dataset: DATASET.id, file: 'map_data.js', key: `${d.key}.phases[${i}]` },
      })
    );
    rel(phid, 'belongsTo', pid);
  });

  /* ---------- 3. 编年大事件 milestones（A5 · A6），带史源卷次（A1） ---------- */
  (d.milestones || []).forEach((m, i) => {
    const eid = `ch_evt_${hash10('m', d.key, m.year, m.headline, m.site || '')}`;
    const refs = (SRC[`${d.key}:${m.year}`] || []).map(([work, juans]) => ({
      work,
      juan: juans,
    }));
    events.push(
      ent(eid, 'Event', { zh: m.headline }, ['A1', 'A5', 'A6'], {
        time: { year: m.year },
        places: m.site ? m.site.split(/[·・]/).map((s) => s.trim()).filter(Boolean) : [],
        siteText: m.site || null,
        coord: m.coord || null,
        coords: m.siteCoords || null,
        refs,
        kind: 'milestone',
        periodKey: d.key,
        provenance: { dataset: DATASET.id, file: 'map_data.js', key: `${d.key}.milestones[${i}]` },
      })
    );
    rel(eid, 'occursIn', pid, { year: m.year });
  });

  /* ---------- 4. 聚落/城邑（A6 地理轴 · A3 都城归属） ---------- */
  (d.settlements || []).forEach((s, i) => {
    const ck = [s.ancient, s.coord ? s.coord.join(',') : ''].join('|');
    let gid = seenPlace.get(ck);
    if (!gid) {
      gid = `ch_geo_${hash10('place', s.ancient, s.modern || '', s.coord ? s.coord.join(',') : '')}`;
      seenPlace.set(ck, gid);
      places.push(
        ent(gid, 'Place', { zh: s.ancient }, ['A6'], {
          placeType: 'settlement',
          modernName: s.modern || null,
          coord: s.coord || null,
          appearYear: s.appear ?? null,
          isCapital: !!s.isCapital,
          capitalPeriods: s.capitalPeriods || [],
          remark: s.remark || null,
          names: [s.ancient],
          attestedIn: [pid],
          provenance: { dataset: DATASET.id, file: 'map_data.js', key: `${d.key}.settlements` },
        })
      );
    } else {
      const p = places.find((x) => x.id === gid);
      if (!p.attestedIn.includes(pid)) p.attestedIn.push(pid);
      if (s.modern && !p.names.includes(s.ancient)) p.names.push(s.ancient);
      if (s.isCapital) {
        p.isCapital = true;
        (s.capitalPeriods || []).forEach((cp) => {
          if (!p.capitalPeriods.some((x) => JSON.stringify(x) === JSON.stringify(cp))) p.capitalPeriods.push(cp);
        });
      }
    }
    if (s.isCapital) rel(gid, 'capitalInDynasty', pid, { periods: s.capitalPeriods || [] });
  });
}

/* ---------- 5. 政权 Polity（A4 时代典制） ---------- */
const politySummaries = LORE.POLITY_SUMMARIES || {};
for (const p of LORE.POLITY_PROFILES || []) {
  const id = `ch_pol_${slug(p.key) || hash10('pol', p.zh)}`;
  const extra = politySummaries[p.key] || {};
  polities.push(
    ent(id, 'Polity', { zh: p.zh, en: p.en || null }, ['A4', 'A5', 'A6'], {
      titles: p.titles || [],
      aliases: p.aliases || [],
      time: { from: p.from ?? null, to: p.to ?? null },
      seat: p.seatZh || null,
      seatEn: p.seatEn || null,
      rulers: p.rulersZh || extra.rulersZh || null,
      rulersEn: p.rulersEn || extra.rulersEn || null,
      keywords: p.keywords || extra.keywords || [],
      summary: p.summaryZh || extra.summaryZh || null,
      summaryEn: p.summaryEn || extra.summaryEn || null,
      names: [p.zh, ...(p.aliases || [])],
      provenance: { dataset: DATASET.id, file: 'lore_core.js', key: `POLITY_PROFILES.${p.key}` },
    })
  );
}

/* ---------- 6. 人物 Person（A3 人物谱系 · A5） ---------- */
const personDetail = LORE.PERSON_DETAILS || {};
for (const p of LORE.PERSON_PROFILES || []) {
  const id = `ch_psn_${slug(p.key) || hash10('psn', p.zh)}`;
  const det = personDetail[p.key] || {};
  const refs = (PERSON_SRC[p.key] || []).map(([work, juans]) => ({ work, juan: juans }));
  persons.push(
    ent(id, 'Person', { zh: p.zh, en: p.en || null }, ['A3', 'A5'], {
      courtesy: p.courtesyZh || null,
      courtesyEn: p.courtesyEn || null,
      aliases: p.aliases || [],
      names: [p.zh, ...(p.aliases || [])],
      tokens: det.tokens || null,
      time: {
        birth: (p.span || [])[0] ?? null,
        death: (p.span || [])[1] ?? null,
        unknown: p.spanUnknown || null,
      },
      eventCount: p.evCount ?? null,
      summary: det.descZh || null,
      summaryEn: det.descEn || null,
      refs,
      activeIn: p.dynastyKey ? dynKeyToId.get(p.dynastyKey) || p.dynastyKey : null,
      provenance: { dataset: DATASET.id, file: 'lore_core.js/lore_detail.js', key: `PERSON.${p.key}` },
    })
  );
  if (p.dynastyKey && dynKeyToId.get(p.dynastyKey)) rel(id, 'activeIn', dynKeyToId.get(p.dynastyKey));
}

/* ---------- 7. 帝王纪年 Reign（A3 世系 · A5） ---------- */
const monarchNames = LORE.MONARCH_PERSONAL_NAMES || {};
for (const [i, row] of (LORE.CHINESE_ERA_SPANS || []).entries()) {
  const [year, eraZh, duration, monarchZh, monarchEn] = row;
  const id = `ch_rei_${hash10('rei', eraZh, year)}`;
  reigns.push(
    ent(id, 'Reign', { zh: eraZh, en: monarchEn || null }, ['A3', 'A5'], {
      time: { from: year, durationYears: duration },
      monarch: monarchZh,
      monarchEn: monarchEn || null,
      personalName: monarchNames[monarchZh] || null,
      eraNames: eraZh ? [eraZh] : [],
      provenance: { dataset: DATASET.id, file: 'lore_core.js', key: `CHINESE_ERA_SPANS[${i}]` },
    })
  );
}

/* ---------- 8. 名关（A6）并入 Place ---------- */
for (const ps of LORE.STRATEGIC_PASSES || []) {
  const id = `ch_geo_pass_${slug(ps.key)}`;
  const det = (LORE.PASS_DETAILS || {})[ps.key] || {};
  places.push(
    ent(id, 'Place', { zh: ps.ancientZh, en: ps.ancientEn || null }, ['A6'], {
      placeType: 'pass',
      modernName: ps.modernZh || null,
      modernEn: ps.modernEn || null,
      coord: ps.coord || null,
      appearYear: ps.appear ?? null,
      vanishYear: ps.vanish ?? null,
      focusYear: ps.focusYear ?? null,
      align: ps.align || null,
      mountainRange: ps.rangeZh || null,
      mountainRangeEn: ps.rangeEn || null,
      chokepoint: det.chokepointZh || ps.chokepointZh || null,
      chokepointEn: det.chokepointEn || ps.chokepointEn || null,
      names: [ps.ancientZh],
      provenance: { dataset: DATASET.id, file: 'lore_core.js', key: `STRATEGIC_PASSES.${ps.key}` },
    })
  );
}

/* ---------- 9. 地名录 Gazetteer（同地多名清洗，A6） ---------- */
for (const g of LORE.PLACE_GAZETTEER || []) {
  const id = `ch_geo_gaz_${hash10('gaz', g.name, (g.coord || []).join(','))}`;
  places.push(
    ent(id, 'Place', { zh: g.name }, ['A6'], {
      placeType: 'gazetteer',
      modernName: g.modern || null,
      coord: g.coord || null,
      zoom: g.zoom || null,
      names: [g.name, ...(g.aliases || [])],
      provenance: { dataset: DATASET.id, file: 'lore_detail.js', key: `PLACE_GAZETTEER.${g.name}` },
    })
  );
}

/* ---------- 10. 城市沿革 CityLore（A6） ---------- */
for (const c of LORE.CITY_LORE || []) {
  const id = `ch_geo_city_${hash10('city', c.modern, (c.coord || []).join(','))}`;
  places.push(
    ent(id, 'Place', { zh: c.modern }, ['A6'], {
      placeType: 'city',
      coord: c.coord || null,
      tag: c.tagZh || null,
      tagEn: c.tagEn || null,
      history: c.descZh || null,
      historyEn: c.descEn || null,
      names: [c.modern],
      provenance: { dataset: DATASET.id, file: 'lore_detail.js', key: `CITY_LORE.${c.modern}` },
    })
  );
}

/* ---------- 11. 地标事件 PLACE_LANDMARK_EVENTS（A5·A6·A1） ---------- */
for (const e of LORE.PLACE_LANDMARK_EVENTS || []) {
  const id = `ch_evt_${hash10('lm', e.id, e.zh)}`;
  events.push(
    ent(id, 'Event', { zh: e.zh, en: e.en || null }, ['A5', 'A6'], {
      time: { year: e.year },
      places: e.site ? [e.site] : [],
      siteText: e.site || null,
      siteEn: e.siteEn || null,
      coord: e.coord || null,
      persons: e.persons || [],
      kind: 'landmark',
      periodKey: e.dynastyKey || null,
      provenance: { dataset: DATASET.id, file: 'lore_detail.js', key: `PLACE_LANDMARK_EVENTS.${e.id}` },
    })
  );
  if (e.dynastyKey && dynKeyToId.get(e.dynastyKey)) rel(id, 'occursIn', dynKeyToId.get(e.dynastyKey), { year: e.year });
}

/* ---------- 12. 历史行迹 Journeys（A3 人物 · A6 路线，逐站无损） ---------- */
for (const j of LORE.HISTORICAL_JOURNEYS || []) {
  const id = `ch_jrn_${slug(j.key)}`;
  const stops = (j.stops || []).map((st) => ({
    name: st.ancientZh || st.name || null,
    modern: st.modernZh || st.modern || null,
    coord: st.coord || null,
    role: st.role || null,
    year: st.year ?? st.years ?? null,
    eraZh: st.eraZh || null,
    labelPos: st.labelPos || null,
    ancientZh: st.ancientZh || null,
    modernZh: st.modernZh || null,
    ancientEn: st.ancientEn || null,
    modernEn: st.modernEn || null,
    titleZh: st.titleZh || null,
    titleEn: st.titleEn || null,
    descZh: st.descZh || null,
    descEn: st.descEn || null,
    quoteZh: st.quoteZh || null,
    quoteEn: st.quoteEn || null,
    persons: st.persons || [],
  }));
  journeys.push(
    ent(id, 'Journey', { zh: j.titleZh || j.shortZh, en: j.titleEn || null }, ['A3', 'A6'], {
      journeyKey: j.key,
      periodKey: j.dynastyKey || null,
      shortZh: j.shortZh || null,
      shortEn: j.shortEn || null,
      span: j.spanZh || null,
      spanEn: j.spanEn || null,
      color: j.color || null,
      stops,
      provenance: { dataset: DATASET.id, file: 'lore_detail.js', key: `HISTORICAL_JOURNEYS.${j.key}` },
    })
  );
  if (j.dynastyKey && dynKeyToId.get(j.dynastyKey)) rel(id, 'inPeriod', dynKeyToId.get(j.dynastyKey));
}

/* ---------- 13. 廊道 Corridor（A6，丝绸之路等） ---------- */
for (const [key, nodes] of Object.entries(LORE.CORRIDOR_NODES || {})) {
  const id = `ch_cor_${slug(key)}`;
  corridors.push(
    ent(id, 'Corridor', { zh: key }, ['A6'], {
      corridorKey: key,
      nodes: (nodes || []).map((n) => ({
        name: n.name, en: n.en || null, modern: n.modern || null, modernEn: n.modernEn || null,
        coord: n.coord || null, role: n.role || null,
      })),
      provenance: { dataset: DATASET.id, file: 'lore_detail.js', key: `CORRIDOR_NODES.${key}` },
    })
  );
}

/* ---------- 14. 语音音轨 Audio（L6 呈现层 · 古琴配乐） ---------- */
for (const t of LORE.GUQIN_TRACKS || []) {
  const id = `ch_aud_${slug(t.en) || hash10('aud', t.zh)}`;
  audios.push(
    ent(id, 'Audio', { zh: t.zh, en: t.en || null }, ['A1'], {
      layer: 'L6',
      kind: 'guqin',
      mp3: t.mp3 || null,
      ogg: t.ogg || null,
      names: [t.zh],
      provenance: { dataset: DATASET.id, file: 'lore_core.js', key: `GUQIN_TRACKS.${t.zh}` },
    })
  );
}

/* ---------- 15. 事件注音 Pinyin（L5 叙事层，两包：编年 / 地标） ---------- */
if (PINYIN.milestones) {
  pinyins.push(
    ent('ch_pin_milestones', 'Pinyin', { zh: '编年事件读音包' }, ['A5'], {
      layer: 'L5',
      scope: 'milestones',
      rows: PINYIN.milestones,
      provenance: { dataset: DATASET.id, file: 'event_pinyin.js', key: 'milestones' },
    })
  );
}
if (PINYIN.landmarks) {
  pinyins.push(
    ent('ch_pin_landmarks', 'Pinyin', { zh: '地标事件读音包' }, ['A5'], {
      layer: 'L5',
      scope: 'landmarks',
      rows: PINYIN.landmarks,
      provenance: { dataset: DATASET.id, file: 'event_pinyin.js', key: 'landmarks' },
    })
  );
}

/* ---------- 16. 并立政权纪年轨道 RegionalEra（A3 · A5） ---------- */
for (const [i, t] of (LORE.REGIONAL_ERA_TRACKS || []).entries()) {
  const id = `ch_ret_${hash10('ret', t.regime, i)}`;
  regionalEras.push(
    ent(id, 'RegionalEra', { zh: t.regime }, ['A3', 'A5'], {
      regime: t.regime,
      polities: t.polities || [],
      time: { to: t.until ?? null },
      spans: t.spans || [],
      provenance: { dataset: DATASET.id, file: 'lore_core.js', key: `REGIONAL_ERA_TRACKS[${i}]` },
    })
  );
}

/* ---------- 写出 ---------- */
fs.mkdirSync(OUT, { recursive: true });
const writeJsonl = (name, arr) => {
  fs.writeFileSync(path.join(OUT, name), arr.map((o) => JSON.stringify(o)).join('\n') + '\n');
};
const files = {
  'periods.jsonl': periods,
  'phases.jsonl': phases,
  'polities.jsonl': polities,
  'persons.jsonl': persons,
  'places.jsonl': places,
  'events.jsonl': events,
  'reigns.jsonl': reigns,
  'journeys.jsonl': journeys,
  'corridors.jsonl': corridors,
  'audios.jsonl': audios,
  'pinyins.jsonl': pinyins,
  'regional_eras.jsonl': regionalEras,
  'relations.jsonl': relations,
};
for (const [name, arr] of Object.entries(files)) writeJsonl(name, arr);

// ID 唯一性自检
let dup = 0;
for (const [name, arr] of Object.entries(files)) {
  const ids = arr.filter((x) => x.id).map((x) => x.id);
  if (ids.length !== new Set(ids).size) {
    dup += ids.length - new Set(ids).size;
    console.error('!! 重复 ID in', name);
  }
}

// 史源（正史）归一化统计
const workSet = new Set();
events.forEach((e) => (e.refs || []).forEach((r) => workSet.add(r.work)));
persons.forEach((p) => (p.refs || []).forEach((r) => workSet.add(r.work)));

// 页面加速产物：单个 bundle，含统计与全部实体（关系仍以 relations.jsonl 独立分发）。
// bundle.json 由本脚本自动生成，勿手改；数据真源是同目录各 *.jsonl。
// works.jsonl 由 tools/build_works.js 在其后生成，若已存在则并入 bundle。
let worksEnts = [];
const worksPath = path.join(OUT, 'works.jsonl');
if (fs.existsSync(worksPath)) {
  worksEnts = fs.readFileSync(worksPath, 'utf8').split('\n').filter(Boolean).map(JSON.parse);
}
const bundle = {
  meta: { generatedAt: new Date().toISOString(), dataset: DATASET },
  counts: Object.assign(
    Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.length])),
    { 'works.jsonl': worksEnts.length }
  ),
  citedWorks: [...workSet].sort(),
  periods, phases, polities, persons, places, events, reigns, journeys, corridors,
  audios, pinyins, regionalEras,
  works: worksEnts,
};
fs.writeFileSync(path.join(OUT, 'bundle.json'), JSON.stringify(bundle));
console.log('bundle.json bytes:', fs.statSync(path.join(OUT, 'bundle.json')).size);

const index = {
  '@context': '../ontology/schema.md',
  name: '中国通史本体论 · 时空本体库',
  version: '0.2.0',
  generatedAt: new Date().toISOString(),
  dataset: DATASET,
  axes: {
    A1: '版本注疏（史源出处：正史书名+卷次）',
    A2: '篇章体例（朝代/分期）',
    A3: '人物谱系（人物、世系、纪年、行迹）',
    A4: '时代典制（政权）',
    A5: '时间轴（年份/起讫/纪年）',
    A6: '地理轴（城邑/名关/廊道/坐标）',
  },
  layers: {
    L0: '术语', L1: '概念', L2: '实体（本库主体）', L3: '关系（relations.jsonl）',
    L4: '事件（events.jsonl）', L5: '叙事（summary/history/注音）', L6: '可视化（舆图引擎/音轨）',
  },
  idPrefix: 'ch_',
  idRule: '稳定键派生（ch_<type>_<上游key>）或内容 MD5 前 9 位；断代子站沿用 sj_/hs_ 等前缀',
  counts: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.length])),
  citedWorks: [...workSet].sort(),
  duplicates: dup,
  extensionGuide:
    '新增史书数据：按同类实体 schema 追加 JSONL 行，source 填新数据集标识，' +
    '同人/同地先按 names+coord 归并到既有 id，并在 refs 中补充书名卷次；conflict 字段记录异说。',
};
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 2) + '\n');

console.log(JSON.stringify(index.counts, null, 2));
console.log('cited works:', workSet.size, [...workSet].slice(0, 30).join('、'));
console.log('duplicate ids:', dup);
