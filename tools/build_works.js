#!/usr/bin/env node
/**
 * 中国通史本体论 · 典籍实体生成器
 *
 * 从 ontology/index.json 的 citedWorks 列表生成 ontology/works.jsonl（Work 实体），
 * 使 Event.refs.work 可在实体库中解析（规范第 6.10 / 11 章）。
 *
 * 用法：node tools/build_works.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const ONT = path.join(ROOT, 'ontology');

const DATASET = 'jiangshan-atlas';
const h9 = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 9);

const meta = JSON.parse(fs.readFileSync(path.join(ONT, 'index.json'), 'utf8'));
const works = (meta.citedWorks || []).slice().sort();

const lines = works.map((name) => {
  const id = 'ch_wrk_h' + h9(name);
  return JSON.stringify({
    id,
    type: 'Work',
    label: { zh: name },
    axes: ['A1'],
    layer: 'L2',
    source: DATASET,
    provenance: { dataset: DATASET, file: 'index.json', key: 'citedWorks[' + name + ']' },
    confidence: 1,
    names: [name],
  });
});

fs.writeFileSync(path.join(ONT, 'works.jsonl'), lines.join('\n') + '\n');
console.log(`✓ 已生成 ontology/works.jsonl：${lines.length} 部典籍`);
