<div align="center">

<img alt="Codex Film Studio 标志" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

[English](README.md) | **简体中文**

[![风格片库](https://img.shields.io/badge/风格片库-在线预览-ed9a7d)](https://leoguolabs.github.io/codex-film-studio/zh/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![代码许可](https://img.shields.io/badge/代码-MIT-blue)](LICENSE)
[![媒体许可](https://img.shields.io/badge/样片与剧照-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-插件与技能-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="在 X 关注 @LeoGuoLabs" width="176" height="28"></a>
</p>

<a href="https://leoguolabs.github.io/codex-film-studio/zh/">
  <img src="docs/readme/cover-zh.png" alt="Codex Film Studio — 69 种代码渲染视频风格库" width="100%">
</a>

[**▶ 在线浏览全部 69 种风格**](https://leoguolabs.github.io/codex-film-studio/zh/) · [**🎬 查看白板样片拆解**](https://leoguolabs.github.io/codex-film-studio/zh/cases/whiteboard-rebuild/) · [**🤝 贡献新风格**](CONTRIBUTING.md)

</div>

## 它是做什么的

直接对 Codex（或其他编程 Agent）说一句：「帮我用白板风格做一支 3 分钟短片，讲清楚滑轮为什么省力。」Agent 会自动挑好视觉风格，在仓库外新建一个干净的独立工程，写口播稿、用代码画画面做动画、配好人声与音乐音效、逐帧检查成片，最后把 **1080p MP4 成片**和**全套可编辑源码工程**一起交给你。

它**不是**黑盒文生视频大模型。短片里的每一帧画面、每一次运镜、每一句字幕和每一个音效点位，全都由代码在同一条时间轴上精确生成——文字清晰不糊、音画严格对齐，哪句台词或哪个镜头不满意，随时让 Agent 定点重改。

如果你手里已经有现成的实拍视频素材，也可以看看这两篇指南：[怎么按需求选剪辑软件](https://leoguolabs.github.io/codex-film-studio/zh/guides/choose-video-editing-software/)，或者[直接用 Codex 剪视频、加字幕和配乐](https://leoguolabs.github.io/codex-film-studio/zh/guides/how-to-edit-a-video-with-codex/)。

## 最近更新

> [!IMPORTANT]
> ### 🎬 69 种视觉风格与 Codex 插件一键打包
> 风格库现已收录 **69 种风格**——涵盖白板手绘、孔版印刷、宣纸水墨、80 年代赛璐璐、黑白漫画分格、暗夜发布会等，其中 **65 个风格自带可直接运行的制作包**，并支持一键打包安装为本地 Codex 插件。

- **新增多款风格与在线展映厅**：上线 [*胶片直刻*](https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh)（`scratch-film`）、[*银盐双重曝光*](https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh)（`double-exposure`）、[*暗夜软件发布*](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh)（`dark-keynote`）等风格，配套逐帧踩点拟音（Foley）与在线预览。
- **统一的工程操作命令**：生成的独立项目自带 `doctor`、`check`、`preview`、`build`、`verify` 和 `serve` 命令，环境自检、快速预览和成片验收一步到位。
- **透明的能力与复刻标注**：每种风格有没有内置渲染器、有没有公开样片、能不能拿到原片工程，都在[能力一览表](styles/README.md#capabilities--能力与网页)里写得明明白白。

## 安装

专为 **OpenAI Codex** 打磨，同样适用于支持本地文件与终端操作的编程 Agent（如 Claude Code、Factory Droid、Cursor 等）。

### 方式一：直接把链接发给 Agent（最省事）

不用自己敲命令，把下面这段话发给你的 Agent 就行：

```text
请把 https://github.com/leoguolabs/codex-film-studio.git 克隆到新文件夹，阅读 AGENTS.md 和 .agents/skills/codex-film/SKILL.md，然后根据我的需求制作短片。创建项目、配环境和跑命令都由你自动完成。
```

### 方式二：打包安装为 Codex 插件

在源码仓库根目录打包并安装插件，之后在任意工作区打开新的 Codex 对话都能直接调用：

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
python3 scripts/package_plugin.py --output ../film-studio-distribution
codex plugin marketplace add "$(cd ../film-studio-distribution/marketplace && pwd)"
codex plugin add codex-film-studio@visiontrail
```

依赖说明、插件升级与打包细节见 [docs/plugin.md](docs/plugin.md)。

### 方式三：手动克隆并软链 Skill

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
ln -s "$(pwd)/.agents/skills/codex-film" ~/.codex/skills/codex-film
```

## 怎么用

不需要记任何脚本参数，直接用大白话告诉 Agent 你想拍什么，创建工程、装依赖、渲染合成和抽帧检查全由它搞定。

| 你怎么说 | Agent 会做什么 |
|---|---|
| `用字幕新闻风格做一支 60 秒的闰日科普短片，配中文旁白和字幕。` | 在仓库外新建独立工程，写稿、生成画面、混音压制、逐帧检查，最后交付 MP4 和可修改源码 |
| `我想做一支讲明白疫苗原理的短片，帮我挑个合适的风格直接做出来。` | 从 69 种风格里挑选最契合选题的一种，说明理由，然后走完整个制作流程 |
| `用 50 年代平涂卡通（midcentury-cartoon）做一支 2 分钟的咖啡入门短片。` | 按该风格的色彩与表演规范绘制全新角色和场景，输出 1080p 成片和工程源码 |
| `开头节奏慢一点，旁白语气再自然点，顺便导出一版 9:16 竖屏。` | 在同一个项目里联动修改画面构图、配音时长、字幕位置和音效卡点 |
| `帮我原样复刻白板讲解（whiteboard）的官方样片。` | 自动拉取校验过的官方样片素材并重新渲染成片（如果某个风格的原始工程未公开，Agent 会实话实说，绝不拿新编内容糊弄） |

<details>
<summary><b>新片开拍通用提示词（点击展开复制）</b></summary>

```text
请用 [风格名称，例如 Mid-century Cartoon] 风格，面向 [目标观众] 制作一支关于 [主题] 的 [时长，例如 2 分钟] 短片，使用 [中文/英文] 配音和字幕。请你自动创建独立项目并配置环境，完成脚本、画面绘制、动画与混音；检查最终画面与音轨，修复穿帮或错位问题后，交付 1080p MP4 和可编辑工程目录。
```

</details>

## 风格库一览

<!-- capability-summary:start -->

**70 种风格** · 66 个可执行制作包，其中 1 个附完整可编辑样片工程（白板讲解）

<!-- capability-summary:end -->

你可以去[在线风格片库](https://leoguolabs.github.io/codex-film-studio/zh/)直接点播样片、按关键词检索风格，也可以查看[逐风格能力表](styles/README.md#capabilities--能力与网页)，了解每个风格包是否自带渲染器、公开样片及原工程文件。

<details>
<summary><b>展开查看全部 69 种风格图文目录</b></summary>

<br>

<!-- style-atlas:start -->

<table>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh"><img src="docs/readme/frames/whiteboard.jpg" alt="白板讲解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>01 / <code>whiteboard</code></sub>
<h3>白板讲解</h3>
<sub>Whiteboard Explainer</sub>
<p>一块持续保留内容的白板，用手写文字、移动马克笔和线条人物逐步解释想法。</p>
<p><b>已发布样片</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh#film"><img src="docs/readme/frames/art-collage.jpg" alt="艺术拼贴 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>02 / <code>art-collage</code></sub>
<h3>艺术拼贴</h3>
<sub>Art Collage</sub>
<p>纸张剪贴、错落字体与层叠构图，让信息通过进入、遮挡和替换形成关系。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh#film">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh"><img src="docs/readme/frames/midcentury-cartoon.jpg" alt="50 年代平涂卡通 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>03 / <code>midcentury-cartoon</code></sub>
<h3>50 年代平涂卡通</h3>
<sub>Mid-century Cartoon</sub>
<p>柔和套色、微微错位的墨线与停格姿态，配合清楚的教学表演和爵士节奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh"><img src="docs/readme/frames/satellite-briefing.jpg" alt="卫星影像／地理简报 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>04 / <code>satellite-briefing</code></sub>
<h3>卫星影像／地理简报</h3>
<sub>Satellite Briefing</sub>
<p>以地理镜头连接真实卫星影像，用克制的标注解释位置、尺度与空间关系。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh"><img src="docs/readme/frames/scifi-sitcom.jpg" alt="科幻情景喜剧卡通 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>05 / <code>scifi-sitcom</code></sub>
<h3>科幻情景喜剧卡通</h3>
<sub>Sci-Fi Sitcom Toon</sub>
<p>粗墨线、平涂阴影与反差表演，用反应镜头和空间变化组织喜剧节奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/microgame.jpg" alt="极速微游戏 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>06 / <code>microgame</code></sub>
<h3>极速微游戏</h3>
<sub>Microgame Frenzy</sub>
<p>命令、动作与结果构成的小关卡，用媒介切换、生命计数和加速节奏连接故事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/art-deco.jpg" alt="装饰艺术 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>07 / <code>art-deco</code></sub>
<h3>装饰艺术</h3>
<sub>Art Deco</sub>
<p>黑漆、渐变黄铜、切面人物与具有空间感的机械动效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/caption-news.jpg" alt="字幕新闻 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>08 / <code>caption-news</code></sub>
<h3>字幕新闻</h3>
<sub>Caption News</sub>
<p>大字号字幕、黄色重点、账本式图表与有节奏的入场动效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/line-chart-comedy.jpg" alt="动态折线图喜剧 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>09 / <code>line-chart-comedy</code></sub>
<h3>动态折线图喜剧</h3>
<sub>Animated Line Chart Comedy</sub>
<p>克制的图表界面，以生长折线、端点角色、事件卡片与漫画动作讲述数据变化。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/lidar-survey.jpg" alt="点云测绘 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>10 / <code>lidar-survey</code></sub>
<h3>点云测绘</h3>
<sub>LiDAR Survey</sub>
<p>以连续空间镜头串联测绘点云、树冠剥离、侧光地表与细线剖面，让数据逐层显现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening"><img src="styles/newsreel/showcase/preview.jpg" alt="复古新闻片 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>11 / <code>newsreel</code></sub>
<h3>复古新闻片</h3>
<sub>Newsreel</sub>
<p>档案影像、旋转头条、九张纸卡与旧时播音，让故事从放映室走来。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening"><img src="styles/exploded-teardown/showcase/preview.jpg" alt="爆炸拆解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>12 / <code>exploded-teardown</code></sub>
<h3>爆炸拆解</h3>
<sub>Exploded Teardown</sub>
<p>深色摄影棚中的物体，以错层展开、材质特写与精确工程标注，解释内部结构。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/halftone-dossier.jpg" alt="复古半调案卷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>13 / <code>halftone-dossier</code></sub>
<h3>复古半调案卷</h3>
<sub>Halftone Dossier</sub>
<p>暖色档案纸、专色网点、错版大字和实体印章，把故事编成一条证据链。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/prismatic-atlas.jpg" alt="棱彩图谱 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>14 / <code>prismatic-atlas</code></sub>
<h3>棱彩图谱</h3>
<sub>Prismatic Atlas</sub>
<p>以高饱和矢量世界、等距场景与清晰机制图，通过有意义的尺度变化解释科学。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening"><img src="styles/hologram-hud/showcase/preview.jpg" alt="科幻全息 HUD — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>15 / <code>hologram-hud</code></sub>
<h3>科幻全息 HUD</h3>
<sub>Sci-fi Hologram HUD</sub>
<p>发光线框、扫描平面、目标锁定与局部拆解，逐步揭示物体如何运作。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/luminous-worlds.jpg" alt="明彩世界 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>16 / <code>luminous-worlds</code></sub>
<h3>明彩世界</h3>
<sub>Luminous Worlds</sub>
<p>分层插画世界、清晰角色动作与明亮机制图，配套按视觉功能逐帧比对的工具。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/vivid-science.jpg" alt="鲜彩科学动画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>17 / <code>vivid-science</code></sub>
<h3>鲜彩科学动画</h3>
<sub>Vivid Science</sub>
<p>鲜明的矢量角色、饱和色彩世界与跨尺度科学叙事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ukiyoe.jpg" alt="浮世绘木版画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>18 / <code>ukiyoe</code></sub>
<h3>浮世绘木版画</h3>
<sub>Ukiyo-e Woodblock</sub>
<p>以木纹、套色、纸纤维和横向手卷绘制的新故事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/impasto.jpg" alt="厚涂油画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>19 / <code>impasto</code></sub>
<h3>厚涂油画</h3>
<sub>Impasto Oil Painting</sub>
<p>侧光照亮厚厚的画刀痕迹，一抹颜色随着人物的动作穿过画面。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/colored-pencil.jpg" alt="彩铅科普插画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>20 / <code>colored-pencil</code></sub>
<h3>彩铅科普插画</h3>
<sub>Colored-Pencil Science Illustration</sub>
<p>沿着溪流钻进石灰岩，再跟着松籽落回林地。两部自然短片把纸纹、彩铅与剖面画在一起。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh"><img src="docs/readme/frames/workbench-clay.jpg" alt="工作台黏土定格 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>21 / <code>workbench-clay</code></sub>
<h3>工作台黏土定格</h3>
<sub>Workbench Clay</sub>
<p>两个黏土偶共用一张微缩木柜台。一声轻响、一次触碰、半拍反应，就能讲完一个笑话。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh"><img src="docs/readme/frames/marker-paper.jpg" alt="马克笔白纸速写 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>22 / <code>marker-paper</code></sub>
<h3>马克笔白纸速写</h3>
<sub>Marker on Paper</sub>
<p>两张披萨、一卷胶带，都是关于面积的问题。黑笔勾轮廓，蓝笔量尺寸，红笔圈答案。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ipad-sketch.jpg" alt="平板速写讲解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>23 / <code>ipad-sketch</code></sub>
<h3>平板速写讲解</h3>
<sub>Tablet Sketch Explainer</sub>
<p>笔尖先落下带纸纹的铅笔线，再铺上略微错位的色块。镜头在同一张画纸上平移、转动，最后展开全页。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/city-symphony.jpg" alt="城市交响曲 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>24 / <code>city-symphony</code></sub>
<h3>城市交响曲</h3>
<sub>City Symphony</sub>
<p>用原创配乐衔接实拍街道、流动灯光和档案胶片，拍一座城市的肖像。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ink-wash.jpg" alt="宣纸写意水墨 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>25 / <code>ink-wash</code></sub>
<h3>宣纸写意水墨</h3>
<sub>Xuan Ink Wash</sub>
<p>苍鹭啄向水中月，狐狸跃起够秋柿。滚动宣纸手卷，逐帧展开这两笔。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh"><img src="docs/readme/frames/papercut-red.jpg" alt="朱红窗花剪纸 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>26 / <code>papercut-red</code></sub>
<h3>朱红窗花剪纸</h3>
<sub>Vermilion Paper Cut</sub>
<p>让滚轮带动剪刀、展开纸鸢、点亮一扇窗，再看两部朱红窗花剪纸短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh"><img src="docs/readme/frames/paper-lantern.jpg" alt="纸雕灯影 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>27 / <code>paper-lantern</code></sub>
<h3>纸雕灯影</h3>
<sub>Paper Lightbox</sub>
<p>滚动穿过透光的纸雕雾港，转动机械鸟，再看两部灯箱夜话。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh"><img src="docs/readme/frames/popup-storybook.jpg" alt="纸艺立体书 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>28 / <code>popup-storybook</code></sub>
<h3>纸艺立体书</h3>
<sub>Pop-Up Storybook</sub>
<p>滚动翻开水彩纸景，看一封蓝信抵达灯塔，一艘纽扣船渡过积水。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh"><img src="docs/readme/frames/line-cutaway.jpg" alt="线稿剖面 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>29 / <code>line-cutaway</code></sub>
<h3>线稿剖面</h3>
<sub>Line Cutaway</sub>
<p>随滚轮打开动圈麦克风，再看两部用石墨线条与铜色剖面讲述机械运动的短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/sketchnote.jpg" alt="视觉笔记 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>30 / <code>sketchnote</code></sub>
<h3>视觉笔记</h3>
<sub>Sketchnote</sub>
<p>跟着一束烛光穿过针孔，再剖开一粒爆米花。两部短片各自从一个小线索，画成一整张视觉笔记。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/woodcut.jpg" alt="木刻版画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>31 / <code>woodcut</code></sub>
<h3>木刻版画</h3>
<sub>Woodcut on Laid Paper</sub>
<p>揭起印张，看海岬、铜色灯火和山口的羊铃依次显影，再放映两部原创木刻短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/risograph.jpg" alt="孔版套色印刷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>32 / <code>risograph</code></sub>
<h3>孔版套色印刷</h3>
<sub>Risograph Print</sub>
<p>女孩伸手去够木马旁的铜环，麻雀按铃叫醒夜班猫。滚动叠印三色海报，再看两部英文短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh"><img src="docs/readme/frames/scale-zoom.jpg" alt="扁平尺度漫游 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>33 / <code>scale-zoom</code></sub>
<h3>扁平尺度漫游</h3>
<sub>Scale Zoom</sub>
<p>滚动穿过土星环，钻进冰粒看一个水分子。再跟着一只虎斑猫，看看一次舔毛如何把唾液送进毛根。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh"><img src="docs/readme/frames/vintage-collage.jpg" alt="复古版画拼贴 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>34 / <code>vintage-collage</code></sub>
<h3>复古版画拼贴</h3>
<sub>Vintage Engraving Collage</sub>
<p>用滚轮从书页上揭起一枚鹦鹉螺，翻看壳腔，再让别针穿布入扣。珍奇柜里收藏着四部由撕边色纸、老版画和室内乐做成的短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh"><img src="docs/readme/frames/bauhaus-shapes.jpg" alt="包豪斯几何 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>35 / <code>bauhaus-shapes</code></sub>
<h3>包豪斯几何</h3>
<sub>Bauhaus Shapes</sub>
<p>滚动圆轮画出摆线，再把四块三角形拼成两个正方形。看两部几何短片，听它们的配乐与动作音效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh"><img src="docs/readme/frames/shadow-puppet.jpg" alt="灯下皮影 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>36 / <code>shadow-puppet</code></sub>
<h3>灯下皮影</h3>
<sub>Shadow Puppetry</sub>
<p>提杆抽出卡住水车的柳枝，绕到灯幕后看一双手如何操影，再随一只飞蛾来到渡口的铜钟前。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh">进入影窗，提杆入戏</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#light"><img src="docs/readme/frames/stained-glass.jpg" alt="彩色玻璃窗 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>37 / <code>stained-glass</code></sub>
<h3>彩色玻璃窗</h3>
<sub>Stained Glass</sub>
<p>滚动，让光从银月移到铜羽，再落上石板。走进两则彩窗寓言，试听为它们创作的 Gemini 配乐。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#light">滚动，让光穿过彩窗</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover"><img src="docs/readme/frames/pop-art.jpg" alt="波普丝网印刷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>38 / <code>pop-art</code></sub>
<h3>波普丝网印刷</h3>
<sub>Pop Art</sub>
<p>转动滚轮，让玉米粒爆开、骨牌倒下，再看两部用四色油墨印成的英文短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey"><img src="docs/readme/frames/pictogram-motion.jpg" alt="象形运动图形 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>39 / <code>pictogram-motion</code></sub>
<h3>象形运动图形</h3>
<sub>Pictogram Motion</sub>
<p>投一封装着生日蛋糕的信，再从拉链齿间抽出围巾。随滚轮走过四幅活动图形，观看两部英语短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey">滚动两张电影海报</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh"><img src="docs/readme/frames/silhouette-rhythm.jpg" alt="剪影律动 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>40 / <code>silhouette-rhythm</code></sub>
<h3>剪影律动</h3>
<sub>Silhouette Rhythm</sub>
<p>随一支船桨划开夕阳的倒影，沿水纹看水黾托起种子。滚动水面、观看两部英文短片，并单听配乐与拟音。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh">进入滚动水面</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/visual-investigation.jpg" alt="视觉调查 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>41 / <code>visual-investigation</code></sub>
<h3>视觉调查</h3>
<sub>Visual Investigation</sub>
<p>从火星上的一道影子到太阳面前的黑点，用照片、时钟和原始记录核对两次观测。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh">滚动查看影像证据</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/molecular-stage.jpg" alt="分子剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>42 / <code>molecular-stage</code></sub>
<h3>分子剧场</h3>
<sub>Molecular Stage</sub>
<p>转动蛋白质双环，合上绿色小盖，再切开腔壁看里面的蛋白链。可观看英文短片《折叠室》，也可单听原声配乐。</p>
<p><b>材质工具包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh">滚动进入分子剧场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/telestrator.jpg" alt="体育战术板 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>43 / <code>telestrator</code></sub>
<h3>体育战术板</h3>
<sub>Sports Telestrator</sub>
<p>逐帧回看德约科维奇的正手和瓦伦西亚的点球，用场边录像、球路和回放时钟看清动作。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh">滚动拆解正手</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/one-bit-inquiry.jpg" alt="双色探案 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>44 / <code>one-bit-inquiry</code></sub>
<h3>双色探案</h3>
<sub>One-Bit Inquiry</sub>
<p>黑岭的正午信号球悬在高处。穿过双色山站，走到制动轮前的值守员身旁，再翻开案卷，查明那一分钟发生了什么。</p>
<p><b>创作起步包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh">走进黑岭调查现场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/urban-sketch.jpg" alt="城市速写 · 钢笔淡彩 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>45 / <code>urban-sketch</code></sub>
<h3>城市速写 · 钢笔淡彩</h3>
<sub>Urban Sketch · Pen and Wash</sub>
<p>滚动鼠标，跟着缆绳掠过钟楼。翻到第二页，让一篮热面包升到蓝色百叶窗前，再动手给街角的钢笔线稿铺一层水彩。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh">从码头翻到蓝门前</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/score-track.jpg" alt="乐谱轨道 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>46 / <code>score-track</code></sub>
<h3>乐谱轨道</h3>
<sub>Score Track</sub>
<p>镇上的钟就要敲响正午。滚动乐谱，让钟表匠踏着莫扎特的旋律滑下山坡，再逐帧拨动刃尖与音符相遇的瞬间。</p>
<p><b>创作起步包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh">沿乐谱滑行</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/watercolor.jpg" alt="水彩田野手记 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>47 / <code>watercolor</code></sub>
<h3>水彩田野手记</h3>
<sub>Watercolor Field Journal</sub>
<p>用滚轮横穿一座沙洲岛，再放慢一滴雨弹起孢子包的瞬间。在干笔水彩里看两则自然史故事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh">展开水彩田野手记</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/illuminated-folktale.jpg" alt="彩饰手抄本动画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>48 / <code>illuminated-folktale</code></sub>
<h3>彩饰手抄本动画</h3>
<sub>Illuminated Folktale</sub>
<p>女孩替一只白鹭解开脚上的旧钟绳。浓雾吞没海港时，她又握住了那根绳。沿着彩饰手抄本般的海岸，听钟声怎样穿过雾。</p>
<p><b>创作起步包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh">走进画中海岸</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/silkscreen-poster.jpg" alt="丝印旅行海报 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>49 / <code>silkscreen-poster</code></sub>
<h3>丝印旅行海报</h3>
<sub>Silkscreen Travel Poster</sub>
<p>滚轮拉过四层油墨，盐田海报逐色换成运河，再让窄船沿船闸砖墙升高八英尺。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh">走进《盐与水》丝印展</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/gilded-miniature.jpg" alt="金箔彩绘 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>50 / <code>gilded-miniature</code></sub>
<h3>金箔彩绘</h3>
<sub>Gilded Miniature</sub>
<p>一道光掠过彩绘山水，逐块照亮带錾点的金箔。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh">沿金箔移光</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/spy-titles.jpg" alt="剪纸谍影片头 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>51 / <code>spy-titles</code></sub>
<h3>剪纸谍影片头</h3>
<sub>Cut-Paper Spy Titles</sub>
<p>舞台监督追着丢失的节拍穿过署名。滚动鼠标，跟随缺角音叉穿过乐池、嵌进片名；点纸条就能看正片里的这一幕。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh">进入滚轮剪纸剧场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/stick-explainer.jpg" alt="火柴人讲解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>52 / <code>stick-explainer</code></sub>
<h3>火柴人讲解</h3>
<sub>Stick-figure Explainer</sub>
<p>沿着一排相握的手追踪红色信号，再跟着脚边的空位往相反方向走。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh">进入《手与手之间》</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/copperplate.jpg" alt="铜版博物图谱 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>53 / <code>copperplate</code></sub>
<h3>铜版博物图谱</h3>
<sub>Copperplate Studies</sub>
<p>在两部手工敷色的铜版短片里，沿扇贝的壳肋追到壳缘，再跟着槭果的翅脉找到种室。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh">进入铜版博物图谱</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/isometric-route.jpg" alt="等距路线图 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>54 / <code>isometric-route</code></sub>
<h3>等距路线图</h3>
<sub>Isometric Route Atlas</sub>
<p>跟着一枚红邮票搭邮车、渡海，再跟着一颗红纹弹珠穿过机械花园。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh">进入海岛邮路</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/precise-mechanism.jpg" alt="分色机械图谱 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>55 / <code>precise-mechanism</code></sub>
<h3>分色机械图谱</h3>
<sub>Mechanism Atlas</sub>
<p>转动胶片输送装置，再听一只八音盒。两部剖面短片都追到了拨销松开的那一瞬间。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh">转动手柄</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/iso-infographic.jpg" alt="等距信息图 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>56 / <code>iso-infographic</code></sub>
<h3>等距信息图</h3>
<sub>Isometric Infographic</sub>
<p>在《水的手艺》里，滚动让窄船升高两米，再翻动造纸人的纸帘。两部等距短片带你走进船闸和纸坊。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh">进入《水的手艺》</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/blueprint.jpg" alt="蓝晒制图室 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>57 / <code>blueprint</code></sub>
<h3>蓝晒制图室</h3>
<sub>Cyanotype Drawing Office</sub>
<p>让纸船沿潮线浮起，再将藏书票转向侧光，看飞蛾的翅脉从蓝纸上浮现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh">翻开蓝晒图，浮起纸船，显出翅脉</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/pen-plotter.jpg" alt="灯下绘图仪 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>58 / <code>pen-plotter</code></sub>
<h3>灯下绘图仪</h3>
<sub>Lamplit Plotter</sub>
<p>在《两道水波之间》和《第七圈》里，跟着红笔看水波相消、齿轮花合拢。进入试听区，还能分别听到两部片的配乐和笔尖擦过纸面的声音。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh">循着红线，进入绘图台</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/assembly-line-diagram.jpg" alt="剖面工厂剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>59 / <code>assembly-line-diagram</code></sub>
<h3>剖面工厂剧场</h3>
<sub>Factory Cutaway Theatre</sub>
<p>在《发条乐团》里拧动八音盒钥匙，再跟着《铅笔工厂》的一支铅笔，经过滚刀，画出第一道线。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh">拧动发条，观看工厂双片</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/rubber-hose.jpg" alt="橡皮管动画小剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>60 / <code>rubber-hose</code></sub>
<h3>橡皮管动画小剧场</h3>
<sub>Rubber Hose Matinee</sub>
<p>滚动放映两部摇摆乐黑白卡通。在《当心那颗点！》里追圆点，到《汽水小夜曲》的柜台前听合奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh">滚动放映橡皮管双片连映</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/foldout-manual.jpg" alt="折页装配说明书 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>61 / <code>foldout-manual</code></sub>
<h3>折页装配说明书</h3>
<sub>Foldout Manual</sub>
<p>用滚轮装起街角书柜，再看两部英文短片，寻找最后由人亲手送到的那一件。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh">展开折页，滚动装配</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel"><img src="docs/readme/frames/manga-panels.jpg" alt="黑白漫画分格 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>62 / <code>manga-panels</code></sub>
<h3>黑白漫画分格</h3>
<sub>Moving Manga Panels</sub>
<p>以黑白网点、朱红道具和踩拍展开的分格演出一个动作。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh">翻开《格间一瞬》</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/night-shift-cels.jpg" alt="夜班赛璐璐 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>63 / <code>night-shift-cels</code></sub>
<h3>夜班赛璐璐</h3>
<sub>Night Shift Cels</sub>
<p>喷绘夜景、双色人物与透射光，经显像管呈现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh">进入夜港</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/comic-history.jpg" alt="铜钉地图漫画剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>64 / <code>comic-history</code></sub>
<h3>铜钉地图漫画剧场</h3>
<sub>Brass-Pin Atlas Theatre</sub>
<p>铜钉纸偶在印刷地图上演出，镜头穿越同一页漫画。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh">进入漫画剧场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>65 / <code>countdown</code></sub>
<h3>实时倒计时分屏</h3>
<sub>Live Countdown Split-screen</sub>
<p>同一事件的多个视角共用时钟，在零点合为一幅实拍画面。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>66 / <code>pixel-rpg</code></sub>
<h3>像素卡带剧场</h3>
<sub>Cartridge Theatre</sub>
<p>用像素角色、对话框、色阶变化和芯片音乐讲述可玩的故事。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/dark-keynote.jpg" alt="暗夜软件发布 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>67 / <code>dark-keynote</code></sub>
<h3>暗夜软件发布</h3>
<sub>Midnight Keynote</sub>
<p>在近黑舞台上用游光、网格吸附和数字特写讲述软件发布。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh">进入滚动星空展厅</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh"><img src="docs/readme/frames/scratch-film.jpg" alt="胶片直刻 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>68 / <code>scratch-film</code></sub>
<h3>胶片直刻</h3>
<sub>Emulsion Needle</sub>
<p>滚动一段直刻胶片，看水蝙蝠的蓝色回声掠过池面，再跟着琥珀色的枫树翅果旋转落下。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh">进入胶片直刻体验</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh"><img src="docs/readme/frames/double-exposure.jpg" alt="银盐双重曝光 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>69 / <code>double-exposure</code></sub>
<h3>银盐双重曝光</h3>
<sub>Silver Window Double Exposure</sub>
<p>摄影底片在移动的剪影中显影。观看两部英文短片，试听配乐和实录音效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh">进入银盐之窗 · 滚动显影</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>70 / <code>neon-tubes</code></sub>
<h3>雨街霓虹</h3>
<sub>Rainlit Glass</sub>
<p>雨夜街面映出分路点亮的玻璃灯管与招牌角色。</p>
<p><b>材质工具包</b> · 尚无样片</p>
</td>
</tr>
</table>

<!-- style-atlas:end -->

</details>

## 你会拿到什么

每次做片，Agent 都会在仓库外部新建一个互不干扰的工程目录（默认放在 `../codex-film-studio-projects/<项目名>`），既不会弄脏风格库，也方便你随时单独备份或二改。

| 交付内容 | 说明 |
|---|---|
| **高清成片** | `MP4`（1080p H.264），配好人声旁白、内嵌字幕、背景音乐与动作音效 |
| **独立字幕文件** | 与画面帧率严格同步的 `VTT` / `SRT` 字幕文件 |
| **可编辑源码工程** | 包含时间轴配置 `content/production.json`、场景绘制代码 `src/scene.mjs`、字体与分轨音频 |
| **开箱即用的工程命令** | 内置 `npm run doctor`（查环境）、`check`、`preview`（快速渲小样）、`build`、`verify`、`serve` |
| **质检与审片工具** | 抽帧脚本、缩略图联系表、角色脸部一致性比对，以及成片完整解码校验 |

## 环境要求

| 工具 | 用途 |
|---|---|
| **macOS 或 Linux**（Windows 请用 WSL2） | 运行构建脚本、浏览器/Canvas 渲染及语音工具 |
| **Python 3.11+**（含 `venv` 与 `pip`） | 创建工程、调度构建流水线、语音合成辅助与成片校验 |
| **Node.js 22+**（推荐 24）与 `npm` | 运行各风格的 Canvas / Three.js 画面渲染器 |
| **FFmpeg 与 FFprobe** | 音轨混音、BT.709 色彩准确压制、抽帧质检与解码验证 |

配音方面，既可以直接导入你录好的 WAV 人声，也可以连接本地/自建的 Chatterbox 语音服务，或者使用内置的可选联网 Edge TTS 工具。

<details>
<summary><b>手动运行参考：在本地重现白板讲解样片</b></summary>

平时这些命令都由 Agent 自动代劳；如果你想自己动手体验，也可以在仓库根目录跑一遍官方白板样片：

```bash
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 先渲一段 8 秒画面小样，再完整合成含配音、配乐和马克笔音效的 3 分钟成片
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

浏览器打开 `http://127.0.0.1:8246/` 即可预览，完整成片输出在 `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`。（如果想连长版样片一起跑，给 `fetch_demo.py` 传 `--edition all`，构建时加 `--edition long` 即可。）

</details>

<details>
<summary><b>仓库目录结构与贡献指南</b></summary>

```text
codex-film-studio/
├── AGENTS.md                # 给编程 Agent 看的核心工作守则
├── DIRECTOR.md              # 叙事节奏、镜头设计与导演方法论
├── TECHNIQUE.md             # 渲染管线、时间轴同步与技术规范
├── styles.json              # 全部 69 种风格的注册表与能力清单
├── styles/<id>/             # 各风格的独立目录（含 STYLE.md、空白模板 starter/、展示页 showcase/）
├── methods/                 # 跨风格通用方法（配音、拟音、连续性检查、多画幅、样片复现等）
├── runtime/                 # 通用构建器、混音压制、字幕生成与校验运行时
├── scripts/                 # 创建新片（new_film.py）、插件打包、目录同步与自动化测试
├── catalog/                 # 在线片库门户与风格检索前端资源
└── .agents/skills/          # Agent 技能入口（codex-film 主技能及单风格独立技能）
```

欢迎往库里贡献新风格！请把可复用的视觉规则、空白工程模板和通用工具放进 `styles/<id>/`，在 `styles.json` 注册后运行 `python3 scripts/update_style_index.py` 同步中英文目录。具体某支片子的文案、人物肖像和成片文件请留在外部工程，不要提交进风格库。详见 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [展示页部署说明](docs/pages.md)。

</details>

## 音频、素材与样片复刻说明

- **轻量级 Git 仓库**：Git 里只放源码、开源字体和轻量乐器采样；体积较大的样片视频、配音 WAV 和时间轴数据放在带 SHA-256 校验的 GitHub Release 中，克隆仓库不会拉取大体积视频。
- **实事求是的样片复刻**：一模一样地复刻某支样片，前提是有它的原始分镜代码和输入素材。白板讲解样片可直接通过 `scripts/fetch_demo.py` 拉取公开素材重建；其他风格则需要对应的外部源工程包（`--replay-bundle`）。详见[复现说明](methods/reproduction.md#portable-archives-and-acquisition)。
- **真实人物肖像**：风格库不内置任何真人的脸部资产。如果新片里要画特定真实人物，请在你的外部工程里单独提供人物参考图。

## 开源许可与致谢

- **代码、文档与网页版式**：[MIT 许可证](LICENSE)
- **原创样片与影片剧照**：[CC BY 4.0 许可证](MEDIA-LICENSE.md)
- **第三方素材**：随附字体、乐器采样、历史档案影像及卫星底图保留各自原有的许可证与署名要求，详见[剧照素材来源](docs/readme/README.md#frame-sources)、[白板样片署名](styles/whiteboard/studio/CREDITS.md)与 [README 插图说明](docs/readme/README.md)。

本项目由 **[LeoGuoLabs](https://x.com/LeoGuoLabs)** 使用 OpenAI Codex 构建。视觉风格库的组织形式受到 [@lemomo_ai](https://x.com/lemomo_ai) 的 **[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)** 启发，特此致谢。

## Star 趋势

<a href="https://www.star-history.com/#leoguolabs/codex-film-studio&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
  </picture>
</a>
