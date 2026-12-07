---
name: codex-film-studio
description: Make an original short animated film from a brief in one of twenty graphic styles. Export a local H.264 MP4 and an editable scene document, with timed captions and an optional supplied soundtrack.
---

# Codex Film Studio

Choose a visual treatment with the user, or select one that makes the action legible. These are lightweight, procedural adaptations of the Film Studio styles. A local executor with Python 3.9+, Pillow 10+ and FFmpeg with libx264 is required. Output is landscape 16:9. A supplied recording or prepared mix can be included as AAC audio. Rendering works offline with these dependencies installed.

Build a small sequence around something that visibly changes. Draw the subject as editable shapes and choreograph a change of position, angle, size, or visibility. Author a different drawing or viewpoint where it helps the story. Time captions against the action and, when supplied, the recording. Avoid unsupported numerical claims. For a silent brief give the viewer enough time to read.

| Style and script ID | Choose it for | How to stage it |
|---|---|---|
| Phosphor Scope · `phosphor-scope` | Signals, traces and curves | Give a continuous path to the sweeping beam. |
| Cyanotype Drawing Office · `blueprint` | Assemblies, profiles and tolerances | Draw separate part outlines and reveal their fit. |
| Lamplit Plotter · `pen-plotter` | Maps and physically drawn diagrams | Order paths as actual strokes for the moving carriage. |
| Copper Signal · `copper-signal` | Connected components and signal paths | Mark the signal window on each live trace with `travel`. Draw components as closed shapes. |
| Isometric Route Atlas · `isometric-route` | Routes through places or processes | Supply footprints and mark the moving route with `travel`. The style projects them onto a raised map. |
| Bauhaus Shapes · `bauhaus-shapes` | Balance, proportion and constructions | Show a geometric part fitting, tilting or counterbalancing. |
| Pictogram Motion · `pictogram-motion` | Wayfinding and clear instructions | Use broad symbols and an unmistakable changed state. |
| Midnight Keynote · `dark-keynote` | Interfaces and feature demonstrations | Give one control a visible effect on other marks. |
| Cartridge Theatre · `pixel-rpg` | Small game-like encounters | Draw chunky characters and obstacles with space between their poses. |
| Moving Manga Panels · `manga-panels` | Graphic action and a revealing detail | Draw an expressive profile. Mark the detail that the inset should follow; it docks opposite the final position. |
| Stained Glass · `stained-glass` | Luminous facets and emblems | Use connected closed shapes with clear lead lines. |
| Risograph Print · `risograph` | Layered prints and registration | Separate the subject into spot-ink shapes. Watch the passes settle. |
| Woodcut on Laid Paper · `woodcut` | Carved silhouettes and relief lines | Compose bold masses and a strong final cut for the gouge. |
| Vermilion Paper Cut · `papercut-red` | Window-flower silhouettes and folded ornaments | Give each closed piece enough area for its internal slits. |
| Paper Lightbox · `paper-lantern` | Layered silhouettes and backlight | Order geometry from rear to front and leave light between layers. |
| Xuan Ink Wash · `ink-wash` | Quiet landscape actions | Use a few expressive strokes and reserve an accent for the change. |
| Silhouette Rhythm · `silhouette-rhythm` | Profile choreography and gestures | Separate limbs against the sky and time the poses to one another. |
| Cut-Paper Spy Titles · `spy-titles` | Pursuits, reveals and handoffs | Use lean profiles, hard diagonals and a single bright object. |
| Sketchnote · `sketchnote` | Hand-drawn explanations | Arrange drawings in reading order and connect the consequence to its cause. |
| Pop Art Screen Print · `pop-art` | Bold everyday objects and poster graphics | Design a strong contour, a dark offset and a flat accent. |

Read `references/scene-format.md` for the editable JSON contract and animation keys. Write the user's original scene document into their project. Load just `renderers/<style-id>.py` from this listing. Run that file unchanged from a temporary location, passing absolute paths to the project and a **new** MP4:

```sh
python3 /temporary/path/renderer.py /project/film.json /project/film.mp4
```

For an existing recording append `--audio /project/mix.wav`. For a chosen typeface append `--font /path/to/font.ttf`. For a local FFmpeg outside PATH append `--ffmpeg /path/to/ffmpeg`. The script reads the document and user-specified assets, invokes FFmpeg locally and writes the output. Dependencies may be installed in the user's project environment.

Check the encoded duration, dimensions, and expected audio stream. Inspect representative frames and transitions, then correct the scene document and re-export to a fresh filename when needed. Deliver the MP4 and original JSON, plus the user's audio if appropriate. A revision uses the same style ID, original JSON, font and audio.
