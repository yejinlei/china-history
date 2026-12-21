# 中国通史时空舆图 · 数据本体规范

> 站点：https://yejinlei.github.io/china-history/
> ID 前缀：`ch_`　　骨架：六轴 × 七层　　版本：1.0（2026-12-19）
> 配套文件：`ontology/schema/`、`tools/validate_ontology.js`、`tools/build_layer.js`

---

## 1 总则

### 1.1 这份规范解决什么

时空舆图"内容少"，不是渲染能力不足，而是**可渲染的数据只覆盖了 18 个朝代的总纲**。
本规范把"舆图要画什么"翻译成"数据要长什么样"，使任何一部史书、任何一个断代子站，
只要按此规范交出数据文件，舆图就能加载、渲染、检索，**不必改动舆图代码**。

### 1.2 谁用它

- **提数据的人（或 AI）**：读第 2 章知道要交哪几类实体，读第 5—13 章知道每个字段怎么填，
  读第 14 章按七步走，最后跑第 16 章的校验。
- **做站的人**：读第 15 章，按「图层包」格式加载数据，提供开关与检索即可。

### 1.3 两条使用路径

| 路径 | 目标 | 产出 | 需要的能力 |
|------|------|------|-----------|
| A 补内容 | 给现有时空舆图加实体 | `ontology/*.jsonl` 追加行 | 只需会填 JSON |
| B 建子站 | 独立史书站，向总站提供数据 | 一个 `<datasetId>.layer.json` | 第 15 章格式 |

两条路径共用同一套实体定义，路径 A 的数据可直接汇编成路径 B 的图层包。

### 1.4 与《史记》深度本体论的关系

- 同一套 **六轴 × 七层**，同一套字段约定，可互相对齐、互相引用。
- **ID 前缀不同**：通史用 `ch_`，断代子站用各自前缀（`sj_`/`hs_`/`hhs_`/`sgz_`…）。
- **互不覆盖**：子站数据不写入总站实体库，总站只在注册表登记子站的地址与入口；
  引用关系用 ID 互指，不复制对方正文。
- **不反向依赖**：子站可独立运行，不 fetch 总站。

### 1.5 术语约定

- **实体**：一条 JSON 对象（一行 JSONL），表示一个历史对象。
- **图层**：舆图上可开关的一层可视图元（如"古地名""重大事件"）。
- **快照（snapshot）**：某一时间断面上的疆域／政区几何。
- **图层包**：一个数据集交付给总站的全部实体，按图层分组的一个 JSON 文件。
- 年份一律用**整数**，公元前用**负整数**（`-221` 即公元前 221 年，无公元 0 年）。

---

## 2 舆图数据契约：时空舆图需要哪些数据

### 2.1 可开关图层（7 层）

| # | 图层（界面名） | 需要的实体 | 关键字段 | 几何与时间语义 |
|---|--------------|-----------|---------|---------------|
| ① | 历史疆域 | `Polity` + 疆域快照 | `label.zh`、`tint`、`time.from/to` | 面；按 `snapshot` 键取几何 |
| ② | 州道政区 | `Phase` + 政区快照 | `snapshot`、`time.until` | 面；随分期切换 |
| ③ | 古地名 | `Place` | `label.zh`、`coord`、`appearYear`、`vanishYear`、`isCapital` | 点；`appearYear` 决定何时出现 |
| ④ | 关河丝路 | `Corridor` | `nodes[].coord`、`nodes[].name`、`nodes[].role` | 折线；节点顺序连成路径 |
| ⑤ | 重大事件 | `Event` | `time.year`、`coord`/`coords`、`label.zh` | 点／多点；按 `year` 定位 |
| ⑥ | 山川水系 | 现代参照数据 | `HYDRO_DATA` | 线 |
| ⑦ | 现代省界／省名 | 现代参照数据 | `PROVINCE_OUTLINES` | 面／标注 |

> ①—⑤ 是**历史图层**，完全由本规范的实体驱动；⑥⑦ 是**现代参照层**，随底图缓存，
> 子站可沿用总站缓存，不必自带。

### 2.2 侧栏与交互模块（6 处）

| 模块 | 需要的实体 | 关键字段 |
|------|-----------|---------|
| 编年大事记（右侧栏） | `Event` | `time.year`、`label.zh`、`refs` |
| 帝王纪年（君主条） | `Reign` | `monarch`、`time.from`、`time.durationYears` |
| 时间轴／自动播放 | `Period` + `Phase` | `time.from/to`、`time.until`、`time.focus` |
| 人物行迹（点人溯事） | `Journey` + `Person` | `stops[].coord`、`stops[].year`、`color` |
| 点地溯源（点地查沿革） | `Place` | `names`、`modernName`、`remark` |
| 全文检索 | 全部实体 | `label`、`names`、`aliases` |

