# Agent 抽取作业指南

> 配套：《中国通史时空舆图 · 数据本体规范》`ontology/ONTOLOGY-SPEC.md`（v1.0）、
> 《断代子站接入指南》`ontology/SUBSTATION-GUIDE.md`
> 用途：指导执行抽取的 Agent（大模型）从任意史书稳定产出合规本体，供总站时空舆图加载。
> 版本：v1.0（与规范 v1.0 同步）

---

## 0 给谁看

- **调度者**（人）：按第 4、5 节把提示词投给 Agent，按第 10 节跑流水线。
- **抽取 Agent**（模型）：只读第 3、5—9 节，产出 `<dataset>.chunks.json`。

核心原则一句话：**Agent 只负责读懂史书、写出语义；ID 生成、字段补齐、去重合并、契约校验一律交给脚本。**

---

## 1 为什么不让 Agent 直接产出规范 JSONL

规范实体的必填项多、ID 有严格正则在管，实测让模型直接拼容易出四类硬伤：

| 硬伤 | 后果 |
| --- | --- |
| ID 拼错（前缀、类型段、非法字符） | 校验器直接报错，ID 正则 `^(ch\|sj\|hs\|hhs\|sgz)_[a-z]{3}_[A-Za-z0-9_-]+$` 不过 |
| 漏 `axes` / `layer` / `confidence` | 缺必填，整条被拒 |
| 公元 0 年或朝代年号未换算成绝对年 | `time` 越界报错 |
| 同一实体在同一卷内被拆成两条 | 库内重复，图上出现重名点 |

所以把接口收窄成「**语义分片**」：Agent 只填 `type / key / label / time / coord / quote` 等语义字段，
其余由 `tools/ingest_extraction.js` 机械补全（详见第 3、10 节）。

---

## 2 输入：一个作业单元 = 一卷

- **底本**：正史默认中华书局点校本修订本，在数据集元信息里写明书名与版次；非正史须注明来源与许可。
- **切分粒度**：以「卷／篇」为一个 job，一 job 一输出。卷内篇目多时可再拆，但同一人物／地点的抽取**不要跨 job 拆散**，否则归并要重做。
- **提交格式**：纯文本，保留卷次标识，例如：

```
数据集：shiji-zhonghua-2014
底本：史记（中华书局点校本修订本，2014）
卷次：卷68
篇名：商君列传第八
正文：
商君者，卫之诸庶孽公子也，名鞅，姓公孙氏，其祖本姬姓也……
```

---

## 3 输出契约：抽取分片（Agent 唯一要写的文件）

一个 `<dataset>.chunks.json`：

```jsonc
{
  "dataset": "shiji-zhonghua-2014",   // 数据集 ID，小写，[a-z0-9._-]
  "prefix": "sj",                     // 命名空间前缀，见第 7 节
  "name": "《史记》时空实体",
  "license": "CC-BY-4.0",
  "source": { "work": "史记", "edition": "中华书局点校本修订本（2014）", "url": "" },
  "chunks": [
    {
      "work": "史记", "juan": "卷68", "title": "商君列传第八",
      "entities": [
        { "type": "Person", "key": "shangyang", "label": "商鞅",
          "names": ["商鞅", "卫鞅", "公孙鞅"], "courtesy": "—",
          "time": { "birth": -390, "death": -338, "precision": "approx" },
          "quote": "商君者，卫之诸庶孽公子也，名鞅，姓公孙氏。", "confidence": 0.95 },
        { "type": "Place", "key": "xianyang", "label": "咸阳",
          "names": ["咸阳", "渭城"], "placeType": "settlement",
          "modernName": "陕西省咸阳市", "coord": [108.701, 34.331],
          "isCapital": true, "appearYear": -350,
          "quote": "作为筑冀阙宫庭于咸阳，秦自雍徙都之。", "confidence": 0.92 }
      ],
      "relations": [
        { "subject": "shangyang", "predicate": "activeIn", "object": "qin", "year": -356 }
      ]
    }
  ]
}
```

字段要点：

- `type`：十类实体之一 —— `Period` `Phase` `Polity` `Person` `Place` `Event` `Reign` `Journey` `Corridor` `Work`。
- `key`：**稳定的语义键**，同一对象在不同卷里必须用同一个 key（如「商鞅」永远用 `shangyang`）。
  键即 ID 的尾段，写死了就不要再改，否则会被当成两个实体。
  没有合适键时留空，脚本会用内容 MD5 兜底（重跑不漂移）。
