# 本体挂载时空舆图指南

> 配套：`ontology/ONTOLOGY-SPEC.md`（v1.0）、`ontology/AGENT-EXTRACTION-GUIDE.md`、
> `ontology/SUBSTATION-GUIDE.md`、`ontology/schema/layer.schema.json`
> 用途：说明「Agent 抽出的本体」以什么格式、经哪几步，挂到总站时空舆图上并被渲染。
> 版本：v1.0

---

## 0 端到端链路

```
史书正文
  │  Agent 抽取（AGENT-EXTRACTION-GUIDE）
  ▼
<dataset>.chunks.json          语义分片（只有语义，没有 ID）
  │  node tools/ingest_extraction.js      ← 生成 ID、补轴层、去重、自校验
  ▼
ontology/layers/<dataset>.layer.json     图层包（可直接被载入）
  │  登记进 ontology/layers/index.json
  ▼
node tools/load_layers.js                装载器：读登记表 → 合并 → visibleAt(year)
  │  浏览器侧同一套逻辑（fs 换 fetch）
  ▼
js/atlas_ontology.js（混入）──▶ window.__ATLAS_MIXINS ──▶ 时空舆图渲染
```

一句话：**交付物只有一个 `<datasetId>.layer.json`，加一条登记表记录。**
舆图不读原始 JSONL，也不读 chunks，只读登记在册的图层包。

---

## 1 格式：图层包 `<datasetId>.layer.json`

顶层字段（受 `layer.schema.json` 约束）：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `datasetId` | ✔ | 数据集 ID，小写，`[a-z0-9._-]`；与文件名同名 |
| `name` | ✔ | 显示名，如「《史记》时空实体」 |
| `license` | ✔ | SPDX 标识或授权描述；受限许可须写明 |
| `source` | | `{ work, edition, url }`，底本与出处 |
| `generatedAt` | ✔ | ISO 日期 |
| `counts` | | 各组计数，供人核 |
| `layers` | ✔ | 分组实体，见下 |

`layers` 的分组名固定十个加关系：`periods` `phases` `polities` `persons` `places`
`events` `reigns` `journeys` `corridors` `works` `relations`。**只写有内容的组**（`minProperties: 1`）。

最小可用包（`ontology/layers/demo-min.layer.json` 可跑）：

```jsonc
{
  "datasetId": "shiji-zhonghua-2014",
  "name": "《史记》时空实体",
  "license": "CC-BY-4.0",
  "source": { "work": "史记", "edition": "中华书局点校本修订本（2014）", "url": "" },
  "generatedAt": "2026-12-19",
  "counts": { "persons": 1, "places": 2, "events": 2, "relations": 4 },
  "layers": {
    "places": [ /* 规范 Place 实体数组 */ ],
    "events": [ /* 规范 Event 实体数组 */ ],
    "relations": [ { "subject": "sj_psn_shangyang", "predicate": "activeIn", "object": "sj_pol_qin", "year": -356 } ]
  }
}
```

各类型实体的字段要求，见规范第 5—6 章与 `schema/entity.schema.json`。
**别手写图层包**：用 `ingest_extraction.js` 从分片生成，格式不会错。

---

## 2 登记表 `ontology/layers/index.json`

总站只认这一张表：

```jsonc
{
  "layers": [
    { "datasetId": "jiangshan-atlas",       "file": "jiangshan-atlas.layer.json",
      "enabled": true,  "name": "中国通史本体论 · 时空本体库", "license": "GPL-3.0" },
    { "datasetId": "shiji-zhonghua-2014",   "file": "shiji-zhonghua-2014.layer.json",
      "enabled": true,  "name": "《史记》时空实体",           "license": "CC-BY-4.0" },
    { "datasetId": "demo-min",              "file": "demo-min.layer.json",
      "enabled": false, "name": "最小示例 · 演示用",           "license": "CC-BY-4.0" }
  ]
}
```

- `enabled: false` 的包**不加载**（保留备查，等于软下线）。
- `build_layer.js --dataset <id>` 会自动追加／更新本表里对应的一行，不必手改。
- 新增数据集不会覆盖已有条目，按 `datasetId` 去重定位。

---