### 2.3 最小可渲染集

一个数据集要能"在图上看见"，**至少**要有：

1. `Place` ≥ 1（不然没有点）；
2. `Event` ≥ 1（不然编年栏空）；
3. `Polity` 或 `Period` ≥ 1（不然时间轴没有锚）；
4. 若画路线，需 `Corridor`；若画行迹，需 `Journey`。

少于这个下限时，舆图对应图层留白，这是**预期行为**，不是故障。

### 2.4 时间与几何语义（契约要点）

- **谁决定"何时显示"**：`Place.appearYear`／`Event.time.year`／`Polity.time.from,to`；
  年份落在实体区间内才渲染，区间外隐藏。
- **谁决定"用什么坐标"**：所有 `coord` 一律 **WGS84 经纬度** `[经度, 纬度]`（先经后纬）。
- **谁决定"用什么面"**：疆域／政区的几何不写在实体里，实体只给 `snapshot` 键或
  `geometryRef`，几何另存（详见第 10 章）。

---

## 3 本体骨架：六轴 × 七层

### 3.1 六轴

| 轴 | 名称 | 本规范承载的实体 |
|----|------|----------------|
| A1 | 版本注疏 | `Work` 典籍、`Event.refs` 史源（书名 + 卷次 + 底本） |
| A2 | 篇章体例 | `Period` 朝代／时期、`Phase` 分期 |
| A3 | 人物谱系 | `Person`、`Reign` 纪年、`Journey` 行迹 |
| A4 | 时代典制 | `Polity` 政权／邦国 |
| A5 | 时间轴 | 所有实体的 `time` 字段 |
| A6 | 地理轴 | `Place`、`Corridor`、坐标与几何 |

### 3.2 七层

| 层 | 名称 | 落点 |
|----|------|------|
| L0 | 术语 | 受控词表：谓词、类型段、`placeType`、`role` 等取值 |
| L1 | 概念 | 跨实体的抽象类别（"都城""名关""廊道"） |
| L2 | 实体 | **本规范主体**：第 4—6 章各行 |
| L3 | 关系 | `Relation` 三元组 |
| L4 | 事件 | `Event` |
| L5 | 叙事 | `summary`／`overview`／`remark`／`note` 文本 |
| L6 | 可视化 | 舆图图层与快照几何 |

### 3.3 实体—轴—层对应

每条实体必须写 `axes` 与 `layer`。`layer` 目前均为 `L2`；`Relation` 记 `L3`。
`axes` 取可能多值，如人物为 `["A3","A5"]`。

---

## 4 实体类型总览

| 类型 | 类型段 | 文件 | 归属轴 | 进舆图？ |
|------|--------|------|--------|---------|
| `Period` | `per` | `periods.jsonl` | A2 A4 A5 | 时间轴锚 |
| `Phase` | `pha` | `phases.jsonl` | A2 A5 A6 | ② 州道政区 |
| `Polity` | `pol` | `polities.jsonl` | A4 A5 A6 | ① 历史疆域 |
| `Person` | `psn` | `persons.jsonl` | A3 A5 | 行迹、检索 |
| `Place` | `geo` | `places.jsonl` | A6 | ③ 古地名 |
| `Event` | `evt` | `events.jsonl` | A1 A5 A6 | ⑤ 重大事件、编年栏 |
| `Reign` | `rei` | `reigns.jsonl` | A3 A5 | 帝王纪年 |
| `Journey` | `jrn` | `journeys.jsonl` | A3 A6 | 人物行迹 |
| `Corridor` | `cor` | `corridors.jsonl` | A6 | ④ 关河丝路 |
| `Work` | `wrk` | `works.jsonl` | A1 | 史源引用 |
| `Relation` | — | `relations.jsonl` | L3 | 检索、联动 |

> 一个数据集不必 11 类齐全，按第 2.3 章的最小集起步，逐步补。

---

## 5 通用字段

### 5.1 模板

```jsonc
{
  "id": "ch_psn_shangyang",        // 必填，全局唯一，见第 7 章
  "type": "Person",                // 必填，第 4 章类型名
  "label": { "zh": "商鞅", "en": "Shang Yang" },   // 必填，zh 为展示名
  "axes": ["A3", "A5"],            // 必填，至少一项
  "layer": "L2",                   // 必填，实体均为 L2
  "source": "jiangshan-atlas",     // 必填，数据集标识
  "provenance": {                  // 必填，可追溯出处
    "dataset": "jiangshan-atlas",
    "file": "lore_core.js",
    "key": "PERSON_PROFILES.shangyang"
  },
  "confidence": 1.0,               // 必填，0—1
  "names": ["商鞅", "卫鞅", "公孙鞅", "商君"],  // 选填，全部异称
  "time": { "birth": -390, "death": -338 },     // 选填，见第 9 章
  "coord": [108.701, 34.331],      // 选填，WGS84 [经,纬]
  "refs": [{ "work": "史记", "juan": ["卷68"] }],  // 选填，史源
  "conflicts": []                  // 选填，异说数组
}
```

