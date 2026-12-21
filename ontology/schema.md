# 中国通史本体论 · 时空本体库 Schema（v0.1 · 历史记录）

> ⚠️ 本文件为 v0.1 的历史说明，**现行规范见 `ontology/ONTOLOGY-SPEC.md`（v1.0）**，
> 机器可校验的 schema 见 `ontology/schema/`。此处仍适用于理解既有实体库的由来。


本库从「时空舆图」前端数据中抽取结构化实体，与《史记》深度本体论保持同一套
**六轴（A1–A6）× 七层（L0–L6）** 架构，但**数据与渲染完全分离**：舆图引擎只读
`js/*.js`，本体库只读 `ontology/*.jsonl`，二者互不依赖。

## 一、六轴

| 轴 | 名称 | 本库承载实体 |
|----|------|--------------|
| A1 | 版本注疏 | 事件 `refs`（正史书名 + 卷次） |
| A2 | 篇章体例 | `Period` 朝代、`Phase` 分期/疆域快照 |
| A3 | 人物谱系 | `Person`、`Reign` 帝王纪年、`Journey` 行迹 |
| A4 | 时代典制 | `Polity` 政权 |
| A5 | 时间轴 | 所有实体的 `time`（年份/起讫） |
| A6 | 地理轴 | `Place`（城邑/名关/地名录/城市）、`Corridor` 廊道、坐标 |

## 二、七层

L0 术语 → L1 概念 → **L2 实体（本库主体）** → **L3 关系（relations.jsonl）**
→ L4 事件（events.jsonl）→ L5 叙事（summary/history/desc 文本）→ L6 可视化（舆图引擎）

## 三、ID 规则

- 通史实体统一前缀 **`ch_`**；断代子站沿用各自前缀，互不冲突：
  `sj_` 史记、`hs_` 汉书、`hhs_` 后汉书、`sgz_` 三国志。
- 有上游稳定键：`ch_<类型>_<键>`，如 `ch_per_zhanguo`、`ch_psn_shangyang`、`ch_geo_pass_hanguguan`。
- 无稳定键：`ch_<类型>_h<内容 MD5 前 9 位>`，内容不变则 ID 不漂移，可重复重跑。
- 类型段：`per` 朝代、`pha` 分期、`pol` 政权、`psn` 人物、`geo` 地点、
  `evt` 事件、`rei` 纪年、`jrn` 行迹、`cor` 廊道。

## 四、实体通用字段

```jsonc
{
  "id": "ch_psn_shangyang",      // 全局唯一 ID
  "type": "Person",              // 实体类型
  "label": { "zh": "商鞅", "en": "Shang Yang" },
  "axes": ["A3", "A5"],          // 所属轴
  "layer": "L2",                 // 层级
  "source": "jiangshan-atlas",   // 数据集标识
  "provenance": {                // 可追溯出处（文件+键）
    "dataset": "jiangshan-atlas",
    "file": "lore_core.js",
    "key": "PERSON_PROFILES.shangyang"
  },
  "confidence": 1.0              // 置信度；多源异说时 <1 并补 conflicts
}
```

扩展时新增字段约定：
- `refs`：史源 `{work, juan}`，对应 A1；
- `names`：该实体全部异称（本名、别名、古名），用于同人/同地归并；
- `coord`：`[经度, 纬度]`（WGS84，示意精度）；
- `time`：`{from,to}` / `{year}` / `{birth,death}`，公元前用负整数；
- `conflicts`：多源异说数组，逐条记来源与分歧；
- 后续从新史书提取时，`source` 填新数据集标识（如 `shiji-zhonghua-2014`），
  同一人物/地点按 `names` + `coord` 归并到既有 ID，不另造重复实体。

## 五、关系（relations.jsonl，L3）

```jsonc
{ "subject": "ch_evt_xxx", "predicate": "occursIn", "object": "ch_per_zhanguo", "year": -403 }
```

已抽取谓词：`belongsTo`（分期→朝代）、`occursIn`（事件→朝代）、
`capitalInDynasty`（都城→朝代，带 periods）、`activeIn`（人物→朝代）、
`inPeriod`（行迹→朝代）。

## 六、文件清单

| 文件 | 实体 | 说明 |
|------|------|------|
| periods.jsonl | Period | 朝代/时期（起讫、都城、概要） |
| phases.jsonl | Phase | 分期与疆域快照（230 期） |
| polities.jsonl | Polity | 并立政权（世系、都城、别名） |
| persons.jsonl | Person | 人物（生卒、别名、字号、小传） |
| places.jsonl | Place | 城邑/名关/地名录/城市沿革 |
| events.jsonl | Event | 编年大事件 + 地标事件，含史源卷次 |
| reigns.jsonl | Reign | 帝王纪年（351 条） |
| journeys.jsonl | Journey | 历史行迹（含停靠点路线） |
| corridors.jsonl | Corridor | 廊道（丝绸之路等节点） |
| relations.jsonl | Relation | 全部关系三元组 |
| index.json | — | 统计、轴层定义、引用典籍清单 |

## 七、来源与许可

几何与文本母库取自「江山时序 Jiangshan Atlas」（DeanChensj/jiangshan-map，GPL-3.0）。
本本体库为其数据的结构化再编排，随项目以 **GPL-3.0** 分发；疆域为政区示意，
非测绘边界，不作界址依据。后续并入的正史数据须在各自 `source/provenance` 中
标注底本与许可。

## 八、复跑

```bash
node tools/extract_ontology.js   # 从 js/ 重新生成 ontology/
```
