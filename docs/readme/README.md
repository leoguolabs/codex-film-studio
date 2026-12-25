# README artwork and layout

The five README galleries share one set of looping previews. A picture opens
its style page. The linked title below it goes to the film. GitHub renders the
gallery as a table with ordinary images and links.

## Reference study

These project READMEs were reviewed for information architecture:

| Reference | Principle studied |
| --- | --- |
| AutoGPT (user-supplied README screenshot) | Lead with a wide banner, then center the title, introduction, navigation and social link |
| [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Make the complete style collection discoverable visually |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | Separate first use from library development |
| [Excalidraw](https://github.com/excalidraw/excalidraw) | Express the product visually and keep primary navigation direct |
| [D2](https://github.com/d2lang/d2) | Put concrete examples near the introduction and layer detailed documentation |
| [Manim](https://github.com/3b1b/manim) | Connect a minimal working command to examples and deeper usage |

The cover layout and copy are original. Preview clips and stills come from this
project's own films. The online library and detailed style index use decoded film frames.
Caption News and Art Deco use three portrait frames from the same film side by side.
The other cards use one full frame.

## Animated previews

All five root READMEs share the looping GIFs in `motion/`. Each GIF shows a short
excerpt from a style's sample, retaining the full picture area. The
[motion manifest](motion.json) records the source film, the cut time and the GIF
checksum. Caption News and Art Deco each combine three portrait excerpts.
Excerpts retain their films' credits and third-party notices. The countdown
preview uses NASA TV footage of Discovery's STS-133 landing, edited in
*One Last Runway*. [NASA archive](https://images.nasa.gov/details/ksc_030911_sts133_landing) ·
[NASA TV recording](https://archive.org/details/nasa_tv-Discovery_s_Final_Flight_Ends_Safely_at_Kennedy).

To add a GIF, save it as `motion/<style-id>.gif`, record its source and timing
in `motion.json`, then run `python3 scripts/update_style_index.py` from the
repository root. The generated cards use the registered still or poster for
styles without a GIF.

## Frame sources

The collection uses complete decoded source frames, uniformly resized without
repainting their contents or replacing text. Caption News retains three complete
720×1280 frames and Art Deco retains three complete 540×960 frames in 1440×810
strips, with narrow dark padding. All languages use the same source images.
The dated cover compositions and decorated previews remain separate from the
selected film frames. The gallery reads the current title and destination
from `styles.json`.

[frames.json](frames.json) records each source filename, video SHA-256, exact
frame/time, native dimensions and retained image SHA-256. Source movies and
production files remain in their independent local projects. Showing a frame
does not imply that the complete film is published or alter the reusable
package's completion status.

Credits retained from the production records:

- Original generated artwork and compositions: LeoGuoLabs / Codex Film Studio.
  The whiteboard sample and its frames use [CC BY 4.0](../../MEDIA-LICENSE.md).
- Art Collage V11 uses the production's newly generated fictional character and
  original paper composition. Its ChatGPT mark identifies the story's subject.
- The Singapore frame contains NASA Blue Marble / NASA GIBS imagery and
  EOxCloudless 2016 by EOX IT Services GmbH, containing modified Copernicus
  Sentinel data 2016, CC BY 4.0. Grading, map treatment and annotations are
  production modifications. This selected frame contains no footage insert.
- Mid-century, satellite and sci-fi visual grammar was studied from
  LemoLab's [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar), by
  [@lemomo_ai](https://x.com/lemomo_ai). These are the new productions' frames.

Caption News footage and reporting credits remain in the [film source notes](https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/media/credits.html).
For other films, follow the source notes on the corresponding screening page
or the credits in the released material. The preview manifest identifies the
source by URL or archive member, digest and frame number.

Code, documentation and layout use MIT. The screenshots retain the source
materials' credits above; this does not relicense third-party marks, characters
or imagery. Font files are not included in these rendered images.

## Maintenance

Set `preview`, `preview_zh`, `preview_kind` and `description_zh` in `styles.json`.
An actual generated film screenshot uses `frame`, whether the full film is
published or retained locally. A style without a preview remains listed.

Each entry in `frames.json` points to a decoded image in `frames/` or the
corresponding style folder. The artwork builder scales the full 16:9 image or
strip to its canvas. It can rebuild layouts without the original MP4, a
private production project or a service credential.

Install Pillow in your Python environment, then run from the repository root:

```sh
python3 scripts/build_readme_artwork.py
python3 scripts/update_style_index.py
python3 scripts/update_style_index.py --check
```

Use `python3 scripts/build_readme_artwork.py --style caption-news` to regenerate
only that style’s bilingual previews, preserving the covers and other styles.
`preview_showcase` in `styles.json` names the single registered film.
When the selection changes, refresh the frame and GIF from that same film,
record the new hashes, and check the title, destination and image together.

The artwork builder discovers common local Latin and CJK fonts; alternatively
provide `--latin-font /path/body.ttf --display-font /path/display.ttf
--cjk-font /path/chinese.ttf`. Fonts affect text metrics, so inspect regenerated
images. The current cover retains its first six frame slots; additional frames
join the atlas. Changing that cover selection or layout is a separate edit.
English and Chinese covers are PNGs, with the Chinese title and
labels rendered directly into the image. Preview labels are likewise separate
English and Chinese image files.

The index command regenerates the marked atlas and summary blocks in all five root
READMEs and the detailed `styles/README.md`. Edit surrounding prose normally.
The summary sits under the atlas heading, separate from the introduction.
`follow-x.svg` is a local badge linked to `https://x.com/LeoGuoLabs`; it does not
fetch follower counts or depend on a remote badge service.
New styles must meet [the contribution requirements](../../CONTRIBUTING.md).

## Selected frame notes

LiDAR Survey uses a frame from *The Height of a Forest*. The interactive
diagram on its style page demonstrates the visual method. Refer to the
production’s survey sources for the measured terrain.

Newsreel uses frame 3977 of *The Weekend Machine*. The [screening
credits](../../styles/newsreel/showcase/credits.html) identify its archival
sources.

### Exploded Teardown

The preview is frame 432 (18.000 seconds) of *Inside an Imaging Satellite*,
showing the original illustrative satellite's six functional layers. Its hash
and source are recorded in `frames.json`. The frame is displayed unchanged.
Visual-method inspiration and upstream code attribution: Lemomo / LemoLab's
[lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar). Full production credits
are supplied with the published film.
