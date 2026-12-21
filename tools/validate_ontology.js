#!/usr/bin/env node
/**
 * 中国通史本体论 · 数据校验器（无第三方依赖）
 *
 * 依据 ontology/ONTOLOGY-SPEC.md v1.0 第 16 章，对实体库与图层包做机械校验。
 *
 * 分级：
 *   ✗ 错误（error）：违反必填/类型/ID/引用/取值，必须修；
 *   ! 告警（warning）：存量数据缺口或可疑值，如 Event 缺史源（待补）、
 *     坐标落点可疑、counts 与实际不符。
 *
 * 用法：
 *   node tools/validate_ontology.js                        # 校验 ontology/ 全部 jsonl
 *   node tools/validate_ontology.js --layer ontology/layers/x.layer.json
 *   node tools/validate_ontology.js --json                 # 只输出 JSON
 *   node tools/validate_ontology.js --max 50               # 每类问题最多打印 50 条（默认 20）
 *
 * 退出码：0 通过（可有告警），1 有错误。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ONT = path.join(ROOT, 'ontology');

const FILE_TYPE = {
  'periods.jsonl': 'Period',
  'phases.jsonl': 'Phase',
  'polities.jsonl': 'Polity',
  'persons.jsonl': 'Person',
  'places.jsonl': 'Place',
  'events.jsonl': 'Event',
  'reigns.jsonl': 'Reign',
  'journeys.jsonl': 'Journey',
  'corridors.jsonl': 'Corridor',
  'works.jsonl': 'Work',
  'audios.jsonl': 'Audio',
  'pinyins.jsonl': 'Pinyin',
  'regional_eras.jsonl': 'RegionalEra',
};

const LAYER_TYPES = {
  periods: 'Period', phases: 'Phase', polities: 'Polity', persons: 'Person',
  places: 'Place', events: 'Event', reigns: 'Reign', journeys: 'Journey',
  corridors: 'Corridor', works: 'Work', relations: null,
  audios: 'Audio', pinyins: 'Pinyin', regional_eras: 'RegionalEra',
};

const PREDICATES = new Set([
  'belongsTo', 'occursIn', 'activeIn', 'inPeriod', 'capitalInDynasty',
  'partOf', 'locatedIn', 'foughtAt', 'sourcedFrom', 'succeededBy',
  'traveledBy', 'alliedWith', 'warWith',
]);
const AXES = new Set(['A1', 'A2', 'A3', 'A4', 'A5', 'A6']);
const LAYERS = new Set(['L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6']);
const ID_RE = /^(ch|sj|hs|hhs|sgz)_[a-z]{3}_[A-Za-z0-9_-]+$/;
const PLACE_TYPE = new Set(['settlement', 'pass', 'gazetteer', 'city']);
const EVENT_KIND = new Set(['milestone', 'landmark']);

const errors = [];
const warnings = [];
const stats = { events: 0, eventsWithRefs: 0, byType: {} };

function err(file, line, field, msg) { errors.push({ file, line, field, msg }); }
function warn(file, line, field, msg) { warnings.push({ file, line, field, msg }); }

function checkTime(file, line, t) {
  if (!t || typeof t !== 'object') { err(file, line, 'time', 'time 必须为对象'); return; }
  for (const k of ['year', 'from', 'to', 'until', 'focus', 'birth', 'death', 'durationYears']) {
    if (k in t) {
      if (k === 'durationYears') {
        if (!Number.isInteger(t[k]) || t[k] < 0) err(file, line, 'time.' + k, 'durationYears 须为非负整数');
      } else if (!Number.isInteger(t[k])) {
        err(file, line, 'time.' + k, '须为整数年（公元前用负整数）');
      } else if (t[k] === 0) {
        err(file, line, 'time.' + k, '不存在公元 0 年，请检查换算');
      }
    }
  }
  if ('from' in t && 'to' in t && Number.isInteger(t.from) && Number.isInteger(t.to) && t.from > t.to) {
    err(file, line, 'time', `区间倒置：from=${t.from} > to=${t.to}`);
  }
}

function checkCoord(file, line, field, c) {
  if (!Array.isArray(c) || c.length !== 2 || !c.every(Number.isFinite)) {
    err(file, line, field, '须为 [经度, 纬度] 两个数字');
    return;
  }
  const [lng, lat] = c;
  if (lng < -180 || lng > 180) err(file, line, field, `经度越界：${lng}`);
  if (lat < -90 || lat > 90) err(file, line, field, `纬度越界：${lat}`);
  if (lng >= 73 && lng <= 136 && lat >= 18 && lat <= 54) return;
  warn(file, line, field, `落点不在中国境内常见范围（${lng}, ${lat}），请确认`);
}

function checkBase(file, line, o, expectType) {
  const need = ['id', 'type', 'label', 'axes', 'layer', 'source', 'provenance', 'confidence'];
  for (const f of need) if (o[f] === undefined) err(file, line, f, '缺少必填字段');
  if (o.id !== undefined && !ID_RE.test(o.id)) err(file, line, 'id', `不符合 ID 规范：${o.id}`);
  if (o.type !== undefined && expectType && o.type !== expectType) {
    err(file, line, 'type', `文件类型 ${expectType} 与实体 type=${o.type} 不一致`);
  }
  if (o.label !== undefined) {
    if (typeof o.label !== 'object' || !o.label.zh) err(file, line, 'label', 'label 须为对象且含非空 zh');
  }
  if (o.axes !== undefined) {
    if (!Array.isArray(o.axes) || o.axes.length === 0) err(file, line, 'axes', 'axes 须为非空数组');
    else o.axes.forEach((a) => { if (!AXES.has(a)) err(file, line, 'axes', `未知轴：${a}`); });
  }
  if (o.layer !== undefined && !LAYERS.has(o.layer)) err(file, line, 'layer', `未知层：${o.layer}`);
  if (o.confidence !== undefined && !(typeof o.confidence === 'number' && o.confidence >= 0 && o.confidence <= 1)) {
    err(file, line, 'confidence', '须为 0—1 的数');
  }
  if (o.time !== undefined) checkTime(file, line, o.time);
  if (o.coord !== undefined) checkCoord(file, line, 'coord', o.coord);
}

function checkEntity(file, line, o, expectType, idIndex, workSet) {
  checkBase(file, line, o, expectType);
  const t = o.type;
  stats.byType[t] = (stats.byType[t] || 0) + 1;

  if (t === 'Place') {
    for (const f of ['coord', 'placeType', 'names']) if (o[f] === undefined) err(file, line, f, 'Place 缺少必填字段');
    if (o.placeType && !PLACE_TYPE.has(o.placeType)) err(file, line, 'placeType', `未知取值：${o.placeType}`);
    if (o.names && (!Array.isArray(o.names) || !o.names.length)) err(file, line, 'names', '须为非空数组');
    if (o.capitalPeriods) {
      for (const p of o.capitalPeriods) {
        if (!Array.isArray(p) || p.length !== 2) err(file, line, 'capitalPeriods', '每项须为 [起, 讫]');
        else if (p[0] > p[1]) err(file, line, 'capitalPeriods', `区间倒置：${p}`);
      }
    }
  } else if (t === 'Event') {
    stats.events += 1;
    if (!('time' in o)) err(file, line, 'time', 'Event 必须有 time');
    if (!Array.isArray(o.refs) || !o.refs.length) {
      warn(file, line, 'refs', 'Event 缺史源 refs（存量缺口，待补；规范要求必填）');
    } else {
      stats.eventsWithRefs += 1;
      for (const r of o.refs) {
        if (!r.work) err(file, line, 'refs', 'refs 每项须含 work');
        else if (workSet && workSet.size && !workSet.has(r.work)) {
          err(file, line, 'refs', `refs.work 未登记典籍：${r.work}（请加入 works.jsonl）`);
        }
        if (r.juan && !Array.isArray(r.juan)) err(file, line, 'refs.juan', 'juan 须为字符串数组');
      }
    }
    if (o.coords) o.coords.forEach((c, i) => checkCoord(file, line, `coords[${i}]`, c));
    if (o.kind !== undefined && !EVENT_KIND.has(o.kind)) err(file, line, 'kind', `未知取值：${o.kind}`);
  } else if (t === 'Reign') {
    if (!o.monarch) err(file, line, 'monarch', 'Reign 必须含 monarch');
    if (!('time' in o)) err(file, line, 'time', 'Reign 必须有 time');
  } else if (t === 'Journey') {
    if (!Array.isArray(o.stops) || !o.stops.length) err(file, line, 'stops', 'Journey 必须有 stops');
    else o.stops.forEach((s, i) => { if (s.coord === undefined) err(file, line, `stops[${i}]`, '缺少 coord'); else checkCoord(file, line, `stops[${i}].coord`, s.coord); });
  } else if (t === 'Corridor') {
    if (!Array.isArray(o.nodes) || !o.nodes.length) err(file, line, 'nodes', 'Corridor 必须有 nodes');
    else o.nodes.forEach((s, i) => { if (s.coord === undefined) err(file, line, `nodes[${i}]`, '缺少 coord'); else checkCoord(file, line, `nodes[${i}].coord`, s.coord); });
  } else if (t === 'Period' || t === 'Phase' || t === 'Polity') {
    if (!('time' in o)) err(file, line, 'time', `${t} 必须有 time`);
  } else if (t === 'Person') {
    if (!Array.isArray(o.names) || !o.names.length) err(file, line, 'names', 'Person 必须有 names');
  }
}

function checkRelation(file, line, o, idIndex) {
  for (const f of ['subject', 'predicate', 'object']) if (!o[f]) err(file, line, f, '缺少必填字段');
  if (o.predicate && !PREDICATES.has(o.predicate)) err(file, line, 'predicate', `不在受控词表：${o.predicate}`);
  for (const side of ['subject', 'object']) {
    if (o[side] && idIndex.size && !idIndex.has(o[side])) err(file, line, side, `引用不存在的实体：${o[side]}`);
  }
  if (o.year !== undefined && !(Number.isInteger(o.year) && o.year !== 0)) err(file, line, 'year', '须为非 0 整数年');
}

function collectIds() {
  const idIndex = new Map();
  for (const f of Object.keys(FILE_TYPE)) {
    const full = path.join(ONT, f);
    if (!fs.existsSync(full)) continue;
    fs.readFileSync(full, 'utf8').split('\n').forEach((ln, i) => {
      if (!ln.trim()) return;
      try {
        const o = JSON.parse(ln);
        if (o.id) {
          if (idIndex.has(o.id)) err(f, i + 1, 'id', `ID 与 ${idIndex.get(o.id).file}:${idIndex.get(o.id).line} 重复：${o.id}`);
          else idIndex.set(o.id, { file: f, line: i + 1 });
        }
      } catch (e) { /* 由文件校验报出 */ }
    });
  }
  return idIndex;
}

