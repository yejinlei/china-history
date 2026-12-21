# 来源、署名与授权（ATTRIBUTION）

本站《中国通史本体论》由两部分组成，授权与来源各自如下。

## 一、时空舆图（照搬自开源项目「江山时序」）

以下文件来自 **江山时序 · Chronicles of the Realm**（上游仓库 `DeanChensj/jiangshan-map`，作者 Dean Chen，许可证 **GPL-3.0**，官方网站 https://deanchen.me/jiangshan-map/ ），按 GPL-3.0 条件再发布：

- `map.html`：上游 `index.html`，仅做改写——移除其防搬运防护脚本，品牌名与标题改为本站名称，站内外链改指本仓库，并保留其数据源声明；
- `css/style.css`：原样照搬；
- `js/*.js`（含 `js/snapshots/*.js`）：原样照搬；
- `assets/terrain/**`（地形晕渲瓦片）、`assets/terrain_relief*.webp`、`assets/icons/**`、`assets/favicon.svg`、`assets/og_preview.png`、`assets/audio/**`：原样照搬；
- `manifest.webmanifest`：由上游同名文件改名改写。

上述部分整体以 **GPL-3.0** 授权。若你再次分发，须保留上游署名并同样以 GPL-3.0 提供；上游完整源码与许可证见 https://github.com/DeanChensj/jiangshan-map 。

## 二、本站自建部分

以下为本站原创内容，与上游无关：

- `index.html`（门厅）、`sites.html`（文献目录）；
- `css/tongshi.css`（站点外壳样式；其中颜色令牌与字体栈参照上游视觉体系，其余样式自写）；
- `js/tongshi.js`（页面渲染）；
- `data/timeline.json`（通史分期）、`data/sites.json`（子站注册表与书目）；
- `topics/about.html`、`topics/about-en.html`（关于本站 · 玩法指南与数据来源声明）；
- `ATTRIBUTION.md`、`README.md`、`LICENSE`。

## 三、数据与字体来源

- 疆域轮廓与地形晕渲：源自「江山时序」，其晕渲据 SRTM 与 GMTED2010 公开高程数据；疆域为示意性近似，非精确测绘边界，不得作界址依据。
- 字体：Noto Serif SC、Noto Sans SC、Ma Shan Zheng，经 Google Fonts 分发，均为 SIL Open Font License。
- 二十四史书目与全文入口：指向本账号 `yejinlei/china-history` 仓库内逐部页面。