## 3 三种挂载效果：决定你该抽什么

不是所有实体都会画在图上。按投入产出选：

| 效果 | 由哪些实体决定 | 抽取优先级 |
| --- | --- | --- |
| **图上画出来** | `Place`（点）、`Polity`/`Period`（时间轴与图例）、`Corridor`/`Journey`（线） | 高 |
| **可按年份查** | `Event`（编年栏，需 `time.year`）、`Reign`（纪年） | 高 |
| **可被检索与链接** | `Person`、`Work`、`Phase`，以及全部实体的 `names` | 中 |
| **汇总视图引用** | 子站导出的整包，用于统计与索引页 | 低 |

所以：**先铺 `Place` 与 `Event`，图上立刻有东西；再补 `Polity` 让时间轴有锚；人物随后。**
只有 `Person` 没有 `Place`／`Event` 的数据集，挂上去图上仍是空的（可检索、可链接）。

---

## 4 引擎侧挂接：把本体接进地图控制器

上游引擎预留了真实的混入接口（见 `js/app.js` 启动段）：

- `window.__ATLAS_MIXINS`：数组。引擎初始化时逐个取出执行 `install(HistoricalAtlasController)`。
- `window.HistoricalAtlasController`：控制器类，暴露 `_extendPrototype(mixin)` 把方法并入原型。
- `window.atlasApp` / `window.atlasAPI`：启动后的实例与只读接口。

因此新增一个 `js/atlas_ontology.js`，**在引擎脚本之前或之后都能装**：

```js
/* js/atlas_ontology.js —— 把本体图层包接进时空舆图 */
(function () {
  const REGISTRY = 'ontology/layers/index.json';
  let db = null;

  async function loadOntology() {
    const reg = await fetch(REGISTRY).then((r) => r.json());
    const packs = await Promise.all(
      (reg.layers || []).filter((e) => e.enabled !== false)
        .map((e) => fetch('ontology/layers/' + e.file).then((r) => r.json()).catch(() => null))
    );
    const merged = {};
    for (const p of packs) {
      if (!p || !p.layers) continue;
      for (const g of Object.keys(p.layers)) {
        merged[g] = merged[g] || new Map();
        if (g === 'relations') { merged[g] = (merged[g] instanceof Map ? [...merged[g].values()] : merged[g]).concat(p.layers[g]); continue; }
        for (const o of p.layers[g]) {
          const key = o.id || JSON.stringify(o);
          const prev = merged[g].get(key);
          if (!prev || (o.confidence || 1) >= (prev.confidence || 1)) merged[g].set(key, o);
        }
      }
    }
    return merged;
  }

  function install(Ctrl) {
    if (!Ctrl || typeof Ctrl._extendPrototype !== 'function') return;
    Ctrl._extendPrototype({
      /** 某年可见的本体实体（与 tools/load_layers.js 同一套规则） */
      ontologyVisibleAt(year) {
        if (!db) return { polities: [], places: [], events: [] };
        const pick = (g, test) => [...((db[g] && db[g].values) ? db[g].values() : [])].filter(test);
        return {
          polities: pick('polities', (o) => year >= ((o.time || {}).from ?? -1e9) && year <= ((o.time || {}).to ?? 1e9)),
          places:   pick('places',   (o) => year >= (o.appearYear ?? -1e9) && year <= (o.vanishYear ?? 1e9)),
          events:   pick('events',   (o) => o.time && o.time.year === year),
        };
      },
      ontologyCounts() {
        if (!db) return null;
        const out = {};
        for (const g of Object.keys(db)) out[g] = (db[g] && db[g].size) ? db[g].size : (db[g] || []).length;
        return out;
      },
    });
    loadOntology().then((d) => {
      db = d;
      if (window.atlasApp && typeof window.atlasApp.render === 'function') window.atlasApp.render();
    });
  }

  if (window.HistoricalAtlasController) install(window.HistoricalAtlasController);
  else (window.__ATLAS_MIXINS = window.__ATLAS_MIXINS || []).push(install);
})();
```

在 `map.html` 里加一行引用（放在其余 `js/*.js` 之后即可）：

```html
<script defer src="js/atlas_ontology.js"></script>
```