function workSet() {
  const full = path.join(ONT, 'works.jsonl');
  const s = new Set();
  if (fs.existsSync(full)) {
    fs.readFileSync(full, 'utf8').split('\n').forEach((ln) => {
      if (!ln.trim()) return;
      try { const o = JSON.parse(ln); if (o.label && o.label.zh) s.add(o.label.zh); } catch (e) {}
    });
  }
  return s;
}

function validateLibrary() {
  const idIndex = collectIds();
  const works = workSet();
  for (const f of Object.keys(FILE_TYPE)) {
    const full = path.join(ONT, f);
    if (!fs.existsSync(full)) { warn(f, 0, '-', '文件不存在'); continue; }
    const expectType = FILE_TYPE[f];
    fs.readFileSync(full, 'utf8').split('\n').forEach((ln, i) => {
      if (!ln.trim()) return;
      let o;
      try { o = JSON.parse(ln); } catch (e) { err(f, i + 1, 'json', 'JSON 解析失败：' + e.message); return; }
      checkEntity(f, i + 1, o, expectType, idIndex, works);
    });
  }
  const relFile = path.join(ONT, 'relations.jsonl');
  if (fs.existsSync(relFile)) {
    fs.readFileSync(relFile, 'utf8').split('\n').forEach((ln, i) => {
      if (!ln.trim()) return;
      try { checkRelation('relations.jsonl', i + 1, JSON.parse(ln), idIndex); }
      catch (e) { err('relations.jsonl', i + 1, 'json', 'JSON 解析失败：' + e.message); }
    });
  }
  for (const s of ['entity.schema.json', 'layer.schema.json', 'layers-index.schema.json']) {
    if (!fs.existsSync(path.join(ONT, 'schema', s))) warn('schema', 0, '-', `缺少 ${s}`);
  }
  const idx = path.join(ONT, 'layers', 'index.json');
  if (fs.existsSync(idx)) {
    let li;
    try { li = JSON.parse(fs.readFileSync(idx, 'utf8')); } catch (e) { err('layers/index.json', 0, 'json', e.message); }
    if (li && Array.isArray(li.layers)) {
      for (const e of li.layers) {
        const p = path.join(ONT, 'layers', e.file);
        if (!fs.existsSync(p)) err('layers/index.json', 0, 'file', `登记的图层包不存在：${e.file}`);
      }
    }
  } else {
    warn('layers', 0, '-', '缺少 ontology/layers/index.json（图层包登记表）');
  }
}

