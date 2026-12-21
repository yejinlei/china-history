#!/usr/bin/env node
/**
 * 中国通史本体论 · 图层装载器（参考实现）
 *
 * 演示「时空舆图」如何按规范第 15 章加载并消费本体数据：
 *   1. 读 ontology/layers/index.json 登记表；
 *   2. 逐个加载 enabled 图层包；
 *   3. 按 id 去重合并（confidence 高者优先），relations 直接相加；
 *   4. 提供 visibleAt(year)：按时段筛出"该年可见"的政权、地点与当年事件。
 *
 * 浏览器侧可直接复用同名逻辑（把 fs 读换成 fetch），挂到 window.__ATLAS_MIXINS。
 *
 * 用法：
 *   node tools/load_layers.js               # 加载并汇总
 *   node tools/load_layers.js --year -221   # 看前 221 年可见什么
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LAY = path.join(ROOT, 'ontology', 'layers');

const GROUPS = ['periods', 'phases', 'polities', 'persons', 'places',
  'events', 'reigns', 'journeys', 'corridors', 'works',
  'audios', 'pinyins', 'regional_eras'];

function loadRegistry() {
  const file = path.join(LAY, 'index.json');
  if (!fs.existsSync(file)) return { layers: [] };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readPackage(file) {
  const full = path.join(LAY, file);
  if (!fs.existsSync(full)) return null;
  try { return JSON.parse(fs.readFileSync(full, 'utf8')); }
  catch (e) { console.warn('  跳过（解析失败）：' + file + ' · ' + e.message); return null; }
}

/** 合并多个图层包：按 id 去重，confidence 高者优先；relations 相加 */
function mergePackages(registry) {
  const db = {};
  for (const g of GROUPS) db[g] = new Map();
  db.relations = [];

  let loaded = 0;
  for (const entry of registry.layers || []) {
    if (entry.enabled === false) continue;   // 未启用的包不加载
    const pkg = readPackage(entry.file);
    if (!pkg || !pkg.layers) continue;
    loaded += 1;
    for (const g of GROUPS) {
      const arr = Array.isArray(pkg.layers[g]) ? pkg.layers[g] : [];
      for (const o of arr) {
        const key = o.id || JSON.stringify(o);
        const prev = db[g].get(key);
        if (!prev) { db[g].set(key, o); continue; }
        const c1 = prev.confidence == null ? 1 : prev.confidence;
        const c2 = o.confidence == null ? 1 : o.confidence;
        if (c2 >= c1) {
          const conflicts = ((prev.conflicts || []).concat(o.conflicts || []));
          db[g].set(key, Object.assign({}, o, { conflicts }));
        }
      }
    }
    db.relations = db.relations.concat(pkg.layers.relations || []);
  }
  db._loaded = loaded;
  return db;
}

function visibleAt(year, db) {
  const polities = [...db.polities.values()].filter((o) => {
    const t = o.time || {};
    const from = t.from == null ? -1e9 : t.from;
    const to = t.to == null ? 1e9 : t.to;
    return year >= from && year <= to;
  });
  const places = [...db.places.values()].filter((o) => {
    const appear = o.appearYear == null ? -1e9 : o.appearYear;
    const vanish = o.vanishYear == null ? 1e9 : o.vanishYear;
    return year >= appear && year <= vanish;
  });
  const events = [...db.events.values()].filter((o) => (o.time && o.time.year === year));
  return { polities, places, events };
}

function main() {
  const args = process.argv.slice(2);
  const yearArg = args.includes('--year') ? parseInt(args[args.indexOf('--year') + 1], 10) : null;

  const reg = loadRegistry();
  const db = mergePackages(reg);

  console.log('图层装载器 · 登记 ' + (reg.layers || []).length + ' 个图层包，已加载 ' + db._loaded + ' 个（其余未启用）');
  console.log('合并后实体：');
  for (const g of GROUPS) console.log('  ' + g + ': ' + db[g].size);
  console.log('  relations: ' + db.relations.length);

  if (Number.isFinite(yearArg)) {
    const v = visibleAt(yearArg, db);
    console.log('\n' + (yearArg < 0 ? '前' + (-yearArg) : yearArg) + ' 年可见：');
    console.log('  政权 ' + v.polities.length + '：' + v.polities.slice(0, 8).map((p) => p.label.zh).join('、') + (v.polities.length > 8 ? ' …' : ''));
    console.log('  地点 ' + v.places.length + '：' + v.places.slice(0, 8).map((p) => p.label.zh).join('、') + (v.places.length > 8 ? ' …' : ''));
    console.log('  当年事件 ' + v.events.length + '：' + v.events.slice(0, 5).map((e) => e.label.zh).join('；'));
  }
}

main();
