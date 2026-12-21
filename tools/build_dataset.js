#!/usr/bin/env node
/**
 * 中国通史本体论 · 舆图数据集构建器
 *
 * 把 ontology/*.jsonl（本体库真源）编译成时空舆图引擎可直接消费的
 * js/atlas_dataset.js，使地图「改用新数据渲染」：
 *
 *   本体库（JSONL，可校验/可扩展/跨站互指）  ──build_dataset──▶  引擎数据结构（JS 变量）
 *
 * 产出的 JS 与原「老数据」脚本导出的全局变量完全同构：
 *   window.DYNASTY_DATA / ATLAS_LORE_DATA / ATLAS_MILESTONE_SOURCES
 *   / ATLAS_PERSON_SOURCES / ATLAS_EVENT_PINYIN / ATLAS_LORE_DETAIL_LOADED
 *
 * 因此地图引擎（js/app.js 等）一行不用改，只把数据来源从内嵌老脚本
 * 换成由本体库编译出的本文件即可；老脚本整体封存于 legacy/。
 *
 * 用法：node tools/build_dataset.js
 * 输出：js/atlas_dataset.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ONT = path.join(ROOT, 'ontology');
const OUT = path.join(ROOT, 'js', 'atlas_dataset.js');

function readJsonl(name) {
  const full = path.join(ONT, name);
  if (!fs.existsSync(full)) return [];
  return fs.readFileSync(full, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

const periods = readJsonl('periods.jsonl');
const phases = readJsonl('phases.jsonl');
const polities = readJsonl('polities.jsonl');
const persons = readJsonl('persons.jsonl');
const places = readJsonl('places.jsonl');
const events = readJsonl('events.jsonl');
const reigns = readJsonl('reigns.jsonl');
const journeys = readJsonl('journeys.jsonl');
const corridors = readJsonl('corridors.jsonl');
const audios = readJsonl('audios.jsonl');
const pinyins = readJsonl('pinyins.jsonl');
const regionalEras = readJsonl('regional_eras.jsonl');
const indexMeta = JSON.parse(fs.readFileSync(path.join(ONT, 'index.json'), 'utf8'));

/* 关系索引（一次性构建，避免逐条扫描） */
const REL = readJsonl('relations.jsonl');
const phaseOwner = new Map();   // phaseId -> periodId
REL.forEach((r) => { if (r.predicate === 'belongsTo') phaseOwner.set(r.subject, r.object); });
const belongsTo = (ph, pid) => phaseOwner.get(ph.id) === pid;

/** 从 provenance.key 或 id 取上游稳定键 */
const upstreamKey = (o, prefix) => {
  const k = o.provenance && o.provenance.key;
  if (k && prefix && k.startsWith(prefix + '.')) return k.slice(prefix.length + 1);
  if (k) return k;
  return o.id;
};

const periodKey = (o) => (o.provenance && o.provenance.key) || o.id.replace(/^ch_per_/, '');

/* ---------- DYNASTY_DATA ---------- */
const dynastyData = periods.map((p) => {
  const key = periodKey(p);
  const pid = p.id;
  const t = p.time || {};
  const dynPhases = phases
    .filter((ph) => belongsTo(ph, pid))
    .map((ph) => ({ until: ph.time && ph.time.until, snap: ph.snapshot || null, overview: ph.overview || null }));
  const dynMilestones = events
    .filter((e) => e.kind === 'milestone' && e.periodKey === key)
    .map((e) => ({
      year: e.time && e.time.year,
      headline: e.label.zh,
      site: e.siteText || ((e.places || []).join(' · ') || null),
      coord: e.coord || null,
      siteCoords: e.coords || null,
      _id: e.id,
    }));
  const dynSettlements = places
    .filter((pl) => pl.placeType === 'settlement' && (pl.attestedIn || []).includes(pid))
    .map((pl) => ({
      ancient: pl.label.zh,
      modern: pl.modernName || null,
      coord: pl.coord || null,
      appear: pl.appearYear == null ? null : pl.appearYear,
      isCapital: !!pl.isCapital,
      capitalPeriods: pl.capitalPeriods || [],
      remark: pl.remark || null,
    }));
  return {
    key,
    title: p.label.zh,
    badge: p.badge || p.label.zh,
    fromYear: t.from,
    toYear: t.to,
    focusYear: t.focus == null ? t.from : t.focus,
    tint: p.tint || null,
    seat: p.seat || null,
    summary: p.summary || null,
    phases: dynPhases,
    milestones: dynMilestones,
    settlements: dynSettlements,
  };
});

