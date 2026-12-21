# 时空舆图 · 数据提取规范 v1.0

> 本规范回答一个问题：**要让时空舆图把一段历史画出来、讲出来，需要提取哪些数据、每条数据长什么样、从哪里来、怎么挂上去。**
>
> 适用范围：`china-history` 总站时空舆图（`map.html`）及其全部渲染面，包括疆域、城邑、事件、人物、纪年、行迹、廊道、名关、**语音音轨**与**旁白讲解**。
> 数据落点：`ontology/*.jsonl`（真源）→ `tools/build_dataset.js`（编译）→ `js/*.js`（引擎消费）。
> 与 `ONTOLOGY-SPEC.md` 的关系：后者定义「本体怎么建」，本规范定义「舆图要什么」；两者共用同一套实体与字段，不另立标准。

---

## 1. 数据链路

```
史书 / 子站数据 ──抽取──▶ ontology/*.jsonl ──校验──▶ validate_ontology.js
                                              │
                                        build_dataset.js
                                              ▼
                        js/map_data.js · lore_core.js · lore_detail.js
                        milestone_sources.js · event_pinyin.js
                                              ▼
                                   js/app.js（地图引擎，零改动消费）
```

要点：

- **舆图不认识 JSONL，只认识 `js/*.js` 里的全局变量。** 因此任何数据要上图，先归入本体库，再编译。
- **`js/` 下这五个数据文件是编译产物，禁止手改**；改数据请改 `ontology/*.jsonl` 后重跑编译。
- 几何与功能模块（`atlas_boot.js`、`snapshots/*.js`、`china_geo_data.js`、`atlas_person.js`、`atlas_genealogy.js`、`atlas_narrator.js`）不在数据链路内，见第 7 章。

编译命令：

```
node tools/extract_ontology.js     # 必要时：从上游数据脚本重建本体库
node tools/build_works.js          # 典籍表
node tools/build_layer.js          # 图层包（供跨站互指）
node tools/build_dataset.js        # ★ 编译出 js/ 下五个数据文件
node tools/validate_ontology.js    # 入库前校验
```

---

## 2. 舆图渲染面清单（要提取什么）

下表把舆图每个开关、每个侧栏，对到它真正需要的数据。**做一张图，先看它落在哪几行。**

| # | 舆图元素 | 初始可见性 | 需要的本体数据 | 实体 / 字段 | 最低条数 |
|---|---------|-----------|--------------|-----------|---------|
| 1 | 历史疆域面 | 默认开 | 政权 + 分期快照引用 | `Polity`，`Phase.snapshot` | 每分期 1 个快照键 |
| 2 | 州道政区 | 默认开 | 分期政区索引 | 快照内 `polities/prefectures` | 随快照 |
| 3 | 古地名点 | 默认开 | 聚落坐标 | `Place.placeType='settlement'`＋`coord` | ≥1 |
| 4 | 关隘 | 默认开 | 名关点 | `Place.placeType='pass'`＋`chokepoint` | ≥1 |
| 5 | 编年事件 | 默认开 | 大事件＋史源 | `Event.kind='milestone'`＋`refs` | ≥1 |
| 6 | 地标事件 | 默认开 | 地域事件 | `Event.kind='landmark'`＋`coord` | ≥1 |
| 7 | 城邑沿革 | 点地触发 | 城市志 + 地名志 | `Place.placeType='city'/'gazetteer'`＋`history` | ≥1 |
| 8 | 人物档案 | 点人触发 | 人物 + 史源 | `Person`＋`refs`＋`tokens` | ≥1 |
| 9 | 青史行迹 | 选人触发 | 行迹逐站 | `Journey.stops[]` | ≥1 条 2 站以上 |
| 10 | 帝王纪年 | 时间轴 | 纪年 + 帝王本名 | `Reign`＋`MONARCH_PERSONAL_NAMES` | ≥1 |
| 11 | 并立政权纪年 | 时间轴 | 区域纪年轨道 | `RegionalEra.spans[]` | 可空 |
| 12 | 政权简介 | 点政权触发 | 政权档案 | `Polity.summary/rulers/keywords` | ≥1 |
| 13 | 走廊图例 | 默认开 | 丝路/运河节点 | `Corridor.nodes[]` | 可空 |
| 14 | 搜索 | 常驻 | 全部实体名称 | `label.zh`＋`names[]` | 全部 |
| 15 | **语音配乐** | 默认关 | 古琴音轨 | `Audio.kind='guqin'`＋`mp3` | 可空 |
| 16 | **旁白讲解** | 默认关 | 播报文本 | 见第 5 章 | 可空 |
| 17 | 事件注音 | 默认关 | 读音切分 | `Pinyin.rows` | 可空 |

