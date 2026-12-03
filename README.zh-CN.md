<p align="center">
  <a href="https://leoguolabs.github.io/codex-film-studio/zh/">
    <img src="docs/readme/cover-zh.png" alt="Codex Film Studio 封面，包含白板、拼贴和卡通影片截图" width="100%">
  </a>
</p>

<h1 align="center">Codex Film Studio</h1>

<p align="center">
  <a href="https://leoguolabs.github.io/codex-film-studio/zh/"><strong>打开风格片库 ↗</strong></a> ·
  <a href="#制作你的影片">开始创作</a> ·
  <a href="CONTRIBUTING.md">参与贡献</a> ·
  <a href="README.md">English</a>
</p>

Codex Film Studio 是一套用 Codex 做影片的开源风格库。仓库提供风格指南、项目模板、
渲染器和影音检查工具。画面、镜头、旁白、字幕和声音共用一条时间轴。

## 制作你的影片

在本地对话里告诉 Codex 你想做什么，写明主题、观众、时长和语言。你可以指定风格、
贴上风格页链接，也可以让 Codex 帮你选。

> 请用 Mid-century Cartoon 风格，为[目标观众]制作一部关于[主题]的三分钟视频，
> 使用英文配音和字幕。请你读取工作室的制作指南，自动创建独立项目并准备环境，
> 完成脚本、绘画、动画和声音。检查最终画面、运动和音轨，修复发现的问题，
> 交付 1080p MP4 和可编辑工程，并说明实际检查范围。

Codex 会在风格库之外创建独立工程并准备依赖。它根据你的主题创作场景、渲染影片，
并说明实际检查了哪些内容。需要图片、录音或配音服务权限时，它会说明缺什么。
看完成片，可以在同一个对话里继续改，例如“开头慢一点”“旁白更亲切一些”或“改成竖屏构图”。

### 安装 Codex 插件

在任意目录执行下面的命令，然后在你的制作目录中打开一个本地 Codex 新对话。

```sh
codex plugin marketplace add https://github.com/leoguolabs/codex-film-studio.git --ref plugin-v0.1.0
codex plugin add codex-film-studio@visiontrail
```

第一次可以试试“用字幕新闻风格做一支十秒的闰日短片，交付 MP4 和可编辑工程。”
[插件安装与环境要求](docs/plugin.md)

### 从克隆的仓库开始

在 Codex 或其他编程 Agent 中打开克隆后的 `codex-film-studio` 目录。发出制作要求，
由 Agent 准备项目。制作指南涵盖分镜、渲染和审片。
[codex-film 技能](.agents/skills/codex-film/SKILL.md) ·
[导演指南](DIRECTOR.md) · [技术指南](TECHNIQUE.md)

<details>
<summary>让 Agent 克隆并准备环境的提示词</summary>

> 请将 https://github.com/leoguolabs/codex-film-studio.git 克隆到新的文件夹，
> 不覆盖已有文件。读取 AGENTS.md 和 codex-film 技能，然后根据我的创作要求
> 制作影片。环境准备和命令执行请你完成。

</details>

## 复刻样片

