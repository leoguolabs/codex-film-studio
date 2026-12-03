<p align="center">
  <a href="https://leoguolabs.github.io/codex-film-studio/">
    <img src="docs/readme/cover-en.png" alt="Codex Film Studio cover with frames from whiteboard, collage and cartoon films" width="100%">
  </a>
</p>

<h1 align="center">Codex Film Studio</h1>

<p align="center">
  <a href="https://leoguolabs.github.io/codex-film-studio/"><strong>Open the style library ↗</strong></a> ·
  <a href="#make-your-film">Start creating</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

Codex Film Studio is an open-source library for making films with Codex. It
includes style guides, project templates, renderers and tools for checking
picture and sound. Each film puts the picture, camera, narration, captions and
sound on one timeline.

## Make your film

Tell Codex what to make in a local chat. Include the subject, audience, length
and language. Name a style, share a style page, or ask Codex to choose one.

> Use the Mid-century Cartoon style to make a three-minute film about [subject]
> for [audience], with English narration and subtitles. Read the studio's guides,
> create the project and prepare the environment yourself, then produce the
> script, drawings, animation and sound. Review the final pictures, motion and
> audio, fix observed problems, and deliver a 1080p MP4 and editable project.
> Tell me what you actually checked.

Codex creates a separate project outside the library and prepares its
dependencies. It writes the scenes for your subject, renders the film and
reports what it checked. If it needs an image, recording or access to a voice
service, it tells you which input is missing. Ask for revisions in the same
chat. Try “Slow down the opening,” “Make the narration warmer,” or “Recompose this
for a vertical screen.”

### Install the Codex plugin

Run these commands from any directory. Then open a new local Codex chat in
your film workspace.

```sh
codex plugin marketplace add https://github.com/leoguolabs/codex-film-studio.git --ref plugin-v0.1.0
codex plugin add codex-film-studio@visiontrail
```

For a short first brief, try “Make a ten-second Caption News film about leap
day. Deliver the MP4 and editable project.” [Plugin setup and system requirements](docs/plugin.md)

### Use a repository checkout