### 5.2 字段表

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `id` | ✔ | string | 全局唯一，前缀 + 类型段 + 键，见第 7 章 |
| `type` | ✔ | enum | 第 4 章 11 类之一 |
| `label` | ✔ | object | `{zh, en}`，`zh` 必填 |
| `axes` | ✔ | string[] | `A1`—`A6`，至少一项 |
| `layer` | ✔ | string | 实体写 `L2`，关系写 `L3` |
| `source` | ✔ | string | 数据集标识，同一数据集全部相同 |
| `provenance` | ✔ | object | `{dataset, file, key}` 或 `{work, edition, quote}` |
| `confidence` | ✔ | number | 0—1；多源互校一致为 1 |
| `names` | ✖ | string[] | 含本名、别名、古名、字、号；用于归并 |
| `aliases` | ✖ | string[] | 与 `names` 同义，旧数据沿用，可省略 |
| `time` | ✖ | object | 第 9 章时间语义 |
| `coord` | ✖ | [number,number] | WGS84 `[经度, 纬度]` |
| `refs` | ✖ | object[] | 第 11 章史源 |
| `conflicts` | ✖ | object[] | 第 13 章异说 |
| `keywords` | ✖ | string[] | 检索词 |
| `summary` | ✖ | string | L5 叙事，纯文本，不含 HTML |

---

## 6 逐类字段规范

> 标 ✔ 为必填；未列出的字段属自定义扩展，须在 `provenance` 中说明来源。

### 6.1 `Period` 朝代／时期（periods.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| 通用字段 | ✔ | — | 见第 5 章 |
| `time` | ✔ | object | `{from, to, focus}`，`focus` 为进入该朝代的默认年份 |
| `seat` | ✖ | string | 都城简述，如"咸阳（秦）· 洛阳（周）" |
| `tint` | ✖ | string | 图层配色（HEX），用于疆域填色 |

示例：

```json
{"id":"ch_per_zhanguo","type":"Period","label":{"zh":"战国"},"axes":["A2","A4","A5"],"layer":"L2","source":"jiangshan-atlas","provenance":{"dataset":"jiangshan-atlas","file":"map_data.js","key":"zhanguo"},"confidence":1,"time":{"from":-403,"to":-221,"focus":-403},"seat":"咸阳（秦）· 洛阳（周）· 七雄都城","tint":"#7c5338"}
```

### 6.2 `Phase` 分期（phases.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `time.until` | ✔ | number | 本分期的结束年（区间上界） |
| `snapshot` | ✖ | string | 疆域／政区快照键，见第 10 章 |
| `overview` | ✖ | string | L5 分期描述 |
| `belongsTo` | ✔ | relation | 由 `relations.jsonl` 的 `belongsTo` 表达 |

### 6.3 `Polity` 政权／邦国（polities.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `time` | ✔ | object | `{from, to}` |
| `titles` | ✖ | string[] | 国号、尊号 |
| `aliases` | ✖ | string[] | 异称 |
| `seat` | ✖ | string | 都城 |
| `rulers` | ✖ | string | 君主世系简述 |
| `keywords` | ✖ | string[] | 检索词 |
| `geometryRef` | ✖ | string | 疆域几何键或快照键（未内嵌几何时） |

### 6.4 `Person` 人物（persons.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `names` | ✔ | string[] | **本名 + 全部异称**（姓、名、字、号、封号） |
| `courtesy` | ✖ | string | 字／号摘要，如"卫鞅 · 商君" |
| `time` | ✖ | object | `{birth, death}`；不详处标 `unknown` |
| `eventCount` | ✖ | number | 关联事件数，便于排序 |
| `summary` | ✖ | string | 小传 |

> 归并要点：同名多人必须靠 `time` + `refs` + `summary` 区分（第 12 章）。

### 6.5 `Place` 地点（places.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `coord` | ✔ | [lng,lat] | WGS84；缺失则不上图 |
| `placeType` | ✔ | enum | `settlement` 城邑／`pass` 名关／`gazetteer` 地名录／`city` 城市 |
| `names` | ✔ | string[] | 古名 + 今名 + 全部异称 |
| `modernName` | ✖ | string | 今地 |
| `appearYear` | ✖ | number | 图上出现年份（建城／见于记载之年） |
| `vanishYear` | ✖ | number | 图上消失年份 |
| `isCapital` | ✖ | boolean | 是否为都城 |
| `capitalPeriods` | ✖ | number[][] | 为都的时间区间数组，如 `[[-350,-221]]` |
| `remark` | ✖ | string | 沿革简述 |
| `attestedIn` | ✖ | string[] | 见于哪些朝代／分期（实体 ID） |
| `tier` | ✖ | number | 渲染层级，大城小城分档 |

