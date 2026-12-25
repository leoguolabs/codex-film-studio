<div align="center">

<img alt="Codex Film Studio 标志" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

[English](README.md) | **简体中文** | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [हिन्दी](README.hi.md)

[![风格片库](https://img.shields.io/badge/风格片库-在线预览-ed9a7d)](https://leoguolabs.github.io/codex-film-studio/zh/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![代码许可](https://img.shields.io/badge/代码-MIT-blue)](LICENSE)
[![媒体许可](https://img.shields.io/badge/样片与剧照-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-插件与技能-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="在 X 关注 @LeoGuoLabs" width="176" height="28"></a>
</p>

https://github.com/user-attachments/assets/3e571b04-66d6-43c2-8622-48ee5f4e01ee

<p>
  <strong>《句号》（The Full Stop）</strong> — <em>一个句号，76 种画风。</em>（108 秒代码渲染宣传片，一口气走过全部 76 种视觉风格）<br>
  <a href="https://leoguolabs.github.io/codex-film-studio/zh/#premiere"><strong>▶ 在线观看 1080p 首映（支持五语字幕）</strong></a> · <a href="https://github.com/leoguolabs/codex-film-studio/releases/download/finished-style-films-v1/full-stop-1080p-80addfa028b5.mp4">下载 1080p MP4</a>
</p>

[**按类别浏览风格**](#风格库一览) · [**▶ 打开在线风格片库**](https://leoguolabs.github.io/codex-film-studio/zh/) · [**🎬 查看白板样片拆解**](https://leoguolabs.github.io/codex-film-studio/zh/cases/whiteboard-rebuild/) · [**🤝 贡献新风格**](CONTRIBUTING.md)

</div>

## 它是做什么的

直接对 Codex（或其他编程 Agent）说一句：「帮我用白板风格做一支 3 分钟短片，讲清楚滑轮为什么省力。」Agent 会自动挑好视觉风格，在仓库外新建一个干净的独立工程，写口播稿、用代码画画面做动画、配好人声与音乐音效、逐帧检查成片，最后把 **1080p MP4 成片**和**全套可编辑源码工程**一起交给你。

它**不是**黑盒文生视频大模型。短片里的每一帧画面、每一次运镜、每一句字幕和每一个音效点位，全都由代码在同一条时间轴上精确生成——文字清晰不糊、音画严格对齐，哪句台词或哪个镜头不满意，随时让 Agent 定点重改。

如果你手里已经有现成的实拍视频素材，也可以看看这两篇指南：[怎么按需求选剪辑软件](https://leoguolabs.github.io/codex-film-studio/zh/guides/choose-video-editing-software/)，或者[直接用 Codex 剪视频、加字幕和配乐](https://leoguolabs.github.io/codex-film-studio/zh/guides/how-to-edit-a-video-with-codex/)。

## 最近更新

> [!IMPORTANT]
> ### 🎬 视觉风格与 Codex 插件一键打包
> 在[风格目录](#风格库一览)里可以找到白板手绘、孔版印刷、赛璐璐动画等制作包。风格库支持一键打包为本地 Codex 插件。

- **宣传片首映：[*《句号》（The Full Stop）*](https://leoguolabs.github.io/codex-film-studio/zh/#premiere)** · 一个小红句号提早走进银幕，在 108 秒内一口气穿越全部 76 种视觉风格；可直接在上方播放中文字幕版，或前往[在线首映页](https://leoguolabs.github.io/codex-film-studio/zh/#premiere)观看 1080p 五语字幕完整版。
- 进入[**像素桌面剧场**](https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh)，用滚轮帮飞蛾推齐字幕、跟甲虫折一本海岸小志，再看两部正片。
- 进入[**日光纸卡接力**](https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh)，用滚轮送小书去取书格，再看两只甲虫接手售票台。
- 在[**荧光示波器**](https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh)里用滚轮画出一条直径，再看两部关于小轮与拍频的英文短片。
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

### 方式二：安装 Codex 插件

从 GitHub 安装包含 76 种风格的插件，然后在工作区打开新的 Codex 对话。

```bash
codex plugin marketplace add leoguolabs/codex-film-studio --ref plugin-v0.4.4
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
| `我想做一支讲明白疫苗原理的短片，帮我挑个合适的风格直接做出来。` | 从风格库里挑选适合选题的风格，说明理由，再完成影片制作 |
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

**76 种风格** · 72 个可执行制作包，其中 1 个附完整可编辑样片工程（白板讲解）

<!-- capability-summary:end -->

从下方导航跳到对应类别，浏览各风格的循环动图。点击动图可打开风格页或风格说明，点击**播放样片**可观看已公开的完整影片。渲染器和原工程的可用情况见[逐风格能力表](styles/README.md#capabilities--能力与网页)。

<!-- style-atlas:start -->

[剪辑与纪实](#剪辑与纪实) · [绘画与插画](#绘画与插画) · [速写与板书](#速写与板书) · [传统手工艺](#传统手工艺) · [版画与拼贴](#版画与拼贴) · [动态图形与字体](#动态图形与字体) · [工程图解](#工程图解) · [卡通与漫画](#卡通与漫画) · [游戏画风](#游戏画风) · [胶片与光学效果](#胶片与光学效果) · [屏幕与界面](#屏幕与界面) · [微缩模型与纸艺舞台](#微缩模型与纸艺舞台) · [科学成像与测绘](#科学成像与测绘) · [数据与地图](#数据与地图)

### 剪辑与纪实

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/caption-news.gif" alt="字幕新闻 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh"><strong>字幕新闻</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/newsreel.gif" alt="复古新闻片 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh"><strong>复古新闻片</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh"><img src="docs/readme/motion/countdown.gif" alt="实时倒计时分屏 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh"><strong>实时倒计时分屏</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/city-symphony.gif" alt="城市交响曲 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh"><strong>城市交响曲</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/visual-investigation.gif" alt="视觉调查 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh"><strong>视觉调查</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/telestrator.gif" alt="体育战术板 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh"><strong>体育战术板</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 绘画与插画

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/watercolor.gif" alt="水彩田野手记 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh"><strong>水彩田野手记</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/impasto.gif" alt="厚涂油画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh"><strong>厚涂油画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/urban-sketch.gif" alt="城市速写 · 钢笔淡彩 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh"><strong>城市速写 · 钢笔淡彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/colored-pencil.gif" alt="彩铅科普插画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh"><strong>彩铅科普插画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/luminous-worlds.gif" alt="明彩世界 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh"><strong>明彩世界</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/vivid-science.gif" alt="鲜彩科学动画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh"><strong>鲜彩科学动画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh"><img src="docs/readme/motion/firefly-pointillism.gif" alt="萤光点彩 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh"><strong>萤光点彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 速写与板书

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh"><img src="docs/readme/motion/whiteboard.gif" alt="白板讲解 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh"><strong>白板讲解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh"><img src="docs/readme/motion/marker-paper.gif" alt="马克笔白纸速写 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh"><strong>马克笔白纸速写</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/ipad-sketch.gif" alt="平板速写讲解 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh"><strong>平板速写讲解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/sketchnote.gif" alt="视觉笔记 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh"><strong>视觉笔记</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/stick-explainer.gif" alt="火柴人讲解 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh"><strong>火柴人讲解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 传统手工艺

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/ink-wash.gif" alt="宣纸写意水墨 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh"><strong>宣纸写意水墨</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh"><img src="docs/readme/motion/shadow-puppet.gif" alt="灯下皮影 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh"><strong>灯下皮影</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh"><img src="docs/readme/motion/papercut-red.gif" alt="朱红窗花剪纸 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh"><strong>朱红窗花剪纸</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh"><img src="docs/readme/motion/paper-lantern.gif" alt="纸雕灯影 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh"><strong>纸雕灯影</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#light"><img src="docs/readme/motion/stained-glass.gif" alt="彩色玻璃窗 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#light"><strong>彩色玻璃窗</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/gilded-miniature.gif" alt="金箔彩绘 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh"><strong>金箔彩绘</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/illuminated-folktale.gif" alt="彩饰手抄本动画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh"><strong>彩饰手抄本动画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 版画与拼贴

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/woodcut.gif" alt="木刻版画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh"><strong>木刻版画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/ukiyoe.gif" alt="浮世绘木版画 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh"><strong>浮世绘木版画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/copperplate.gif" alt="铜版博物图谱 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh"><strong>铜版博物图谱</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/risograph.gif" alt="孔版套色印刷 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh"><strong>孔版套色印刷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/silkscreen-poster.gif" alt="丝印旅行海报 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh"><strong>丝印旅行海报</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover"><img src="docs/readme/motion/pop-art.gif" alt="波普丝网印刷 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh"><strong>波普丝网印刷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/halftone-dossier.gif" alt="复古半调案卷 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh"><strong>复古半调案卷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh"><img src="docs/readme/motion/art-collage.gif" alt="艺术拼贴 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh"><strong>艺术拼贴 · 纸上长卷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh#film">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh"><img src="docs/readme/motion/vintage-collage.gif" alt="复古版画拼贴 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh"><strong>复古版画拼贴</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 动态图形与字体

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films"><img src="docs/readme/motion/art-deco.gif" alt="装饰艺术 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh"><strong>装饰艺术</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/spy-titles.gif" alt="剪纸谍影片头 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh"><strong>剪纸谍影片头</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey"><img src="docs/readme/motion/pictogram-motion.gif" alt="象形运动图形 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey"><strong>象形运动图形</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh"><img src="docs/readme/motion/bauhaus-shapes.gif" alt="包豪斯几何 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh"><strong>包豪斯几何</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh"><img src="docs/readme/motion/silhouette-rhythm.gif" alt="剪影律动 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh"><strong>剪影律动</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh"><img src="docs/readme/motion/scale-zoom.gif" alt="扁平尺度漫游 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh"><strong>扁平尺度漫游</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 工程图解

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/blueprint.gif" alt="蓝晒制图室 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh"><strong>蓝晒制图室</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh"><img src="docs/readme/motion/line-cutaway.gif" alt="线稿剖面 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh"><strong>线稿剖面</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/exploded-teardown.gif" alt="爆炸拆解 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh"><strong>爆炸拆解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/precise-mechanism.gif" alt="分色机械图谱 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh"><strong>分色机械图谱</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/foldout-manual.gif" alt="折页装配说明书 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh"><strong>折页装配说明书</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/pen-plotter.gif" alt="灯下绘图仪 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh"><strong>灯下绘图仪</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/assembly-line-diagram.gif" alt="剖面工厂剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh"><strong>剖面工厂剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh"><img src="docs/readme/frames/copper-signal.jpg" alt="铜迹信号 — 影片截图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh"><strong>铜迹信号</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 卡通与漫画

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh"><img src="docs/readme/motion/midcentury-cartoon.gif" alt="50 年代平涂卡通 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh"><strong>50 年代平涂卡通</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/rubber-hose.gif" alt="橡皮管动画小剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh"><strong>橡皮管动画小剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/night-shift-cels.gif" alt="夜班赛璐璐 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh"><strong>夜班赛璐璐</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh"><img src="docs/readme/motion/scifi-sitcom.gif" alt="科幻情景喜剧卡通 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh"><strong>科幻情景喜剧卡通</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel"><img src="docs/readme/motion/manga-panels.gif" alt="黑白漫画分格 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh"><strong>黑白漫画分格</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/comic-history.gif" alt="铜钉地图漫画剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh"><strong>铜钉地图漫画剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 游戏画风

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh"><img src="docs/readme/motion/pixel-rpg.gif" alt="像素卡带剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh"><strong>像素卡带剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh"><img src="docs/readme/motion/microgame.gif" alt="极速微游戏 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh"><strong>极速微游戏 · 午夜烘焙坊</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh#films">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/score-track.gif" alt="乐谱轨道 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh"><strong>乐谱轨道</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/one-bit-inquiry.gif" alt="双色探案 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh"><strong>双色探案</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 胶片与光学效果

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh"><img src="docs/readme/motion/scratch-film.gif" alt="胶片直刻 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh"><strong>胶片直刻</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh"><img src="docs/readme/motion/double-exposure.gif" alt="银盐双重曝光 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh"><strong>银盐双重曝光</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh"><img src="docs/readme/frames/neon-tubes.jpg" alt="雨街霓虹 — 影片截图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh"><strong>雨街霓虹</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 屏幕与界面

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/dark-keynote.gif" alt="暗夜软件发布 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh"><strong>暗夜软件发布</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh"><img src="docs/readme/motion/desktop-pixel.gif" alt="像素桌面剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh"><strong>像素桌面剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/hologram-hud.gif" alt="科幻全息 HUD — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh"><strong>科幻全息 HUD</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 微缩模型与纸艺舞台

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh"><img src="docs/readme/motion/workbench-clay.gif" alt="工作台黏土定格 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh"><strong>工作台黏土定格</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh"><img src="docs/readme/motion/popup-storybook.gif" alt="纸艺立体书 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh"><strong>纸艺立体书</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh"><img src="docs/readme/motion/sunlit-relay.gif" alt="日光纸卡接力 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh"><strong>日光纸卡接力</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 科学成像与测绘

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh"><img src="docs/readme/motion/satellite-briefing.gif" alt="卫星影像／地理简报 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh"><strong>卫星影像／地理简报</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films"><img src="docs/readme/motion/lidar-survey.gif" alt="点云测绘 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh"><strong>点云测绘</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/molecular-stage.gif" alt="分子剧场 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh"><strong>分子剧场</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh"><img src="docs/readme/frames/phosphor-scope.jpg" alt="荧光示波器 — 影片截图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh"><strong>荧光示波器</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

### 数据与地图

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films"><img src="docs/readme/motion/line-chart-comedy.gif" alt="动态折线图喜剧 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh"><strong>动态折线图喜剧</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/isometric-route.gif" alt="等距路线图 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh"><strong>等距路线图</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/iso-infographic.gif" alt="等距信息图 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh"><strong>等距信息图</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening"><img src="docs/readme/motion/prismatic-atlas.gif" alt="棱彩图谱 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh"><strong>棱彩图谱</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh"><img src="docs/readme/motion/streamline-atlas.gif" alt="流线图志 — 样片动图" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh"><strong>流线图志</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh#screening">播放样片</a></sub>
</td>
</tr>
</table>

<!-- style-atlas:end -->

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

你可以导入自己的 WAV 录音，也可以指定常用的 TTS 工具生成配音。仓库附带的 Edge TTS 工具需要联网，无需个人 API 密钥。镜头和字幕按最终配音的实际时长编排。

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
├── styles.json              # 风格注册表与能力清单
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
