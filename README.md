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
  <img src="docs/readme/cover-en.png" alt="Codex Film Studio — visual styles for code-rendered films" width="100%">
</a>

[**Browse styles by category**](#the-styles) · [**▶ Open the online style library**](https://leoguolabs.github.io/codex-film-studio/) · [**🎬 Watch the Whiteboard walkthrough**](https://leoguolabs.github.io/codex-film-studio/cases/whiteboard-rebuild/) · [**🤝 Contribute a style**](CONTRIBUTING.md)

</div>

## What it does

Tell Codex or your coding agent: *"Make a 3-minute whiteboard explainer about how pulleys work."* The agent picks a visual style, sets up a clean project folder outside this repo, writes the script, draws and animates the scenes in code, adds voiceover, captions, music, and sound effects, checks the rendered video, and hands you a finished **1080p MP4** along with the **editable source project**.

This is **not** a black-box AI video generator. Every frame, camera move, caption, and sound cue is driven by code on a single timeline—so text stays sharp, timing stays locked to the voice, and you can ask the agent to tweak any single line, drawing, or beat afterward.

Already shooting real video? Check out our guides on [choosing video editing software](https://leoguolabs.github.io/codex-film-studio/guides/choose-video-editing-software/) or [editing footage with Codex, subtitles, and music](https://leoguolabs.github.io/codex-film-studio/guides/how-to-edit-a-video-with-codex/).

## What's new

> [!IMPORTANT]
> ### 🎬 Film Styles & Bundled Codex Plugin
> Browse the [style categories](#the-styles) to find production kits for whiteboard explainers, print animation, cel cartoons, and more. The library also includes a one-step Codex plugin packager.

- Roll the desk forward in [**Sunlit Card Relay**](https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=en). A little book walks to the holds shelf, and two beetles run the ticket booth in the second film.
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

**70 styles** · 66 executable production kits, including 1 with a complete editable sample project (Whiteboard Explainer)

<!-- capability-summary:end -->

Jump to a category and click a card to open its style page or guide. Cards with published films link directly to a sample. See the [capability table](styles/README.md#capabilities--能力与网页) for renderer and source availability.

<!-- style-atlas:start -->

[Editing and Documentary](#editing-and-documentary) · [Painting and Illustration](#painting-and-illustration) · [Sketches and Boards](#sketches-and-boards) · [Traditional Crafts](#traditional-crafts) · [Printmaking and Collage](#printmaking-and-collage) · [Motion Graphics and Typography](#motion-graphics-and-typography) · [Engineering Diagrams](#engineering-diagrams) · [Cartoons and Comics](#cartoons-and-comics) · [Game Aesthetics](#game-aesthetics) · [Film and Optical Effects](#film-and-optical-effects) · [Screens and Interfaces](#screens-and-interfaces) · [Miniatures and Paper Stages](#miniatures-and-paper-stages) · [Scientific Imaging and Survey](#scientific-imaging-and-survey) · [Data and Maps](#data-and-maps)

### Editing and Documentary

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/caption-news.jpg" alt="Caption News — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en"><strong>Caption News</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening"><img src="styles/newsreel/showcase/preview.jpg" alt="Newsreel — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en"><strong>Newsreel</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
Preview to come<br>
<a href="styles/countdown/STYLE.md"><strong>Live Countdown Split-screen</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/city-symphony.jpg" alt="City Symphony — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en"><strong>City Symphony</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/visual-investigation.jpg" alt="Visual Investigation — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en"><strong>Visual Investigation</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/telestrator.jpg" alt="Sports Telestrator — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en"><strong>Sports Telestrator</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Painting and Illustration

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/watercolor.jpg" alt="Watercolor Field Journal — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en"><strong>Watercolor Field Journal</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/impasto.jpg" alt="Impasto Oil Painting — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en"><strong>Impasto Oil Painting</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/urban-sketch.jpg" alt="Urban Sketch · Pen and Wash — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en"><strong>Urban Sketch · Pen and Wash</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/colored-pencil.jpg" alt="Colored-Pencil Science Illustration — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en"><strong>Colored-Pencil Science Illustration</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/luminous-worlds.jpg" alt="Luminous Worlds — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en"><strong>Luminous Worlds</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/vivid-science.jpg" alt="Vivid Science — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en"><strong>Vivid Science</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Sketches and Boards

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en"><img src="docs/readme/frames/whiteboard.jpg" alt="Whiteboard Explainer — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en"><strong>Whiteboard Explainer</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en"><img src="docs/readme/frames/marker-paper.jpg" alt="Marker on Paper — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en"><strong>Marker on Paper</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ipad-sketch.jpg" alt="Tablet Sketch Explainer — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en"><strong>Tablet Sketch Explainer</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/sketchnote.jpg" alt="Sketchnote — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en"><strong>Sketchnote</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/stick-explainer.jpg" alt="Stick-figure Explainer — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en"><strong>Stick-figure Explainer</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Traditional Crafts

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ink-wash.jpg" alt="Xuan Ink Wash — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en"><strong>Xuan Ink Wash</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en"><img src="docs/readme/frames/shadow-puppet.jpg" alt="Shadow Puppetry — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en"><strong>Shadow Puppetry</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=en"><img src="docs/readme/frames/papercut-red.jpg" alt="Vermilion Paper Cut — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=en"><strong>Vermilion Paper Cut</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en"><img src="docs/readme/frames/paper-lantern.jpg" alt="Paper Lightbox — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en"><strong>Paper Lightbox</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#light"><img src="docs/readme/frames/stained-glass.jpg" alt="Stained Glass — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#light"><strong>Stained Glass</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/gilded-miniature.jpg" alt="Gilded Miniature — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en"><strong>Gilded Miniature</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/illuminated-folktale.jpg" alt="Illuminated Folktale — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en"><strong>Illuminated Folktale</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Printmaking and Collage

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/woodcut.jpg" alt="Woodcut on Laid Paper — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en"><strong>Woodcut on Laid Paper</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ukiyoe.jpg" alt="Ukiyo-e Woodblock — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en"><strong>Ukiyo-e Woodblock</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/copperplate.jpg" alt="Copperplate Studies — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en"><strong>Copperplate Studies</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/risograph.jpg" alt="Risograph Print — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en"><strong>Risograph Print</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/silkscreen-poster.jpg" alt="Silkscreen Travel Poster — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en"><strong>Silkscreen Travel Poster</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover"><img src="docs/readme/frames/pop-art.jpg" alt="Pop Art — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en"><strong>Pop Art</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/halftone-dossier.jpg" alt="Halftone Dossier — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en"><strong>Halftone Dossier</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film"><img src="docs/readme/frames/art-collage.jpg" alt="Art Collage — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en"><strong>Art Collage</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en"><img src="docs/readme/frames/vintage-collage.jpg" alt="Vintage Engraving Collage — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en"><strong>Vintage Engraving Collage</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Motion Graphics and Typography

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films"><img src="docs/readme/frames/art-deco.jpg" alt="Art Deco — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en"><strong>Art Deco</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/spy-titles.jpg" alt="Cut-Paper Spy Titles — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en"><strong>Cut-Paper Spy Titles</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey"><img src="docs/readme/frames/pictogram-motion.jpg" alt="Pictogram Motion — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey"><strong>Pictogram Motion</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en"><img src="docs/readme/frames/bauhaus-shapes.jpg" alt="Bauhaus Shapes — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en"><strong>Bauhaus Shapes</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en"><img src="docs/readme/frames/silhouette-rhythm.jpg" alt="Silhouette Rhythm — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en"><strong>Silhouette Rhythm</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en"><img src="docs/readme/frames/scale-zoom.jpg" alt="Scale Zoom — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en"><strong>Scale Zoom</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Engineering Diagrams

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/blueprint.jpg" alt="Cyanotype Drawing Office — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en"><strong>Cyanotype Drawing Office</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en"><img src="docs/readme/frames/line-cutaway.jpg" alt="Line Cutaway — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en"><strong>Line Cutaway</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening"><img src="styles/exploded-teardown/showcase/preview.jpg" alt="Exploded Teardown — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en"><strong>Exploded Teardown</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/precise-mechanism.jpg" alt="Mechanism Atlas — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en"><strong>Mechanism Atlas</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/foldout-manual.jpg" alt="Foldout Manual — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en"><strong>Foldout Manual</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/pen-plotter.jpg" alt="Lamplit Plotter — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en"><strong>Lamplit Plotter</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/assembly-line-diagram.jpg" alt="Factory Cutaway Theatre — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en"><strong>Factory Cutaway Theatre</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Cartoons and Comics

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en"><img src="docs/readme/frames/midcentury-cartoon.jpg" alt="Mid-century Cartoon — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en"><strong>Mid-century Cartoon</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/rubber-hose.jpg" alt="Rubber Hose Matinee — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en"><strong>Rubber Hose Matinee</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/night-shift-cels.jpg" alt="Night Shift Cels — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en"><strong>Night Shift Cels</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en"><img src="docs/readme/frames/scifi-sitcom.jpg" alt="Sci-Fi Sitcom Toon — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en"><strong>Sci-Fi Sitcom Toon</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel"><img src="docs/readme/frames/manga-panels.jpg" alt="Moving Manga Panels — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en"><strong>Moving Manga Panels</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/comic-history.jpg" alt="Brass-Pin Atlas Theatre — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en"><strong>Brass-Pin Atlas Theatre</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Game Aesthetics

<table>
<tr>
<td width="33%" valign="top">
Preview to come<br>
<a href="styles/pixel-rpg/STYLE.md"><strong>Cartridge Theatre</strong></a>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films"><img src="docs/readme/frames/microgame.jpg" alt="Microgame Frenzy — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en"><strong>Microgame Frenzy</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/score-track.jpg" alt="Score Track — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en"><strong>Score Track</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/one-bit-inquiry.jpg" alt="One-Bit Inquiry — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en"><strong>One-Bit Inquiry</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Film and Optical Effects

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en"><img src="docs/readme/frames/scratch-film.jpg" alt="Emulsion Needle — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en"><strong>Emulsion Needle</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en"><img src="docs/readme/frames/double-exposure.jpg" alt="Silver Window Double Exposure — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en"><strong>Silver Window Double Exposure</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Screens and Interfaces

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/dark-keynote.jpg" alt="Midnight Keynote — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en"><strong>Midnight Keynote</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening"><img src="styles/hologram-hud/showcase/preview.jpg" alt="Sci-fi Hologram HUD — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en"><strong>Sci-fi Hologram HUD</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Miniatures and Paper Stages

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en"><img src="docs/readme/frames/workbench-clay.jpg" alt="Workbench Clay — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en"><strong>Workbench Clay</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en"><img src="docs/readme/frames/popup-storybook.jpg" alt="Pop-Up Storybook — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en"><strong>Pop-Up Storybook</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=en"><img src="docs/readme/frames/sunlit-relay.jpg" alt="Sunlit Card Relay — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=en"><strong>Sunlit Card Relay</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Scientific Imaging and Survey

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en"><img src="docs/readme/frames/satellite-briefing.jpg" alt="Satellite Briefing — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en"><strong>Satellite Briefing</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films"><img src="docs/readme/frames/lidar-survey.jpg" alt="LiDAR Survey — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en"><strong>LiDAR Survey</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/molecular-stage.jpg" alt="Molecular Stage — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en"><strong>Molecular Stage</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
</table>

### Data and Maps

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films"><img src="docs/readme/frames/line-chart-comedy.jpg" alt="Animated Line Chart Comedy — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en"><strong>Animated Line Chart Comedy</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/isometric-route.jpg" alt="Isometric Route Atlas — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en"><strong>Isometric Route Atlas</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/iso-infographic.jpg" alt="Isometric Infographic — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en"><strong>Isometric Infographic</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening">Watch sample</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/prismatic-atlas.jpg" alt="Prismatic Atlas — film frame" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en"><strong>Prismatic Atlas</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening">Watch sample</a></sub>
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