- `relations` 的 `subject` / `object` 填 **key 或已有 ID**，脚本会解析成规范 ID。
- `quote`：必须逐字照录原文一句，作为史源凭据；脚本会据此生成 `refs`。

完整可跑示例见 `ontology/examples/agent-chunks.sample.json`。

---

## 4 可直接投喂的系统提示词

```
你是中国通史本体论项目的数据抽取员。你的唯一任务：把给定的一卷史书正文，
按《Agent 抽取作业指南》的「抽取分片」格式，抽出结构化实体与关系。

硬性规则：
1. 只输出 JSON，不要解说、不要 Markdown 代码围栏之外的内容。
2. 每条实体必须给：type、label、quote（原文逐字一句）。能给的还要给 key、names、time、coord。
3. 原文没写的，不要编。时间不能确定就留空，并降 confidence；坐标不能确定就留空。
4. 时间一律换算成绝对年，公元前用负数，绝不写 0 年；年号、干支、王公纪年都要换。
5. 坐标一律 [经度, 纬度]，WGS84，先经后纬。不确定就不要给。
6. 同一对象在本卷内只出现一次；异称全部收进 names。
7. 关系谓词只能取：belongsTo, occursIn, activeIn, inPeriod, capitalInDynasty,
   partOf, locatedIn, foughtAt, sourcedFrom, succeededBy, traveledBy, alliedWith, warWith。
8. 读不懂或原文残缺，就不要抽这条，交给后续人工；不要猜。
```

---

## 5 每卷的用户提示词模板

```
数据集：{{dataset}}    前缀：{{prefix}}
底本：{{work}}（{{edition}}）
卷次：{{juan}}    篇名：{{title}}

正文：
{{text}}

请输出一个 chunk JSON：
{ "work": "{{work}}", "juan": "{{juan}}", "title": "{{title}}",
  "entities": [...], "relations": [...] }
```

落地小技巧：

- **先抽人地、再抽事**：Person / Place 是另外几类的挂点，先稳定它们，事件与关系才接得上。
- **一卷一交**：不要一次投十卷，模型容易串卷、漏卷次。
- **给样例**：把 `agent-chunks.sample.json` 里的一小段作为少样本示例一并投喂，格式漂移会明显减少。

---

## 6 逐类抽取要点

| 类型 | 何时抽 | 必填（脚本会卡） | 别漏 |
| --- | --- | --- | --- |
| `Period` 朝代/时期 | 出现确定的政治分期 | `time`（起讫） | `seat` 都城、`summary` 概要 |
| `Phase` 分期 | 有疆域快照的分期（多来自地图数据，史书少见） | `time.until` | `snapshot` 键 |
| `Polity` 政权/邦国 | 并立政权、诸侯国、边疆政权 | `time` | `titles` 名号、`seat` |
| `Person` 人物 | 有传、有事迹、有关系的人 | `names` | `courtesy` 字、`time` 生卒、`aliases` |
| `Place` 地点 | 城邑、关隘、都城、地名 | `coord` `placeType` `names` | `modernName` 今地、`appearYear` |
| `Event` 事件 | 编年事、战役、变法、盟会 | `time` `refs` | `kind`（milestone/landmark）、`coord` |
| `Reign` 帝王纪年 | 帝王在位与年号 | `monarch` `time` | `eraNames` 年号 |
| `Journey` 行迹 | 有路线的人（巡狩、取经、出使） | `stops`（每点 `coord`） | 逐停靠点 `year` |
| `Corridor` 廊道 | 丝路、运河、长城、驿道 | `nodes`（每点 `coord`） | `kind` |
| `Work` 典籍 | 史源书目本身 | — | `author` `era` `juanCount` |

**最容易出错的三个**：

1. `Place` 的 `coord` —— 只给有把握的地望；不确定宁缺，图上少一个点好过落错地方。
2. `Event` 的 `time` —— 战役、盟会常有多种纪年，取本卷所载，异说写进 `conflicts`。
3. `Person` 的 `names` —— 本名、字、别名、封号、谥号全收，这是归并的唯一依据。

---

## 7 命名空间与 key