加载后，`window.atlasApp.ontologyVisibleAt(-221)` 就能取到当年政权、地点与事件。
`ontology.html` 已用同一份数据做本体库浏览，两者读的是同一批图层包。

> 注意：引擎脚本整体为照搬的上游代码、以 GPL-3.0 分发；上面这个混入文件是本站自建，可单独授权。
> 上游 `js/atlas_track.js` 未被引用、且带域名白名单，在本站不运行、不上报。

---

## 5 合并与去重规则

装载器（`tools/load_layers.js`，浏览器侧同逻辑）按下表合并：

| 情形 | 处理 |
| --- | --- |
| 两个包有相同 `id` | 视为同一实体，**字段取 `confidence` 高者** |
| 低置信实体的异说 | 并入 `conflicts`，不丢弃 |
| `relations` | 直接相加，按 `subject+predicate+object+year` 去重 |
| 各分组 | 相加（Map 按 id 去重） |
| `enabled: false` 的包 | 不参与合并 |

实测（登记 `shiji-zhonghua-2014` 示例包后）：

```
polities 131→132   persons 226→227   places 1203→1205
events 1507→1509   relations 2058→2062
前 356 年可见事件新增「商鞅变法」
```

这正是「子站交包、总站合并」的效果：**子站数据不写进总站实体库，只在加载时并入视图。**

---

## 6 上架核验清单

```bash
cd <总站或子站根目录>

# ① 汇入（若尚未生成图层包）
node tools/ingest_extraction.js ontology/examples/agent-chunks.sample.json

# ② 规范校验：退出码必须为 0
node tools/validate_ontology.js --layer ontology/layers/shiji-zhonghua-2014.layer.json

# ③ 确认已登记（enabled 为 true）
node -e "console.log(require('./ontology/layers/index.json').layers.map(l=>l.datasetId+(l.enabled?' [on]':' [off]')).join('\n'))"

# ④ 装载：看总数是否按预期增加
node tools/load_layers.js

# ⑤ 按年抽验
node tools/load_layers.js --year -356
```

浏览器侧上架后：

- 打开 `map.html`，把时间轴拖到你新增实体的年份，看地点／事件是否出现；
- **强刷缓存**（引擎脚本带版本 query，本体包走 fetch，浏览器可能缓存 JSON）；
- 打开控制台看有无 404：`ontology/layers/<datasetId>.layer.json` 路径错一个字符就静默不加载。

---

## 7 回退与下线

- **临时下线**：把登记表里该行的 `enabled` 改为 `false`，图上立即不再并入，文件仍在。
- **彻底移除**：删 `layers/<id>.layer.json` 与登记行；引擎不受影响（装载器对缺失文件只跳过并告警）。
- **版本回滚**：图层包是纯文本 JSON，按 git 历史回退即可；`datasetId` 不变则登记表不用改。

删掉图层包，舆图照常跑；删掉舆图，数据依然可被校验与检索 —— 两边互不影响。

---

## 8 包不生效的排查顺序

1. **登记了吗**：`index.json` 里有没有这一行，`enabled` 是否 `true`。
2. **文件名对吗**：`file` 字段与实际文件名是否逐字一致（含大小写与扩展名）。
3. **过校验了吗**：`validate_ontology.js --layer ...` 退出码是否为 0；有错会整包被判无效。
4. **年份对得上吗**：`Place` 看 `appearYear`／`vanishYear`，`Event` 看 `time.year`，`Polity` 看 `time.from/to`；区间不覆盖当前年份就看不到。
5. **类型缺席**：只有 `Person` 的数据集图上是空的，属预期，不是故障。
6. **缓存**：强刷；或给 fetch 的 JSON 路径加版本参数。

---

## 9 现有装载点的现状

- 已登记在册：`jiangshan-atlas`（主库，5776 条实体）、`shiji-zhonghua-2014`（示例，6 条实体）、`demo-min`（示例，未启用）。
- `ontology.html` 本体库页与 `tools/load_layers.js` 读同一批图层包。
- `map.html` 目前渲染的是上游内置数据；按第 4 节接入 `atlas_ontology.js` 后，图层包内容才会进图。