**最小可渲染集** = 第 1、3、5 行各有 ≥1 条，即「1 个政权快照 + 1 个聚落 + 1 条编年事件」。低于此，地图留白属预期，不是故障。

---

## 3. 通用字段（每条实体都要）

与 `ONTOLOGY-SPEC.md` 第 4 章一致，此处仅列舆图用得到的：

| 字段 | 必需 | 舆图用途 |
|------|:---:|---------|
| `id` | ✓ | 唯一键；跨站互指 |
| `type` | ✓ | 决定进哪个图层 |
| `label.zh / label.en` | ✓ / 选填 | 标签文字（中文必填） |
| `coord` `[经度, 纬度]` | 点位必填 | WGS84，先经后纬；地图投影输入 |
| `time` | 时间类必填 | 整数年，公元前为负，**无公元 0 年** |
| `source` / `provenance` / `confidence` | ✓ | 溯源；冲突时取 `confidence` 高者 |
| `refs` | 事件/人物建议 | `[{work, juan[]}]`，即「书名 + 卷次」 |
| `names` | 选填 | 异称，供搜索与同人/同地归并 |

**点位坐标的取得方式**：优先据正史记载的今地对应（如「咸阳」→ 陕西咸阳）；无确切对应时，标 `confidence < 1`，不得为凑数编造经纬。

---

## 4. 逐类字段规范

### 4.1 疆域与分期（`Period` / `Phase`）

| 字段 | 说明 |
|------|------|
| `Period.time.from/to/focus` | 朝代起讫与默认年；`focus` 缺省取 `from` |
| `Period.badge` | 时间轴短名（可与 `label.zh` 不同） |
| `Period.tint` | 主色（`#RRGGBB`），用于疆域填充与图例 |
| `Period.seat` | 都城文本，如「咸阳（秦）· 洛阳（周）」 |
| `Phase.time.until` | 该分期终止年 |
| `Phase.snapshot` | **快照键**，如 `s_zhanguo_a`；指向 `js/snapshots/` 与 `atlas_boot.js` 中的几何 |
| `Phase.overview` | 分期一句话概述，显示在时间轴气泡 |
| `belongsTo` 关系 | `Phase → Period`，决定分期归属哪个朝代 |

> 疆域面几何**不进本体库**：本体只存 `Phase.snapshot` 键，几何由引擎按键取（见第 7 章）。这是 `ONTOLOGY-SPEC` 的既定设计，勿在实体里内嵌多边形。

### 4.2 聚落 / 关隘 / 地名志 / 城市（`Place`）

用 `placeType` 区分四种用途，字段按类型取舍：

| `placeType` | 用途 | 关键字段 |
|------------|------|---------|
| `settlement` | 古地名点 | `label.zh`(古名)、`modernName`、`coord`、`appearYear`、`isCapital`、`capitalPeriods`、`remark`、`attestedIn[]` |
| `pass` | 关隘 | `label.zh`、`coord`、`chokepoint`(扼守形势)、`mountainRange`、`appearYear`/`vanishYear` |
| `gazetteer` | 点地溯源条目 | `label.zh`、`names[]`(别名)、`modernName`、`coord`、`zoom` |
| `city` | 城市沿革卡 | `label.zh`、`tag`(一句话定性)、`history`(沿革正文)、`coord` |

- `attestedIn[]` 记录该点出现在哪些朝代，**决定它画在哪几朝的图上**，缺则不入图。
- 同一地点跨朝代沿用同一 `id`，靠 `attestedIn` 逐朝挂载，不要每朝复制一条。

### 4.3 事件（`Event`）

| 字段 | 说明 |
|------|------|
| `kind` | `milestone`（编年大事件，进时间轴）/ `landmark`（地标事件，进点位） |
| `time.year` | 事件绝对年 |
| `coord` / `coords` | 单点 / 多点锚（`coords` 为站点数组，画连线） |
| `places[]` / `siteText` | 涉及地名；`siteText` 保留原始串用于标签 |
| `refs[]` | **史源**：`[{work:'史记', juan:['卷6']}]`，显示在事件卡下 |
| `periodKey` | 归属朝代键 |

