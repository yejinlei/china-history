#!/usr/bin/env node
/**
 * 中国通史本体论 · 图层包汇编器
 *
 * 把 ontology/*.jsonl 的实体按 ontology/ONTOLOGY-SPEC.md 第 15 章
 * 打成 ontology/layers/<datasetId>.layer.json，并维护 ontology/layers/index.json。
 *
 * 用法：
 *   node tools/build_layer.js
 *   node tools/build_layer.js --dataset jiangshan-atlas
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ONT = path.join(ROOT, 'ontology');
const OUT_DIR = path.join(ONT, 'layers');

const GROUPS = {
  'periods.jsonl': 'periods',
  'phases.jsonl': 'phases',
  'polities.jsonl': 'polities',
  'persons.jsonl': 'persons',
  'places.jsonl': 'places',
  'events.jsonl': 'events',
  'reigns.jsonl': 'reigns',
  'journeys.jsonl': 'journeys',
  'corridors.jsonl': 'corridors',
  'works.jsonl': 'works',
  'audios.jsonl': 'audios',
  'pinyins.jsonl': 'pinyins',
  'regional_eras.jsonl': 'regional_eras',
  'relations.jsonl': 'relations',
};

function readJsonl(f) {
  const full = path.join(ONT, f);
  if (!fs.existsSync(full)) return [];
  return fs.readFileSync(full, 'utf8').split('\n')
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));
}

function main() {
  const args = process.argv.slice(2);
  const meta = JSON.parse(fs.readFileSync(path.join(ONT, 'index.json'), 'utf8'));
  const datasetId = args.includes('--dataset')
    ? args[args.indexOf('--dataset') + 1]
    : (meta.dataset && meta.dataset.id) || 'dataset';

  const layers = {};
  const counts = {};
  for (const [file, grp] of Object.entries(GROUPS)) {
    const arr = readJsonl(file);
    if (!arr.length) continue;
    layers[grp] = arr;
    counts[grp] = arr.length;
  }

  const pkg = {
    datasetId,
    name: (meta.name || datasetId) + ' · 图层包',
    license: (meta.dataset && meta.dataset.license) || 'UNKNOWN',
    source: {
      work: (meta.dataset && meta.dataset.name) || datasetId,
      edition: meta.dataset && meta.dataset.note ? meta.dataset.note : '见 provenance',
      url: (meta.dataset && meta.dataset.url) || '',
    },
    generatedAt: new Date().toISOString().slice(0, 10),
    counts,
    layers,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outFile = path.join(OUT_DIR, datasetId + '.layer.json');
  fs.writeFileSync(outFile, JSON.stringify(pkg, null, 2) + '\n');

  // 维护登记表
  const idxFile = path.join(OUT_DIR, 'index.json');
  let idx = { layers: [] };
  if (fs.existsSync(idxFile)) {
    try { idx = JSON.parse(fs.readFileSync(idxFile, 'utf8')); } catch (e) { idx = { layers: [] }; }
  }
  if (!Array.isArray(idx.layers)) idx.layers = [];
  const entry = { datasetId, file: datasetId + '.layer.json', enabled: true, name: pkg.name, license: pkg.license };
  const pos = idx.layers.findIndex((x) => x.datasetId === datasetId);
  if (pos >= 0) idx.layers[pos] = entry; else idx.layers.push(entry);
  fs.writeFileSync(idxFile, JSON.stringify(idx, null, 2) + '\n');

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`✓ 已生成 ${path.relative(ROOT, outFile)}`);
  console.log(`  图层组 ${Object.keys(layers).length} 个，实体 ${total} 条`);
  for (const [k, v] of Object.entries(counts)) console.log(`    ${k}: ${v}`);
  console.log(`✓ 登记表 ${path.relative(ROOT, idxFile)}：${idx.layers.length} 个图层包`);
}

main();
