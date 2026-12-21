#!/usr/bin/env node
/**
 * 中国通史本体论 · 抽取结果汇入器
 *
 * 定位：衔接「Agent 从史书抽出的语义」与「规范要求的图层包」。
 *   Agent 只负责读懂史书、写出语义（kind / key / label / 时间 / 坐标 / 原句），
 *   ID 生成、轴层补齐、去重合并、契约自校验一律由本脚本机械完成，
 *   避免 Agent 直接拼 ID、漏字段而产出不合规数据。
 *
 * 输入：一个「抽取分片」JSON（见 ontology/examples/agent-chunks.sample.json）
 * 输出：ontology/layers/<datasetId>.layer.json（可直接交给总站登记加载）
 *       --jsonl 时另按类型写出 <outdir>/<类型复数>.jsonl
 *
 * 用法：
 *   node tools/ingest_extraction.js <chunks.json> [--out ontology/layers]
 *                                                 [--jsonl <dir>]
 *                                                 [--quiet]
 * 退出码：0 通过，1 有硬错误（缺必填、ID 不合规、坐标越界等）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const ONT = path.join(ROOT, 'ontology');

/* ── 契约常量（与 ontology/schema/entity.schema.json 保持一致） ── */
const TYPE_SEG = {
  Period: 'per', Phase: 'pha', Polity: 'pol', Person: 'psn', Place: 'geo',
  Event: 'evt', Reign: 'rei', Journey: 'jrn', Corridor: 'cor', Work: 'wrk',
};
const GROUP = {
  Period: 'periods', Phase: 'phases', Polity: 'polities', Person: 'persons',
  Place: 'places', Event: 'events', Reign: 'reigns', Journey: 'journeys',
  Corridor: 'corridors', Work: 'works',
};
const DEFAULT_AXES = {
  Period: ['A2', 'A4', 'A5'], Phase: ['A2', 'A5', 'A6'], Polity: ['A4', 'A5', 'A6'],
  Person: ['A3', 'A5'], Place: ['A6'], Event: ['A1', 'A5', 'A6'],
  Reign: ['A3', 'A5'], Journey: ['A3', 'A6'], Corridor: ['A6'], Work: ['A1'],
};
const PREDICATES = new Set([
  'belongsTo', 'occursIn', 'activeIn', 'inPeriod', 'capitalInDynasty',
  'partOf', 'locatedIn', 'foughtAt', 'sourcedFrom', 'succeededBy',
  'traveledBy', 'alliedWith', 'warWith',
]);
const ALLOWED_PREFIX = new Set(['ch', 'sj', 'hs', 'hhs', 'sgz']);
const ID_RE = /^(ch|sj|hs|hhs|sgz)_[a-z]{3}_[A-Za-z0-9_-]+$/;
const PLACE_TYPE = new Set(['settlement', 'pass', 'gazetteer', 'city']);
const EVENT_KIND = new Set(['milestone', 'landmark']);

const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

/* ── 参数 ── */
const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const OUT_DIR = path.resolve(ROOT, opt('--out', path.join('ontology', 'layers')));
const JSONL_DIR = args.includes('--jsonl') ? path.resolve(ROOT, opt('--jsonl', '')) : null;
const QUIET = args.includes('--quiet');

if (!input) {
  console.error('用法：node tools/ingest_extraction.js <chunks.json> [--out ontology/layers] [--jsonl <dir>]');
  process.exit(2);
}

/* ── 读入 ── */
const doc = JSON.parse(fs.readFileSync(path.resolve(ROOT, input), 'utf8'));
const datasetId = doc.dataset;
const prefix = (doc.prefix || 'sj').toLowerCase();
if (!/^[a-z0-9][a-z0-9._-]*$/.test(datasetId || '')) err('datasetId 不合规：' + datasetId);
if (!ALLOWED_PREFIX.has(prefix)) {
  err(`前缀 ${prefix} 未被收录；现有前缀仅 ch/sj/hs/hhs/sgz。新增前缀须先登记并同步 schema 的 ID 正则。`);
}
const sourceMeta = doc.source || {};
if (!sourceMeta.work && !sourceMeta.edition) warn('source 未写明底本 work/edition，规范要求正史注明底本与出版方');

/* ── ID 生成 ── */
const hashKey = (kind, label) =>
  'h' + crypto.createHash('md5').update(`${kind}|${label}`).digest('hex').slice(0, 9);