### 4.4 政权（`Polity`）

`titles`（称号）、`aliases`、`time.from/to`、`seat`、`rulers`、`keywords`、`summary`；英文态填 `*En` 副本。

### 4.5 人物（`Person`）

`courtesy`（字）、`aliases`、`time.birth/death`（`unknown` 标注不确定方向）、`tokens[]`（检索分词与标签）、`eventCount`、`summary`、`refs`。行迹出场需 `Journey.stops[].persons[]` 指回 `id`。

### 4.6 纪年与行迹（`Reign` / `Journey` / `RegionalEra`）

- `Reign`：`time.from`(纪元首年)、`time.durationYears`、`monarch`、`personalName`(帝王本名)、`eraNames`。
- `Journey`：`stops[]` 每站需 `coord`、`year`、`eraZh`、`ancientZh`、`modernZh`、`titleZh`、`descZh`、`quoteZh`（史书原句）；逐站成链即行迹线。
- `RegionalEra`：`regime`、`polities[]`、`spans[]`（并立政权纪年，如蜀汉、北魏）。

### 4.7 廊道（`Corridor`）

`nodes[]`：`name`、`coord`、`role`（`hub` 为枢纽）。一节点一套坐标，连线由引擎按顺序绘制。

---

## 5. 语音与旁白（`Audio` / 旁白讲解）

舆图的声音分两类：**配乐音轨**（外置音频）与**旁白讲解**（运行时合成）。二者提取要求不同。

### 5.1 配乐音轨 `Audio`

| 字段 | 必需 | 说明 |
|------|:---:|------|
| `id` | ✓ | `ch_aud_<slug>` |
| `type` | ✓ | 固定 `Audio` |
| `kind` | ✓ | `guqin` \| `ambient` \| `narration` |
| `label.zh / label.en` | ✓ | 曲名与英文名 |
| `mp3` | ✓ | 站内相对路径，如 `assets/audio/liu_shui.mp3` |
| `ogg` | 选填 | 备用格式（可为外链） |
| `durationSec` | 选填 | 时长，用于播放器进度 |
| `credit` | 选填 | 演奏/版权出处 |

提取要求：

1. 音频文件放 `assets/audio/`，命名用拉丁小写（`liu_shui.mp3`），避免中文文件名的编码问题；
2. **版权**必须在 `credit` 或 `ATTRIBUTION.md` 说明来源与许可；来源不明不得收录；
3. 一个曲目一条实体，`label.zh` 用作播放列表显示名；
4. 当前 5 条（流水、平沙落雁、阳关三叠、醉渔唱晚、酒狂）为 `kind='guqin'`，由 `lore_core.js` 注入引擎。

### 5.2 旁白讲解（Narration）

当前旁白由 `js/atlas_narrator.js` 用浏览器 Web Speech API **运行时合成**，稿子由「年份 + 纪年 + 地标 + 事件标题」现场拼出，**没有外置文本**。这带来两个限制：语音风格不可控、离线不可用。

要把旁白做成可提取、可校订的数据，按下列约定增补 `ontology/narration.jsonl`（`type: Audio, kind: 'narration'`，或独立扩展类型）：

| 字段 | 说明 |
|------|------|
| `scope` | `dynasty`（整朝导读）/ `milestone`（单事件）/ `era`（纪年播报） |
| `refId` | 指向 `Period` / `Event` / `Reign` 的 `id` |
| `text` | 朗读正文（口语化，控制单句 ≤ 40 字以便断句） |
| `ssml` | 选填，SSML 或停顿标记，供高品质语音引擎 |
| `durationSec` | 预计时长，供自动播放节奏对齐 |

播报规则（供引擎与提取共同遵守）：

1. 数值读法：公元前读「公元前 N 年」，纪年读「年号 + N 年」；
2. 事件按 `time.year` 顺序，同一 `refId` 只播一次；
3. 无 `narration.jsonl` 时回退到现场拼稿（现状），不报错。

> 语音数据属「呈现层」（L6），与内容实体不冲突：一条 `Audio` 不改动任何历史结论，只决定怎么发声。新增史书提取语音时，**先有文本与授权，再入音频**。

### 5.3 注音 `Pinyin`