/* ---------- ATLAS_LORE_DATA ---------- */
const chineseEraSpans = reigns.map((r) => [
  r.time.from,
  r.label.zh,
  r.time.durationYears == null ? 1 : r.time.durationYears,
  r.monarch,
  r.label.en || null,
]);

const monarchPersonalNames = {};
reigns.forEach((r) => {
  if (r.monarch && r.personalName) monarchPersonalNames[r.monarch] = r.personalName;
});

const regionalEraTracks = regionalEras.map((r) => ({
  regime: r.regime,
  polities: r.polities || [],
  until: r.time && r.time.to != null ? r.time.to : null,
  spans: r.spans || [],
}));

const guqinTracks = audios.map((a) => ({ zh: a.label.zh, en: a.label.en || null, mp3: a.mp3 || null, ogg: a.ogg || null }));

const strategicPasses = places
  .filter((pl) => pl.placeType === 'pass')
  .map((pl) => ({
    key: pl.id.replace(/^ch_geo_pass_/, ''),
    ancientZh: pl.label.zh,
    ancientEn: pl.label.en || null,
    modernZh: pl.modernName || null,
    modernEn: pl.modernEn || null,
    coord: pl.coord || null,
    appear: pl.appearYear == null ? null : pl.appearYear,
    vanish: pl.vanishYear == null ? null : pl.vanishYear,
    focusYear: pl.focusYear == null ? null : pl.focusYear,
    align: pl.align || null,
    rangeZh: pl.mountainRange || null,
    rangeEn: pl.mountainRangeEn || null,
  }));

const personProfiles = persons.map((p) => ({
  key: upstreamKey(p, 'PERSON'),
  zh: p.label.zh,
  en: p.label.en || null,
  courtesyZh: p.courtesy || null,
  courtesyEn: p.courtesyEn || null,
  dynastyKey: p.activeIn ? String(p.activeIn).replace(/^ch_per_/, '') : null,
  span: [p.time && p.time.birth != null ? p.time.birth : null, p.time && p.time.death != null ? p.time.death : null],
  spanUnknown: (p.time && p.time.unknown) || null,
  aliases: p.aliases || [],
  evCount: p.eventCount == null ? 0 : p.eventCount,
  tokens: p.tokens || [p.label.zh],
  descZh: p.summary || null,
  descEn: p.summaryEn || null,
}));

const polityProfiles = polities.map((p) => ({
  key: upstreamKey(p, 'POLITY_PROFILES'),
  zh: p.label.zh,
  en: p.label.en || null,
  titles: p.titles || [],
  from: p.time && p.time.from != null ? p.time.from : null,
  to: p.time && p.time.to != null ? p.time.to : null,
  seatZh: p.seat || null,
  seatEn: p.seatEn || null,
  aliases: p.aliases || [],
  rulersZh: p.rulers || null,
  rulersEn: p.rulersEn || null,
  keywords: p.keywords || [],
  summaryZh: p.summary || null,
  summaryEn: p.summaryEn || null,
}));

const placeGazetteer = places
  .filter((pl) => pl.placeType === 'gazetteer')
  .map((pl) => ({
    name: pl.label.zh,
    aliases: (pl.names || []).filter((n) => n !== pl.label.zh),
    modern: pl.modernName || null,
    coord: pl.coord || null,
    zoom: pl.zoom == null ? null : pl.zoom,
  }));

const placeLandmarkEvents = events
  .filter((e) => e.kind === 'landmark')
  .map((e) => ({
    id: (e.provenance && e.provenance.key ? String(e.provenance.key).replace(/^PLACE_LANDMARK_EVENTS\./, '') : e.id),
    dynastyKey: e.periodKey || null,
    year: e.time && e.time.year,
    coord: e.coord || null,
    site: e.siteText || (e.places && e.places[0]) || null,
    siteEn: e.siteEn || null,
    zh: e.label.zh,
    en: e.label.en || null,
    persons: e.persons || [],
  }));

const cityLore = places
  .filter((pl) => pl.placeType === 'city')
  .map((pl) => ({
    modern: pl.label.zh,
    coord: pl.coord || null,
    tagZh: pl.tag || null,
    tagEn: pl.tagEn || null,
    descZh: pl.history || null,
    descEn: pl.historyEn || null,
  }));

const politySummaries = {};
polities.forEach((p) => {
  const key = upstreamKey(p, 'POLITY_PROFILES');
  politySummaries[key] = {
    rulersZh: p.rulers || null,
    rulersEn: p.rulersEn || null,
    keywords: p.keywords || [],
    summaryZh: p.summary || null,
    summaryEn: p.summaryEn || null,
  };
});

