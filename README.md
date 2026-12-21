# 中国通史本体论 · Chrono-Sino Ontology

以**时空舆图**为入口的中国通史本体论站点：上起上古、下至民国，二十四史全文与白话各自成册，并作为本站模块统一收在 `books/` 之下（每册含导论、版本阅读、本体架构、主题研究与时空舆图），总站统一提供门厅、时空舆图与本体库。各册已并入本站仓库，不再单独维护独立仓库。

- 线上地址：https://yejinlei.github.io/china-history/
- 门厅：`index.html`　时空舆图：`map.html`　本体库：`ontology.html`　文献目录：`sites.html`

## 四个页面

| 页面 | 内容 |
| --- | --- |
| `index.html` 门厅 | 22 段通史分期（其中 17 期有疆域快照）、24 部正史条、断代子站目录 |
| `map.html` 时空舆图 | 上起战国、下至民国的交互式历史地图：历代政权疆域与政区快照、古今地名沿革、名关与人物行迹，可与现代省界对照 |
| `ontology.html` 本体库 | 从舆图数据提取的结构化实体浏览：朝代、分期、政权、人物、地点、事件、纪年、行迹、廊道，可按类型筛选与全文检索 |
| `sites.html` 文献目录 | 24 部正史逐部列出原文与白话入口，按正史序排列，可搜索 |

## 时空本体库（六轴 × 七层）

舆图数据另存为与渲染分离的结构化本体，置于 `ontology/`，沿用《史记》深度本体论的
六轴（A1 版本注疏 / A2 篇章体例 / A3 人物谱系 / A4 时代典制 / A5 时间轴 / A6 地理轴）
× 七层（L0–L6）架构，通史实体统一用 `ch_` 前缀，断代子站沿用 `sj_`/`hs_` 等前缀。

- 实体 3718 条另加关系 2058 条，引用正史与典籍 37 部（《史记》《汉书》《三国志》《宋史》《资治通鉴》等，事件带书名 + 卷次）。
- 每条实体带稳定 ID、出处（provenance，精确到文件与键）、置信度与异称，支持同人/同地归并。
- 设计为可扩展：后续从更多史书提取时，按 `ontology/schema.md` 追加 JSONL、在 `source` 标注新数据集即可。
- 复跑：`node tools/extract_ontology.js`。

| 文件 | 实体 | 数量 |
| --- | --- | --- |
| periods.jsonl | 朝代/时期 | 18 |
| phases.jsonl | 分期与疆域快照 | 230 |
| polities.jsonl | 并立政权 | 131 |
| persons.jsonl | 人物 | 226 |
| places.jsonl | 城邑/名关/地名录/城市 | 1203 |
| events.jsonl | 编年与地标事件（含史源卷次） | 1507 |
| reigns.jsonl | 帝王纪年 | 351 |
| journeys.jsonl | 历史行迹 | 10 |
| corridors.jsonl | 廊道 | 5 |
| works.jsonl | 典籍（史源书目） | 37 |
| works.jsonl | 引用典籍（Work） | 37 |
| relations.jsonl | 关系三元组 | 2058 |

## 数据本体规范（v1.0）

时空舆图需要哪些数据、其他史书/子站如何按规范交数据，见 **`ontology/ONTOLOGY-SPEC.md`**（v1.0）。
规范定义：舆图 7 个可开关图层与 6 个侧栏模块所需实体（第 2 章）、11 类实体字段（第 4—6 章）、
ID 与命名空间（第 7 章）、关系谓词词表（第 8 章）、时间与坐标语义（第 9—10 章）、
史源与版本注疏（第 11 章）、归并与消歧（第 12—13 章）、提取七步（第 14 章）、
图层包装载接口（第 15 章）、校验（第 16 章）。

配套：

- `ontology/schema/*.schema.json` —— 实体、图层包、登记表的机器可校验 schema
- `ontology/MAP-DATA-SPEC.md` —— **时空舆图数据提取规范 v1.0**：舆图 17 个渲染面各需什么数据、逐类字段、**语音音轨与旁白**规范、编译链路与不变量
- `node tools/validate_ontology.js` —— 数据校验（错误/告警分级，含史源覆盖率）
- `node tools/build_layer.js` —— 把 `ontology/*.jsonl` 汇编成可加载图层包
- `node tools/load_layers.js --year -221` —— 图层装载器参考实现（按时段取可见实体）

三份作业文档（从「怎么抽」到「怎么挂」到「放哪里」）：

- `ontology/AGENT-EXTRACTION-GUIDE.md` —— **Agent 抽取作业指南**：可复制的系统提示词与分卷模板、抽取分片格式、归并口径、自检清单、流水线命令、质量门槛
- `ontology/MOUNTING-GUIDE.md` —— **本体挂载时空舆图指南**：图层包字段、登记表、三种挂载效果、引擎混入代码、合并规则、上架核验与排查
- `ontology/ONTOLOGY-ARCHITECTURE.md` —— **三层本体分工与构建位置**：总站通史层 / 子站断代层 / 舆图层如何相容、`crossrefs` 跨层指认、冲突仲裁、决策树