`Pinyin.rows` 保存事件标题的读音切分（按朝代分组），供检索拼音匹配与朗读。提取要求：按事件在朝代内的**原始顺序**排列，一段一事件，不得乱序；改序须同步改 `Event` 顺序。

---

## 6. 入库与校验不变量

提取的数据必须满足以下不变量，否则引擎会静默丢数据：

1. **ID 唯一**：同库内 `id` 不得重复（`validate_ontology.js` 报错）。
2. **前缀一致**：总站 `ch_`，子站 `sj_/hs_/hhs_/sgz_`；类型段三字母（`per/pha/pol/psn/geo/evt/rei/jrn/cor/wrk/aud/pin/ret`）。
3. **时间合法**：整数年、无 0 年；`from ≤ to`。
4. **坐标在境内常识范围**：经度约 73–135、纬度约 3–54；越界转告警，须复核。
5. **引用存在**：`relations` 两端的 `id` 必须在本库或已登记子站中存在。
6. **关系谓词受控**：仅用 `belongsTo`、`occursIn`、`activeIn`、`inPeriod`、`capitalInDynasty`、`partOf`、`locatedIn`、`foughtAt`、`sourcedFrom`、`succeededBy`、`traveledBy`、`alliedWith`、`warWith`。
7. **史源完整**：`Event`/`Person` 的 `refs` 尽量填「书名 + 卷次」；缺史源仅告警不阻断，但必须可追溯。

校验：

```
node tools/validate_ontology.js            # 本体库
node tools/validate_ontology.js --layer ontology/layers/<id>.layer.json
```

---

## 7. 不属于本链路的三类资源

以下三类**不进本体库、不编译**，但舆图依赖它们，改动时需单独说明：

| 资源 | 文件 | 说明 |
|------|------|------|
| 底图与快照几何 | `js/atlas_boot.js`、`js/snapshots/*.js`、`geojson/` | 由 `Phase.snapshot` 键索引；VLQ 编码，勿手改 |
| 地形瓦片与音频文件 | `assets/terrain/**`、`assets/audio/**` | 静态素材；`assets/audio` 由 `Audio.mp3` 引用 |
| 功能模块 | `js/app.js`、`atlas_person.js`、`atlas_genealogy.js`、`atlas_narrator.js`、`atlas_search.js` 等 | 引擎与交互，只读数据、不改数据 |

**总图原则**：数据在 `ontology/`，渲染在 `js/`，素材在 `assets/`。要新增一类图上元素，顺序是：先加实体 → 再编译 → 若引擎还不认这种实体，才动 `js/`。

---

## 8. 从史书新增一批数据（简版）

1. 定底本 → 2. 按卷切篇 → 3. 抽实体并**当即写** `refs` 与原文句 → 4. 四类归并（同人多名/同名多人/同地多名/同名异地）→ 5. 立关系三元组 → 6. 校验 → 7. `build_layer.js` 出图层包 → 8. `build_dataset.js` 重编译上画。

详细抽取口径见 `AGENT-EXTRACTION-GUIDE.md`；跨站互指见 `SUBSTATION-GUIDE.md`。

---

## 9. 字段速查（编译口径）

| 本体字段 | 编译进 | 引擎变量 |
|---------|--------|---------|
| `Period`/`Phase`/`Place(settlement)`/`Event(milestone)` | `js/map_data.js` | `window.DYNASTY_DATA` |
| `Reign`/`Polity`/`Person`/`Place(pass)`/`Audio` | `js/lore_core.js` | `window.ATLAS_LORE_DATA`（前 7 键） |
| `Place(gazetteer/city)`/`Event(landmark)`/`Journey`/`Corridor` | `js/lore_detail.js` | `window.ATLAS_LORE_DATA`（后 9 键） |
| `Event.refs`/`Person.refs` | `js/milestone_sources.js` | `window.ATLAS_MILESTONE_SOURCES` / `ATLAS_PERSON_SOURCES` |
| `Pinyin` | `js/event_pinyin.js` | `window.ATLAS_EVENT_PINYIN` |
| 全部 | `js/atlas_dataset.js` | 上述合并（供工具/文档直取） |

> 本规范与本体库同属 **CC-BY-4.0**；所引史书文本须注明底本与出版方。疆域与政区为示意性近似，不作界址依据；地形晕渲据公开高程数据。
</content>
</invoke>
