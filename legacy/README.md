# 老数据归档（不可变快照）

本目录保存**时空舆图当前渲染所用的老数据集**，供对照与兜底，**不参与页面渲染、请勿修改**。

## 这是什么

「老数据」指本站照搬自上游开源项目 **江山时序 Jiangshan Atlas**（GPL-3.0）的前端内嵌数据集。
它们以 JS 变量形式写在 `js/` 下，是地图引擎逐期绘制疆域、城邑、事件、人物的**实际数据源**。

新数据在 `ontology/`：同一批内容的**结构化本体**（JSONL + 图层包），带稳定 ID、轴层、出处与置信度。
两者同源不同形，本目录把老数据**整批冻结**，避免将来替换渲染源时丢失原始版本。

## 内容

- `map_data.js` 朝代 / 分期 / 编年事件 / 城邑
- `lore_core.js` 帝王纪年 / 政权简介 / 名关 / 人物档案
- `lore_detail.js` 地名志 / 城邑典故 / 地标事件 / 行迹 / 廊道节点
- `milestone_sources.js` 编年事件史源
- `atlas_person.js` 人物史源 · `atlas_genealogy.js` 谱系
- `event_pinyin.js` 事件拼音 · `china_geo_data.js` 地理底图弧段
- `atlas_snapshots.js` 疆域快照（VLQ 编码）
- `snapshots/*.js` 逐朝代疆域快照（17 份）
- `legacy-counts.json` 老数据统计（由脚本导出，供对照）
- `MANIFEST.json` 归档清单：逐文件 `sha256` 与字节数，用于核对完整性

## 规模（`legacy-counts.json`）

| 维度 | 数量 |
| --- | --- |
| 朝代 Period | 18 |
| 分期 Phase | 230 |
| 编年事件 | 588 |
| 城邑（分期计数） | 1730 |
| 帝王纪年 | 351 |
| 政权简介 | 131 |
| 名关 | 20 |
| 人物档案 | 226 |
| 地名志 | 202 |
| 城邑典故 | 92 |
| 地标事件 | 919 |
| 行迹 | 10 |
| 廊道节点 | 5 |
| 编年事件史源 | 399 |

## 与新数据的对应

老数据经 `tools/extract_ontology.js` 抽为 `ontology/*.jsonl`，口径一一对应，对照页见
站内 **数据对照**（`compare.html`）。核心差异：

- 老数据是**内嵌 JS 变量**，不可按字段检索、无出处字段；新本体是 **JSONL**，可校验、可扩展、可跨站互指。
- 老数据自带**疆域几何**（`atlas_snapshots.js`）；新本体按规范**不内嵌几何**，只留快照键或 `geometryRef`，
  故地图渲染仍需老数据的几何，新本体在其上叠加与查询。

## 如何维护

- **只读**：本目录为冻结快照，任何渲染改动都不要改这里。
- 重新生成统计与清单：`node tools/archive_legacy.js`
- 归档母本在 `js/` 下保持原样；若将来渲染源切换，请先核对 `MANIFEST.json` 的 `sha256`。

## 授权

老数据源自 **江山时序 Jiangshan Atlas**（https://github.com/DeanChensj/jiangshan-map ，GPL-3.0），
随项目整体以 GPL-3.0 再发布，署名见仓库根 `LICENSE` 与 `ATTRIBUTION.md`。
疆域与政区为**示意性近似，非测绘边界**，不作界址依据。

## 打包下载

`jiangshan-legacy-dataset.zip`（约 2.7 MB，30 个条目）为上述全部归档文件的压缩包，
便于整体下载与长期保存；解压后目录结构与本目录一致。
完整性以 `MANIFEST.json` 的逐文件 `sha256` 与 `packages[].sha256` 为准。

## 与线上渲染的关系（2026-12 起）

时空舆图已切换为**新数据渲染**：`js/` 下的 `map_data.js`、`lore_core.js`、`lore_detail.js`、
`milestone_sources.js`、`event_pinyin.js` 现由 `node tools/build_dataset.js` 从 `ontology/*.jsonl`
编译产出（文件头标注「由本体库自动编译」）。本目录保存的是**切换前的上游原始数据**，
仅作对照与兜底，不再参与渲染。