抽取汇入工具（Agent 产出 → 合规图层包）：

```bash
node tools/ingest_extraction.js ontology/examples/agent-chunks.sample.json
```

现有实体库的存量缺口与扩充清单见规范附录 C。

## 数据源：本体库编译驱动（老数据已封存）

时空舆图现在的数据来源是**本体库编译产物**，而非上游内嵌数据集：

- `ontology/*.jsonl`（真源）──`node tools/build_dataset.js`──▶ `js/map_data.js` · `js/lore_core.js` ·
  `js/lore_detail.js` · `js/milestone_sources.js` · `js/event_pinyin.js`（引擎消费）
- 这五个 `js/` 文件是**编译产物，文件头标注「由本体库自动编译」，勿手改**；改数据请改 JSONL 后重跑编译。
- 引擎（`js/app.js` 等）与页面（`map.html`）**一行未改**，因此加载方式、惰性分片、缓存策略全部照旧。
- 上游老数据整体封存于 `legacy/`（含逐文件 `sha256` 与打包 `jiangshan-legacy-dataset.zip`），
  只作对照与兜底；新旧对照页见站内 **数据对照**（`compare.html`）。
- 几何（底图/疆域快照）与音频素材、功能模块不进数据链路，见 `ontology/MAP-DATA-SPEC.md` 第 7 章。

数据侧扩到 13 类实体、5807 条：新增 `Audio`（古琴音轨 5）、`Pinyin`（事件注音 2 包）、
`RegionalEra`（并立政权纪年 14），并补回英文名、行迹逐站史书原句等渲染细节。

## 数据与页面分离

页面只负责渲染，数据以 JSON 独立存放，新增史料或子站不必改页面：

- `data/timeline.json` —— 通史分期（22 段，含起讫年、是否带疆域快照）
- `data/sites.json` —— 各册注册表与二十四史书目（含原文／白话目录名、卷数、提要；条目 `url` 指向 `books/<册名>/`）

## 目录

```
index.html  sites.html  map.html
topics/about.html  topics/about-en.html   关于本站 · 玩法指南与数据来源声明
css/style.css        时空舆图引擎样式（照搬，见下）
css/tongshi.css      本站外壳样式
js/*.js              时空舆图引擎脚本（照搬，见下）
js/tongshi.js        本站页面渲染
assets/terrain/**    地形晕渲瓦片（照搬）
assets/audio/**      背景音乐（照搬）
data/*.json          本站门厅与文献目录数据
books/<册名>/**      二十四史各册本体论子站（导论 / 版本阅读 / 本体架构 / 主题研究 / 时空舆图）
ontology/*.jsonl            时空本体库（实体与关系，13 类，从舆图数据无损提取）
ontology/ONTOLOGY-SPEC.md   数据本体规范 v1.0（现行）
ontology/MAP-DATA-SPEC.md   时空舆图数据提取规范 v1.0（渲染面 / 语音 / 编译链路）
ontology/schema/            实体与图层包 JSON Schema
ontology/layers/            图层包与登记表（可加载）
legacy/                     上游老数据封存（冻结快照 + MANIFEST + 打包 zip）
tools/extract_ontology.js   本体提取器（可复跑，无损）
tools/build_dataset.js      数据集编译器（ontology → js/ 五个数据文件）
tools/archive_legacy.js     老数据归档器（统计 + 清单）
tools/validate_ontology.js  数据校验器
tools/build_layer.js        图层包汇编器
tools/load_layers.js        图层装载器（参考实现）
```

## 来源与授权

**时空舆图部分**（`map.html`、`css/style.css`、`js/*.js`、`assets/terrain/**`、`assets/audio/**`、图标等）照搬自开源项目 **江山时序 · Chronicles of the Realm**（`DeanChensj/jiangshan-map`，作者 Dean Chen，**GPL-3.0**），仅改写品牌名、标题与站内外链，并移除其防搬运防护脚本；该部分整体以 **GPL-3.0** 授权再发布，完整源码与许可证见上游仓库。

**时空本体库**（`ontology/`、`tools/extract_ontology.js`、`ontology.html`）为上游数据的结构化再编排：实体文本母库取自江山时序，按本站六轴七层模式重新建模，随项目以 GPL-3.0 分发。

**本站自建部分**（`index.html`、`sites.html`、`css/tongshi.css`、`js/tongshi.js`、`data/*.json`）为原创内容。

疆域为示意性近似，非精确测绘边界，不得作界址依据；地形晕渲据 SRTM 与 GMTED2010 公开高程数据。详见 [ATTRIBUTION.md](ATTRIBUTION.md) 与 [LICENSE](LICENSE)。

## 子站

- 《史记》深度本体论 —— books/shiji/
- 华夏时空 · ChronoSino —— https://yejinlei.github.io/agent-history/
- 中国历史本体论工程 —— https://yejinlei.github.io/history/

## 本地运行

纯静态站点，无需构建：

```bash
python3 -m http.server 8803
# 打开 http://127.0.0.1:8803/index.html
```
