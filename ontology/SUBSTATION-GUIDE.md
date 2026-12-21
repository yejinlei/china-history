# 断代子站接入指南

> 配合《中国通史时空舆图 · 数据本体规范》（`ontology/ONTOLOGY-SPEC.md`，v1.0）使用。
> 目标：让子站自己产的数据，被总站时空舆图加载、渲染、检索。
> 适用：史记本体论子站、汉书／后汉书／三国志等断代子站，及任何自带数据的史书站。

---

## 0 接入后的关系

子站与总站「各管各的数据，只对齐接口」：

- 规范与 schema 是**契约**：子站自带一份，双方字段含义一致；
- 子站自己产实体与图层包，**数据不写进总站实体库**；
- 总站只按登记表加载子站的图层包，合并渲染；
- 子站**不 fetch 总站**，离线可独立运行。

---

## 1 接入只做三件事

### 1.1 抄契约（子站仓库内自带一份）

从总站拷到子站同路径：

- `ontology/ONTOLOGY-SPEC.md` —— 规范正文（v1.0）
- `ontology/schema/entity.schema.json` —— 实体校验
- `ontology/schema/layer.schema.json` —— 图层包校验
- `ontology/schema/layers-index.schema.json` —— 登记表校验

> 实测：不拷 `schema/` 时，校验器会报「缺少 entity.schema.json / layer.schema.json /
> layers-index.schema.json」三条告警，拷齐即消除。未抽的类型文件报「文件不存在」
> 属正常告警，子站不必 11 类齐全。

### 1.2 抄工具链

- `tools/validate_ontology.js` —— 校验（必备）
- `tools/build_layer.js` —— 汇编图层包（必备）
- `tools/load_layers.js` —— 子站自渲染时可选

工具用 `__dirname/..` 定位根目录；拷进子站 `tools/` 后自动指向子站自己的
`ontology/`，路径不用改。

### 1.3 产出并登记图层包

1. 按规范第 4—6 章字段，把数据写成 `ontology/<类型复数>.jsonl`，
   文件名与总站一致：`periods / phases / polities / persons / places / events /
   reigns / journeys / corridors / works / relations` 各一份 `.jsonl`；
2. 子站 `ontology/index.json` 写数据集元信息：`dataset.id`（即 datasetId）、
   `dataset.license`、默认底本；
3. 跑校验（第 5 节命令）；
4. 跑 `build_layer.js --dataset <datasetId>`，产出
   `ontology/layers/<datasetId>.layer.json`；
5. 把该 `layer.json` 交给总站，追加进总站 `ontology/layers/index.json`：

```json
{ "layers": [
  { "datasetId": "shiji-zhonghua-2014", "file": "shiji-zhonghua-2014.layer.json",
    "enabled": true, "name": "《史记》时空实体", "license": "CC-BY-4.0" }
] }
```

---

## 2 命名空间与跨站互指

- 子站用**自己的前缀**：`sj_` 史记、`hs_` 汉书、`hhs_` 后汉书、`sgz_` 三国志；
  自定前缀须在总站注册表登记。
- 类型段**复用同一套**：`per` 朝代 · `pha` 分期 · `pol` 政权 · `psn` 人物 ·
  `geo` 地点 · `evt` 事件 · `rei` 纪年 · `jrn` 行迹 · `cor` 廊道 · `wrk` 典籍。
- ID 生成：有稳定键用 `<前缀><类型段>_<键>`；无稳定键用内容 MD5 前 9 位，
  重跑不漂移。禁用自增序号、日期、随机数。
- 跨站同一对象**不合并 ID**，在实体上互记 `crossrefs`：

```json
{ "id": "sj_psn_shangyang", "type": "Person", "label": { "zh": "商鞅" },
  "crossrefs": [ { "dataset": "china-history", "id": "ch_psn_shangyang" } ] }
```

两边各写各的，不建立强依赖。

---

## 3 最小可渲染集

一个数据集要能在图上看见，**至少**要有：