- 前缀由子站自持：`sj_` 史记、`hs_` 汉书、`hhs_` 后汉书、`sgz_` 三国志；通史级用 `ch_`（总站专用）。
- **新增前缀须先登记，并同步校验器的 ID 正则**，否则校验不过。
- 类型段固定：`per` `pha` `pol` `psn` `geo` `evt` `rei` `jrn` `cor` `wrk`。
- 跨站同一对象**不共用 ID**，各自造，用 `crossrefs` 互记（见接入指南第 2 节）。

---

## 8 归并规则（Agent 的判断口径）

抽取时就近归并，别留到入库后：

- **同人多名**：以本传名为 `label.zh`，其余进 `names`；字进 `courtesy`。
- **同名多人**：人不同则 **key 必须不同**（如 `li_guang_xihan` / `li_guang_tang`），不得合并。
- **同地多名**：古名、今名、别称全进 `names`；`modernName` 只写今地。
- **同名异地**：地不同则 key 不同（如 `xianyang_qin` / `xianyang_han`），各自 `coord`。
- 判不准时：**先按不同对象抽两条**，在 `conflicts` 记一句待核；宁重复待并，不误并。

---

## 9 交卷前自检清单

Agent 每交一卷前逐条核对：

- [ ] 输出是合法 JSON，顶层有 `dataset` `chunks`。
- [ ] 每条实体都有 `type` 与 `label`（或 `label.zh`），`label` 是最通行写法。
- [ ] 每条实体都有 `quote`，且 quote 能在正文里逐字找到。
- [ ] `Person` 都有 `names`；`Place` 都有 `coord` `placeType` `names`；`Event` 都有 `time`。
- [ ] 所有年份是整数，公元前为负，**没有 0 年**。
- [ ] 所有坐标为 `[经度, 纬度]` 两个数，经度在前。
- [ ] 关系谓词都在受控词表内；两端都能对上实体的 key。
- [ ] 同一对象在本卷只出现一次；异称已收进 `names`。

---

## 10 流水线与命令

```
史书正文 ──Agent──▶ <dataset>.chunks.json ──ingest──▶ ontology/layers/<dataset>.layer.json
                                              │
                                              ├─ validate（必过）
                                              └─ 登记进 ontology/layers/index.json ─▶ 总站加载
```

```bash
cd <子站根目录>

# 1 汇入：生成 ID、补轴层、去重、自校验，产出图层包
node tools/ingest_extraction.js ontology/examples/agent-chunks.sample.json

# 2 规范校验（退出码非 0 即须修）
node tools/validate_ontology.js --layer ontology/layers/shiji-zhonghua-2014.layer.json

# 3 装载试跑：看某一年的可见实体
node tools/load_layers.js --year -356
```

实测（示例分片，6 条实体）：汇入 **0 错误**；规范校验 **0 错误**、史源覆盖率 **100%**；
装载器合并后 persons 226→**227**、places 1203→**1205**、events 1507→**1509**，
并新增 4 条关系；前 356 年可见事件中已出现「商鞅变法」。

---

## 11 失败与降级

- **抽不出就不抽**：原文残缺、语义不明的不产出实体，另记一份 `abstain` 清单交人工，**不硬猜**。
- **置信度三档**：正文直载 `0.9—1.0`；可推定 `0.6—0.8`；存疑但留用 `0.4—0.6` 并写 `conflicts`。
- **同一卷重跑要幂等**：key 稳定则 ID 不变，重跑只会覆盖同名条目，不会翻倍。
- **跨卷撞车**：两卷都抽到同一人物时，key 必须一致，装载器按 ID 合并、取 `confidence` 高者。

---

## 12 质量门

一个数据集要挂上总站，至少满足：

| 指标 | 门槛 | 查法 |
| --- | --- | --- |
| 校验错误 | **0** | `validate_ontology.js` 退出码为 0 |
| 史源覆盖率 | `Event` 有 `refs` 的比例，目标 ≥ 90% | 校验报告末行 |
| 最小可渲染集 | `Place` ≥ 1、`Event` ≥ 1、`Polity`/`Period` ≥ 1 | 看 `ingest` 结果计数 |
| 重复率 | 同 key 同 label 不得重复入库 | `ingest` 的合并告警 |
| 归并抽样 | 随机抽 20 条人地，人工核异称与今地 | 人工 |

达标后进第 10 节第 3 步的登记与装载；挂载细节见 `ontology/MOUNTING-GUIDE.md`，
三层本体的分工与构建位置见 `ontology/ONTOLOGY-ARCHITECTURE.md`。