const personDetails = {};
personProfiles.forEach((p) => {
  personDetails[p.key] = { tokens: p.tokens, descZh: p.descZh, descEn: p.descEn };
});

const passDetails = {};
strategicPasses.forEach((s) => {
  const src = places.find((pl) => pl.id === `ch_geo_pass_${s.key}`);
  passDetails[s.key] = { chokepointZh: (src && src.chokepoint) || null, chokepointEn: (src && src.chokepointEn) || null };
});

const corridorNodes = {};
corridors.forEach((c) => {
  corridorNodes[c.corridorKey || upstreamKey(c)] = (c.nodes || []).map((n) => ({
    name: n.name, en: n.en || null, modern: n.modern || null, modernEn: n.modernEn || null,
    coord: n.coord || null, role: n.role || null,
  }));
});

const historicalJourneys = journeys.map((j) => ({
  key: j.journeyKey || upstreamKey(j),
  dynastyKey: j.periodKey || null,
  color: j.color || null,
  shortZh: j.shortZh || j.label.zh,
  shortEn: j.shortEn || null,
  titleZh: j.label.zh,
  titleEn: j.label.en || null,
  spanZh: j.span || null,
  spanEn: j.spanEn || null,
  stops: (j.stops || []).map((s) => ({
    year: s.year,
    eraZh: s.eraZh,
    coord: s.coord,
    labelPos: s.labelPos,
    ancientZh: s.ancientZh || s.name,
    modernZh: s.modernZh || s.modern,
    ancientEn: s.ancientEn,
    modernEn: s.modernEn,
    titleZh: s.titleZh,
    titleEn: s.titleEn,
    descZh: s.descZh,
    descEn: s.descEn,
    quoteZh: s.quoteZh,
    quoteEn: s.quoteEn,
    persons: s.persons || [],
  })),
}));

// 懒加载人物档案：老数据为 {索引: profile} 形式
const personProfilesLazy = {};
personProfiles.forEach((p, i) => { personProfilesLazy[i] = p; });

const loreData = {
  CHINESE_ERA_SPANS: chineseEraSpans,
  MONARCH_PERSONAL_NAMES: monarchPersonalNames,
  REGIONAL_ERA_TRACKS: regionalEraTracks,
  GUQIN_TRACKS: guqinTracks,
  STRATEGIC_PASSES: strategicPasses,
  PERSON_PROFILES: personProfiles,
  PERSON_PROFILES_LAZY: personProfilesLazy,
  POLITY_PROFILES: polityProfiles,
  POLITY_SUMMARIES: politySummaries,
  PLACE_GAZETTEER: placeGazetteer,
  PLACE_LANDMARK_EVENTS: placeLandmarkEvents,
  CITY_LORE: cityLore,
  PERSON_DETAILS: personDetails,
  PASS_DETAILS: passDetails,
  CORRIDOR_NODES: corridorNodes,
  HISTORICAL_JOURNEYS: historicalJourneys,
};

/* ---------- 史源与注音 ---------- */
const milestoneSources = {};
events.filter((e) => e.kind === 'milestone').forEach((e) => {
  if (!(e.refs || []).length) return;
  milestoneSources[`${e.periodKey}:${e.time.year}`] = e.refs.map((r) => [r.work, r.juan || []]);
});

const personSources = {};
persons.forEach((p) => {
  if (!(p.refs || []).length) return;
  personSources[upstreamKey(p, 'PERSON')] = p.refs.map((r) => [r.work, r.juan || []]);
});

const eventPinyin = { milestones: {}, landmarks: {} };
pinyins.forEach((py) => {
  if (py.scope === 'milestones') eventPinyin.milestones = py.rows || {};
  else if (py.scope === 'landmarks') eventPinyin.landmarks = py.rows || {};
});

/* ---------- 输出：由本体库编译的数据文件（逐一替换上游内嵌数据文件） ---------- */
const GEN_AT = new Date().toISOString();
const VERSION = indexMeta.version || '0.2.0';

const header = (title, sources) => `/**
 * ${title}
 * 由本体库自动编译，请勿手改；数据真源见 ontology/*.jsonl。
 * 生成：node tools/build_dataset.js　·　本体库 v${VERSION}　·　${GEN_AT}
 * 来源：${sources}
 */
`;

const META = {
  source: 'ontology/*.jsonl',
  version: VERSION,
  generatedAt: GEN_AT,
  counts: {
    periods: dynastyData.length,
    phases: phases.length,
    polities: polities.length,
    persons: persons.length,
    places: places.length,
    events: events.length,
    reigns: reigns.length,
    journeys: journeys.length,
    corridors: corridors.length,
    audios: audios.length,
    regionalEras: regionalEras.length,
  },
};

