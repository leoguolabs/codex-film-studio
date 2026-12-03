<div align="center">

<img alt="Codex Film Studio logo" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

**English** | [简体中文](README.zh-CN.md)

[![Style Library](https://img.shields.io/badge/Style%20Library-live%20previews-ed9a7d)](https://leoguolabs.github.io/codex-film-studio/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![Code License](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Media License](https://img.shields.io/badge/media-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-plugin%20%26%20skill-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="Follow @LeoGuoLabs on X" width="176" height="28"></a>
</p>

<a href="https://leoguolabs.github.io/codex-film-studio/">
  <img src="docs/readme/cover-en.png" alt="Codex Film Studio — 69 visual styles for code-rendered films" width="100%">
</a>

[**▶ Browse all 69 styles online**](https://leoguolabs.github.io/codex-film-studio/) · [**🎬 Watch the Whiteboard walkthrough**](https://leoguolabs.github.io/codex-film-studio/cases/whiteboard-rebuild/) · [**🤝 Contribute a style**](CONTRIBUTING.md)

</div>

## What it does

Tell Codex or your coding agent: *"Make a 3-minute whiteboard explainer about how pulleys work."* The agent picks a visual style, sets up a clean project folder outside this repo, writes the script, draws and animates the scenes in code, adds voiceover, captions, music, and sound effects, checks the rendered video, and hands you a finished **1080p MP4** along with the **editable source project**.

This is **not** a black-box AI video generator. Every frame, camera move, caption, and sound cue is driven by code on a single timeline—so text stays sharp, timing stays locked to the voice, and you can ask the agent to tweak any single line, drawing, or beat afterward.

Already shooting real video? Check out our guides on [choosing video editing software](https://leoguolabs.github.io/codex-film-studio/guides/choose-video-editing-software/) or [editing footage with Codex, subtitles, and music](https://leoguolabs.github.io/codex-film-studio/guides/how-to-edit-a-video-with-codex/).

## What's new

> [!IMPORTANT]
> ### 🎬 69 Film Styles & Bundled Codex Plugin
> The library now ships **69 distinct visual styles**—from Whiteboard Explainer, Risograph Print, and Xuan Ink Wash to 80s Cel Anime, Moving Manga Panels, and Midnight Keynote—with **65 ready-to-run production kits** and a one-step Codex plugin packager.

- **New screening rooms & styles** · Added [*Emulsion Needle*](https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en) (`scratch-film`), [*Silver Window Double Exposure*](https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en) (`double-exposure`), and [*Midnight Keynote*](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en) (`dark-keynote`) with frame-accurate Foley and online previews.
- **Standardized project commands** · Generated projects come with `doctor`, `check`, `preview`, `build`, `verify`, and `serve` scripts out of the box.
- **Clear capability & replay labels** · Every style clearly states whether it includes a scene renderer, a public sample film, and downloadable original source files ([see full table](styles/README.md#capabilities--能力与网页)).

## Install

Built for **OpenAI Codex** and compatible coding agents (Claude Code, Factory Droid, Cursor, etc.).

### Option 1: Hand the repo to your agent (easiest)

Paste this into your agent—no terminal commands needed:

```text
Clone https://github.com/leoguolabs/codex-film-studio.git into a new folder, read AGENTS.md and .agents/skills/codex-film/SKILL.md, and help me make a film from my brief. Handle project setup and commands yourself.
```

### Option 2: Install as a Codex plugin

Build and install the local plugin from the repository root, then open a new Codex chat in any workspace:

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
python3 scripts/package_plugin.py --output ../film-studio-distribution
codex plugin marketplace add "$(cd ../film-studio-distribution/marketplace && pwd)"
codex plugin add codex-film-studio@visiontrail
```

See [docs/plugin.md](docs/plugin.md) for system setup, upgrades, and packaging details.

### Option 3: Clone and symlink the skill

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
ln -s "$(pwd)/.agents/skills/codex-film" ~/.codex/skills/codex-film
```

## Use

Open your workspace in Codex (or inside the cloned repo) and describe the video you want in plain language. The agent handles project creation, dependencies, rendering, and QA on its own.

| What you say | What happens |
|---|---|
| `Make a 60-second Caption News video about leap day with English voiceover and subtitles.` | Creates a fresh project outside the library, writes the script, renders the scenes, mixes audio, checks frames, and delivers the MP4 + source code |
| `Make an explainer on how vaccines work. Pick a style that fits.` | Chooses a suitable style from the 69 options, explains why it fits, and produces the full film |
| `Use Mid-century Cartoon to make a 2-minute story about coffee for beginners.` | Uses `midcentury-cartoon` rules and renderer, builds custom characters and scenes for your topic, and outputs 1080p MP4 + project |
| `Slow down the opening, make the narration warmer, and export a 9:16 vertical cut.` | Updates scenes, voice timing, captions, and sound together in the same project |
| `Recreate the Whiteboard Explainer sample film from its original sources.` | Downloads the verified demo assets and rebuilds the exact sample film (if a style's original source bundle isn't public, the agent tells you upfront instead of faking it) |

<details>
<summary><b>Copy-paste starter prompt for a brand-new film</b></summary>

```text
Use the [Style Name, e.g. Mid-century Cartoon] style to make a [duration, e.g. 2-minute] film about [your topic] for [target audience], with [English/Chinese] narration and subtitles. Set up the independent project and environment yourself, then write the script, draw and animate the scenes, and mix the audio. Check the rendered frames and audio, fix any visual or timing issues, and deliver the 1080p MP4 plus the editable project folder.
```

</details>

## Style library

<!-- capability-summary:start -->

**70 styles** · 66 executable production kits, including 1 with a complete editable sample project (Whiteboard Explainer)

<!-- capability-summary:end -->

Browse interactive previews in the [online Style Library](https://leoguolabs.github.io/codex-film-studio/), or check the [per-style capability table](styles/README.md#capabilities--能力与网页) to see what each kit includes (renderer status, public sample films, and source availability).

<details>
<summary><b>Browse all 69 styles (click to expand full visual catalog)</b></summary>

<br>

<!-- style-atlas:start -->

<table>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en"><img src="docs/readme/frames/whiteboard.jpg" alt="Whiteboard Explainer — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>01 / <code>whiteboard</code></sub>
<h3>Whiteboard Explainer</h3>
<sub>白板讲解</sub>
<p>One persistent board, handwritten ideas, moving markers and story-driven line characters.</p>
<p><b>Published sample</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film"><img src="docs/readme/frames/art-collage.jpg" alt="Art Collage — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>02 / <code>art-collage</code></sub>
<h3>Art Collage</h3>
<sub>艺术拼贴</sub>
<p>Paper cutouts, layered typography and physical collage motion.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en"><img src="docs/readme/frames/midcentury-cartoon.jpg" alt="Mid-century Cartoon — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>03 / <code>midcentury-cartoon</code></sub>
<h3>Mid-century Cartoon</h3>
<sub>50 年代平涂卡通</sub>
<p>Misregistered flat colour, broken ink, held poses and jazz.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en"><img src="docs/readme/frames/satellite-briefing.jpg" alt="Satellite Briefing — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>04 / <code>satellite-briefing</code></sub>
<h3>Satellite Briefing</h3>
<sub>卫星影像／地理简报</sub>
<p>Geographic camera, satellite imagery and measured annotations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en"><img src="docs/readme/frames/scifi-sitcom.jpg" alt="Sci-Fi Sitcom Toon — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>05 / <code>scifi-sitcom</code></sub>
<h3>Sci-Fi Sitcom Toon</h3>
<sub>科幻情景喜剧卡通</sub>
<p>Flat cartoon drawing, contrasting performances and spatial comedy.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films"><img src="docs/readme/frames/microgame.jpg" alt="Microgame Frenzy — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>06 / <code>microgame</code></sub>
<h3>Microgame Frenzy</h3>
<sub>极速微游戏</sub>
<p>Rapid command-action-result games with changing materials, lives and accelerating rhythm.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films"><img src="docs/readme/frames/art-deco.jpg" alt="Art Deco — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>07 / <code>art-deco</code></sub>
<h3>Art Deco</h3>
<sub>装饰艺术</sub>
<p>Black lacquer, graded brass, faceted figures and spatial mechanical motion.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/caption-news.jpg" alt="Caption News — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>08 / <code>caption-news</code></sub>
<h3>Caption News</h3>
<sub>字幕新闻</sub>
<p>Large editorial captions, yellow emphasis, ledger graphics and kinetic entrances.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films"><img src="docs/readme/frames/line-chart-comedy.jpg" alt="Animated Line Chart Comedy — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>09 / <code>line-chart-comedy</code></sub>
<h3>Animated Line Chart Comedy</h3>
<sub>动态折线图喜剧</sub>
<p>A quiet chart interface with growing lines, expressive endpoint tokens, event cards and comic motion accents.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films"><img src="docs/readme/frames/lidar-survey.jpg" alt="LiDAR Survey — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>10 / <code>lidar-survey</code></sub>
<h3>LiDAR Survey</h3>
<sub>点云测绘</sub>
<p>Measured point clouds, canopy peeling, raking-lit terrain and fine sections, carried by one continuous camera move.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening"><img src="styles/newsreel/showcase/preview.jpg" alt="Newsreel — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>11 / <code>newsreel</code></sub>
<h3>Newsreel</h3>
<sub>复古新闻片</sub>
<p>Archival pictures, spinning headlines, nine-card montages and a voice from the projection booth.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening"><img src="styles/exploded-teardown/showcase/preview.jpg" alt="Exploded Teardown — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>12 / <code>exploded-teardown</code></sub>
<h3>Exploded Teardown</h3>
<sub>爆炸拆解</sub>
<p>Dark-studio objects, staggered layer separation, material close-ups and precise engineering annotations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/halftone-dossier.jpg" alt="Halftone Dossier — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>13 / <code>halftone-dossier</code></sub>
<h3>Halftone Dossier</h3>
<sub>复古半调案卷</sub>
<p>Warm archive paper, spot-ink dots, offset headlines and physical stamps turn a story into a trail of exhibits.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/prismatic-atlas.jpg" alt="Prismatic Atlas — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>14 / <code>prismatic-atlas</code></sub>
<h3>Prismatic Atlas</h3>
<sub>棱彩图谱</sub>
<p>Saturated vector worlds, inhabited isometric scenes and clear mechanisms connected by purposeful changes of scale.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening"><img src="styles/hologram-hud/showcase/preview.jpg" alt="Sci-fi Hologram HUD — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>15 / <code>hologram-hud</code></sub>
<h3>Sci-fi Hologram HUD</h3>
<sub>科幻全息 HUD</sub>
<p>Luminous wireframes, scanning planes, target locks and local exploded views reveal how an object works.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/luminous-worlds.jpg" alt="Luminous Worlds — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>16 / <code>luminous-worlds</code></sub>
<h3>Luminous Worlds</h3>
<sub>明彩世界</sub>
<p>Layered illustrated worlds, crisp animated subjects and luminous mechanisms, with role-based every-frame diagnostics.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/vivid-science.jpg" alt="Vivid Science — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>17 / <code>vivid-science</code></sub>
<h3>Vivid Science</h3>
<sub>鲜彩科学动画</sub>
<p>Expressive vector characters, saturated colour worlds and scale-changing science explanations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ukiyoe.jpg" alt="Ukiyo-e Woodblock — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>18 / <code>ukiyoe</code></sub>
<h3>Ukiyo-e Woodblock</h3>
<sub>浮世绘木版画</sub>
<p>Hand-printed colour separations, carved contours and mounted panoramas.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/impasto.jpg" alt="Impasto Oil Painting — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>19 / <code>impasto</code></sub>
<h3>Impasto Oil Painting</h3>
<sub>厚涂油画</sub>
<p>Palette-knife ridges catch the light as a single patch of colour travels through a painted world.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/colored-pencil.jpg" alt="Colored-Pencil Science Illustration — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>20 / <code>colored-pencil</code></sub>
<h3>Colored-Pencil Science Illustration</h3>
<sub>彩铅科普插画</sub>
<p>Follow a disappearing creek and a winged pine seed through natural history drawings on textured paper.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en"><img src="docs/readme/frames/workbench-clay.jpg" alt="Workbench Clay — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>21 / <code>workbench-clay</code></sub>
<h3>Workbench Clay</h3>
<sub>工作台黏土定格</sub>
<p>Two clay puppets share a miniature wooden counter. A touch, a sound and a held reaction carry the joke.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en"><img src="docs/readme/frames/marker-paper.jpg" alt="Marker on Paper — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>22 / <code>marker-paper</code></sub>
<h3>Marker on Paper</h3>
<sub>马克笔白纸速写</sub>
<p>Two pizzas and a roll of tape turn into questions about area. The black marker draws the object, blue gives the measurements, and red circles the answer.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ipad-sketch.jpg" alt="Tablet Sketch Explainer — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>23 / <code>ipad-sketch</code></sub>
<h3>Tablet Sketch Explainer</h3>
<sub>平板速写讲解</sub>
<p>A stylus draws in grainy graphite before off-register colour arrives. A moving canvas reveals one complete illustrated page.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/city-symphony.jpg" alt="City Symphony — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>24 / <code>city-symphony</code></sub>
<h3>City Symphony</h3>
<sub>城市交响曲</sub>
<p>An original score cuts real streets, moving light and archival film into a portrait of a place.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ink-wash.jpg" alt="Xuan Ink Wash — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>25 / <code>ink-wash</code></sub>
<h3>Xuan Ink Wash</h3>
<sub>宣纸写意水墨</sub>
<p>A heron strikes at a reflected moon. A fox leaps for a persimmon. Unroll both gestures on xuan paper.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=en"><img src="docs/readme/frames/papercut-red.jpg" alt="Vermilion Paper Cut — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>26 / <code>papercut-red</code></sub>
<h3>Vermilion Paper Cut</h3>
<sub>朱红窗花剪纸</sub>
<p>Paper scissors, mirror folds and candlelit apertures in two vermilion paper-cut fables.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en"><img src="docs/readme/frames/paper-lantern.jpg" alt="Paper Lightbox — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>27 / <code>paper-lantern</code></sub>
<h3>Paper Lightbox</h3>
<sub>纸雕灯影</sub>
<p>Scroll through a backlit paper harbour and a clockwork wren, then watch both night-time fables.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en"><img src="docs/readme/frames/popup-storybook.jpg" alt="Pop-Up Storybook — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>28 / <code>popup-storybook</code></sub>
<h3>Pop-Up Storybook</h3>
<sub>纸艺立体书</sub>
<p>Turn a hinged watercolor coast by scrolling, then watch a birthday letter and a button ferry make their crossings.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en"><img src="docs/readme/frames/line-cutaway.jpg" alt="Line Cutaway — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>29 / <code>line-cutaway</code></sub>
<h3>Line Cutaway</h3>
<sub>线稿剖面</sub>
<p>Open a microphone with the scroll wheel, then watch two graphite-and-copper films about moving parts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/sketchnote.jpg" alt="Sketchnote — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>30 / <code>sketchnote</code></sub>
<h3>Sketchnote</h3>
<sub>视觉笔记</sub>
<p>Follow a point of candlelight through a pinhole, then open a popcorn kernel. Both films unfold across one sheet of hand-drawn notes.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/woodcut.jpg" alt="Woodcut on Laid Paper — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>31 / <code>woodcut</code></sub>
<h3>Woodcut on Laid Paper</h3>
<sub>木刻版画</sub>
<p>Pull a lighthouse, a copper flame and a sheep bell from a woodblock, then watch two hand-cut English films.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/risograph.jpg" alt="Risograph Print — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>32 / <code>risograph</code></sub>
<h3>Risograph Print</h3>
<sub>孔版套色印刷</sub>
<p>A carousel rider reaches for a brass ring. A sparrow wakes a hotel cat. Scroll through three ink impressions and watch both shorts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en"><img src="docs/readme/frames/scale-zoom.jpg" alt="Scale Zoom — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>33 / <code>scale-zoom</code></sub>
<h3>Scale Zoom</h3>
<sub>扁平尺度漫游</sub>
<p>Fly from Saturn’s rings into a piece of ice, then follow a tabby’s tongue down to a tiny groove. Explore the lens with your scroll wheel and watch both films.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en"><img src="docs/readme/frames/vintage-collage.jpg" alt="Vintage Engraving Collage — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>34 / <code>vintage-collage</code></sub>
<h3>Vintage Engraving Collage</h3>
<sub>复古版画拼贴</sub>
<p>Scroll to lift a nautilus engraving, turn it over and guide a dress-pin through cloth. Four short films share this cabinet of torn paper, old prints and chamber music.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en"><img src="docs/readme/frames/bauhaus-shapes.jpg" alt="Bauhaus Shapes — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>35 / <code>bauhaus-shapes</code></sub>
<h3>Bauhaus Shapes</h3>
<sub>包豪斯几何</sub>
<p>Roll a wheel to trace a cycloid, then unfold four triangles into two squares. Watch both geometry films and hear their scores.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en"><img src="docs/readme/frames/shadow-puppet.jpg" alt="Shadow Puppetry — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>36 / <code>shadow-puppet</code></sub>
<h3>Shadow Puppetry</h3>
<sub>灯下皮影</sub>
<p>Lift a rod to free a mill wheel, step behind the lamp-lit cloth, then follow a moth to the ferry bell.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en">Enter the lamplit theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#light"><img src="docs/readme/frames/stained-glass.jpg" alt="Stained Glass — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>37 / <code>stained-glass</code></sub>
<h3>Stained Glass</h3>
<sub>彩色玻璃窗</sub>
<p>Roll the light from a silver moon to a copper feather, then onto the flagstones. Watch both fables and listen to their Gemini scores.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#light">Carry the light through the windows</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover"><img src="docs/readme/frames/pop-art.jpg" alt="Pop Art — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>38 / <code>pop-art</code></sub>
<h3>Pop Art</h3>
<sub>波普丝网印刷</sub>
<p>Roll the press from a popping kernel to a falling domino, then watch two English shorts in four inks.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey"><img src="docs/readme/frames/pictogram-motion.jpg" alt="Pictogram Motion — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>39 / <code>pictogram-motion</code></sub>
<h3>Pictogram Motion</h3>
<sub>象形运动图形</sub>
<p>Post a birthday cake. Free a scarf from a zipper. Scroll through four moving signs, then watch both English shorts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey">Scroll the moving posters</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en"><img src="docs/readme/frames/silhouette-rhythm.jpg" alt="Silhouette Rhythm — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>40 / <code>silhouette-rhythm</code></sub>
<h3>Silhouette Rhythm</h3>
<sub>剪影律动</sub>
<p>Follow a kayak stroke into a ripple, then a water strider lifting a seed. Scroll the sunset, watch both English films and hear their music and water Foley.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en">Enter the sunset scroll</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/visual-investigation.jpg" alt="Visual Investigation — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>41 / <code>visual-investigation</code></sub>
<h3>Visual Investigation</h3>
<sub>视觉调查</sub>
<p>Trace a helicopter’s shadow on Mars and a planet crossing the Sun through the photographs, clocks and records that identify them.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en">Trace the photographic evidence</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/molecular-stage.jpg" alt="Molecular Stage — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>42 / <code>molecular-stage</code></sub>
<h3>Molecular Stage</h3>
<sub>分子剧场</sub>
<p>Turn two protein rings, lower a green cap and open a section through the chamber wall. Watch The Folding Chamber and hear its instrumental score.</p>
<p><b>Material toolkit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en">Open the molecular stage</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/telestrator.jpg" alt="Sports Telestrator — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>43 / <code>telestrator</code></sub>
<h3>Sports Telestrator</h3>
<sub>体育战术板</sub>
<p>Scroll through Djokovic’s forehand and Valencia’s penalty with court-camera footage, tracked ball paths and a replay clock.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en">Replay the forehand</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/one-bit-inquiry.jpg" alt="One-Bit Inquiry — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>44 / <code>one-bit-inquiry</code></sub>
<h3>One-Bit Inquiry</h3>
<sub>双色探案</sub>
<p>At Black Fell, the noon signal stays up. Climb the observatory in two inks, find the keeper at the brake and turn to the page that settles the inquiry.</p>
<p><b>Authoring starter</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en">Enter the inquiry</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/urban-sketch.jpg" alt="Urban Sketch · Pen and Wash — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>45 / <code>urban-sketch</code></sub>
<h3>Urban Sketch · Pen and Wash</h3>
<sub>城市速写 · 钢笔淡彩</sub>
<p>Scroll past the quay clock with a flying mooring line, turn the leaf and lift a breakfast basket to a blue-shuttered window. Brush watercolour over the bakery’s pen drawing.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en">Scroll from the quay to the blue door</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/score-track.jpg" alt="Score Track — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>46 / <code>score-track</code></sub>
<h3>Score Track</h3>
<sub>乐谱轨道</sub>
<p>A clockmaker races to noon on a line drawn by Mozart. Wind the opening with your scroll, screen the film and step through a landing against the recorded waveform.</p>
<p><b>Authoring starter</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en">Ride the score</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/watercolor.jpg" alt="Watercolor Field Journal — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>47 / <code>watercolor</code></sub>
<h3>Watercolor Field Journal</h3>
<sub>水彩田野手记</sub>
<p>Scroll across a barrier island and slow a raindrop as it scatters spores. Two natural-history films in dry-brush watercolor.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en">Unfold the field notes</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/illuminated-folktale.jpg" alt="Illuminated Folktale — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>48 / <code>illuminated-folktale</code></sub>
<h3>Illuminated Folktale</h3>
<sub>彩饰手抄本动画</sub>
<p>A girl frees a heron from an old bell rope. When fog closes over the harbour, she reaches for the rope again. Follow her through a coast painted like an illuminated manuscript.</p>
<p><b>Authoring starter</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en">Enter the painted coast</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/silkscreen-poster.jpg" alt="Silkscreen Travel Poster — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>49 / <code>silkscreen-poster</code></sub>
<h3>Silkscreen Travel Poster</h3>
<sub>丝印旅行海报</sub>
<p>Pull four inks across a salt-marsh poster, then scroll to lift a narrowboat eight feet inside its brick lock.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en">Enter the Salt &amp; Water print room</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/gilded-miniature.jpg" alt="Gilded Miniature — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>50 / <code>gilded-miniature</code></sub>
<h3>Gilded Miniature</h3>
<sub>金箔彩绘</sub>
<p>A moving light picks out punched gold across one painted landscape.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en">Follow the light on the gold leaf</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/spy-titles.jpg" alt="Cut-Paper Spy Titles — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>51 / <code>spy-titles</code></sub>
<h3>Cut-Paper Spy Titles</h3>
<sub>剪纸谍影片头</sub>
<p>A missing beat sends a stage manager through the credits. Follow a chipped tuning fork across an opera pit and into the title, then play the matching scene in either film.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en">Enter the scrolling paper theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/stick-explainer.jpg" alt="Stick-figure Explainer — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>52 / <code>stick-explainer</code></sub>
<h3>Stick-figure Explainer</h3>
<sub>火柴人讲解</sub>
<p>Follow a red squeeze along a line of people, then follow an empty place in the opposite direction.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en">Enter Between Hands</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/copperplate.jpg" alt="Copperplate Studies — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>53 / <code>copperplate</code></sub>
<h3>Copperplate Studies</h3>
<sub>铜版博物图谱</sub>
<p>Read the ribs of a scallop shell and the veins of a maple key in two hand-coloured copperplate films.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en">Open the print cabinet</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/isometric-route.jpg" alt="Isometric Route Atlas — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>54 / <code>isometric-route</code></sub>
<h3>Isometric Route Atlas</h3>
<sub>等距路线图</sub>
<p>Follow a red stamp by mail van and ferry, then follow a striped marble through a gravity garden.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en">Open Island Post</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/precise-mechanism.jpg" alt="Mechanism Atlas — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>55 / <code>precise-mechanism</code></sub>
<h3>Mechanism Atlas</h3>
<sub>分色机械图谱</sub>
<p>Turn a film transport, then listen to a music box. Two cutaway films follow the instant a pin lets go.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en">Turn the handle</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/iso-infographic.jpg" alt="Isometric Infographic — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>56 / <code>iso-infographic</code></sub>
<h3>Isometric Infographic</h3>
<sub>等距信息图</sub>
<p>In Water at Work, scroll a narrowboat up two metres, then turn a papermaker’s mould. Two isometric films take you inside a canal lock and a paper mill.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en">Enter Water at Work</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/blueprint.jpg" alt="Cyanotype Drawing Office — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>57 / <code>blueprint</code></sub>
<h3>Cyanotype Drawing Office</h3>
<sub>蓝晒制图室</sub>
<p>Lift a folded paper boat on a traced tide, then tip an embossed moth towards the light. Two English films on one blue drawing sheet.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en">Lift the paper boat and reveal the moth</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/pen-plotter.jpg" alt="Lamplit Plotter — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>58 / <code>pen-plotter</code></sub>
<h3>Lamplit Plotter</h3>
<sub>灯下绘图仪</sub>
<p>Follow the red pen through The Quiet Between Two Ripples and The Seventh Lap, then listen to each film’s score and the nib on paper.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en">Follow the red line</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/assembly-line-diagram.jpg" alt="Factory Cutaway Theatre — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>59 / <code>assembly-line-diagram</code></sub>
<h3>Factory Cutaway Theatre</h3>
<sub>剖面工厂剧场</sub>
<p>Turn a brass key in The Clockwork Orchestra, then follow one pencil through the cutters of The Point Works.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en">Wind the key and watch the double feature</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/rubber-hose.jpg" alt="Rubber Hose Matinee — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>60 / <code>rubber-hose</code></sub>
<h3>Rubber Hose Matinee</h3>
<sub>橡皮管动画小剧场</sub>
<p>Hand-crank two swing-time cartoons. Chase a runaway dot in Mind the Dot! and lead the soda-fountain band in Soda Serenade.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en">Hand-crank the cartoon double bill</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/foldout-manual.jpg" alt="Foldout Manual — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>61 / <code>foldout-manual</code></sub>
<h3>Foldout Manual</h3>
<sub>折页装配说明书</sub>
<p>Scroll to fit a street library together, then watch two English films about the final piece that arrives by hand.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en">Unfold the illustrated manual</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel"><img src="docs/readme/frames/manga-panels.jpg" alt="Moving Manga Panels — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>62 / <code>manga-panels</code></sub>
<h3>Moving Manga Panels</h3>
<sub>黑白漫画分格</sub>
<p>Screened ink drawings, one vermilion prop and panels that split, travel and settle on the beat.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en">Open Between the Panels</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/night-shift-cels.jpg" alt="Night Shift Cels — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>63 / <code>night-shift-cels</code></sub>
<h3>Night Shift Cels</h3>
<sub>夜班赛璐璐</sub>
<p>Painted OVA worlds, stepped character cels and backlit practicals through a CRT.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en">Enter the night harbour</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/comic-history.jpg" alt="Brass-Pin Atlas Theatre — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>64 / <code>comic-history</code></sub>
<h3>Brass-Pin Atlas Theatre</h3>
<sub>铜钉地图漫画剧场</sub>
<p>Articulated paper actors change the printed map while the camera travels over a comic page.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en">Open the theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>65 / <code>countdown</code></sub>
<h3>Live Countdown Split-screen</h3>
<sub>实时倒计时分屏</sub>
<p>Multiple views of one event share a live clock and collapse to one picture at zero.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>66 / <code>pixel-rpg</code></sub>
<h3>Cartridge Theatre</h3>
<sub>像素卡带剧场</sub>
<p>An indexed 16-bit RPG with portrait dialogue, palette eras and an original chip score.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/dark-keynote.jpg" alt="Midnight Keynote — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>67 / <code>dark-keynote</code></sub>
<h3>Midnight Keynote</h3>
<sub>暗夜软件发布</sub>
<p>A software launch on a blue-black stage with timed interface motion and a travelling light.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en">Enter the scrolling star field</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en"><img src="docs/readme/frames/scratch-film.jpg" alt="Emulsion Needle — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>68 / <code>scratch-film</code></sub>
<h3>Emulsion Needle</h3>
<sub>胶片直刻</sub>
<p>Wind a strip of scratched film from a bat’s blue echo over water to the amber spiral of a falling maple seed.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en">Enter the moving filmstrip</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en"><img src="docs/readme/frames/double-exposure.jpg" alt="Silver Window Double Exposure — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>69 / <code>double-exposure</code></sub>
<h3>Silver Window Double Exposure</h3>
<sub>银盐双重曝光</sub>
<p>Photographs of distant places develop inside moving silhouettes. Screen two English films and audition their music and field-recorded effects.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en">Enter Silver Window · scroll to develop</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>70 / <code>neon-tubes</code></sub>
<h3>Rainlit Glass</h3>
<sub>雨街霓虹</sub>
<p>Switched glass figures and shop signs reflected on a rainy street.</p>
<p><b>Material toolkit</b> · No sample yet</p>
</td>
</tr>
</table>

<!-- style-atlas:end -->

</details>

## What you get

Every film is created in its own standalone folder (`../codex-film-studio-projects/<name>` by default), keeping this style library clean and your projects independent.

| Output | Details |
|---|---|
| **Finished video** | `MP4` (1080p H.264), with synchronized voiceover, burned-in captions, music, and sound effects |
| **Subtitles** | Frame-accurate `VTT` / `SRT` subtitle files generated from the same timeline clock |
| **Editable project** | Standalone folder with `content/production.json`, `src/scene.mjs`, style renderers, fonts, and audio stems |
| **Built-in CLI** | `npm run doctor`, `check`, `preview` (fast low-res slice), `build`, `verify`, and `serve` |
| **QA & review tools** | Frame extraction, contact sheets, face-consistency crops, and MP4 decode verification |

## Requirements

| Tool | Used for |
|---|---|
| **macOS or Linux** (Windows via WSL2) | Shell scripts, rendering pipeline, and speech tools |
| **Python 3.11+** (`venv` & `pip`) | Project scaffolding, build orchestration, TTS helpers, and verification |
| **Node.js 22+** (24 recommended) & `npm` | Canvas / Three.js scene rendering and per-project scripts |
| **FFmpeg & FFprobe** | Audio mixing, color-accurate H.264 encoding, frame extraction, and decode checks |

Voiceover can use your own recorded WAVs, a local/configured Chatterbox TTS service, or the optional Edge TTS helper (requires internet).

<details>
<summary><b>Manual commands: rebuild the Whiteboard sample film</b></summary>

Usually your agent runs these for you, but you can also build the released Whiteboard Explainer demo by hand from the repository root:

```bash
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Render an 8-second preview first, then build the full 3-minute film
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

Open `http://127.0.0.1:8246/` in your browser. The finished video is saved to `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`. (Pass `--edition all` to `fetch_demo.py` and `--edition long` to build the full-length edition.)

</details>

<details>
<summary><b>Repository structure & contributing</b></summary>

```text
codex-film-studio/
├── AGENTS.md                # Core instructions for coding agents
├── DIRECTOR.md              # Storytelling, pacing, and visual direction guide
├── TECHNIQUE.md             # Build pipeline, timeline clock, and technical rules
├── styles.json              # Master registry of all 69 styles and their capabilities
├── styles/<id>/             # Per-style packages (STYLE.md, starter/ or studio/, showcase/)
├── methods/                 # Cross-style workflows (narration, Foley, continuity, QA, replay)
├── runtime/                 # Shared build, audio mixer, subtitle, and verification runtime
├── scripts/                 # Project creator (new_film.py), plugin packager, catalog sync, tests
├── catalog/                 # Web showcase UI and style finder assets
└── .agents/skills/          # Agent skills (codex-film and standalone style skills)
```

Want to add a new visual style? Put reusable style rules, blank starter templates, and generic tools under `styles/<id>/`, register it in `styles.json`, and run `python3 scripts/update_style_index.py` to sync the catalogs. Keep story-specific scripts, portraits, and rendered videos in external project folders. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/pages.md](docs/pages.md) for full details.

</details>

## Audio, assets & reproduction

- **Git stays lightweight:** Source code, open-licensed fonts, and small instrument samples live in Git. Full sample videos, voiceover WAVs, and timing manifests live in checksum-verified GitHub Releases.
- **Honest sample replay:** Rebuilding a sample film word-for-word requires its original composition and source assets. Whiteboard Explainer includes a public demo fetcher (`scripts/fetch_demo.py`); other styles require an exported source bundle (`--replay-bundle`). See [methods/reproduction.md](methods/reproduction.md#portable-archives-and-acquisition).
- **Real-person likeness:** Styles never bundle real people's faces as reusable assets. If your story features a real person, provide their portrait in your external project.

## License & acknowledgements

- **Code, documentation, and layout:** [MIT License](LICENSE)
- **Original sample films and stills:** [CC BY 4.0](MEDIA-LICENSE.md)
- **Third-party assets:** Bundled fonts, instrument samples, archival clips, and satellite imagery retain their original licenses and attributions. See [frame-source credits](docs/readme/README.md#frame-sources), [Whiteboard sample credits](styles/whiteboard/studio/CREDITS.md), and [README artwork notes](docs/readme/README.md).

Created by **[LeoGuoLabs](https://x.com/LeoGuoLabs)** and built with OpenAI Codex. The visual style-library concept was inspired by **[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)** by [@lemomo_ai](https://x.com/lemomo_ai).

## Star history

<a href="https://www.star-history.com/#leoguolabs/codex-film-studio&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
  </picture>
</a>