function validateLayer(file) {
  let pkg;
  try { pkg = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { err(path.basename(file), 0, 'json', '解析失败：' + e.message); return; }
  const fname = path.basename(file);
  for (const f of ['datasetId', 'name', 'license', 'generatedAt', 'layers']) {
    if (pkg[f] === undefined) err(fname, 0, f, '缺少必填字段');
  }
  if (!pkg.layers || typeof pkg.layers !== 'object') { err(fname, 0, 'layers', 'layers 须为对象'); return; }
  const idIndex = new Map();
  const works = workSet();
  for (const [grp, arr] of Object.entries(pkg.layers)) {
    if (!(grp in LAYER_TYPES)) { err(fname, 0, grp, `未知图层组：${grp}`); continue; }
    if (!Array.isArray(arr)) { err(fname, 0, grp, '图层组须为数组'); continue; }
    const expectType = LAYER_TYPES[grp];
    arr.forEach((o, i) => {
      if (grp === 'relations') { checkRelation(fname, `${grp}[${i}]`, o, idIndex); return; }
      checkEntity(fname, `${grp}[${i}]`, o, expectType, idIndex, works);
      if (o.id) {
        if (idIndex.has(o.id)) err(fname, `${grp}[${i}]`, 'id', `图层包内 ID 重复：${o.id}`);
        else idIndex.set(o.id, { file: fname, line: `${grp}[${i}]` });
      }
    });
  }
  if (pkg.counts) {
    for (const [k, v] of Object.entries(pkg.counts)) {
      const actual = Array.isArray(pkg.layers[k]) ? pkg.layers[k].length : 0;
      if (v !== actual) warn(fname, 0, 'counts.' + k, `登记 ${v}，实际 ${actual}`);
    }
  }
}

function printGroup(title, list, max) {
  if (!list.length) return;
  console.log(`\n${title} ${list.length} 项：`);
  list.slice(0, max).forEach((e) => console.log(`  ${e.file}:${e.line} [${e.field}] ${e.msg}`));
  if (list.length > max) console.log(`  … 另有 ${list.length - max} 条同类问题（加 --max 可多显示）`);
}

function report(max) {
  const line = '─'.repeat(48);
  console.log(line);
  console.log('中国通史本体论 · 数据校验报告（规范 v1.0）');
  console.log(line);
  console.log(`\n实体计数：` + Object.entries(stats.byType).map(([k, v]) => `${k} ${v}`).join(' · '));
  if (stats.events) {
    const pct = (100 * stats.eventsWithRefs / stats.events).toFixed(1);
    console.log(`史源覆盖率：${stats.eventsWithRefs}/${stats.events} = ${pct}%　（缺 refs ${stats.events - stats.eventsWithRefs} 条，属存量缺口，待补史源）`);
  }
  printGroup('✗ 错误', errors, max);
  if (!errors.length) console.log('\n✓ 无错误');
  printGroup('! 告警', warnings, max);
  console.log('');
}

function main() {
  const args = process.argv.slice(2);
  const layerFile = args.includes('--layer') ? args[args.indexOf('--layer') + 1] : null;
  const jsonOnly = args.includes('--json');
  const max = args.includes('--max') ? parseInt(args[args.indexOf('--max') + 1], 10) : 20;

  if (layerFile) validateLayer(path.resolve(layerFile));
  else validateLibrary();

  if (jsonOnly) {
    console.log(JSON.stringify({
      stats, errors, warnings,
      counts: { errors: errors.length, warnings: warnings.length },
    }, null, 2));
  } else {
    report(Number.isFinite(max) ? max : 20);
  }
  process.exit(errors.length ? 1 : 0);
}

main();