Open the cloned `codex-film-studio` folder in Codex or another coding agent.
Send your brief and let the agent prepare the project. The production guides
cover direction, rendering and review. [codex-film skill](.agents/skills/codex-film/SKILL.md) ·
[Director's guide](DIRECTOR.md) · [Production guide](TECHNIQUE.md)

<details>
<summary>Prompt for cloning and setup</summary>

> Clone https://github.com/leoguolabs/codex-film-studio.git into a new folder
> without overwriting existing files. Read AGENTS.md and the codex-film skill,
> then help me make a film from my brief. Handle setup and commands yourself.

</details>

## Recreate a sample

For an exact recreation, give the agent the sample title or link. It needs the
original composition, assets and recorded audio. The repository has the
editable source for Whiteboard Explainer. Its Release provides the sample inputs.

For other samples, look for the original source bundle. Use it to edit or rebuild
the film.
[Reproduction guide](methods/reproduction.md) ·
[Source bundle acquisition](methods/reproduction.md#portable-archives-and-acquisition)

> Recreate the [sample title or link] in the [style] style. Find the available
> original project, assets and recorded audio. Handle project setup, rendering
> and review, then deliver the MP4 and editable project. If original sources
> are missing, tell me exactly what is needed; do not replace them with a new story.

### Rebuild the whiteboard sample

The repository contains the composition, fonts and instrument samples. The
download script checks the films, narration WAVs and timing files against the
SHA-256 hashes for the versioned Release. The rebuild uses the original
composition and input audio. Renderer and encoder versions can change the
output bytes. [Whiteboard sample walkthrough](https://leoguolabs.github.io/codex-film-studio/cases/whiteboard-rebuild/)

<details>
<summary>Whiteboard rebuild commands</summary>

Run these commands from the repository root.

```sh
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Picture preview, then the full film with narration, music and marker sounds.
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

The full output is
`styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`.
Open [the sample player](http://127.0.0.1:8246/).

For both editions, run `python3 scripts/fetch_demo.py --edition all` from the
repository root. Add `--edition long` to the studio's render and build
commands. The long output is `editions/long/media/does-ai-help-you-learn-long.mp4`.

The documented setup uses Apple Silicon macOS, Node 24 and FFmpeg 8. Linux CI
renders a short picture preview. On Windows, run the speech client in WSL.

</details>

## The style atlas

<!-- capability-summary:start -->

**65 styles** · 65 executable production kits, including 1 with a complete editable sample project (Whiteboard Explainer)

<!-- capability-summary:end -->

Each production kit supplies rendering tools. A new topic needs new scenes and
assets. The capability table shows which styles have public films, where the
original source is available and which rebuilds cover a full film or an excerpt.
[Compare style capabilities](styles/README.md#capabilities--能力与网页)

### Featured screenings

- Two ink films on xuan paper. [Between Strokes](https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en)
- [Cut from the Dark · pull three woodcut impressions and watch two films.](https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en) · [Music and Foley](https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#sound)
- Carry a postcard from North Quay to East Light. [Island Post](https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en)
- Hand-crank the projector for two original swing-time cartoons. [Rubber Hose Matinee](https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en)
- [Brass-Pin Atlas Theatre · scroll the map and watch two histories](https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en)
- Colored-pencil films that follow a creek underground and a pine seed through the air. [Field Notes](https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en)
- Questions about area, worked through in three marker colors. [Paper Math](https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en)
- Two films drawn from pencil lines on a tablet. [A Pop & a Pirouette](https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en)
- A scrollable sequence of frames from three city films. [City Symphony](https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en)

If the ink wash screening is unavailable online, start the local catalog and
open the local page. [Start the server](#preview-locally) ·
[Local ink wash page](http://127.0.0.1:8249/styles/ink-wash/showcase/index.html?lang=en)

<!-- style-atlas:start -->

<table>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/comic-history.jpg" alt="Brass-Pin Atlas Theatre — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>01 / <code>comic-history</code></sub>
<h3>Brass-Pin Atlas Theatre</h3>
<sub>铜钉地图漫画剧场</sub>
<p>Articulated paper actors change the printed map while the camera travels over a comic page.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en">Open the theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/rubber-hose.jpg" alt="Rubber Hose Matinee — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>02 / <code>rubber-hose</code></sub>
<h3>Rubber Hose Matinee</h3>
<sub>橡皮管动画小剧场</sub>
<p>Hand-crank two swing-time cartoons. Chase a runaway dot in Mind the Dot! and lead the soda-fountain band in Soda Serenade.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en">Hand-crank the cartoon double bill</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/blueprint.jpg" alt="Cyanotype Drawing Office — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>03 / <code>blueprint</code></sub>
<h3>Cyanotype Drawing Office</h3>
<sub>蓝晒制图室</sub>
<p>Lift a folded paper boat on a traced tide, then tip an embossed moth towards the light. Two English films on one blue drawing sheet.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en">Lift the paper boat and reveal the moth</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>04 / <code>gilded-miniature</code></sub>
<h3>Gilded Miniature</h3>
<sub>金箔彩绘</sub>
<p>A moving light picks out punched gold across one painted landscape.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en"><img src="docs/readme/frames/whiteboard.jpg" alt="Whiteboard Explainer — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>05 / <code>whiteboard</code></sub>
<h3>Whiteboard Explainer</h3>
<sub>白板讲解</sub>
<p>One persistent board, handwritten ideas, moving markers and story-driven line characters.</p>
<p><b>Published sample</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film"><img src="docs/readme/frames/art-collage.jpg" alt="Art Collage — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>06 / <code>art-collage</code></sub>
<h3>Art Collage</h3>
<sub>艺术拼贴</sub>
<p>Paper cutouts, layered typography and physical collage motion.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en#film">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en"><img src="docs/readme/frames/midcentury-cartoon.jpg" alt="Mid-century Cartoon — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>07 / <code>midcentury-cartoon</code></sub>
<h3>Mid-century Cartoon</h3>
<sub>50 年代平涂卡通</sub>
<p>Misregistered flat colour, broken ink, held poses and jazz.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en"><img src="docs/readme/frames/satellite-briefing.jpg" alt="Satellite Briefing — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>08 / <code>satellite-briefing</code></sub>
<h3>Satellite Briefing</h3>
<sub>卫星影像／地理简报</sub>
<p>Geographic camera, satellite imagery and measured annotations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en"><img src="docs/readme/frames/scifi-sitcom.jpg" alt="Sci-Fi Sitcom Toon — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>09 / <code>scifi-sitcom</code></sub>
<h3>Sci-Fi Sitcom Toon</h3>
<sub>科幻情景喜剧卡通</sub>
<p>Flat cartoon drawing, contrasting performances and spatial comedy.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films"><img src="docs/readme/frames/microgame.jpg" alt="Microgame Frenzy — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>10 / <code>microgame</code></sub>
<h3>Microgame Frenzy</h3>
<sub>极速微游戏</sub>
<p>Rapid command-action-result games with changing materials, lives and accelerating rhythm.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films"><img src="docs/readme/frames/art-deco.jpg" alt="Art Deco — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>11 / <code>art-deco</code></sub>
<h3>Art Deco</h3>
<sub>装饰艺术</sub>
<p>Black lacquer, graded brass, faceted figures and spatial mechanical motion.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/caption-news.jpg" alt="Caption News — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>12 / <code>caption-news</code></sub>
<h3>Caption News</h3>
<sub>字幕新闻</sub>
<p>Large editorial captions, yellow emphasis, ledger graphics and kinetic entrances.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films"><img src="docs/readme/frames/line-chart-comedy.jpg" alt="Animated Line Chart Comedy — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>13 / <code>line-chart-comedy</code></sub>
<h3>Animated Line Chart Comedy</h3>
<sub>动态折线图喜剧</sub>
<p>A quiet chart interface with growing lines, expressive endpoint tokens, event cards and comic motion accents.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films"><img src="docs/readme/frames/lidar-survey.jpg" alt="LiDAR Survey — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>14 / <code>lidar-survey</code></sub>
<h3>LiDAR Survey</h3>
<sub>点云测绘</sub>
<p>Measured point clouds, canopy peeling, raking-lit terrain and fine sections, carried by one continuous camera move.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=en#films">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening"><img src="styles/newsreel/showcase/preview.jpg" alt="Newsreel — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>15 / <code>newsreel</code></sub>
<h3>Newsreel</h3>
<sub>复古新闻片</sub>
<p>Archival pictures, spinning headlines, nine-card montages and a voice from the projection booth.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening"><img src="styles/exploded-teardown/showcase/preview.jpg" alt="Exploded Teardown — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>16 / <code>exploded-teardown</code></sub>
<h3>Exploded Teardown</h3>
<sub>爆炸拆解</sub>
<p>Dark-studio objects, staggered layer separation, material close-ups and precise engineering annotations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/halftone-dossier.jpg" alt="Halftone Dossier — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>17 / <code>halftone-dossier</code></sub>
<h3>Halftone Dossier</h3>
<sub>复古半调案卷</sub>
<p>Warm archive paper, spot-ink dots, offset headlines and physical stamps turn a story into a trail of exhibits.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/prismatic-atlas.jpg" alt="Prismatic Atlas — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>18 / <code>prismatic-atlas</code></sub>
<h3>Prismatic Atlas</h3>
<sub>棱彩图谱</sub>
<p>Saturated vector worlds, inhabited isometric scenes and clear mechanisms connected by purposeful changes of scale.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening"><img src="styles/hologram-hud/showcase/preview.jpg" alt="Sci-fi Hologram HUD — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>19 / <code>hologram-hud</code></sub>
<h3>Sci-fi Hologram HUD</h3>
<sub>科幻全息 HUD</sub>
<p>Luminous wireframes, scanning planes, target locks and local exploded views reveal how an object works.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/luminous-worlds.jpg" alt="Luminous Worlds — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>20 / <code>luminous-worlds</code></sub>
<h3>Luminous Worlds</h3>
<sub>明彩世界</sub>
<p>Layered illustrated worlds, crisp animated subjects and luminous mechanisms, with role-based every-frame diagnostics.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/vivid-science.jpg" alt="Vivid Science — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>21 / <code>vivid-science</code></sub>
<h3>Vivid Science</h3>
<sub>鲜彩科学动画</sub>
<p>Expressive vector characters, saturated colour worlds and scale-changing science explanations.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/impasto.jpg" alt="Impasto Oil Painting — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>22 / <code>impasto</code></sub>
<h3>Impasto Oil Painting</h3>
<sub>厚涂油画</sub>
<p>Palette-knife ridges catch the light as a single patch of colour travels through a painted world.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ukiyoe.jpg" alt="Ukiyo-e Woodblock — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>23 / <code>ukiyoe</code></sub>
<h3>Ukiyo-e Woodblock</h3>
<sub>浮世绘木版画</sub>
<p>Hand-printed colour separations, carved contours and mounted panoramas.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/colored-pencil.jpg" alt="Colored-Pencil Science Illustration — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>24 / <code>colored-pencil</code></sub>
<h3>Colored-Pencil Science Illustration</h3>
<sub>彩铅科普插画</sub>
<p>Follow a disappearing creek and a winged pine seed through natural history drawings on textured paper.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en"><img src="docs/readme/frames/workbench-clay.jpg" alt="Workbench Clay — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>25 / <code>workbench-clay</code></sub>
<h3>Workbench Clay</h3>
<sub>工作台黏土定格</sub>
<p>Two clay puppets share a miniature wooden counter. A touch, a sound and a held reaction carry the joke.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ipad-sketch.jpg" alt="Tablet Sketch Explainer — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>26 / <code>ipad-sketch</code></sub>
<h3>Tablet Sketch Explainer</h3>
<sub>平板速写讲解</sub>
<p>A stylus draws in grainy graphite before off-register colour arrives. A moving canvas reveals one complete illustrated page.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en"><img src="docs/readme/frames/marker-paper.jpg" alt="Marker on Paper — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>27 / <code>marker-paper</code></sub>
<h3>Marker on Paper</h3>
<sub>马克笔白纸速写</sub>
<p>Two pizzas and a roll of tape turn into questions about area. The black marker draws the object, blue gives the measurements, and red circles the answer.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/city-symphony.jpg" alt="City Symphony — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>28 / <code>city-symphony</code></sub>
<h3>City Symphony</h3>
<sub>城市交响曲</sub>
<p>An original score cuts real streets, moving light and archival film into a portrait of a place.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>29 / <code>countdown</code></sub>
<h3>Live Countdown Split-screen</h3>
<sub>实时倒计时分屏</sub>
<p>Multiple views of one event share a live clock and collapse to one picture at zero.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/ink-wash.jpg" alt="Xuan Ink Wash — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>30 / <code>ink-wash</code></sub>
<h3>Xuan Ink Wash</h3>
<sub>宣纸写意水墨</sub>
<p>A heron strikes at a reflected moon. A fox leaps for a persimmon. Unroll both gestures on xuan paper.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>31 / <code>papercut-red</code></sub>
<h3>Vermilion Paper Cut</h3>
<sub>朱红窗花剪纸</sub>
<p>Jointed vermilion figures and pierced paper patterns across ivory and layered indigo.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en"><img src="docs/readme/frames/paper-lantern.jpg" alt="Paper Lightbox — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>32 / <code>paper-lantern</code></sub>
<h3>Paper Lightbox</h3>
<sub>纸雕灯影</sub>
<p>Scroll through a backlit paper harbour and a clockwork wren, then watch both night-time fables.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en"><img src="docs/readme/frames/shadow-puppet.jpg" alt="Shadow Puppetry — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>33 / <code>shadow-puppet</code></sub>
<h3>Shadow Puppetry</h3>
<sub>灯下皮影</sub>
<p>Lift a rod to free a mill wheel, step behind the lamp-lit cloth, then follow a moth to the ferry bell.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en">Enter the lamplit theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/sketchnote.jpg" alt="Sketchnote — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>34 / <code>sketchnote</code></sub>
<h3>Sketchnote</h3>
<sub>视觉笔记</sub>
<p>Follow a point of candlelight through a pinhole, then open a popcorn kernel. Both films unfold across one sheet of hand-drawn notes.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en"><img src="docs/readme/frames/line-cutaway.jpg" alt="Line Cutaway — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>35 / <code>line-cutaway</code></sub>
<h3>Line Cutaway</h3>
<sub>线稿剖面</sub>
<p>Open a microphone with the scroll wheel, then watch two graphite-and-copper films about moving parts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en"><img src="docs/readme/frames/popup-storybook.jpg" alt="Pop-Up Storybook — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>36 / <code>popup-storybook</code></sub>
<h3>Pop-Up Storybook</h3>
<sub>纸艺立体书</sub>
<p>Turn a hinged watercolor coast by scrolling, then watch a birthday letter and a button ferry make their crossings.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/risograph.jpg" alt="Risograph Print — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>37 / <code>risograph</code></sub>
<h3>Risograph Print</h3>
<sub>孔版套色印刷</sub>
<p>A carousel rider reaches for a brass ring. A sparrow wakes a hotel cat. Scroll through three ink impressions and watch both shorts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/woodcut.jpg" alt="Woodcut on Laid Paper — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>38 / <code>woodcut</code></sub>
<h3>Woodcut on Laid Paper</h3>
<sub>木刻版画</sub>
<p>Pull a lighthouse, a copper flame and a sheep bell from a woodblock, then watch two hand-cut English films.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>39 / <code>scale-zoom</code></sub>
<h3>Scale Zoom</h3>
<sub>扁平尺度漫游</sub>
<p>Follow a flying lens through measured changes of scale, with two-tone illustrations and a logarithmic ruler.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en"><img src="docs/readme/frames/vintage-collage.jpg" alt="Vintage Engraving Collage — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>40 / <code>vintage-collage</code></sub>
<h3>Vintage Engraving Collage</h3>
<sub>复古版画拼贴</sub>
<p>Turn Muybridge’s horse plates with the wheel, then unfold Hooke’s flea. Two films made from archival prints, torn paper and original scores.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en"><img src="docs/readme/frames/bauhaus-shapes.jpg" alt="Bauhaus Shapes — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>41 / <code>bauhaus-shapes</code></sub>
<h3>Bauhaus Shapes</h3>
<sub>包豪斯几何</sub>
<p>Roll a wheel to trace a cycloid, then unfold four triangles into two squares. Watch both geometry films and hear their scores.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>42 / <code>stained-glass</code></sub>
<h3>Stained Glass</h3>
<sub>彩色玻璃窗</sub>
<p>A travelling beam animates hand-cut glass and projects its story onto a dark stone floor.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover"><img src="docs/readme/frames/pop-art.jpg" alt="Pop Art — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>43 / <code>pop-art</code></sub>
<h3>Pop Art</h3>
<sub>波普丝网印刷</sub>
<p>Roll the press from a popping kernel to a falling domino, then watch two English shorts in four inks.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=en#cover">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey"><img src="docs/readme/frames/pictogram-motion.jpg" alt="Pictogram Motion — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>44 / <code>pictogram-motion</code></sub>
<h3>Pictogram Motion</h3>
<sub>象形运动图形</sub>
<p>Post a birthday cake. Free a scarf from a zipper. Scroll through four moving signs, then watch both English shorts.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#journey">Scroll the moving posters</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en"><img src="docs/readme/frames/silhouette-rhythm.jpg" alt="Silhouette Rhythm — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>45 / <code>silhouette-rhythm</code></sub>
<h3>Silhouette Rhythm</h3>
<sub>剪影律动</sub>
<p>Follow a kayak stroke into a ripple, then a water strider lifting a seed. Scroll the sunset, watch both English films and hear their music and water Foley.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en">Enter the sunset scroll</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/visual-investigation.jpg" alt="Visual Investigation — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>46 / <code>visual-investigation</code></sub>
<h3>Visual Investigation</h3>
<sub>视觉调查</sub>
<p>Trace a helicopter’s shadow on Mars and a planet crossing the Sun through the photographs, clocks and records that identify them.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en">Trace the photographic evidence</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>47 / <code>telestrator</code></sub>
<h3>Sports Telestrator</h3>
<sub>体育战术板</sub>
<p>Freeze real sporting action, trace the decision and project the play onto a chalk board.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>48 / <code>urban-sketch</code></sub>
<h3>Urban Sketch · Pen and Wash</h3>
<sub>城市速写 · 钢笔淡彩</sub>
<p>One sketched city page wakes in a moving tide of transparent pigment.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>49 / <code>watercolor</code></sub>
<h3>Watercolor Field Journal</h3>
<sub>水彩田野手记</sub>
<p>Paint a continuous landscape in transparent bristle strokes, then study its changing shape on a measured plate.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>50 / <code>stick-explainer</code></sub>
<h3>Stick-figure Explainer</h3>
<sub>火柴人讲解</sub>
<p>Joined stick figures pass a single accent through chains and crowds on warm paper.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>51 / <code>copperplate</code></sub>
<h3>Copperplate Studies</h3>
<sub>铜版博物图谱</sub>
<p>A burin cuts a copper plate. Paper takes the impression, engraved details open under a loupe, and translucent wash settles between the lines.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/silkscreen-poster.jpg" alt="Silkscreen Travel Poster — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>52 / <code>silkscreen-poster</code></sub>
<h3>Silkscreen Travel Poster</h3>
<sub>丝印旅行海报</sub>
<p>Pull four inks across a salt-marsh poster, then scroll to lift a narrowboat eight feet inside its brick lock.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en">Enter the Salt &amp; Water print room</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/spy-titles.jpg" alt="Cut-Paper Spy Titles — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>53 / <code>spy-titles</code></sub>
<h3>Cut-Paper Spy Titles</h3>
<sub>剪纸谍影片头</sub>
<p>A missing beat sends a stage manager through the credits. Follow a chipped tuning fork across an opera pit and into the title, then play the matching scene in either film.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en">Enter the scrolling paper theatre</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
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
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/iso-infographic.jpg" alt="Isometric Infographic — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>55 / <code>iso-infographic</code></sub>
<h3>Isometric Infographic</h3>
<sub>等距信息图</sub>
<p>In Water at Work, scroll a narrowboat up two metres, then turn a papermaker’s mould. Two isometric films take you inside a canal lock and a paper mill.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en">Enter Water at Work</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/precise-mechanism.jpg" alt="Mechanism Atlas — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>56 / <code>precise-mechanism</code></sub>
<h3>Mechanism Atlas</h3>
<sub>分色机械图谱</sub>
<p>Turn a film transport, then listen to a music box. Two cutaway films follow the instant a pin lets go.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en">Turn the handle</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/foldout-manual.jpg" alt="Foldout Manual — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>57 / <code>foldout-manual</code></sub>
<h3>Foldout Manual</h3>
<sub>折页装配说明书</sub>
<p>Scroll to fit a street library together, then watch two English films about the final piece that arrives by hand.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en">Unfold the illustrated manual</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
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
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>59 / <code>assembly-line-diagram</code></sub>
<h3>Factory Cutaway Theatre</h3>
<sub>剖面工厂剧场</sub>
<p>Ride one load into a numbered cutaway and watch its operators turn motion into a finished result.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening"><img src="docs/readme/frames/night-shift-cels.jpg" alt="Night Shift Cels — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>60 / <code>night-shift-cels</code></sub>
<h3>Night Shift Cels</h3>
<sub>夜班赛璐璐</sub>
<p>Painted OVA worlds, stepped character cels and backlit practicals through a CRT.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en">Enter the night harbour</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=en#screening">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>61 / <code>pixel-rpg</code></sub>
<h3>Cartridge Theatre</h3>
<sub>像素卡带剧场</sub>
<p>An indexed 16-bit RPG with portrait dialogue, palette eras and an original chip score.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle"><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel"><img src="docs/readme/frames/manga-panels.jpg" alt="Moving Manga Panels — film frame" width="320"></a></td>
<td width="62%" valign="top">
<sub>62 / <code>manga-panels</code></sub>
<h3>Moving Manga Panels</h3>
<sub>黑白漫画分格</sub>
<p>Screened ink drawings, one vermilion prop and panels that split, travel and settle on the beat.</p>
<p><b>Executable production kit</b> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en">Watch the films</a> · <a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=en#reel">▶ Watch online</a></p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>63 / <code>dark-keynote</code></sub>
<h3>Midnight Keynote</h3>
<sub>暗夜软件发布</sub>
<p>A software launch on a blue-black stage with timed interface motion and a travelling light.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>64 / <code>scratch-film</code></sub>
<h3>Emulsion Needle</h3>
<sub>胶片直刻</sub>
<p>Cream needle cuts and transparent dyes on moving dark stock, drawn on twos and scored to the contact.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
<tr>
<td width="38%" valign="middle">Preview to come</td>
<td width="62%" valign="top">
<sub>65 / <code>double-exposure</code></sub>
<h3>Silver Window Double Exposure</h3>
<sub>银盐双重曝光</sub>
<p>Photographic places develop inside moving silhouettes and meet their outer landscapes.</p>
<p><b>Executable production kit</b> · No sample yet</p>
</td>
</tr>
</table>

<!-- style-atlas:end -->

## Preview locally

From the repository root, start the catalog server.

```sh
python3 scripts/serve_styles.py --port 8249
```

Open [the local catalog](http://127.0.0.1:8249/). Local screening pages use
media from retained projects or preview bundles on disk. Published pages use
verified Release assets. Shared-runtime projects have `doctor`, `check`,
`preview`, `build`, `verify` and `serve` commands.
[Local catalog guide](docs/pages.md#local-style-catalog) · [Project commands](runtime/README.md)

## Grow the library

Put each reusable style in `styles/<id>/` and register it in `styles.json`.
Put workflows that apply to several styles in `methods/`. Contribute reusable
visual rules, tools and blank inputs. Keep each film's story, portraits, media
and review records in its own project. When a film depicts a specific real
person, use a portrait supplied for that film.
[Style registry](styles.json) · [Contribution guide](CONTRIBUTING.md)

<details>
<summary>Deploy the showcase from a fork</summary>

In your fork, open **Settings → Pages → Source** and select **GitHub Actions**.
Then run **Deploy film showcase** in Actions. A push to `main` also triggers
the workflow. The builder checks the Release asset hashes and publishes the
configured pages and media. Get explicit approval before publishing another
film. [Deployment guide](docs/pages.md)

</details>

## Credits & license

LeoGuoLabs built Codex Film Studio with Codex. The organization of the library
draws on LemoLab / lemo-opuscar by @lemomo_ai.
[LeoGuoLabs](https://x.com/LeoGuoLabs) ·
[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) ·
[@lemomo_ai](https://x.com/lemomo_ai)

The code, documentation and layout use MIT. The original whiteboard sample
films, selected narration recordings and stills use CC BY 4.0. Fonts and
instrument samples keep their own licenses.
[MIT license](LICENSE) · [Media license](MEDIA-LICENSE.md) ·
[Whiteboard credits](styles/whiteboard/studio/CREDITS.md) ·
[Frame credits](docs/readme/README.md#frame-sources) · [Artwork notes](docs/readme/README.md)

[<img src="docs/readme/follow-x.svg" alt="Follow @LeoGuoLabs on X" width="176" height="28">](https://x.com/LeoGuoLabs)