function makeId(kind, key, label) {
  const seg = TYPE_SEG[kind];
  if (!seg) { err(`未知实体类型：${kind}`); return null; }
  const k = key ? String(key).replace(/[^A-Za-z0-9_-]/g, '_') : hashKey(kind, label);
  return `${prefix}_${seg}_${k}`;
}

/* ── 单条实体规范化 ── */
function normalizeEntity(raw, chunk) {
  const kind = raw.type || raw.kind;
  if (!TYPE_SEG[kind]) { err(`实体类型缺失或未知：${JSON.stringify(raw).slice(0, 80)}`); return null; }
  const label = typeof raw.label === 'string' ? { zh: raw.label } : raw.label;
  if (!label || !label.zh) { err(`[${kind}] 缺 label.zh`); return null; }
  const id = makeId(kind, raw.key, label.zh);
  if (!id) return null;
  if (!ID_RE.test(id)) { err(`ID 不合规：${id}`); return null; }

  const juan = raw.juan ? (Array.isArray(raw.juan) ? raw.juan : [raw.juan])
    : (chunk.juan ? [chunk.juan] : undefined);
  const quote = raw.quote || (raw.refs && raw.refs[0] && raw.refs[0].quote);

  const e = {
    id,
    type: kind,
    label,
    axes: raw.axes || DEFAULT_AXES[kind],
    layer: raw.layer || 'L2',
    source: datasetId,
    provenance: Object.assign(
      { dataset: datasetId, work: sourceMeta.work || chunk.work || undefined, edition: sourceMeta.edition || undefined, juan, key: raw.key || undefined },
      raw.provenance || {}
    ),
    confidence: raw.confidence == null ? 0.8 : raw.confidence,
  };

  // 透传各类型专有字段
  for (const f of ['names', 'aliases', 'time', 'coord', 'refs', 'conflicts', 'keywords',
    'summary', 'crossrefs', 'seat', 'tint', 'snapshot', 'overview', 'placeType',
    'modernName', 'appearYear', 'vanishYear', 'isCapital', 'capitalPeriods', 'remark',
    'tier', 'kind', 'monarch', 'eraNames', 'span', 'color', 'stops', 'nodes', 'titles',
    'rulers', 'geometryRef', 'author', 'era', 'compType', 'juanCount', 'edition',
    'places', 'coords', 'persons', 'courtesy', 'eventCount', 'attestedIn']) {
    if (raw[f] !== undefined) e[f] = raw[f];
  }

  // 史源：Agent 给了 quote 但没给 refs 时，按分片补一条
  if (quote && !e.refs) {
    e.refs = [{ work: sourceMeta.work || chunk.work, juan, edition: sourceMeta.edition, quote }];
  } else if (quote) {
    for (const r of e.refs) if (!r.quote) r.quote = quote;
  }

  // 类型必填自校验（对齐 schema）
  const needPerKind = {
    Period: ['time'], Phase: ['time'], Polity: ['time'],
    Person: ['names'], Place: ['coord', 'placeType', 'names'],
    Event: ['time', 'refs'], Reign: ['monarch', 'time'],
    Journey: ['stops'], Corridor: ['nodes'], Work: [],
  };
  for (const f of needPerKind[kind] || []) {
    if (e[f] === undefined) { err(`[${id}] ${kind} 缺必填字段 ${f}`); return null; }
  }
  if (e.coord && !(Array.isArray(e.coord) && e.coord.length === 2
    && e.coord.every(Number.isFinite))) { err(`[${id}] coord 须为 [经度, 纬度]`); return null; }
  if (e.placeType && !PLACE_TYPE.has(e.placeType)) { err(`[${id}] placeType 取值非法：${e.placeType}`); return null; }
  if (e.kind && kind === 'Event' && !EVENT_KIND.has(e.kind)) { err(`[${id}] Event.kind 取值非法：${e.kind}`); return null; }
  if (e.time) {
    for (const k of ['year', 'from', 'to', 'until', 'focus', 'birth', 'death']) {
      if (k in e.time && !Number.isInteger(e.time[k])) err(`[${id}] time.${k} 须为整数年`);
      if (k in e.time && e.time[k] === 0) err(`[${id}] time.${k} 为 0：不存在公元 0 年`);
    }
  }
  return e;
}

/* ── 汇入全部实体 ── */
const byId = new Map();          // id → 实体（跨分片去重）
const keyIndex = new Map();      // key → id（供关系解析）
const buckets = {};              // group → Map(id → 实体)
for (const g of Object.values(GROUP)) buckets[g] = new Map();

