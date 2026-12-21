#!/usr/bin/env node
/**
 * 中国通史本体论 · 老数据归档器
 *
 * 作用：把「时空舆图（江山时序 Jiangshan Atlas）照搬的上游内嵌数据集」做一次
 *       不可变归档，产出统计与校验清单，供新旧数据长期对照。
 *
 * 为什么需要它：
 *   1. 老数据（js/*.js 内嵌 JS 数据）是地图当前的渲染源；新本体库（ontology/*.jsonl）
 *      是它的结构化重排。两者要并存，老数据必须锁定不丢；
 *   2. 归档按「内容哈希」留痕，将来任何一方被替换都能比对差异；
 *   3. 与 extract_ontology.js 用同一沙箱加载方式，口径一致。
 *
 * 用法：node tools/archive_legacy.js
 * 输出：legacy/legacy-counts.json（老数据统计）
 *       legacy/MANIFEST.json（每个归档文件的 sha256 / 字节数 / 来源）
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const LEGACY = path.join(ROOT, 'legacy');
const JS = path.join(ROOT, 'js');

const SOURCE = {
  work: '江山时序 Jiangshan Atlas',
  url: 'https://github.com/DeanChensj/jiangshan-map',
  license: 'GPL-3.0',
  note: '疆域与政区为示意性近似，非测绘边界；老数据指本项目照搬的上游内嵌数据集',
};

/** 归档的数据类脚本（与 extract_ontology.js 读入的口径一致，另加人物/谱系/拼音/地理） */
const DATA_FILES = [
  'map_data.js', 'lore_core.js', 'lore_detail.js', 'milestone_sources.js',
  'atlas_person.js', 'atlas_genealogy.js', 'event_pinyin.js', 'china_geo_data.js',
];

function loadWindow(dir, files) {
  const sandbox = { window: {}, document: {}, navigator: { language: 'zh-CN' }, console };
  vm.createContext(sandbox);
  for (const f of files) {
    try {
      vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), sandbox, { filename: f });
    } catch (e) {
      console.error('[load-skip]', f, '-', e.message);
    }
  }
  return sandbox.window;
}

const win = loadWindow(LEGACY, DATA_FILES);
const DYNS = win.DYNASTY_DATA || [];
const LORE = win.ATLAS_LORE_DATA || {};
const SRC = win.ATLAS_MILESTONE_SOURCES || {};

const len = (v) => (Array.isArray(v) ? v.length : 0);
const size = (v) => (Array.isArray(v) ? v.length : (v && typeof v === 'object' ? Object.keys(v).length : 0));
const sum = (arr, pick) => arr.reduce((n, x) => n + len(pick(x)), 0);
const pickKeys = (keys) => {
  for (const k of keys) if (LORE[k] != null) return LORE[k];
  return undefined;
};

const counts = {
  note: '老数据（上游内嵌数据集）统计，口径与 ontology/*.jsonl 一致，供新旧对照',
  source: SOURCE,
  countedAt: new Date().toISOString().slice(0, 10),
  dynasty: {
    periods: len(DYNS),
    phases: sum(DYNS, (d) => d.phases),
    milestones: sum(DYNS, (d) => d.milestones),
    settlements: sum(DYNS, (d) => d.settlements),
    keys: DYNS.map((d) => d.key),
  },
  lore: {
    eraSpans: size(pickKeys(['CHINESE_ERA_SPANS'])),
    monarchNames: size(LORE.MONARCH_PERSONAL_NAMES),
    regionalEraTracks: size(LORE.REGIONAL_ERA_TRACKS),
    polityProfiles: size(pickKeys(['POLITY_PROFILES', 'POLITY_SUMMARIES'])),
    passes: size(pickKeys(['STRATEGIC_PASSES', 'PASS_DETAILS'])),
    personProfiles: size(LORE.PERSON_PROFILES),
    personDetails: size(pickKeys(['PERSON_DETAILS', 'PERSONS'])),
    guqinTracks: size(LORE.GUQIN_TRACKS),
  },
  detail: {
    placeGazetteer: len(LORE.PLACE_GAZETTEER),
    cityLore: len(LORE.CITY_LORE),
    landmarkEvents: len(LORE.PLACE_LANDMARK_EVENTS),
    journeys: len(LORE.HISTORICAL_JOURNEYS),
    corridorNodes: Object.keys(LORE.CORRIDOR_NODES || {}).length,
  },
  sources: {
    milestoneSources: Object.keys(SRC).length,
    personSources: Object.keys(win.ATLAS_PERSON_SOURCES || {}).length,
    eventPinyin: Object.keys(win.ATLAS_EVENT_PINYIN || {}).length,
  },
};

/** 归档文件清单 + 内容哈希 */
function walk(dir, base) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...walk(full, base));
    else if (name.endsWith('.js')) {
      out.push({
        file: path.relative(base, full).split(path.sep).join('/'),
        bytes: st.size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex'),
      });
    }
  }
  return out;
}

const manifest = {
  dataset: 'jiangshan-atlas/legacy',
  archivedAt: new Date().toISOString().slice(0, 10),
  source: SOURCE,
  purpose: '老数据不可变快照：地图当前渲染源，保留作新旧对照与兜底',
  counterpart: 'ontology/layers/jiangshan-atlas.layer.json（同一数据的本体化重排）',
  files: walk(LEGACY, LEGACY).sort((a, b) => a.file.localeCompare(b.file)),
};
manifest.totalBytes = manifest.files.reduce((n, f) => n + f.bytes, 0);
manifest.fileCount = manifest.files.length;

fs.writeFileSync(path.join(LEGACY, 'legacy-counts.json'), JSON.stringify(counts, null, 2) + '\n');
fs.writeFileSync(path.join(LEGACY, 'MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log('[archived] 老数据统计');
console.log('  朝代 periods   :', counts.dynasty.periods);
console.log('  分期 phases    :', counts.dynasty.phases);
console.log('  编年 events    :', counts.dynasty.milestones);
console.log('  城邑 settlements:', counts.dynasty.settlements);
console.log('  帝王纪年       :', counts.lore.eraSpans);
console.log('  帝王本名       :', counts.lore.monarchNames);
console.log('  政权简介       :', counts.lore.polityProfiles);
console.log('  关隘 passes    :', counts.lore.passes);
console.log('  人物档案       :', counts.lore.personDetails);
console.log('  地名志         :', counts.detail.placeGazetteer);
console.log('  城邑典故       :', counts.detail.cityLore);
console.log('  地标事件       :', counts.detail.landmarkEvents);
console.log('  行迹           :', counts.detail.journeys);
console.log('  廊道节点       :', counts.detail.corridorNodes);
console.log('  史源条目       :', counts.sources.milestoneSources);
console.log('[archived] MANIFEST:', manifest.fileCount, 'files /', (manifest.totalBytes / 1048576).toFixed(1), 'MB');