### 6.6 `Event` 事件（events.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `time.year` | ✔ | number | 事件年；跨年事件用 `time.from/to` |
| `label.zh` | ✔ | string | 事件标题（含纪年语气，如"周威烈王命韩、赵、魏为诸侯"） |
| `places` | ✖ | string[] | 涉及地名 |
| `coord` | ✖ | [lng,lat] | 主坐标（图上定位） |
| `coords` | ✖ | [lng,lat][] | 多点坐标（图上连线或分点标注） |
| `refs` | ✔ | object[] | **史源必填**：`{work, juan}` |
| `persons` | ✖ | string[] | 相关人物名或其 ID |
| `kind` | ✖ | enum | `milestone` 编年／`landmark` 地标 |

### 6.7 `Reign` 帝王纪年（reigns.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `monarch` | ✔ | string | 君主名（帝号或王号） |
| `time.from` | ✔ | number | 即位年（负整数为公元前） |
| `time.durationYears` | ✖ | number | 在位年数 |
| `time.to` | ✖ | number | 退位／卒年，可由 `from + durationYears` 推 |

> 纪年一律换算为绝对年份，**不用谥号纪年、年号纪年**作主键，年号另存 `eraNames`。

### 6.8 `Journey` 行迹（journeys.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `stops` | ✔ | object[] | 停靠点数组，见下 |
| `stops[].coord` | ✔ | [lng,lat] | WGS84 |
| `stops[].name` | ✖ | string | 古地名，未知可 `null` 只留坐标 |
| `stops[].modern` | ✖ | string | 今地 |
| `stops[].role` | ✖ | string | `hub` 枢纽／`stop` 停靠／`pass` 关隘 |
| `stops[].year` | ✖ | number | 到达年，用于按年代播放 |
| `stops[].note` | ✖ | string | L5 叙述 |
| `span` | ✖ | string | 起讫描述，如"前138年 — 前126年" |
| `color` | ✖ | string | 路线配色 HEX |

### 6.9 `Corridor` 廊道（corridors.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `nodes` | ✔ | object[] | 节点数组，按行进顺序排列 |
| `nodes[].coord` | ✔ | [lng,lat] | WGS84 |
| `nodes[].name` | ✖ | string | 节点古名 |
| `nodes[].modern` | ✖ | string | 今地 |
| `nodes[].role` | ✖ | string | `hub` 枢纽节点 |
| `kind` | ✖ | enum | `silk` 丝路／`canal` 运河／`wall` 长城／`road` 道路 |

### 6.10 `Work` 典籍（works.jsonl）

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `label.zh` | ✔ | string | 书名（与 `refs.work` 一致） |
| `author` | ✖ | string | 作者／编者 |
| `era` | ✖ | string | 成书年代或断代 |
| `compType` | ✖ | enum | `jizhuan` 纪传体／`biannian` 编年体／`guozhi` 国别体 等 |
| `juanCount` | ✖ | number | 卷数 |
| `edition` | ✖ | string | 采用的底本（见第 11 章） |

### 6.11 `Relation` 关系（relations.jsonl）

```jsonc
{ "subject": "ch_evt_xxx", "predicate": "occursIn", "object": "ch_per_zhanguo", "year": -403 }
```

| 字段 | 必填 | 类型 | 说明 |
|------|------|------|------|
| `subject` | ✔ | string | 主语实体 ID |
| `predicate` | ✔ | enum | 第 8 章受控词表 |
| `object` | ✔ | string | 宾语实体 ID |
| `year` | ✖ | number | 关系成立年 |
| `periods` | ✖ | number[][] | 关系有效区间（如为都时段） |

---

## 7 标识与命名空间

### 7.1 前缀

| 前缀 | 范围 |
|------|------|
| `ch_` | 中国通史总站 |
| `sj_` | 《史记》子站 |
| `hs_` | 《汉书》子站 |
| `hhs_` | 《后汉书》子站 |
| `sgz_` | 《三国志》子站 |
| （自定） | 其他断代子站，须在注册表登记 |

### 7.2 类型段

`per` 朝代 · `pha` 分期 · `pol` 政权 · `psn` 人物 · `geo` 地点 ·
`evt` 事件 · `rei` 纪年 · `jrn` 行迹 · `cor` 廊道 · `wrk` 典籍

### 7.3 ID 生成规则

1. **有稳定键时**：`ch_<类型段>_<键>`，如 `ch_psn_shangyang`；键取上游数据集中的稳定标识，
   或本地数据集中自定的英文/拼音 slug。