1. `Place` ≥ 1（不然没有点）；
2. `Event` ≥ 1（不然编年栏空）；
3. `Polity` 或 `Period` ≥ 1（不然时间轴没有锚）；
4. 画路线需 `Corridor`；画行迹需 `Journey`。

少于这个下限时对应图层留白，是**预期行为**，不是故障。

---

## 4 从史书提取数据的七步（规范第 14 章）

1. **定底本**：正史默认中华书局点校本修订本，记入数据集元信息；
2. **切篇章**：按卷／篇切分并标卷次；
3. **抽实体**：逐篇抽 Person / Place / Event / Polity / Reign / Corridor / Journey，
   每抽一条**立刻写** `refs`（书名 + 卷次）与 `quote`（原文句）；
4. **归一**：按规范第 12 章处理同人多名、同名多人、同地多名、同名异地，并对齐总站已有实体；
5. **立关系**：写成 `Relation` 三元组，谓词取规范第 8 章受控词表；
6. **校验**：跑校验脚本，修掉必填缺失、ID 冲突、引用悬空、时间与坐标越界；
7. **交付**：① 实体行追加进子站 `ontology/*.jsonl`；② 跑 `build_layer.js` 出图层包。

> 凡纳入的数据要是「全」的（整部／整卷），除非底本本身残缺；缺口与残缺须如实标注。

---

## 5 常用命令（在子站根目录执行）

```bash
# 校验子站 ontology/ 全部 jsonl
node tools/validate_ontology.js

# 只校验某个图层包
node tools/validate_ontology.js --layer ontology/layers/shiji-zhonghua-2014.layer.json

# 汇编图层包并维护子站登记表
node tools/build_layer.js --dataset shiji-zhonghua-2014

# 本地试看某年可见什么
node tools/load_layers.js --year -221
```

退出码非 0 表示有错误，须修完再交付。

---

## 6 总站侧如何消费（装载与合并）

- 读 `ontology/layers/index.json`，逐个加载 `enabled` 的图层包；
- 按 `id` 去重合并：ID 相同视为同一实体，字段按 `confidence` 高者优先，
  低置信实体的异说并入 `conflicts`；
- `relations` 直接相加；各分组（places/events/polities/persons/reigns/periods/
  phases/journeys/corridors/works）相加；
- `visibleAt(year)` 依 `time` / `appearYear` 筛出该年可见政权、地点与当年事件；
- 引擎侧挂接点：`window.__ATLAS_MIXINS` / `window.atlasApp` / `window.atlasAPI`。

删掉图层包，舆图照常运行；删掉舆图，数据依然可被检索与校验。

---

## 7 三个不许

- 不许把子站正文／语料复制进总站；
- 不许用 `ch_` 前缀造子站实体（`ch_` 只属总站）；
- 不许子站运行时依赖总站（不 fetch 总站）。

---

## 8 许可与坐标红线

- 正史文本写明采用的底本与出版方；
- 受上游许可限制的数据（仅学术非商业、不得再分发）**不得**并入图层包；
- 疆域／政区几何**不内嵌实体**，只写 `snapshot` 键或 `geometryRef`；
- 坐标一律 WGS84 `[经度, 纬度]`（先经后纬），示意精度，不作界址依据。

---

## 9 版本

子站引用本规范须**注明版本号**（当前 v1.0）。规范新增选填字段为 MINOR 变更、
改动必填或语义为 MAJOR 变更；变更须同步 `ontology/schema/*.schema.json` 与校验脚本。

---

## 10 现有子站的接入路径

- **史记本体论（shiji-ontology）**：已为同一「六轴 × 七层」架构，已用 `sj:` 前缀，
  `data/json/` 已含 events / figures / places / atlas —— 只需把现有 JSON 字段映射为
  规范字段，产出 `sj_` 前缀 JSONL，跑校验与 `build_layer.js`，得
  `shiji-zhonghua-2014.layer.json` 交总站登记。
- **ChronoSino（agent-history）、中国历史本体论工程（history）**：为半成品 ——
  按第 4 节七步从原文提数据，先做出最小可渲染集，再逐类补齐。
