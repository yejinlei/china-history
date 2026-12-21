# 《新五代史》深度本体论

《新五代史》单书本体论站 · 二十四史深度本体论系列之一。

- 站内五页：导论（`index.html`）、版本阅读（`corpus.html`）、时空舆图（`map.html`）、
  本体架构（`ontology.html`）、主题研究（`themes.html`）。
- 数据层：`data/json/`（目录、人物、事件、战役、地理、世系、schema、主题）；
  语料层：`corpus/texts/chapters/{baiwen,zh}/`（原文与白话，按篇/卷切分）。
- 本体规约：`data/json/schema.json`（六轴七层正交本体，OWL 2 DL 兼容）。
- 舆图底图取自开源项目「江山时序 Jiangshan Atlas」（GPL-3.0），详见 `data/geo/SOURCES.md`。

纯静态站，直接部署于 GitHub Pages。