2. **无稳定键时**：`ch_<类型段>_h<内容 MD5 前 9 位>`，如 `ch_geo_h8d271df77`；
   内容不变则 ID 不漂移，可反复重跑。
3. **禁用**：自增序号、日期、随机数；同名实体的 ID 必须各不相同。

### 7.4 跨站映射

子站实体与总站实体指向同一对象时，**不合并 ID**，而在实体上互记：

```jsonc
{ "id": "sj_psn_001", "type": "Person", "label": { "zh": "商鞅" },
  "crossrefs": [ { "dataset": "china-history", "id": "ch_psn_shangyang" } ] }
```

`crossrefs` 为跨站对齐字段，两边各写各的，不建立强依赖。

---

## 8 关系谓词受控词表

| 谓词 | 方向 | 含义 |
|------|------|------|
| `belongsTo` | Phase/Event → Period | 隶属某朝代／时期 |
| `occursIn` | Event → Period | 事件发生于某时期 |
| `activeIn` | Person → Period | 人物活跃于某时期 |
| `inPeriod` | Journey → Period | 行迹属于某时期 |
| `capitalInDynasty` | Place → Period | 某地是某朝都城（带 `periods`） |
| `partOf` | Polity → Polity | 政权隶属／并入 |
| `locatedIn` | Place → Place | 地点隶属上级政区 |
| `foughtAt` | Event → Place | 战役发生地 |
| `sourcedFrom` | Event → Work | 事件出处典籍 |
| `succeededBy` | Period/Polity → 同型 | 承继关系 |
| `traveledBy` | Corridor/Journey → Person | 行经主体 |
| `alliedWith` / `warWith` | Polity ↔ Polity | 结盟／交战 |

新增谓词须在本表登记后再入库，避免同义异名（如 `inDynasty`/`belongsTo` 混用）。

---

## 9 时间与纪年规范

- **主表示**：整数年，公元前为负。`-221` = 前 221 年。**不存在 0 年。**
- **区间**：`{from, to}` 闭区间；仅有一端用 `{from}` 或 `{to}`。
- **时点**：`{year}`。分期的结束年用 `{until}`（与 `to` 等价，旧数据沿用 `until`）。
- **生命周期**：人物用 `{birth, death}`；不详填 `unknown` 说明哪一端不详。
- **在位**：帝王用 `{from, durationYears}`，可推 `to`。
- **纪年换算**：谥号纪年、年号纪年只作 `eraNames` 附注，**主字段一律换算为绝对年**。
- **精度**：允许 `precision` 扩展字段，取值 `exact`/`approx`/`circa`，默认 `approx`（史书纪年常见。
  示例："约前 390" → `{"birth": -390, "precision": "circa"}`。

---

## 10 坐标与几何规范

- **坐标系**：WGS84。`coord` 一律 `[经度, 纬度]`，经度东正西负，纬度北正南负。
- **精度**：示意精度，保留 3 位小数即可（约百米级），不得作界址依据。
- **点 vs 多线**：单点用 `coord`；连线用 `coords` 或 `nodes`/`stops` 的有序数组。
- **几何不内嵌**：疆域／政区的面几何不写进实体，实体只写引用：

```jsonc
{ "snapshot": "s_qin_a",                 // 快照键
  "geometryRef": "ontology/geo/s_qin_a.json" }   // 或外部几何文件路径
```

- **命名**：快照键建议 `<朝代>_<分期序号>`（如 `s_zhanguo_a1`），子站加前缀避免冲突
  （如 `sj_s_hanga`）。
- **简化**：几何入库前做几何简化（建议容差 0.008°≈800m），并保留简化前版本供追溯。
- **许可**：几何数据必须注明来源与许可（第 17 章）。受限数据（如仅学术非商业）不得再分发。

---

## 11 史源与版本注疏（A1）

- 每个 `Event` 必须带 `refs`，格式：