原样复刻时，把片名或链接发给 Agent。重建需要原始构图和输入素材，包括录好的配音。
白板讲解在仓库里提供可编辑源码，也公开了样片的输入素材。其他样片要先查能否取得
源工程包。拿到源工程包后，就可以着手编辑或重建。
[复现方法](methods/reproduction.md) ·
[获取源工程包](methods/reproduction.md#portable-archives-and-acquisition)

> 请原样复刻[风格]中的[样片标题或链接]。请你查找可用的原始工程、素材和配音，
> 自动完成独立项目创建、环境准备、渲染与检查，交付 MP4 和可编辑工程。
> 如果缺少原始工程或素材，请明确告诉我缺什么，不要用新编内容代替原片。

### 重建白板样片

仓库包含构图源码、字体和乐器采样。下载脚本从固定版本的 Release 取得影片、
配音 WAV 和时间数据，并校验 SHA-256。重建沿用原构图和音频。
渲染器或编码器版本变化时，输出文件的字节可能不同。
[白板样片制作案例](https://leoguolabs.github.io/codex-film-studio/zh/cases/whiteboard-rebuild/)

<details>
<summary>白板样片重建命令</summary>

从仓库根目录执行这些命令。

```sh
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 先生成画面预览，再完整合成配音、音乐和笔触音效。
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

完整成片位于 `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`。
打开[样片播放器](http://127.0.0.1:8246/)即可查看。

要下载两个版本，在仓库根目录执行 `python3 scripts/fetch_demo.py --edition all`。
渲染和构建长版时，在对应命令后加上 `--edition long`。长版输出位于
`editions/long/media/does-ai-help-you-learn-long.mp4`。

已记录的构建环境是 Apple Silicon macOS、Node 24 和 FFmpeg 8。Linux CI 会渲染
一段画面预览。在 Windows 上，用 WSL 运行语音客户端。

</details>

## 风格手册

<!-- capability-summary:start -->

**65 种风格** · 65 个可执行制作包，其中 1 个附完整可编辑样片工程（白板讲解）

<!-- capability-summary:end -->

每个制作包都提供渲染工具。换一个主题，就要为它编写场景、准备素材。
能力表记录各风格有没有公开影片、原工程从哪里取得，以及样片重建验证覆盖到哪里。
[逐风格能力表](styles/README.md#capabilities--能力与网页)

### 放映页

- 两部画在宣纸上的水墨短片。[一笔之间](https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh)
- [从暗处刻出光 · 揭起三张木刻印样，再看两部短片。](https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh) · [单听配乐与拟音](https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#sound)
- 滚动邮路，把明信片从北码头送到东灯塔。[海岛邮路](https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh)
- 滚动放映机，看印章追圆点、汽水铺奏起摇摆乐。[橡皮管动画小剧场](https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh)
- [铜钉地图漫画剧场 · 滚动地图与双片放映](https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh)
- 用彩铅画一条钻入地下的溪流和一粒飞起来的松籽。[山野手记](https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh)
- 用三色马克笔演算面积题。[纸上有数](https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh)
- 从铅笔线开始，在平板上画出的两部速写短片。[一跃，一旋](https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh)
- 滚动查看三部城市影片的画面。[城市交响曲](https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh)

如果水墨放映页的公开链接暂时打不开，先启动本地片库，再打开本地放映页。
[启动本地片库](#在本地预览) ·
[本地水墨放映页](http://127.0.0.1:8249/styles/ink-wash/showcase/index.html?lang=zh)

<!-- style-atlas:start -->

<table>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/comic-history.jpg" alt="铜钉地图漫画剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>01 / <code>comic-history</code></sub>
<h3>铜钉地图漫画剧场</h3>
<sub>Brass-Pin Atlas Theatre</sub>
<p>铜钉纸偶在印刷地图上演出，镜头穿越同一页漫画。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh">进入漫画剧场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/rubber-hose.jpg" alt="橡皮管动画小剧场 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>02 / <code>rubber-hose</code></sub>
<h3>橡皮管动画小剧场</h3>
<sub>Rubber Hose Matinee</sub>
<p>滚动放映两部摇摆乐黑白卡通。在《当心那颗点！》里追圆点，到《汽水小夜曲》的柜台前听合奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh">滚动放映橡皮管双片连映</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/blueprint.jpg" alt="蓝晒制图室 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>03 / <code>blueprint</code></sub>
<h3>蓝晒制图室</h3>
<sub>Cyanotype Drawing Office</sub>
<p>让纸船沿潮线浮起，再将藏书票转向侧光，看飞蛾的翅脉从蓝纸上浮现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh">翻开蓝晒图，浮起纸船，显出翅脉</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>04 / <code>gilded-miniature</code></sub>
<h3>金箔彩绘</h3>
<sub>Gilded Miniature</sub>
<p>一道光掠过彩绘山水，逐块照亮带錾点的金箔。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh"><img src="docs/readme/frames/whiteboard.jpg" alt="白板讲解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>05 / <code>whiteboard</code></sub>
<h3>白板讲解</h3>
<sub>Whiteboard Explainer</sub>
<p>一块持续保留内容的白板，用手写文字、移动马克笔和线条人物逐步解释想法。</p>
<p><b>已发布样片</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh#film"><img src="docs/readme/frames/art-collage.jpg" alt="艺术拼贴 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>06 / <code>art-collage</code></sub>
<h3>艺术拼贴</h3>
<sub>Art Collage</sub>
<p>纸张剪贴、错落字体与层叠构图，让信息通过进入、遮挡和替换形成关系。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh#film">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh"><img src="docs/readme/frames/midcentury-cartoon.jpg" alt="50 年代平涂卡通 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>07 / <code>midcentury-cartoon</code></sub>
<h3>50 年代平涂卡通</h3>
<sub>Mid-century Cartoon</sub>
<p>柔和套色、微微错位的墨线与停格姿态，配合清楚的教学表演和爵士节奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh"><img src="docs/readme/frames/satellite-briefing.jpg" alt="卫星影像／地理简报 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>08 / <code>satellite-briefing</code></sub>
<h3>卫星影像／地理简报</h3>
<sub>Satellite Briefing</sub>
<p>以地理镜头连接真实卫星影像，用克制的标注解释位置、尺度与空间关系。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh"><img src="docs/readme/frames/scifi-sitcom.jpg" alt="科幻情景喜剧卡通 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>09 / <code>scifi-sitcom</code></sub>
<h3>科幻情景喜剧卡通</h3>
<sub>Sci-Fi Sitcom Toon</sub>
<p>粗墨线、平涂阴影与反差表演，用反应镜头和空间变化组织喜剧节奏。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/microgame.jpg" alt="极速微游戏 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>10 / <code>microgame</code></sub>
<h3>极速微游戏</h3>
<sub>Microgame Frenzy</sub>
<p>命令、动作与结果构成的小关卡，用媒介切换、生命计数和加速节奏连接故事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/art-deco.jpg" alt="装饰艺术 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>11 / <code>art-deco</code></sub>
<h3>装饰艺术</h3>
<sub>Art Deco</sub>
<p>黑漆、渐变黄铜、切面人物与具有空间感的机械动效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/caption-news.jpg" alt="字幕新闻 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>12 / <code>caption-news</code></sub>
<h3>字幕新闻</h3>
<sub>Caption News</sub>
<p>大字号字幕、黄色重点、账本式图表与有节奏的入场动效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/line-chart-comedy.jpg" alt="动态折线图喜剧 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>13 / <code>line-chart-comedy</code></sub>
<h3>动态折线图喜剧</h3>
<sub>Animated Line Chart Comedy</sub>
<p>克制的图表界面，以生长折线、端点角色、事件卡片与漫画动作讲述数据变化。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films"><img src="docs/readme/frames/lidar-survey.jpg" alt="点云测绘 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>14 / <code>lidar-survey</code></sub>
<h3>点云测绘</h3>
<sub>LiDAR Survey</sub>
<p>以连续空间镜头串联测绘点云、树冠剥离、侧光地表与细线剖面，让数据逐层显现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh#films">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening"><img src="styles/newsreel/showcase/preview.jpg" alt="复古新闻片 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>15 / <code>newsreel</code></sub>
<h3>复古新闻片</h3>
<sub>Newsreel</sub>
<p>档案影像、旋转头条、九张纸卡与旧时播音，让故事从放映室走来。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening"><img src="styles/exploded-teardown/showcase/preview.jpg" alt="爆炸拆解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>16 / <code>exploded-teardown</code></sub>
<h3>爆炸拆解</h3>
<sub>Exploded Teardown</sub>
<p>深色摄影棚中的物体，以错层展开、材质特写与精确工程标注，解释内部结构。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/halftone-dossier.jpg" alt="复古半调案卷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>17 / <code>halftone-dossier</code></sub>
<h3>复古半调案卷</h3>
<sub>Halftone Dossier</sub>
<p>暖色档案纸、专色网点、错版大字和实体印章，把故事编成一条证据链。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/prismatic-atlas.jpg" alt="棱彩图谱 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>18 / <code>prismatic-atlas</code></sub>
<h3>棱彩图谱</h3>
<sub>Prismatic Atlas</sub>
<p>以高饱和矢量世界、等距场景与清晰机制图，通过有意义的尺度变化解释科学。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening"><img src="styles/hologram-hud/showcase/preview.jpg" alt="科幻全息 HUD — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>19 / <code>hologram-hud</code></sub>
<h3>科幻全息 HUD</h3>
<sub>Sci-fi Hologram HUD</sub>
<p>发光线框、扫描平面、目标锁定与局部拆解，逐步揭示物体如何运作。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/luminous-worlds.jpg" alt="明彩世界 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>20 / <code>luminous-worlds</code></sub>
<h3>明彩世界</h3>
<sub>Luminous Worlds</sub>
<p>分层插画世界、清晰角色动作与明亮机制图，配套按视觉功能逐帧比对的工具。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/vivid-science.jpg" alt="鲜彩科学动画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>21 / <code>vivid-science</code></sub>
<h3>鲜彩科学动画</h3>
<sub>Vivid Science</sub>
<p>鲜明的矢量角色、饱和色彩世界与跨尺度科学叙事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/impasto.jpg" alt="厚涂油画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>22 / <code>impasto</code></sub>
<h3>厚涂油画</h3>
<sub>Impasto Oil Painting</sub>
<p>侧光照亮厚厚的画刀痕迹，一抹颜色随着人物的动作穿过画面。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ukiyoe.jpg" alt="浮世绘木版画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>23 / <code>ukiyoe</code></sub>
<h3>浮世绘木版画</h3>
<sub>Ukiyo-e Woodblock</sub>
<p>以木纹、套色、纸纤维和横向手卷绘制的新故事。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/colored-pencil.jpg" alt="彩铅科普插画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>24 / <code>colored-pencil</code></sub>
<h3>彩铅科普插画</h3>
<sub>Colored-Pencil Science Illustration</sub>
<p>沿着溪流钻进石灰岩，再跟着松籽落回林地。两部自然短片把纸纹、彩铅与剖面画在一起。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh"><img src="docs/readme/frames/workbench-clay.jpg" alt="工作台黏土定格 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>25 / <code>workbench-clay</code></sub>
<h3>工作台黏土定格</h3>
<sub>Workbench Clay</sub>
<p>两个黏土偶共用一张微缩木柜台。一声轻响、一次触碰、半拍反应，就能讲完一个笑话。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ipad-sketch.jpg" alt="平板速写讲解 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>26 / <code>ipad-sketch</code></sub>
<h3>平板速写讲解</h3>
<sub>Tablet Sketch Explainer</sub>
<p>笔尖先落下带纸纹的铅笔线，再铺上略微错位的色块。镜头在同一张画纸上平移、转动，最后展开全页。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh"><img src="docs/readme/frames/marker-paper.jpg" alt="马克笔白纸速写 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>27 / <code>marker-paper</code></sub>
<h3>马克笔白纸速写</h3>
<sub>Marker on Paper</sub>
<p>两张披萨、一卷胶带，都是关于面积的问题。黑笔勾轮廓，蓝笔量尺寸，红笔圈答案。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/city-symphony.jpg" alt="城市交响曲 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>28 / <code>city-symphony</code></sub>
<h3>城市交响曲</h3>
<sub>City Symphony</sub>
<p>用原创配乐衔接实拍街道、流动灯光和档案胶片，拍一座城市的肖像。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>29 / <code>countdown</code></sub>
<h3>实时倒计时分屏</h3>
<sub>Live Countdown Split-screen</sub>
<p>同一事件的多个视角共用时钟，在零点合为一幅实拍画面。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/ink-wash.jpg" alt="宣纸写意水墨 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>30 / <code>ink-wash</code></sub>
<h3>宣纸写意水墨</h3>
<sub>Xuan Ink Wash</sub>
<p>苍鹭啄向水中月，狐狸跃起够秋柿。滚动宣纸手卷，逐帧展开这两笔。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>31 / <code>papercut-red</code></sub>
<h3>朱红窗花剪纸</h3>
<sub>Vermilion Paper Cut</sub>
<p>朱红关节纸偶、镂空刀纹、米白和靛蓝染纸景片。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh"><img src="docs/readme/frames/paper-lantern.jpg" alt="纸雕灯影 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>32 / <code>paper-lantern</code></sub>
<h3>纸雕灯影</h3>
<sub>Paper Lightbox</sub>
<p>滚动穿过透光的纸雕雾港，转动机械鸟，再看两部灯箱夜话。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh"><img src="docs/readme/frames/shadow-puppet.jpg" alt="灯下皮影 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>33 / <code>shadow-puppet</code></sub>
<h3>灯下皮影</h3>
<sub>Shadow Puppetry</sub>
<p>提杆抽出卡住水车的柳枝，绕到灯幕后看一双手如何操影，再随一只飞蛾来到渡口的铜钟前。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh">进入影窗，提杆入戏</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/sketchnote.jpg" alt="视觉笔记 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>34 / <code>sketchnote</code></sub>
<h3>视觉笔记</h3>
<sub>Sketchnote</sub>
<p>跟着一束烛光穿过针孔，再剖开一粒爆米花。两部短片各自从一个小线索，画成一整张视觉笔记。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh"><img src="docs/readme/frames/line-cutaway.jpg" alt="线稿剖面 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>35 / <code>line-cutaway</code></sub>
<h3>线稿剖面</h3>
<sub>Line Cutaway</sub>
<p>随滚轮打开动圈麦克风，再看两部用石墨线条与铜色剖面讲述机械运动的短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh"><img src="docs/readme/frames/popup-storybook.jpg" alt="纸艺立体书 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>36 / <code>popup-storybook</code></sub>
<h3>纸艺立体书</h3>
<sub>Pop-Up Storybook</sub>
<p>滚动翻开水彩纸景，看一封蓝信抵达灯塔，一艘纽扣船渡过积水。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/risograph.jpg" alt="孔版套色印刷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>37 / <code>risograph</code></sub>
<h3>孔版套色印刷</h3>
<sub>Risograph Print</sub>
<p>女孩伸手去够木马旁的铜环，麻雀按铃叫醒夜班猫。滚动叠印三色海报，再看两部英文短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/woodcut.jpg" alt="木刻版画 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>38 / <code>woodcut</code></sub>
<h3>木刻版画</h3>
<sub>Woodcut on Laid Paper</sub>
<p>揭起印张，看海岬、铜色灯火和山口的羊铃依次显影，再放映两部原创木刻短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>39 / <code>scale-zoom</code></sub>
<h3>扁平尺度漫游</h3>
<sub>Scale Zoom</sub>
<p>随镜头萤火虫穿过不同尺度，以双色图形和对数标尺观察大小。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh"><img src="docs/readme/frames/vintage-collage.jpg" alt="复古版画拼贴 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>40 / <code>vintage-collage</code></sub>
<h3>复古版画拼贴</h3>
<sub>Vintage Engraving Collage</sub>
<p>用滚轮拨动迈布里奇的奔马连拍，再展开胡克的跳蚤折页。看两部用档案图版、撕边色纸和原创配乐做成的短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh"><img src="docs/readme/frames/bauhaus-shapes.jpg" alt="包豪斯几何 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>41 / <code>bauhaus-shapes</code></sub>
<h3>包豪斯几何</h3>
<sub>Bauhaus Shapes</sub>
<p>滚动圆轮画出摆线，再把四块三角形拼成两个正方形。看两部几何短片，听它们的配乐与动作音效。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>42 / <code>stained-glass</code></sub>
<h3>彩色玻璃窗</h3>
<sub>Stained Glass</sub>
<p>一束光穿过铅条花窗，让玻璃里的故事投到石板地上。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover"><img src="docs/readme/frames/pop-art.jpg" alt="波普丝网印刷 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>43 / <code>pop-art</code></sub>
<h3>波普丝网印刷</h3>
<sub>Pop Art</sub>
<p>转动滚轮，让玉米粒爆开、骨牌倒下，再看两部用四色油墨印成的英文短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh#cover">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey"><img src="docs/readme/frames/pictogram-motion.jpg" alt="象形运动图形 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>44 / <code>pictogram-motion</code></sub>
<h3>象形运动图形</h3>
<sub>Pictogram Motion</sub>
<p>投一封装着生日蛋糕的信，再从拉链齿间抽出围巾。随滚轮走过四幅活动图形，观看两部英语短片。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#journey">滚动两张电影海报</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh"><img src="docs/readme/frames/silhouette-rhythm.jpg" alt="剪影律动 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>45 / <code>silhouette-rhythm</code></sub>
<h3>剪影律动</h3>
<sub>Silhouette Rhythm</sub>
<p>随一支船桨划开夕阳的倒影，沿水纹看水黾托起种子。滚动水面、观看两部英文短片，并单听配乐与拟音。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh">进入滚动水面</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/visual-investigation.jpg" alt="视觉调查 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>46 / <code>visual-investigation</code></sub>
<h3>视觉调查</h3>
<sub>Visual Investigation</sub>
<p>从火星上的一道影子到太阳面前的黑点，用照片、时钟和原始记录核对两次观测。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh">滚动查看影像证据</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>47 / <code>telestrator</code></sub>
<h3>体育战术板</h3>
<sub>Sports Telestrator</sub>
<p>定格真实比赛，追踪关键动作，把现场转到俯视战术板。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>48 / <code>urban-sketch</code></sub>
<h3>城市速写 · 钢笔淡彩</h3>
<sub>Urban Sketch · Pen and Wash</sub>
<p>用钢笔画下街头的一瞬，让水彩沿着动作在纸上晕开。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>49 / <code>watercolor</code></sub>
<h3>水彩田野手记</h3>
<sub>Watercolor Field Journal</sub>
<p>用半透明笔触画出一条连续的风景，再用一幅图解呈现其中的变化。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>50 / <code>stick-explainer</code></sub>
<h3>火柴人讲解</h3>
<sub>Stick-figure Explainer</sub>
<p>在暖色纸上用连贯曲线画出牵手的人群，让红色信号沿队伍传递。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>51 / <code>copperplate</code></sub>
<h3>铜版博物图谱</h3>
<sub>Copperplate Studies</sub>
<p>刻刀划开铜面，纸张揭出印痕，圆形放大图显示细部，最后手工敷色。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/silkscreen-poster.jpg" alt="丝印旅行海报 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>52 / <code>silkscreen-poster</code></sub>
<h3>丝印旅行海报</h3>
<sub>Silkscreen Travel Poster</sub>
<p>滚轮拉过四层油墨，盐田海报逐色换成运河，再让窄船沿船闸砖墙升高八英尺。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh">走进《盐与水》丝印展</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/spy-titles.jpg" alt="剪纸谍影片头 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>53 / <code>spy-titles</code></sub>
<h3>剪纸谍影片头</h3>
<sub>Cut-Paper Spy Titles</sub>
<p>舞台监督追着丢失的节拍穿过署名。滚动鼠标，跟随缺角音叉穿过乐池、嵌进片名；点纸条就能看正片里的这一幕。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh">进入滚轮剪纸剧场</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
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
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/iso-infographic.jpg" alt="等距信息图 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>55 / <code>iso-infographic</code></sub>
<h3>等距信息图</h3>
<sub>Isometric Infographic</sub>
<p>在《水的手艺》里，滚动让窄船升高两米，再翻动造纸人的纸帘。两部等距短片带你走进船闸和纸坊。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh">进入《水的手艺》</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/precise-mechanism.jpg" alt="分色机械图谱 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>56 / <code>precise-mechanism</code></sub>
<h3>分色机械图谱</h3>
<sub>Mechanism Atlas</sub>
<p>转动胶片输送装置，再听一只八音盒。两部剖面短片都追到了拨销松开的那一瞬间。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh">转动手柄</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/foldout-manual.jpg" alt="折页装配说明书 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>57 / <code>foldout-manual</code></sub>
<h3>折页装配说明书</h3>
<sub>Foldout Manual</sub>
<p>用滚轮装起街角书柜，再看两部英文短片，寻找最后由人亲手送到的那一件。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh">展开折页，滚动装配</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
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
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>59 / <code>assembly-line-diagram</code></sub>
<h3>剖面工厂剧场</h3>
<sub>Factory Cutaway Theatre</sub>
<p>跟随货物进入剖面工厂，看每个工位如何改变它，最后拉远看见整个装置。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening"><img src="docs/readme/frames/night-shift-cels.jpg" alt="夜班赛璐璐 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>60 / <code>night-shift-cels</code></sub>
<h3>夜班赛璐璐</h3>
<sub>Night Shift Cels</sub>
<p>喷绘夜景、双色人物与透射光，经显像管呈现。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh">进入夜港</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh#screening">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>61 / <code>pixel-rpg</code></sub>
<h3>像素卡带剧场</h3>
<sub>Cartridge Theatre</sub>
<p>用像素角色、对话框、色阶变化和芯片音乐讲述可玩的故事。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel"><img src="docs/readme/frames/manga-panels.jpg" alt="黑白漫画分格 — 影片截图" width="320"></a></td>
<td width="62%" valign="top">
<sub>62 / <code>manga-panels</code></sub>
<h3>黑白漫画分格</h3>
<sub>Moving Manga Panels</sub>
<p>以黑白网点、朱红道具和踩拍展开的分格演出一个动作。</p>
<p><b>可执行制作包</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh">观看短片</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh#reel">▶ 在线播放</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>63 / <code>dark-keynote</code></sub>
<h3>暗夜软件发布</h3>
<sub>Midnight Keynote</sub>
<p>在近黑舞台上用游光、网格吸附和数字特写讲述软件发布。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>64 / <code>scratch-film</code></sub>
<h3>胶片直刻</h3>
<sub>Emulsion Needle</sub>
<p>用奶白针痕和透明染料在暗色胶片上作画，每两帧重绘一次，声音跟随落针。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">预览待补充</td>
<td width="62%" valign="top">
<sub>65 / <code>double-exposure</code></sub>
<h3>银盐双重曝光</h3>
<sub>Silver Window Double Exposure</sub>
<p>照片在移动的剪影里显影，最后与外面的景物重合。</p>
<p><b>可执行制作包</b> · 尚无样片</p>
</td>
</tr>
</table>

<!-- style-atlas:end -->

## 在本地预览

从仓库根目录启动片库。

```sh
python3 scripts/serve_styles.py --port 8249
```

打开[本地片库](http://127.0.0.1:8249/)。本地放映页读取保留工程或磁盘上的预览资源包，
公开页面使用校验过的 Release 资源。使用共享运行时的工程提供 `doctor`、`check`、
`preview`、`build`、`verify` 和 `serve` 命令。
[本地预览说明](docs/pages.md#local-style-catalog) · [工程命令](runtime/README.md)

## 扩展这个风格库

把可复用的风格放在 `styles/<id>/`，并在 `styles.json` 中登记。多个风格共用的
制作流程放在 `methods/`。库内可以贡献视觉规则、通用工具和空白输入。每部影片的
故事、肖像、媒体和审阅记录放在各自的工程里。影片涉及指定的真实人物时，使用为该片
提供的肖像。[风格登记表](styles.json) · [贡献指南](CONTRIBUTING.md)

<details>
<summary>从 fork 部署展示页</summary>

在 fork 的 **Settings → Pages → Source** 中选择 **GitHub Actions**，然后在
Actions 中运行 **Deploy film showcase**。推送到 `main` 也会触发部署。
构建会校验 Release 资源的哈希，再发布指定的页面和媒体。发布其他影片需要得到明确授权。
[部署说明](docs/pages.md)

</details>

## 来源与许可

LeoGuoLabs 用 Codex 制作了 Codex Film Studio。风格库的组织方式受到 @lemomo_ai
的 LemoLab / lemo-opuscar 启发。
[LeoGuoLabs](https://x.com/LeoGuoLabs) ·
[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) ·
[@lemomo_ai](https://x.com/lemomo_ai)

代码、文档和版式采用 MIT 许可。原创白板样片、部分旁白录音和剧照采用 CC BY 4.0。
字体和乐器采样沿用各自的许可。
[MIT 许可](LICENSE) · [媒体许可](MEDIA-LICENSE.md) ·
[白板样片素材来源](styles/whiteboard/studio/CREDITS.md) ·
[截图来源与署名](docs/readme/README.md#frame-sources) · [README 插图说明](docs/readme/README.md)

[<img src="docs/readme/follow-x.svg" alt="在 X 关注 @LeoGuoLabs" width="176" height="28">](https://x.com/LeoGuoLabs)
