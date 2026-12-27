<div align="center">

<img alt="Codex Film Studio logo" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

**English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [हिन्दी](README.hi.md)

[![Style Library](https://img.shields.io/badge/Style%20Library-live%20previews-ed9a7d)](https://codexfilmstudio.top/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![Code License](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Media License](https://img.shields.io/badge/media-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-plugin%20%26%20skill-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="Follow @LeoGuoLabs on X" width="176" height="28"></a>
</p>

https://github.com/user-attachments/assets/3ae09892-3570-41f6-99c5-66b27878ef8e

<p>
  <strong>The Full Stop</strong> — <em>One dot. 76 styles.</em> (108s promo film rendered in code across all 76 styles)<br>
  <a href="https://codexfilmstudio.top/#premiere"><strong>▶ Watch 1080p Premiere (5-language subtitles)</strong></a> · <a href="https://github.com/leoguolabs/codex-film-studio/releases/download/finished-style-films-v1/full-stop-1080p-80addfa028b5.mp4">Download 1080p MP4</a>
</p>

[**Browse styles by category**](#the-styles) · [**▶ Open the online style library**](https://codexfilmstudio.top/) · [**🎬 Watch the Whiteboard walkthrough**](https://codexfilmstudio.top/cases/whiteboard-rebuild/) · [**🤝 Contribute a style**](CONTRIBUTING.md)

</div>

## What it does

Tell Codex or your coding agent: *"Make a 3-minute whiteboard explainer about how pulleys work."* The agent picks a visual style, sets up a clean project folder outside this repo, writes the script, draws and animates the scenes in code, adds voiceover, captions, music, and sound effects, checks the rendered video, and hands you a finished **1080p MP4** along with the **editable source project**.

This is **not** a black-box AI video generator. Every frame, camera move, caption, and sound cue is driven by code on a single timeline—so text stays sharp, timing stays locked to the voice, and you can ask the agent to tweak any single line, drawing, or beat afterward.

Already shooting real video? Check out our guides on [choosing video editing software](https://codexfilmstudio.top/guides/choose-video-editing-software/) or [editing footage with Codex, subtitles, and music](https://codexfilmstudio.top/guides/how-to-edit-a-video-with-codex/).

## What's new

> [!IMPORTANT]
> ### 🎬 Film Styles & Bundled Codex Plugin
> Browse the [style categories](#the-styles) to find production kits for whiteboard explainers, print animation, cel cartoons, and more. The library also includes a one-step Codex plugin packager.

- **Premiere: [*The Full Stop*](https://codexfilmstudio.top/#premiere) (*One dot. 76 styles.*)** · A 108-second promo film following the red Full Stop through all 76 visual styles in one continuous story, now playing above and in the [online premiere](https://codexfilmstudio.top/#premiere) with 5-language subtitles and 1080p streaming.
- Each style has one featured film. Start with [Slipnote · The Missing Beat](https://codexfilmstudio.top/styles/desktop-pixel/showcase/#screening), then try [First in Line](https://codexfilmstudio.top/styles/sunlit-relay/showcase/#screening) and [A Hair Apart](https://codexfilmstudio.top/styles/phosphor-scope/showcase/#screening).
- **New screening rooms & styles** · Added [*Emulsion Needle*](https://codexfilmstudio.top/styles/scratch-film/showcase/) (`scratch-film`), [*Silver Window Double Exposure*](https://codexfilmstudio.top/styles/double-exposure/showcase/) (`double-exposure`), and [*Midnight Keynote*](https://codexfilmstudio.top/styles/dark-keynote/showcase/) (`dark-keynote`) with frame-accurate Foley and online previews.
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

Install the plugin with all 76 styles from GitHub, then open a new Codex chat in your workspace.

```bash
codex plugin marketplace add leoguolabs/codex-film-studio --ref plugin-v0.4.4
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
| `Make an explainer on how vaccines work. Pick a style that fits.` | Chooses a suitable style from the library, explains why it fits, and produces the full film |
| `Use Mid-century Cartoon to make a 2-minute story about coffee for beginners.` | Uses `midcentury-cartoon` rules and renderer, builds custom characters and scenes for your topic, and outputs 1080p MP4 + project |
| `Slow down the opening, make the narration warmer, and export a 9:16 vertical cut.` | Updates scenes, voice timing, captions, and sound together in the same project |
| `Recreate the Whiteboard Explainer sample film from its original sources.` | Downloads the verified demo assets and rebuilds the exact sample film (if a style's original source bundle isn't public, the agent tells you upfront instead of faking it) |

<details>
<summary><b>Copy-paste starter prompt for a brand-new film</b></summary>

```text
Use the [Style Name, e.g. Mid-century Cartoon] style to make a [duration, e.g. 2-minute] film about [your topic] for [target audience], with [English/Chinese] narration and subtitles. Set up the independent project and environment yourself, then write the script, draw and animate the scenes, and mix the audio. Check the rendered frames and audio, fix any visual or timing issues, and deliver the 1080p MP4 plus the editable project folder.
```

</details>

## The styles

<!-- capability-summary:start -->

**76 styles** · 72 executable production kits, including 1 with a complete editable sample project (Whiteboard Explainer)

<!-- capability-summary:end -->

Choose a category, click a preview to explore the style, or click the title to watch the film. See the [capability table](styles/README.md#capabilities--能力与网页) for renderer and source availability.

<!-- style-atlas:start -->

[Editing and Documentary](#editing-and-documentary) · [Painting and Illustration](#painting-and-illustration) · [Sketches and Boards](#sketches-and-boards) · [Traditional Crafts](#traditional-crafts) · [Printmaking and Collage](#printmaking-and-collage) · [Motion Graphics and Typography](#motion-graphics-and-typography) · [Engineering Diagrams](#engineering-diagrams) · [Cartoons and Comics](#cartoons-and-comics) · [Game Aesthetics](#game-aesthetics) · [Film and Optical Effects](#film-and-optical-effects) · [Screens and Interfaces](#screens-and-interfaces) · [Miniatures and Paper Stages](#miniatures-and-paper-stages) · [Scientific Imaging and Survey](#scientific-imaging-and-survey) · [Data and Maps](#data-and-maps)

### Editing and Documentary

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/caption-news/showcase/"><img src="docs/readme/motion/caption-news.gif" alt="Caption News — animated film preview" width="240"></a><br>
<strong>Caption News</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/caption-news/showcase/#screening">▶ The Week in Tech + AI</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/newsreel/showcase/"><img src="docs/readme/motion/newsreel.gif" alt="Newsreel — animated film preview" width="240"></a><br>
<strong>Newsreel</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/newsreel/showcase/#screening">▶ The Weekend Machine</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/countdown/showcase/"><img src="docs/readme/motion/countdown.gif" alt="Live Countdown Split-screen — animated film preview" width="240"></a><br>
<strong>Live Countdown Split-screen</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/countdown/showcase/#screening">▶ One Last Runway</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/city-symphony/showcase/"><img src="docs/readme/motion/city-symphony.gif" alt="City Symphony — animated film preview" width="240"></a><br>
<strong>City Symphony</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/city-symphony/showcase/#screening">▶ At the Western Gate</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/visual-investigation/showcase/"><img src="docs/readme/motion/visual-investigation.gif" alt="Visual Investigation — animated film preview" width="240"></a><br>
<strong>Visual Investigation</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/visual-investigation/showcase/#screening">▶ Thirty-Nine Seconds</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/telestrator/showcase/"><img src="docs/readme/motion/telestrator.gif" alt="Sports Telestrator — animated film preview" width="240"></a><br>
<strong>Sports Telestrator</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/telestrator/showcase/#screening">▶ Wrong Foot</a></sub>
</td>
</tr>
</table>

### Painting and Illustration

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/watercolor/showcase/"><img src="docs/readme/motion/watercolor.gif" alt="Watercolor Field Journal — animated film preview" width="240"></a><br>
<strong>Watercolor Field Journal</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/watercolor/showcase/#screening">▶ A Raindrop’s Passenger</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/impasto/showcase/"><img src="docs/readme/motion/impasto.gif" alt="Impasto Oil Painting — animated film preview" width="240"></a><br>
<strong>Impasto Oil Painting</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/impasto/showcase/#screening">▶ The Last Ferry</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/urban-sketch/showcase/"><img src="docs/readme/motion/urban-sketch.gif" alt="Urban Sketch · Pen and Wash — animated film preview" width="240"></a><br>
<strong>Urban Sketch · Pen and Wash</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/urban-sketch/showcase/#screening">▶ The Bread Lift</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/colored-pencil/showcase/"><img src="docs/readme/motion/colored-pencil.gif" alt="Colored-Pencil Science Illustration — animated film preview" width="240"></a><br>
<strong>Colored-Pencil Science Illustration</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/colored-pencil/showcase/#screening">▶ After the Rain</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/luminous-worlds/showcase/"><img src="docs/readme/motion/luminous-worlds.gif" alt="Luminous Worlds — animated film preview" width="240"></a><br>
<strong>Luminous Worlds</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/luminous-worlds/showcase/#screening">▶ The Sleeping World</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/vivid-science/showcase/"><img src="docs/readme/motion/vivid-science.gif" alt="Vivid Science — animated film preview" width="240"></a><br>
<strong>Vivid Science</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/vivid-science/showcase/#screening">▶ The Ocean’s Night Shift</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/firefly-pointillism/showcase/"><img src="docs/readme/motion/firefly-pointillism.gif" alt="Firefly Nocturne — animated film preview" width="240"></a><br>
<strong>Firefly Nocturne</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/firefly-pointillism/showcase/#screening">▶ The Night Catch</a></sub>
</td>
</tr>
</table>

### Sketches and Boards

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/whiteboard/studio/#screening"><img src="docs/readme/motion/whiteboard.gif" alt="Whiteboard Explainer — animated film preview" width="240"></a><br>
<strong>Whiteboard Explainer</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/whiteboard/studio/#screening">▶ Does AI Help You Learn?</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/marker-paper/showcase/"><img src="docs/readme/motion/marker-paper.gif" alt="Marker on Paper — animated film preview" width="240"></a><br>
<strong>Marker on Paper</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/marker-paper/showcase/#screening">▶ Which Pizza Wins?</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/ipad-sketch/showcase/"><img src="docs/readme/motion/ipad-sketch.gif" alt="Tablet Sketch Explainer — animated film preview" width="240"></a><br>
<strong>Tablet Sketch Explainer</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/ipad-sketch/showcase/#screening">▶ The Long Way Down</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/sketchnote/showcase/"><img src="docs/readme/motion/sketchnote.gif" alt="Sketchnote — animated film preview" width="240"></a><br>
<strong>Sketchnote</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/sketchnote/showcase/#screening">▶ Inside a Popcorn Kernel</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/stick-explainer/showcase/"><img src="docs/readme/motion/stick-explainer.gif" alt="Stick-figure Explainer — animated film preview" width="240"></a><br>
<strong>Stick-figure Explainer</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/stick-explainer/showcase/#screening">▶ Who’s in the Middle?</a></sub>
</td>
</tr>
</table>

### Traditional Crafts

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/ink-wash/showcase/"><img src="docs/readme/motion/ink-wash.gif" alt="Xuan Ink Wash — animated film preview" width="240"></a><br>
<strong>Xuan Ink Wash</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/ink-wash/showcase/#screening">▶ A Mouthful of Moon</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/shadow-puppet/showcase/"><img src="docs/readme/motion/shadow-puppet.gif" alt="Shadow Puppetry — animated film preview" width="240"></a><br>
<strong>Shadow Puppetry</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/shadow-puppet/showcase/#screening">▶ The Quiet Bell</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/papercut-red/showcase/"><img src="docs/readme/motion/papercut-red.gif" alt="Vermilion Paper Cut — animated film preview" width="240"></a><br>
<strong>Vermilion Paper Cut</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/papercut-red/showcase/#screening">▶ The Wind’s Two Tails</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/paper-lantern/showcase/"><img src="docs/readme/motion/paper-lantern.gif" alt="Paper Lightbox — animated film preview" width="240"></a><br>
<strong>Paper Lightbox</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/paper-lantern/showcase/#screening">▶ The Bell in the Fog</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/stained-glass/showcase/"><img src="docs/readme/motion/stained-glass.gif" alt="Stained Glass — animated film preview" width="240"></a><br>
<strong>Stained Glass</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/stained-glass/showcase/#screening">▶ The Moon in the Tide</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/gilded-miniature/showcase/"><img src="docs/readme/motion/gilded-miniature.gif" alt="Gilded Miniature — animated film preview" width="240"></a><br>
<strong>Gilded Miniature</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/gilded-miniature/showcase/#screening">▶ The Heron’s Pin</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/illuminated-folktale/showcase/"><img src="docs/readme/motion/illuminated-folktale.gif" alt="Illuminated Folktale — animated film preview" width="240"></a><br>
<strong>Illuminated Folktale</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/illuminated-folktale/showcase/#screening">▶ The Bell Under the Tide</a></sub>
</td>
</tr>
</table>

### Printmaking and Collage

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/woodcut/showcase/"><img src="docs/readme/motion/woodcut.gif" alt="Woodcut on Laid Paper — animated film preview" width="240"></a><br>
<strong>Woodcut on Laid Paper</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/woodcut/showcase/#screening">▶ A Wick Against the Sea</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/ukiyoe/showcase/"><img src="docs/readme/motion/ukiyoe.gif" alt="Ukiyo-e Woodblock — animated film preview" width="240"></a><br>
<strong>Ukiyo-e Woodblock</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/ukiyoe/showcase/#screening">▶ The Fourth Corner</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/copperplate/showcase/"><img src="docs/readme/motion/copperplate.gif" alt="Copperplate Studies — animated film preview" width="240"></a><br>
<strong>Copperplate Studies</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/copperplate/showcase/#screening">▶ The Maple Keys, Plate IX</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/risograph/showcase/"><img src="docs/readme/motion/risograph.gif" alt="Risograph Print — animated film preview" width="240"></a><br>
<strong>Risograph Print</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/risograph/showcase/#screening">▶ One More Turn</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/silkscreen-poster/showcase/"><img src="docs/readme/motion/silkscreen-poster.gif" alt="Silkscreen Travel Poster — animated film preview" width="240"></a><br>
<strong>Silkscreen Travel Poster</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/silkscreen-poster/showcase/#screening">▶ A Stair in the Water</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/pop-art/showcase/"><img src="docs/readme/motion/pop-art.gif" alt="Pop Art — animated film preview" width="240"></a><br>
<strong>Pop Art</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/pop-art/showcase/#screening">▶ A Little Push</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/halftone-dossier/showcase/"><img src="docs/readme/motion/halftone-dossier.gif" alt="Halftone Dossier — animated film preview" width="240"></a><br>
<strong>Halftone Dossier</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/halftone-dossier/showcase/#screening">▶ The Coffee Case</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/art-collage/showcase/"><img src="docs/readme/motion/art-collage.gif" alt="Art Collage — animated film preview" width="240"></a><br>
<strong>Art Collage</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/art-collage/showcase/#screening">▶ Does AI Help You Learn or Just Finish?</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/vintage-collage/showcase/"><img src="docs/readme/motion/vintage-collage.gif" alt="Vintage Engraving Collage — animated film preview" width="240"></a><br>
<strong>Vintage Engraving Collage</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/vintage-collage/showcase/#screening">▶ Four Hooves in the Air</a></sub>
</td>
</tr>
</table>

### Motion Graphics and Typography

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/art-deco/showcase/"><img src="docs/readme/motion/art-deco.gif" alt="Art Deco — animated film preview" width="240"></a><br>
<strong>Art Deco</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/art-deco/showcase/#screening">▶ The Last Frequency</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/spy-titles/showcase/"><img src="docs/readme/motion/spy-titles.gif" alt="Cut-Paper Spy Titles — animated film preview" width="240"></a><br>
<strong>Cut-Paper Spy Titles</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/spy-titles/showcase/#screening">▶ The Lost Downbeat</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/pictogram-motion/showcase/"><img src="docs/readme/motion/pictogram-motion.gif" alt="Pictogram Motion — animated film preview" width="240"></a><br>
<strong>Pictogram Motion</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/pictogram-motion/showcase/#screening">▶ Last Post</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/bauhaus-shapes/showcase/"><img src="docs/readme/motion/bauhaus-shapes.gif" alt="Bauhaus Shapes — animated film preview" width="240"></a><br>
<strong>Bauhaus Shapes</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/bauhaus-shapes/showcase/#screening">▶ Double the Square</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/silhouette-rhythm/showcase/"><img src="docs/readme/motion/silhouette-rhythm.gif" alt="Silhouette Rhythm — animated film preview" width="240"></a><br>
<strong>Silhouette Rhythm</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/silhouette-rhythm/showcase/#screening">▶ A Little Lift</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/scale-zoom/showcase/"><img src="docs/readme/motion/scale-zoom.gif" alt="Scale Zoom — animated film preview" width="240"></a><br>
<strong>Scale Zoom</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/scale-zoom/showcase/#screening">▶ A Ring in Pieces</a></sub>
</td>
</tr>
</table>

### Engineering Diagrams

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/blueprint/showcase/"><img src="docs/readme/motion/blueprint.gif" alt="Cyanotype Drawing Office — animated film preview" width="240"></a><br>
<strong>Cyanotype Drawing Office</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/blueprint/showcase/#screening">▶ The Moth Press</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/line-cutaway/showcase/"><img src="docs/readme/motion/line-cutaway.gif" alt="Line Cutaway — animated film preview" width="240"></a><br>
<strong>Line Cutaway</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/line-cutaway/showcase/#screening">▶ Ball Check Valve</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/exploded-teardown/showcase/"><img src="docs/readme/motion/exploded-teardown.gif" alt="Exploded Teardown — animated film preview" width="240"></a><br>
<strong>Exploded Teardown</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/exploded-teardown/showcase/#screening">▶ Inside an Imaging Satellite</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/precise-mechanism/showcase/"><img src="docs/readme/motion/precise-mechanism.gif" alt="Mechanism Atlas — animated film preview" width="240"></a><br>
<strong>Mechanism Atlas</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/precise-mechanism/showcase/#screening">▶ One Picture at Rest</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/foldout-manual/showcase/"><img src="docs/readme/motion/foldout-manual.gif" alt="Foldout Manual — animated film preview" width="240"></a><br>
<strong>Foldout Manual</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/foldout-manual/showcase/#screening">▶ Lunchbox Sparrows</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/pen-plotter/showcase/"><img src="docs/readme/motion/pen-plotter.gif" alt="Lamplit Plotter — animated film preview" width="240"></a><br>
<strong>Lamplit Plotter</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/pen-plotter/showcase/#screening">▶ The Quiet Between Two Ripples</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/assembly-line-diagram/showcase/"><img src="docs/readme/motion/assembly-line-diagram.gif" alt="Factory Cutaway Theatre — animated film preview" width="240"></a><br>
<strong>Factory Cutaway Theatre</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/assembly-line-diagram/showcase/#screening">▶ The Clockwork Orchestra</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/copper-signal/showcase/"><img src="docs/readme/motion/copper-signal.gif" alt="Copper Signal — animated film preview" width="240"></a><br>
<strong>Copper Signal</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/copper-signal/showcase/#screening">▶ Return Path</a></sub>
</td>
</tr>
</table>

### Cartoons and Comics

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/midcentury-cartoon/showcase/"><img src="docs/readme/motion/midcentury-cartoon.gif" alt="Mid-century Cartoon — animated film preview" width="240"></a><br>
<strong>Mid-century Cartoon</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/midcentury-cartoon/showcase/#screening">▶ Does AI Help You Learn?</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/rubber-hose/showcase/"><img src="docs/readme/motion/rubber-hose.gif" alt="Rubber Hose Matinee — animated film preview" width="240"></a><br>
<strong>Rubber Hose Matinee</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/rubber-hose/showcase/#screening">▶ Mind the Dot!</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/night-shift-cels/showcase/"><img src="docs/readme/motion/night-shift-cels.gif" alt="Night Shift Cels — animated film preview" width="240"></a><br>
<strong>Night Shift Cels</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/night-shift-cels/showcase/#screening">▶ The Dark Mile</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/scifi-sitcom/showcase/"><img src="docs/readme/motion/scifi-sitcom.gif" alt="Sci-Fi Sitcom Toon — animated film preview" width="240"></a><br>
<strong>Sci-Fi Sitcom Toon</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/scifi-sitcom/showcase/#screening">▶ The House Gets Coffee</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/manga-panels/showcase/"><img src="docs/readme/motion/manga-panels.gif" alt="Moving Manga Panels — animated film preview" width="240"></a><br>
<strong>Moving Manga Panels</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/manga-panels/showcase/#screening">▶ One More Click</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/comic-history/showcase/"><img src="docs/readme/motion/comic-history.gif" alt="Brass-Pin Atlas Theatre — animated film preview" width="240"></a><br>
<strong>Brass-Pin Atlas Theatre</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/comic-history/showcase/#screening">▶ Before Breakfast</a></sub>
</td>
</tr>
</table>

### Game Aesthetics

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/pixel-rpg/showcase/"><img src="docs/readme/motion/pixel-rpg.gif" alt="Cartridge Theatre — animated film preview" width="240"></a><br>
<strong>Cartridge Theatre</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/pixel-rpg/showcase/#screening">▶ The Fog Bell</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/microgame/showcase/"><img src="docs/readme/motion/microgame.gif" alt="Microgame Frenzy — animated film preview" width="240"></a><br>
<strong>Microgame Frenzy</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/microgame/showcase/#screening">▶ Midnight Bakery</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/score-track/showcase/"><img src="docs/readme/motion/score-track.gif" alt="Score Track — animated film preview" width="240"></a><br>
<strong>Score Track</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/score-track/showcase/#screening">▶ The Clockmaker’s Run</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/one-bit-inquiry/showcase/"><img src="docs/readme/motion/one-bit-inquiry.gif" alt="One-Bit Inquiry — animated film preview" width="240"></a><br>
<strong>One-Bit Inquiry</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/one-bit-inquiry/showcase/#screening">▶ The Missing Minute at Black Fell</a></sub>
</td>
</tr>
</table>

### Film and Optical Effects

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/scratch-film/showcase/"><img src="docs/readme/motion/scratch-film.gif" alt="Emulsion Needle — animated film preview" width="240"></a><br>
<strong>Emulsion Needle</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/scratch-film/showcase/#screening">▶ One Wing Down</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/double-exposure/showcase/"><img src="docs/readme/motion/double-exposure.gif" alt="Silver Window Double Exposure — animated film preview" width="240"></a><br>
<strong>Silver Window Double Exposure</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/double-exposure/showcase/#screening">▶ Leave the Light On</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/neon-tubes/showcase/"><img src="docs/readme/motion/neon-tubes.gif" alt="Rainlit Glass — animated film preview" width="240"></a><br>
<strong>Rainlit Glass</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/neon-tubes/showcase/#screening">▶ One More Cup</a></sub>
</td>
</tr>
</table>

### Screens and Interfaces

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/dark-keynote/showcase/"><img src="docs/readme/motion/dark-keynote.gif" alt="Midnight Keynote — animated film preview" width="240"></a><br>
<strong>Midnight Keynote</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/dark-keynote/showcase/#screening">▶ Slatefold</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/desktop-pixel/showcase/"><img src="docs/readme/motion/desktop-pixel.gif" alt="Desktop Pixel Theatre — animated film preview" width="240"></a><br>
<strong>Desktop Pixel Theatre</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/desktop-pixel/showcase/#screening">▶ Slipnote · The Missing Beat</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/hologram-hud/showcase/"><img src="docs/readme/motion/hologram-hud.gif" alt="Sci-fi Hologram HUD — animated film preview" width="240"></a><br>
<strong>Sci-fi Hologram HUD</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/hologram-hud/showcase/#screening">▶ LYRA · Systems in Space</a></sub>
</td>
</tr>
</table>

### Miniatures and Paper Stages

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/workbench-clay/showcase/"><img src="docs/readme/motion/workbench-clay.gif" alt="Workbench Clay — animated film preview" width="240"></a><br>
<strong>Workbench Clay</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/workbench-clay/showcase/#screening">▶ Ring Quietly</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/popup-storybook/showcase/"><img src="docs/readme/motion/popup-storybook.gif" alt="Pop-Up Storybook — animated film preview" width="240"></a><br>
<strong>Pop-Up Storybook</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/popup-storybook/showcase/#screening">▶ The Button Ferry</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/sunlit-relay/showcase/"><img src="docs/readme/motion/sunlit-relay.gif" alt="Sunlit Card Relay — animated film preview" width="240"></a><br>
<strong>Sunlit Card Relay</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/sunlit-relay/showcase/#screening">▶ First in Line</a></sub>
</td>
</tr>
</table>

### Scientific Imaging and Survey

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/satellite-briefing/showcase/"><img src="docs/readme/motion/satellite-briefing.gif" alt="Satellite Briefing — animated film preview" width="240"></a><br>
<strong>Satellite Briefing</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/satellite-briefing/showcase/#screening">▶ Three Days in Singapore</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/lidar-survey/showcase/"><img src="docs/readme/motion/lidar-survey.gif" alt="LiDAR Survey — animated film preview" width="240"></a><br>
<strong>LiDAR Survey</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/lidar-survey/showcase/#screening">▶ The Height of a Forest</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/molecular-stage/showcase/"><img src="docs/readme/motion/molecular-stage.gif" alt="Molecular Stage — animated film preview" width="240"></a><br>
<strong>Molecular Stage</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/molecular-stage/showcase/#screening">▶ The Folding Chamber</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/phosphor-scope/showcase/"><img src="docs/readme/motion/phosphor-scope.gif" alt="Phosphor Scope — animated film preview" width="240"></a><br>
<strong>Phosphor Scope</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/phosphor-scope/showcase/#screening">▶ A Hair Apart</a></sub>
</td>
</tr>
</table>

### Data and Maps

<table>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/line-chart-comedy/showcase/"><img src="docs/readme/motion/line-chart-comedy.gif" alt="Animated Line Chart Comedy — animated film preview" width="240"></a><br>
<strong>Animated Line Chart Comedy</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/line-chart-comedy/showcase/#screening">▶ Eight Economies, 1950–2026</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/isometric-route/showcase/"><img src="docs/readme/motion/isometric-route.gif" alt="Isometric Route Atlas — animated film preview" width="240"></a><br>
<strong>Isometric Route Atlas</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/isometric-route/showcase/#screening">▶ Round Trip</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/iso-infographic/showcase/"><img src="docs/readme/motion/iso-infographic.gif" alt="Isometric Infographic — animated film preview" width="240"></a><br>
<strong>Isometric Infographic</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/iso-infographic/showcase/#screening">▶ One Blue Thread</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/prismatic-atlas/showcase/"><img src="docs/readme/motion/prismatic-atlas.gif" alt="Prismatic Atlas — animated film preview" width="240"></a><br>
<strong>Prismatic Atlas</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/prismatic-atlas/showcase/#screening">▶ The Secret Life of a Snowflake</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://codexfilmstudio.top/styles/streamline-atlas/showcase/"><img src="docs/readme/motion/streamline-atlas.gif" alt="Streamline Atlas — animated film preview" width="240"></a><br>
<strong>Streamline Atlas</strong>
<br><sub><a href="https://codexfilmstudio.top/styles/streamline-atlas/showcase/#screening">▶ The Tidal Throat</a></sub>
</td>
</tr>
</table>

<!-- style-atlas:end -->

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

You can import your own WAV recordings or specify your preferred TTS tool for narration. The optional Edge TTS helper needs internet access and works without a personal API key. Time shots and captions to the finished audio.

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
cd ../../..
python3 scripts/serve_styles.py --port 8246
```

Open `http://127.0.0.1:8246/styles/whiteboard/studio/index.html#screening` in your browser. The finished video is saved to `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`.

</details>

<details>
<summary><b>Repository structure & contributing</b></summary>

```text
codex-film-studio/
├── AGENTS.md                # Core instructions for coding agents
├── DIRECTOR.md              # Storytelling, pacing, and visual direction guide
├── TECHNIQUE.md             # Build pipeline, timeline clock, and technical rules
├── styles.json              # Master registry of styles and their capabilities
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