```jsonc
"refs": [ { "work": "资治通鉴", "juan": ["卷1"] },
          { "work": "史记", "juan": ["卷68"], "edition": "中华书局点校本修订本（2014）" } ]
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `work` | ✔ | 书名，与 `works.jsonl` 的 `label.zh` 一致 |
| `juan` | ✔ | 卷次字符串数组（可跨卷），如 `["卷1","卷2"]` |
| `edition` | ✖ | 底本；缺省沿用该数据集的默认底本 |
| `quote` | ✖ | 原文摘句（用于 L5 展示与互校） |
| `pageRef` | ✖ | 页码／行号（纸质底本可标） |

- **默认底本**：正史一律以**中华书局点校本（修订本）**为准；其他古籍注明版本。
- `provenance` 与 `refs` 分工：`provenance` 记"这条 JSON 从哪个文件哪个键抽来"（数据溯源），
  `refs` 记"这段史实出自哪部史书哪一卷"（史源）。两者都要有。

---

## 12 归并与消歧规则

抽取多来源数据时，必须先归并，否则同一对象会出现多条实体。

### 12.1 同人多名

判定顺序：① `names` 集合有交集 → 候选；② `time` 相容（生卒不冲突）；③ `refs`/`summary`
所述事迹一致 → 合并，把各来源异称并入 `names`，`refs` 累加，`confidence` 取加权。

### 12.2 同名多人

若 `names` 相同但 `time` 不相容（如两个"李广"生卒相差数百年），**保持两条**，
在 `label` 加限定词（"李广（西汉）""李广（北齐）"）并在 `conflicts` 记分歧。

### 12.3 同地多名

古名、今名、别名一并入 `names`；不同时代的政名用 `attestedIn` 标朝代归属。

### 12.4 同名异地

`coord` 差异显著（> 0.5°）即为异地，**分置两条**，`names` 中保留同名，
`remark` 注明区分依据（如"同名异地，二者相距约 X km"）。

### 12.5 归并操作要求

- 合并是**确定性**的：同输入必得同输出；合并规则与依据记入 `conflicts` 或 `mergeLog`。
- 无法判定时不合并，宁可两条并在 `conflicts` 留分歧，不可硬并。

---

## 13 置信度与异说

| 字段 | 说明 |
|------|------|
| `confidence` | 0—1。单一来源 = 1；多源一致 = 1；多源有出入 = 0.6—0.9；孤证待考 = ≤0.5 |
| `conflicts` | 异说数组，逐条记来源与分歧，示例见下 |

```jsonc
"conflicts": [
  { "field": "time.birth", "values": [-390, -395],
    "sources": ["史记", "战国策"], "note": "生年两说，取史记" }
]
```

- 检索与渲染遇到 `confidence < 0.5` 的实体，界面须有"待考"标记。
- 异说不得只取一说而隐去另一说；取舍理由写入 `note`。

---

## 14 从史书提取数据的流程（七步）

1. **定底本**：选一部史书与一个版本（正史默认中华书局点校本修订本），记录到数据集元信息。
2. **切篇章**：按卷／篇切分，标卷次（为后面 `refs` 提供卷号）。
3. **抽实体**：逐篇抽 `Person`、`Place`、`Event`、`Polity`、`Reign`、`Corridor`、`Journey`；
   每抽一条**立刻写** `refs`（书名 + 卷次）与 `quote`（原文句）。
4. **归一**：按第 12 章对同人多名、同名多人、同地多名、同名异地做归并；跨站对齐全站已有实体。
5. **立关系**：把实体间关系写成 `Relation` 三元组，谓词取第 8 章词表。
6. **校验**：跑 `tools/validate_ontology.js`（第 16 章），修掉必填缺失、ID 冲突、引用悬空、
   时间与坐标越界。
7. **交付**：① 路径 A —— 实体行追加进 `ontology/*.jsonl`；
   ② 路径 B —— 跑 `tools/build_layer.js` 打成一个 `<datasetId>.layer.json` 图层包。

> 提醒：**凡纳入的数据要是"全"的**（整部／整卷），除非底本本身残缺；
> 缺口、残缺须在数据集元信息与实体上如实标注，不得笼统称"全"。

---

## 15 装载接口：图层包与加载

### 15.1 图层包格式

一个数据集交付一个文件：`ontology/layers/<datasetId>.layer.json`

```jsonc
{
  "datasetId": "shiji-zhonghua-2014",
  "name": "《史记》时空实体",
  "license": "CC-BY-4.0",
  "source": { "work": "史记", "edition": "中华书局点校本修订本（2014）" },
  "generatedAt": "2026-12-19",
  "counts": { "places": 0, "events": 0, "polities": 0, "persons": 0, "journeys": 0, "corridors": 0, "reigns": 0, "periods": 0, "phases": 0, "works": 0, "relations": 0 },
  "layers": {
    "places":    [ /* Place… */ ],
    "events":    [ /* Event… */ ],
    "polities":  [ /* Polity… */ ],
    "persons":   [ /* Person… */ ],
    "reigns":    [ /* Reign… */ ],
    "periods":   [ /* Period… */ ],
    "phases":    [ /* Phase… */ ],
    "journeys":  [ /* Journey… */ ],
    "corridors": [ /* Corridor… */ ],
    "works":     [ /* Work… */ ],
    "relations": [ /* Relation… */ ]
  }
}
```

### 15.2 加载约定

- 站在 `ontology/layers/index.json` 登记所有图层包：

```jsonc
{ "layers": [
  { "datasetId": "jiangshan-atlas", "file": "jiangshan-atlas.layer.json", "enabled": true },
  { "datasetId": "shiji-zhonghua-2014", "file": "shiji-zhonghua-2014.layer.json", "enabled": false }
] }
```

- 加载器按登记逐个 `fetch`，**合并**同名图层：`places` 相加、`relations` 相加。
- 合并冲突以 `id` 去重：ID 相同视为同一实体，字段按 `confidence` 高者优先，异说并入 `conflicts`。
- 舆图侧通过混入点挂接（引擎已暴露 `window.__ATLAS_MIXINS`、`window.atlasApp`、`window.atlasAPI`）：

```js
// 在引擎 boot 前注入
(window.__ATLAS_MIXINS = window.__ATLAS_MIXINS || []).push(function (Controller) {
  // Controller.prototype 上追加图层读取与渲染
});
```

- 数据侧与渲染侧**互不依赖**：删掉图层包，舆图照常运行；删掉舆图，数据依然可被检索与校验。

### 15.3 与旧数据的兼容

现有时空舆图的数据内嵌在 `js/*.js` 中（`DYNASTY_DATA`、`ATLAS_LORE_DATA` 等）。
`tools/extract_ontology.js` 已把它们抽成同规范实体；
新数据一律走本规范，两套数据在运行时合并，互不覆盖。

---

## 16 质量校验

### 16.1 必查项

- [ ] 每条实体含 `id`/`type`/`label.zh`/`axes`/`layer`/`source`/`provenance`/`confidence`；
- [ ] 同一文件内 `id` 唯一；跨文件 `id` 不重复；
- [ ] `type` 与所在文件匹配；`layer` 取值合法；
- [ ] `Event` 均有 `refs`，且 `refs.work` 能在 `works.jsonl` 找到（或为已登记典籍）；
- [ ] `Relation` 的 `subject`/`object` 都能在实体库找到，`predicate` 在受控词表内；
- [ ] 年份为整数，无 0 年；区间 `from ≤ to`；
- [ ] `coord` 经度 −180—180、纬度 −90—90；中国境内大致落在 73—135 / 18—54；
- [ ] `confidence` ∈ [0,1]；
- [ ] 每类实体的 `counts` 与 `index.json` 统计一致；
- [ ] 数据集元信息含许可与底本。

### 16.2 校验脚本

```bash
node tools/validate_ontology.js            # 校验 ontology/ 全部 jsonl
node tools/validate_ontology.js --layer ontology/layers/xxx.layer.json   # 校验单个图层包
```

退出码非 0 表示有错误；报告逐条给出文件名、行号、问题与建议。

---

## 17 版本、扩展与许可

### 17.1 版本

- 本规范版本号 `MAJOR.MINOR`；**新增选填字段 = MINOR**，**改动必填或语义 = MAJOR**。
- 实体库与规范版本对应，写在 `index.json` 的 `"context"` 与 `"version"` 中。
- 规范变更须同步更新 `ontology/schema/*.schema.json` 与校验脚本。

### 17.2 扩展

- 新增实体类型：在本规范第 4 章登记类型名与类型段，补 schema 与校验。
- 新增字段：优先用第 5 章的选填位，其次新增并在 `provenance` 说明来源。
- 新增数据集：写第 15 章图层包 + 在 `layers/index.json` 登记 + 记许可。

### 17.3 许可

| 数据 | 许可 | 再分发要求 |
|------|------|-----------|
| 江山时序几何与文本母库 | GPL-3.0 | 保留署名，同样以 GPL-3.0 提供 |
| 正史文本 | 依所采版本 | 标明底本与出版方 |
| 本规范与 schema | CC-BY-4.0 | 署名即可 |
| 现代参照（省界／水系） | 依原出处 | 沿用上游许可，不得再分发受限数据 |

- 疆域与政区为**示意性近似**，非测绘边界，不作界址依据。
- 受限数据（仅学术非商业、不得再分发）不得并入本站图层包。

---

## 附录 A 最小示例图层包

一个"能看见"的最小数据集（可直接被舆图加载）：

```jsonc
{
  "datasetId": "demo-min",
  "name": "最小示例",
  "license": "CC-BY-4.0",
  "source": { "work": "示例", "edition": "—" },
  "generatedAt": "2026-12-19",
  "layers": {
    "periods": [ { "id": "ch_per_demo", "type": "Period", "label": { "zh": "示例期" }, "axes": ["A2","A5"], "layer": "L2", "source": "demo-min", "provenance": { "dataset": "demo-min", "file": "demo", "key": "p1" }, "confidence": 1, "time": { "from": -221, "to": -207, "focus": -221 } } ],
    "places":  [ { "id": "ch_geo_demo_xianyang", "type": "Place", "label": { "zh": "咸阳" }, "axes": ["A6"], "layer": "L2", "source": "demo-min", "provenance": { "dataset": "demo-min", "file": "demo", "key": "g1" }, "confidence": 1, "placeType": "settlement", "coord": [108.701, 34.331], "appearYear": -350, "names": ["咸阳"], "isCapital": true } ],
    "events":  [ { "id": "ch_evt_demo_unify", "type": "Event", "label": { "zh": "秦灭六国，统一天下" }, "axes": ["A1","A5","A6"], "layer": "L2", "source": "demo-min", "provenance": { "dataset": "demo-min", "file": "demo", "key": "e1" }, "confidence": 1, "time": { "year": -221 }, "coord": [108.94, 34.34], "refs": [ { "work": "史记", "juan": ["卷6"] } ] } ],
    "relations": [ { "subject": "ch_evt_demo_unify", "predicate": "occursIn", "object": "ch_per_demo", "year": -221 } ]
  },
  "counts": { "periods": 1, "places": 1, "events": 1, "relations": 1 }
}
```

> 注：`Period` 这里作演示用；实际应指向既有的 `ch_per_qin` 等已有实体，避免重复。

---

## 附录 B 目录结构与文件清单

```
tongshi-ontology/
├── ontology/
│   ├── ONTOLOGY-SPEC.md          # 本规范
│   ├── schema/                   # 机器可校验的 JSON Schema
│   │   ├── entity.schema.json
│   │   ├── layer.schema.json
│   │   └── layers-index.schema.json
│   ├── layers/                   # 图层包
│   │   ├── index.json            # 图层包登记表
│   │   └── <datasetId>.layer.json
│   ├── index.json                # 实体库统计与元信息
│   ├── periods.jsonl  phases.jsonl  polities.jsonl  persons.jsonl
│   ├── places.jsonl   events.jsonl  reigns.jsonl    journeys.jsonl
│   ├── corridors.jsonl works.jsonl  relations.jsonl
│   └── schema.md                 # 旧版 schema 说明（保留）
└── tools/
    ├── extract_ontology.js       # 从 js/ 抽实体（既有）
    ├── validate_ontology.js      # 校验
    └── build_layer.js            # 汇编图层包
```

---

## 附录 C 存量缺口与扩充清单

依本规范对现有实体库（`ontology/*.jsonl`，5776 条）做的实测，缺口如下。
这张表就是"下一步从其他史书提取什么"的作业单。

### C.1 质量缺口

| 缺口 | 现状 | 扩充方向 | 对应章节 |
|------|------|---------|---------|
| 事件史源缺失 | 1507 条事件仅 **399** 条带 `refs`，覆盖率 **26.5%** | 逐条回填"书名 + 卷次 + 原句" | 11、14 |
| 坐标待核 | 2 处落点不在中国境内常见范围 | 核对原文与坐标 | 10、16 |
| 分期缺描述 | 部分 `Phase` 无 `overview` | 补该期大事提要 | 6.2 |
| 异说未记 | 现有实体 `conflicts` 为空 | 多源互校后记录分歧 | 12、13 |

### C.2 实体类型缺口（尚未抽取，规范已留位）

| 建议新增 | 说明 | 对应 |
|---------|------|------|
| 战役 `Event(kind=foughtAt)` | 现在事件混编，战役未单列 | 6.6、8 |
| 职官／典制 | `Polity` 目前只记国号与世系，无官制 | 6.3 + 新类型 |
| 著作／典籍 | `works.jsonl` 仅由史源书目反推 37 部 | 6.10 |
| 世系（家族树） | `Person` 无亲子关系，仅有 `activeIn` | 8（新增谓词） |
| 度量／赋税／水利 | 时代典制类实体尚缺 | 3.1 A4 |

### C.3 覆盖范围缺口

| 缺口 | 现状 | 说明 |
|------|------|------|
| 疆域快照 | 17 个朝代有快照；上古、夏、商、西周、春秋无常 | 需补早期断代底图 |
| 政区层级 | 仅到"州道"级 | 郡县级边界受上游许可限制，**不得再分发** |
| 人物 | 226 位 | 相对 24 史体量偏少，按卷次批量补 |
| 行迹 | 10 条 | 只覆盖少数远行者，可大批补 |

### C.4 建议的扩充顺序

1. **先补史源**：现有 1507 条事件缺史源的 1108 条，按卷次回填（成本最低、收益最大）。
2. **再扩人物与事件**：按二十四史卷次批量抽，优先《史记》《汉书》《后汉书》《三国志》。
3. **后补典制与战役**：抽取官制、战役、著作，充实 A1／A4 轴。
4. **最后补早期底图**：上古至春秋五期的示意性疆域。

> 每一项扩充都按第 14 章七步走，产出后跑第 16 章校验；过不了校验的数据不要入库。

---

*本规范由总站维护；子站引用时请注明版本号，以免与 `MAJOR` 变更脱节。*