let rawCount = 0;
for (const chunk of doc.chunks || []) {
  for (const raw of chunk.entities || []) {
    rawCount += 1;
    const e = normalizeEntity(raw, chunk);
    if (!e) continue;
    if (raw.key) keyIndex.set(raw.key, e.id);
    const g = GROUP[e.type];
    const prev = buckets[g].get(e.id);
    if (!prev) { buckets[g].set(e.id, e); continue; }
    // 同 id：合并异称、置信取高、异说累积
    const names = new Set([...(prev.names || []), ...(e.names || [])]);
    const merged = Object.assign({}, prev, e, {
      names: names.size ? [...names] : prev.names,
      confidence: Math.max(prev.confidence || 0, e.confidence || 0),
      conflicts: [].concat(prev.conflicts || [], e.conflicts || []),
      provenance: prev.provenance,
    });
    buckets[g].set(e.id, merged);
    warn(`同一 ID 重复出现，已合并：${e.id}`);
  }
}

/* ── 关系解析 ── */
const relations = [];
const seenRel = new Set();
for (const chunk of doc.chunks || []) {
  for (const r of chunk.relations || []) {
    const s = keyIndex.get(r.subject || r.subjectKey) || (ID_RE.test(r.subject || '') ? r.subject : null);
    const o = keyIndex.get(r.object || r.objectKey) || (ID_RE.test(r.object || '') ? r.object : null);
    if (!s || !o) { err(`关系端点无法解析：${r.subject} → ${r.object}`); continue; }
    if (!PREDICATES.has(r.predicate)) { err(`谓词不在受控词表：${r.predicate}`); continue; }
    const rel = { subject: s, predicate: r.predicate, object: o };
    if (r.year !== undefined) rel.year = r.year;
    if (r.periods !== undefined) rel.periods = r.periods;
    const sig = `${s}|${r.predicate}|${o}|${r.year == null ? '' : r.year}`;
    if (seenRel.has(sig)) continue;
    seenRel.add(sig);
    relations.push(rel);
  }
}

/* ── 输出 ── */
const pkg = {
  datasetId,
  name: doc.name || `${sourceMeta.work || datasetId} · Agent 抽取`,
  license: doc.license || sourceMeta.license || 'CC-BY-4.0',
  source: {
    work: sourceMeta.work || '',
    edition: sourceMeta.edition || '',
    url: sourceMeta.url || '',
  },
  generatedAt: new Date().toISOString().slice(0, 10),
  counts: {},
  layers: {},
};
for (const g of Object.values(GROUP)) {
  const arr = [...buckets[g].values()];
  if (arr.length) { pkg.layers[g] = arr; pkg.counts[g] = arr.length; }
}
if (relations.length) { pkg.layers.relations = relations; pkg.counts.relations = relations.length; }

fs.mkdirSync(OUT_DIR, { recursive: true });
const outFile = path.join(OUT_DIR, `${datasetId}.layer.json`);
fs.writeFileSync(outFile, JSON.stringify(pkg, null, 2) + '\n');

if (JSONL_DIR) {
  fs.mkdirSync(JSONL_DIR, { recursive: true });
  for (const g of Object.values(GROUP)) {
    const arr = pkg.layers[g];
    if (!arr) continue;
    fs.writeFileSync(path.join(JSONL_DIR, `${g}.jsonl`),
      arr.map((o) => JSON.stringify(o)).join('\n') + '\n');
  }
}

/* ── 报告 ── */
if (!QUIET) {
  console.log(`抽取汇入 · 数据集 ${datasetId}（前缀 ${prefix}）`);
  console.log(`  读入分片 ${(doc.chunks || []).length} 个、原始实体 ${rawCount} 条`);
  console.log('  规范化结果：');
  for (const g of Object.values(GROUP)) {
    const n = pkg.counts[g] || 0;
    if (n) console.log(`    ${g}: ${n}`);
  }
  if (relations.length) console.log(`    relations: ${relations.length}`);
  console.log(`  图层包 → ${path.relative(ROOT, outFile)}`);
  if (JSONL_DIR) console.log(`  JSONL  → ${path.relative(ROOT, JSONL_DIR)}/`);
  if (warns.length) {
    console.log(`\n  告警 ${warns.length} 条：`);
    for (const w of warns.slice(0, 10)) console.log('    ! ' + w);
  }
  if (errors.length) {
    console.log(`\n  错误 ${errors.length} 条：`);
    for (const e of errors.slice(0, 20)) console.log('    ✗ ' + e);
  } else {
    console.log('\n  自校验：0 错误。请继续跑 node tools/validate_ontology.js --layer ' + path.relative(ROOT, outFile));
  }
}
process.exit(errors.length ? 1 : 0);