const CORE_KEYS = ['CHINESE_ERA_SPANS', 'MONARCH_PERSONAL_NAMES', 'REGIONAL_ERA_TRACKS', 'GUQIN_TRACKS',
  'STRATEGIC_PASSES', 'PERSON_PROFILES', 'POLITY_PROFILES'];
const DETAIL_KEYS = ['PLACE_GAZETTEER', 'PLACE_LANDMARK_EVENTS', 'HISTORICAL_JOURNEYS', 'CITY_LORE',
  'POLITY_SUMMARIES', 'PERSON_PROFILES_LAZY', 'PERSON_DETAILS', 'PASS_DETAILS', 'CORRIDOR_NODES'];
const pick = (obj, keys) => { const o = {}; keys.forEach((k) => { if (k in obj) o[k] = obj[k]; }); return o; };
const j = (o) => JSON.stringify(o);

const writes = [];
writes.push(['js/map_data.js',
  header('时空舆图 · 王朝分期与城邑数据', 'ontology/periods.jsonl, phases.jsonl, places.jsonl, events.jsonl')
  + `window.DYNASTY_DATA = ${j(dynastyData)};\n`]);
writes.push(['js/lore_core.js',
  header('时空舆图 · 纪年 · 政权 · 人物 · 名关', 'ontology/reigns.jsonl, polities.jsonl, persons.jsonl, audios.jsonl, places.jsonl')
  + `window.ATLAS_LORE_DATA = Object.assign(window.ATLAS_LORE_DATA || {}, ${j(pick(loreData, CORE_KEYS))});\n`]);
writes.push(['js/lore_detail.js',
  header('时空舆图 · 地名志 · 典故 · 行迹 · 廊道', 'ontology/places.jsonl, events.jsonl, journeys.jsonl, corridors.jsonl')
  + `window.ATLAS_LORE_DATA = Object.assign(window.ATLAS_LORE_DATA || {}, ${j(pick(loreData, DETAIL_KEYS))});\nwindow.ATLAS_LORE_DETAIL_LOADED = true;\n`]);
writes.push(['js/milestone_sources.js',
  header('时空舆图 · 事件与人物史源', 'ontology/events.jsonl, persons.jsonl')
  + `window.ATLAS_MILESTONE_SOURCES = ${j(milestoneSources)};\nwindow.ATLAS_PERSON_SOURCES = ${j(personSources)};\n`]);
writes.push(['js/event_pinyin.js',
  header('时空舆图 · 事件注音', 'ontology/pinyins.jsonl')
  + `window.ATLAS_EVENT_PINYIN = ${j(eventPinyin)};\n`]);
writes.push(['js/atlas_dataset.js',
  header('时空舆图 · 数据集（全量合并，供工具与文档直取）', 'ontology/*.jsonl')
  + ['(function () {',
     `  window.DYNASTY_DATA = ${j(dynastyData)};`,
     `  window.ATLAS_LORE_DATA = ${j(loreData)};`,
     `  window.ATLAS_MILESTONE_SOURCES = ${j(milestoneSources)};`,
     `  window.ATLAS_PERSON_SOURCES = ${j(personSources)};`,
     `  window.ATLAS_EVENT_PINYIN = ${j(eventPinyin)};`,
     '  window.ATLAS_LORE_DETAIL_LOADED = true;',
     `  window.ATLAS_DATASET_META = ${j(META)};`,
     '})();\n'].join('\n')]);

for (const [rel, text] of writes) {
  const full = path.join(ROOT, rel);
  fs.writeFileSync(full, text);
  console.log('✓ ' + rel, fs.statSync(full).size, 'bytes');
}

console.log('\n数据集编译完成，本体库 v' + VERSION + '：');
console.log('  朝代 ' + dynastyData.length + ' · 分期 ' + phases.length +
  ' · 编年事件 ' + events.filter((e) => e.kind === 'milestone').length +
  ' · 城邑条目 ' + dynastyData.reduce((a, d) => a + d.settlements.length, 0));
console.log('  纪年 ' + chineseEraSpans.length + ' · 政权 ' + polityProfiles.length +
  ' · 人物 ' + personProfiles.length + ' · 地标 ' + placeLandmarkEvents.length +
  ' · 名关 ' + strategicPasses.length + ' · 音轨 ' + guqinTracks.length +
  ' · 行迹 ' + historicalJourneys.length + ' · 廊道 ' + Object.keys(corridorNodes).length);
