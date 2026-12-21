# 历史地图数据来源与许可

本站「时空」一层的矢量数据取自开源项目 **江山时序 Jiangshan Atlas**
（<https://github.com/DeanChensj/jiangshan-map>），由 `research/build_geo_layers.py`
统一做 Douglas-Peucker 几何简化（容差 0.008°，约 800 米）后存放于本目录。

## 收录图层

| 图层 | 路径 | 来源 | 许可 |
| :-- | :-- | :-- | :-- |
| 历朝疆域快照（政权疆域 polity + 一级政区 region） | `snapshots/*.geojson` | 江山时序自绘 | GPL-3.0 |
| 长城 · 运河 · 道路 · 海路 | `corridors.geojson` | 江山时序自绘 | GPL-3.0 |
| 历代聚落 | `settlements.geojson` | 江山时序自绘 | GPL-3.0 |
| 编年大事 | `milestones.geojson` | 江山时序自绘 | GPL-3.0 |
| 周边政权 | `neighbors.geojson` | 公有领域（现代周边国家参考） | 公有领域 |
| 现代河湖水系 | `modern/rivers.geojson`、`modern/lakes.geojson`、`modern/hydro_labels.geojson` | 公有领域 | 公有领域 |
| 现代省级边界 | `base/provinces.geojson` | 阿里 DataV GeoAtlas | 以 DataV 条款为准 |

## 未收录

- **郡 / 州 / 府级边界**：江山时序该图层源自 **CHGIS V6** 与 **Robert M. Hartwell China Historical GIS**，
  不适用 GPL-3.0，仅限学术、非商业用途且不得再分发，**本站不予收录、不作转载**。
  确需使用者请至 Harvard Dataverse 的 CHGIS 官方渠道按其条款获取，引用格式：
  *CHGIS, Version: 6. © Fairbank Center for Chinese Studies of Harvard University and the
  Center for Historical Geographical Studies at Fudan University, 2016.*

## 使用说明

- 疆域与政区边界均为**示意性近似**，并非测绘成果，不得作为精确或权威依据引用。
- 复用本站政权疆域图层时，请注明「江山时序 Jiangshan Atlas」并附仓库地址。
- 数据覆盖公元前 403 年（三家分晋）至 1948 年；《史记》所记五帝、夏、商、西周（前 403 年以前）
  不在其范围内，该段仅以站内 `data/json/places.json` 点位与史籍校订呈现，无疆域快照。

## 渲染与后处理记录

- `map.html`（时空舆图）一页提供两种视图：手绘舆图在 canvas 上按 **Albers 等积圆锥投影**
  （中央经线 105°E，标准纬线 25°N / 47°N）绘制；交互舆图由 Leaflet 以 WGS84 经纬度直投，
  支持缩放平移。两视图共用同一时间轴、政权分色图例与「时代分布」「地名规范化」两张数据表。
- 索引 `index.json` 按朝代归并阶段，提供每个快照的年份区间与文件路径，供按年按需加载。
- `s_donghan_e1`、`s_donghan_e2` 两条快照原始数据未标年份与说明，已据同阶段相邻快照推定标注。
- 坐标精度：源数据小数点后最多 4 位，本次统一简化至 0.008° 容差后再落盘。
