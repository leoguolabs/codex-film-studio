# The Film Studio homepage

Site URL: <https://leoguolabs.github.io/codex-film-studio/>.

The source now builds a unified style library at the root and keeps the existing
whiteboard player at `styles/whiteboard/studio/index.html`. The English and Chinese
READMEs link to the homepage in their own language; film links open the player
directly. Root links with `?edition=short`, `?edition=long` or `#film` continue to
the whiteboard player. The deployed revision is recorded in `build-info.json`;
changing local source alone does not publish it.

## Design and source

`index.html` and `catalog/` contain the homepage. A light wheel gesture steps
between the film poster (`#premiere`), the full editing desk (`#edit-desk`) and
the collection (`#library`). Touchscreens use native scroll snapping. Inside the
collection, visitors scroll normally. The section links, arrow keys and Page Up
and Page Down also move between screens.

The poster opens *The Full Stop* from the beginning or from a selected frame.
Playback pauses when the visitor scrolls away. The MP4s stream from the Release
on demand. Each page includes the five small subtitle tracks so the opening
line can appear while the gallery is still loading. The standalone files stay
available if a browser blocks inline tracks. Small screens, data saving and
slow connections use 720p. If 1080p
stalls twice within 25 seconds, playback continues in 720p at the same timecode.
When a browser refuses native full screen, the film fills the window until
the visitor presses Escape or taps the full-screen control again.

`catalog/premiere.json` pins the archive and lists the artwork,
font, licence and subtitle files that the builder serves from the site. For
local playback, unpack the verified archive under `premiere/` in the media
directory used by `scripts/serve_styles.py`.

The editing desk opens on a sequence of stills joined by the styles’ own
transitions. Each entry holds
for four seconds including the transition. Only the current pair needs to be
decoded for a join. The **Film clips** tab switches to the existing video
reel, keeping the closest available shot. The original film links remain on
the strip for styles outside that edit. The playhead supports seeking,
frame steps, full screen and jumps between cuts. Reduced motion starts paused.

Each style supplies a shape, inks and a duration in `styles.json`. The
`transitions` list in `catalog/desk-reel.json` determines the order, with the
last entry leading back to the first. Use `?transition=ink-wash#edit-desk` to
enter at a particular join. Each independent page previews its own transition
and links to the next style. Selecting two styles in the library also lets
visitors try the transition in either direction. All three views use the
same Canvas 2D compositor as new projects. See [Joining two shots](../TECHNIQUE.md#joining-two-shots).

English, Simplified Chinese, Traditional Chinese, Japanese and Hindi
share the layout and have separate public URLs. When a visitor switches languages,
the homepage replaces each generated `data-locale-section` with the matching
section from the selected URL, including its links. The desk uses Canvas 2D and
native controls.

A native language selector forwards each choice to the showcase player’s own controls. For older players and companion
pages, `catalog/showcase-locales.json` supplies additional chapter names, image
descriptions and interface labels. Each page receives its own entries at build
time. Keep original dialogue transcripts marked with `data-original-transcript`.

Public builds add the commit revision to homepage asset URLs, catalog requests
and frame previews. This avoids reusing assets from the previous deployment
within GitHub Pages' cache window. Local previews do not require a revision.

`styles.json` supplies every style's name, descriptions, readiness, preview and
showcase paths, as it does for the READMEs. Filters add only presentation metadata
in `catalog/studio.mjs`; an unfamiliar style still appears under All styles and
in search. `docs/readme/frames.json` supplies undecorated film frames when present,
with the registry preview as a fallback. [Preview credits](readme/README.md)
remain with those images.

Every collection card opens the same style-details dialog. The sample action
prefers the registered published preview. Style details link to the registered
`landing`, the first released showcase, or the first local showcase in that
order, then show guides, production facts and the creation prompt. The sticky
toolbar keeps search, category filters and the two-style comparison available
while browsing. Query, category and comparison selections carry across a reload
or language change. Comparison shows real frames and the registered production
facts side by side and can pass either style to the creation prompt.
The bilingual READMEs and style index use the same page-selection rules.
Readiness describes the reusable package. A displayed frame,
a retained local film and a published sample remain separate states.

Caption News also has a standalone bilingual style page at
`styles/caption-news/showcase/index.html`, linked from both README galleries and
the collection. Its original typography study works without a production folder.
The local screening room can read the current combined delivery from the retained
project. Public playback uses a separately published web preview, with poster,
captions, chapters and credits. `public_assets` points to a checksum-pinned Release
archive and an explicit file list; the builder verifies it before including media
in Pages. No production-specific content is copied into new-film starters or
methods. `landing.page` and `landing.assets` allow the generic page dependencies.
Its README and collection preview cards use actual film frames. The registry’s
`preview_showcase` routes README images and the image
inside its detail dialog to the `screening` player anchor. The Collection card
opens the dialog, and its separate page link opens the complete style page.

[Art Collage](https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=en)
opens as a horizontal paper panorama. The midnight desk, changed spreadsheet
and covered exercise share a single viewport. A compact player sits immediately
below the panorama, followed by a horizontal strip of eight chapter stills. English captions,
the timed transcript, research notes and credits accompany the V11 screening.
Two five-second sound excerpts isolate the score and the sliding spreadsheet.
The material study and production guide are in the cutting-table drawer.
README covers enter the panorama, and the sample links open the projection.

Animated Line Chart Comedy has a bilingual independent page at
`styles/line-chart-comedy/showcase/index.html`. Its original, schematic chart study
lets visitors play, pause, scrub and jump between line reveal, event annotation,
close-up and pullback. The page starts paused and needs no external fonts, media
or production data. The registry provides English/Chinese preview artwork and a
`landing` entry for the Collection and README galleries. It is now `renderer-ready`, with published films and a pinned media bundle. Original sample source is a local bundle, with an excerpt rebuild recorded.

Microgame Frenzy opens at [Midnight Bakery](https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=en).
The scroll follows four shop windows. Each window holds still while the flour, pixel egg,
ink icing or cake layers move. Reduced-motion visitors can read the four displays vertically.
The screening retains both released films. Scene tickets link to the bakery's original
timeline, and the listening booth plays matching excerpts from the score and foley stems.
The [material workshop](../styles/microgame/showcase/workshop.html#study) retains the
16-second interactive study in Swiss print, indexed pixels, terminal art and blueprint.

Art Deco has a bilingual independent page at
`styles/art-deco/showcase/index.html`. Its original 16-second silent Canvas study
uses the shared Art Deco material toolkit for hinged doors, articulated figures,
sequential lights and overhead ivory fans. It starts paused, supports playback,
seeking, chapter jumps and replay, and pauses when hidden or offscreen. The page
also includes palette and motion principles, project commands, a reusable prompt,
production notes and provenance. Locally hosted OFL fonts, the toolkit module and
all page assets are explicitly registered in `landing.assets`. English/Chinese
schematic preview SVGs link from the Collection, root README galleries and style
index. Art Deco is now `renderer-ready`, and published films use a pinned media bundle. Original source remains local; the recorded rebuild covers an excerpt.

LiDAR Survey has a bilingual independent page at
`styles/lidar-survey/showcase/index.html`, following Whiteboard's demonstration,
creation steps, prompt, build notes and reference structure. A silent 20-second
Canvas study shows fixed synthetic returns, canopy peeling, surface reveal, a
section and ghosted context. The page starts paused, supports play, restart,
seeking and chapter selection, and pauses offscreen or when hidden. All geometry
is labelled synthetic; no measurements or observations of a real place are implied.
The package is now `renderer-ready`; published films are registered separately from the synthetic study. Its sample source remains local and rebuild scope is an excerpt.
All Styles (including Geography), both root README galleries and the style index
link to the page, which includes production notes and appears in the sitemap. The generic page, preview SVGs, self-hosted OFL fonts and licence
notices are included through the registry. No upstream film or survey is republished.

Sci-Fi Sitcom Toon has a bilingual independent page at
`styles/scifi-sitcom/showcase/index.html`. Plum-black outlines, flat mint/coral/lilac
surfaces, oversized lettering and a cartoon television frame carry the visual
language of its style guide. The existing English film leads the page, with a
poster, shot selection and an MP4 link. A six-second, initially paused expression
study uses the style’s generic ink helper and two original neutral figures;
visitors can play, pause, restart, scrub or select a reaction beat. Playback stops
when the study leaves view or the page becomes hidden. The page also includes
visual principles, project creation, copyable prompts, production notes and
provenance. The former frame-review interface is retained at `comparison.html`.
All page dependencies and the locally hosted OFL display font are registered in
`landing.assets`. Films, reference material and timelines still come from the
existing pinned Release bundle. The package is now `renderer-ready`; the registry records a full sample rebuild, while source access remains a local bundle.

## Prompt-first film creation

The homepage, style detail dialogs and registered style pages use
`catalog/agent-start.mjs` for the same bilingual entry point. Visitors copy a
natural-language brief for a new film or an exact sample recreation. An optional
setup prompt delegates cloning to the Agent. Project creation, environment setup
and production commands belong to the Agent; visitors stay in one conversation.
Exact replay still requires available original source inputs. The component
preserves each page's fonts and colors, follows its language switch and offers
manual text selection when clipboard access fails. Static prompt text remains
available if JavaScript does not load. The Pages builder includes and versions
the module, including routes on pages with retained-project base URLs.

## Local style catalog

From the repository root:

```sh
python3 scripts/serve_styles.py --port 8249
```

Open **http://127.0.0.1:8249/** for the homepage. The server's
`catalog-availability.json` checks the actual entry file for each retained local
project. Local page links use the current local server, including a custom port.
Install `scripts/pages-requirements.txt` for the Traditional Chinese showcase
preview. The Pages build publishes the equivalent catalog at `/zh-hant/` and
prepares the player copy from the Simplified Chinese interface with OpenCC.
Published players also work online. Mid-century Cartoon, Satellite Briefing and
Sci-Fi Sitcom expose their showcase entrances in both modes:
the catalog server reads retained originals, while Pages uses checksum-pinned
`style-showcases-v1` Release bundles. README previews and the public collection
open the online editions; explicit local-preview links use port 8249. Inside a
local catalog, all style and showcase links keep the current local origin and
port, even when media is missing. Missing media does not switch the page to Pages.

Git worktrees automatically share retained production directories and ignored
whiteboard media with the main checkout identified by Git's common directory.
The server also searches the adjacent `codex-film-studio-projects/style-page-media/`
directory of both checkouts; an explicit `--media-root` overrides that discovery.
Page HTML, scripts and styles always come from the active checkout. Pinned remote
film URLs in local HTML and media manifests are mapped to local video files;
the server verifies their byte counts and SHA-256 hashes before serving them.
The public bundle files are unchanged. Restart the server after changing its code
or installing additional pinned video files.

To preview a revised sound edition beside the existing examples, run
`python3 scripts/serve_styles.py --edition /path/to/screening-room`.
The local catalog uses the new posters and lets you search by film title.
Open a card to choose a film or visit the original style page. The optional
reel button opens the room's `sequence.html`. The Pages build has no access
to this mount.

Keep the screening room and its `edition.json` in the external project.
The manifest has `version` set to 1, a `files` array of public paths relative
to the room, and a `films` array. Each film needs a unique `id`, a registered
`style`, a `title` and paths for `poster` and `video`. Localized title fields
such as `title_zh` are optional. List `index.html` and every asset the player
needs, including any captions and audio tracks. Use letters, digits, dashes
and underscores in names and dots for extensions. The server rejects
symlinks and unlisted files. Keep working files and secrets off this list.
The player receives `?style=<style>&lang=<language>#<film-id>`.

Mid-century Cartoon has a bilingual independent page with warm paper, off-register
colour, local OFL-licensed Alfa Slab One / Oleo Script / Jost type, a short/long
film selector and an original silent hand-to-switch study. The study starts
paused and supports play, pause, reset, scrubbing, action-stage selection and a
print-registration toggle. Style grammar, project steps, a copyable prompt,
production notes and source links follow the films. The original short-film
frame comparison remains at `styles/midcentury-cartoon/showcase/comparison.html`;
the long player and motion review retain their existing URLs. Generic page assets
are registered explicitly in `landing.assets`; films remain in the pinned Release.
The package is now `renderer-ready`; original sample source remains local and its recorded rebuild scope is an excerpt.

Mid-century Cartoon has short/long players and motion review. Satellite Briefing
has a player, live composition and frame comparison. Sci-Fi Sitcom has its independent style page and frame-review
player, and Caption News has a
chapter-enabled screening room in its independent style page. Their HTML lives in
`styles/<id>/showcase/`; whiteboard retains `styles/whiteboard/studio/`.

Sci-Fi Sitcom's current player uses a separate stable-motion media filename and
checksum-pinned bundle. Its fixed contours and settled poses replace the old
cycling-line export; the supplied reference remains unchanged inside the optional
reference section. The current revision record ships with the media bundle.
Historical visual-review claims apply only to their identified older export.

Each local `showcases` entry records a repository-relative `project` and original
`source_page`. The server maps `/_projects/<showcase-id>/...` to that project,
with byte-range support for video seeking. An explicitly listed `linked_files`
entry permits a retained file symlink such as the sci-fi reference video; other
paths remain inside their project. Original production files are preserved.
If a project is stored elsewhere, update its `project` path locally.

A fresh clone contains the page source and preview images. It does not contain
local films or private review assets. To replay whiteboard locally, download its
pinned Release assets with:

```sh
python3 scripts/fetch_demo.py --edition all
```

## Build and preview Pages

With Python 3.11 or later:

```sh
# Install jpegtran from jpeg-turbo (macOS) or libjpeg-turbo-progs (Ubuntu).
python3 -m pip install -r scripts/pages-requirements.txt
python3 scripts/build_pages.py
python3 styles/whiteboard/studio/scripts/serve.py --port 8248 --directory .site
```

Open <http://127.0.0.1:8248/>. Add `--asset-dir /path/to/release-files` to reuse
downloaded Release archives. The builder refuses to overwrite an existing output;
use `--output /path/to/a/new-folder` for another preview build.

The builder copies an explicit list of homepage assets, registered pages and
verified Release bundles. It includes the existing Whiteboard, Caption News and
Art Collage previews plus the Mid-century Cartoon, Satellite Briefing and
Sci-Fi Sitcom pages. Production media and story-specific composition
dependencies stay in Release archives, outside Git source and new-film starters.

Each new bundle lists its exact files and maps retained `_projects/<id>/` routes
to one shared `_assets/` directory per style. The builder rewrites those routes,
root navigation and style links for `--base-path` (default `/codex-film-studio/`).
Use `--base-path /` for a root-hosted preview, or the fork's repository path for
a different GitHub Pages project. It removes private production paths from the
public catalog. `build-info.json` records the revision and pinned archive hashes.

Most online films are H.264/AAC previews up to 1280 × 720. The stable-motion
Sci-Fi Sitcom edition serves its compact 1920 × 1080 master directly, preserving
the original AAC without another compression pass. Frame comparison keeps
every indexed frame, with web frame images compressed for delivery. Local original media and historical review records are preserved.
The online-edition notice distinguishes these proxies from the reviewed masters.
This publication does not constitute a new full-film visual or listening review.

Assets use relative paths, including under a project URL such as
`/codex-film-studio/`. The player keeps its own relative media paths, subtitles,
chapters, language and edition controls.

## Deploy

Publishing requires a user request. The existing workflow runs on a push to
`main` or **Deploy film showcase** in Actions. Set **Settings → Pages → Source →
GitHub Actions** first, then wait for both build and deployment jobs. Only the
deployment job has Pages write permission. A local build or preview is not
evidence of a successful public deployment.

To publish another film, add its approved assets and player deliberately; do not
copy a retained production directory into the Pages output.

## Search discovery (SEO and AI search)

The Pages build renders the catalog and style-specific production notes into HTML before
uploading the artifact. Search engines and readers without JavaScript receive
real text and links. The interactive catalog then enhances that same content.

- English catalog: `/`; Chinese catalog: `/zh/` (relative to the site prefix).
- Each style opens its registered landing page or released showcase. Its expandable
  production notes cover suitable subjects, picture and motion, and delivery checks.
- Former guide URLs such as `/zh/styles/<id>/` redirect to the corresponding
  showcase in that language. Only the showcase appears in the sitemap.
- Catalogs and shared tutorials have self-canonical URLs and reciprocal language
  alternates. Showcases use their existing language controls.
- Titles, descriptions, Open Graph, Twitter cards and a 1200×630 JPEG preview
  are present in initial HTML. `catalog/social-card.html` is the editable source
  for that card; render at 1200×630 and export the screenshot as JPEG.
- Homepages use WebSite, CollectionPage and ItemList structured data. Guides use
  WebPage and BreadcrumbList. Markup describes visible content; it does not
  promise rich results, AI recommendations or video eligibility.
- The production notes in `catalog/search-content.json` summarize the owning
  `STYLE.md` files. Maintain the English, Chinese, Japanese and Hindi copy when registering a style. Keep methods
  generic, source-linked and honest about reusable package capabilities.
- `catalog/strings.mjs` is a JSON object exported as an ES module, shared by the
  build and the interactive catalog. Keep the object valid JSON.
- Displayed documentation dates come from the relevant Git content history,
  not the current build time. Actions checks out full history for this reason.
  The sitemap omits optional modification dates because a shared catalog or
  template commit can touch the recorded date for many unrelated URLs.
- `sitemap.xml` lists canonical public destinations only. Internal HTML inside
  release asset bundles gets `noindex, follow` and stays out of the sitemap.
  A missing page returns the Pages 404 status with a `noindex` error document.
- `sitemap.txt` exposes the same canonical URLs as plain text for submission
  when the Search Console sitemap report cannot process the XML.

Run `python3 -m unittest discover -s scripts -p 'test_*.py'` before publishing.
The search tests inspect raw HTML, language pairs, canonical URLs, schema JSON,
internal bundle exclusions, and deployment at both a project prefix and a root
origin. Browser review must additionally cover language navigation, search,
no-JavaScript reading and desktop/mobile layout.

### Canonical origin and crawler policy

Defaults are `--site-origin https://leoguolabs.github.io` and
`--base-path /codex-film-studio/`. The Pages workflow explicitly supplies this
origin so the deployed canonical URLs match the current account. A custom-domain
deployment can build with
`--site-origin https://your-domain.example --base-path /`. Configuring DNS,
GitHub Pages' custom-domain setting and redirects is a separate deployment
change; changing these build arguments alone does not register a domain.

Approved Release archives keep their original checksums. During site assembly,
repository links in their published media manifests are updated to the current
repository; the input archives and media digests remain unchanged.

Robots rules apply at the **origin root**. For the current project site, crawlers
read `https://leoguolabs.github.io/robots.txt`, not
`https://leoguolabs.github.io/codex-film-studio/robots.txt`. The retired account's
origin-root URL returned HTTP 404 during the 2026-10-26 audit. Recheck the current
origin when diagnosing crawl restrictions.
The generated project robots file documents the intended policy and works when
this artifact is deployed at an origin root. It cannot override a future
origin-wide restriction. Do not change another repository's root policy as
part of a project-only deploy.

The intended policy allows search crawlers, including OAI-SearchBot. No separate
GPTBot training policy is introduced. Search crawling and model-training
preferences are independent. A missing robots restriction and a successful
HTTP fetch do not establish indexing or citation by an AI answer.

### Google Search Console

Use the URL-prefix property `https://leoguolabs.github.io/codex-film-studio/`.
`site-verification/google4f5a2a3073124a07.html` is the public verification document
provided by Google for the owner's property; the build copies it to the site
root unchanged. It is public ownership proof, not an API key. Keep it deployed
after verification.

After a successful deployment, verify that property and submit
`https://leoguolabs.github.io/codex-film-studio/sitemap.xml`. Use URL Inspection
for the English/Chinese homepages and representative style pages. Check Page
indexing and the Search results performance report after Google processes data.
Track impressions, clicks, queries and landing pages; do not infer ranking or
AI citations from deployment success. No Analytics tracker is added.

References: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics),
[localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions),
[sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[robots.txt scope](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt),
[Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features),
[OpenAI search crawler](https://developers.openai.com/api/docs/bots).
## City Symphony

The [City Symphony screening room](https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=en) opens on a location photograph. Scroll in either direction to move through excerpts from the selected film. The edit grows from two windows to sixteen, pauses on a single action, pairs archive and present, then cuts to black and a printed document. Selecting a frame opens the complete film at its corresponding time.

The three release reels use the original 30 fps timeline. Paired contact sheets carry the same moving shots through decoder seeks. The smaller on-page print covers the initial load. The prologue is silent, leaves scrolling in the browser’s control and offers a still opening with reduced motion. The screening room holds the English captions, the original scores, a closing mix excerpt for each film and the picture credits.

## Finished films on style pages

Every primary style page leads with a final MP4. Interactive material studies
remain secondary. Microgame, Art Deco, Line Chart Comedy and LiDAR Survey use the shared
`catalog/film-screening.mjs` player; film names, editions, captions and credits
come from `media/films.json` in each external, checksum-verified media bundle.

Local playback uses the same media URLs as Pages. Extract each approved bundle
into `../codex-film-studio-projects/style-page-media/<style-id>/`, or pass
`--media-root /absolute/path` to `scripts/serve_styles.py`. The local server only
serves files explicitly listed in that style's `demo-assets.json`, with byte-range
support for seeking. Generated MP4s and story metadata stay outside this library.
New bundle archives must be uploaded to their pinned Release before publishing
the corresponding website revision. Preparing a local build does not publish it.

The builder rejects sites over a conservative 1,000,000,000-byte budget, matching
the [GitHub Pages size limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
Use complete, smaller web encodes when adding films; retain the full-resolution
masters in the independent production. Bundle metadata reports the actual web
encode dimensions, and the film credits identify the web copy.

Large films may stream from HTTPS Release assets, with local posters, captions,
credits and the film manifest in the verified preview archive. Their separate
asset sizes and SHA-256 hashes are recorded in `demo-assets.json` under `videos`;
check those assets before publishing the website. This keeps the Pages artifact
within budget without reducing the resolution of detailed imagery.

## Newsreel double feature

Newsreel has a bilingual standalone page at `styles/newsreel/showcase/index.html`.
A newspaper masthead and projection-booth player lead with two complete 180-second
English-language 720p web films. Programme selection, six chapters per film and bilingual
transcripts come from the checksum-pinned `newsreel-english-v3` Release.
The films have English narration, titles, map labels, credits and on-screen captions; the page navigation and transcripts remain bilingual.
The page includes a paused-by-default Canvas study of spinning headlines, nine
portrait cards, left-spine page turns and an iris close; playback, scrubbing,
effect selection and film-texture controls work without production assets.
Local OFL font subsets and all dependencies are explicitly registered. The
library package is now `renderer-ready`; the 1080p masters and detailed
production reviews remain in the independent production.

The complete Newsreel MP4s stream directly from the pinned GitHub Release;
posters, captions, chapters and credits are installed from its verified small
archive. This keeps the existing Pages site under its 1 GB build budget without
recompressing or removing other styles. Video byte counts and SHA-256 hashes
are recorded in `styles/newsreel/demo-assets.json` (`external_media`).

## Exploded Teardown

The bilingual independent page at `styles/exploded-teardown/showcase/index.html`
uses the Whiteboard page's film-first structure, chapter navigation, prompt entry,
build notes and reference section. Its graphite studio, warm-white type, orange
indices and component imagery follow the Exploded Teardown visual language.

The satellite and keyboard films are unchanged 1080p masters hosted in the
`exploded-teardown-films-v1` Release, keeping Pages within its existing size
budget. The checksum-pinned page bundle contains posters, captions, chapters,
English transcripts, research/credit links and explicit review scope. Page
language switching preserves film choice and playback position. All Styles,
both README galleries and the style finder use the registry entry.
The `renderer-ready` package contains an empty object/timeline contract and reusable scene tools. Sample content stays external; the registry records local source and an excerpt rebuild.

## Halftone Dossier

The bilingual independent page at `styles/halftone-dossier/showcase/index.html`
follows the Whiteboard page's screening, authoring, build notes and reference
structure with a paper-and-ink visual treatment. It includes the complete sample with English
narration, chapters, English captions and transcript, a generic
interactive halftone-and-stamp study and a natural-language creation prompt.
Film metadata stays in the checksum-pinned `halftone-dossier-preview-v1`
Release bundle. The MP4 streams directly from the same Release, keeping the
Pages artifact within its size budget. The catalog and both root READMEs link to the page and screening.
The reusable package includes screened ink and stamp rendering. The sample credits describe its review scope.

## Prismatic Atlas

The bilingual independent page at `styles/prismatic-atlas/showcase/index.html`
uses Whiteboard's film, creation prompt, build notes and source structure with
saturated indigo, mint and coral, faceted geometry and an inhabited isometric
study. Visitors can switch between world, mechanism and detail views while
retaining the same subject. The interaction is silent and respects reduced motion.

A complete English film streams from the pinned `prismatic-atlas-v16` Release.
The verified small media archive supplies the poster, captions, chapters,
English transcript and credits. The original MP4 is published without transcoding;
its byte count and SHA-256 hash are recorded under `external_media`.
All Styles (including Animation), both root README galleries, the style index,
the style finder and the sitemap resolve through the registry entry.
The package includes isometric tile and prism rendering. Film content stays in Release assets and the independent production.

## Sci-fi Hologram HUD

The bilingual independent page at `styles/hologram-hud/showcase/index.html`
uses a 1080p web copy of the accepted V60 MP4 from the `hologram-hud-v60` Release.
The 191-second 1080p film retains its English voice and original soundtrack;
the AAC stream is copied without another audio encode. The larger master stays
in the retained production.
A checksum-pinned small bundle supplies captions, chapter metadata, transcript,
poster and credits; the MP4 is an external Release asset and is not duplicated
inside the Pages size budget. The page includes a finite, silent optical-module
study with scan, lock and reveal controls, plus the shared prompt entry.

The catalog and bilingual README link to the page. The reusable package includes wireframe and scan rendering for authored geometry.
Font files and OFL notices are explicitly included in `landing.assets`.

## Search content ownership and validation

`catalog/strings.mjs` owns homepage titles, descriptions, product definitions and
capability labels for the Python build and browser. Keep its default export valid
JSON. `index.html` has matching English fallbacks. `styles.json` supplies all
counts, readiness and capability facts; both README summaries and the detailed
catalog are generated by `scripts/update_style_index.py`.

`build_search.py` emits expandable capability facts in the static homepage cards
and adds production notes to each primary style page. `catalog/case-studies.json` describes
an existing public whiteboard sample; the builder adds `/cases/whiteboard-rebuild/`
and `/zh/cases/whiteboard-rebuild/` to navigation and the sitemap. Its links pin
code and released inputs, and its media measurements identify the actual playback
file. It does not add production assets to the library or certify a fresh rebuild.
Content dates follow the owning files' Git history, including the shared dictionary
and generator; deployment time is not a content update.

Run `python3 scripts/update_style_index.py --check` and the search tests for both
`/` and `/codex-film-studio/`. Check the raw HTML, JavaScript startup and EN → 中文
→ EN metadata; no-JavaScript visitors retain language and style-page links.

Search Console ownership, sitemap submission, indexing and AI referrals must be
checked independently. A verification file or HTTP 200 does not establish them.
The effective robots policy is at the origin root; a project robots.txt cannot
set it. Follow [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): useful source-backed content and crawlable
pages are the baseline, with no special AI schema or llms.txt requirement.
FAQ copy serves visitors; [FAQ rich results were retired](https://developers.google.com/search/updates#may-2026).

## Impasto Oil Painting

The [bilingual screening room](https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html) presents two complete English films with captions, chapter seeks, a transcript and a palette-knife study. Each film has a separate instrumental cue, edited score and foley audition with source and screen times. The two 720p web editions and their supporting media ship in a checksum-verified Release archive.

## Colored-pencil field notes

The [English](https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=en) and [Chinese](https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh) editions follow a winged pine seed from the canopy to the forest floor as the visitor scrolls. In the clearing, each film has a silent looping preview, timed chapters and an English transcript. Visitors can listen to the original score, its film edit and the field recordings. The full films stream from GitHub Releases. The verified Pages bundle supplies both preview clips, captions, posters and audio.

Vermilion Paper Cut has a bilingual [Paper Holds Light](../styles/papercut-red/showcase/index.html) screening page. Native scrolling moves through four actual film excerpts in either direction. The study buttons also work with reduced motion, and the complete English films feature chapter jumps, subtitles and narration text. Both scores can be heard as the original recording or as cut for the film, alongside the isolated paper Foley. The Pages bundle contains poster frames and film metadata. Indexed WebP strips, video and audio load from pinned Release assets, keeping the Pages site under its size limit. All Styles, both root README galleries and the style index open the page at its paper cover.

## Paper Lightbox

[Night Windows](https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=en) follows four reversible scroll studies from the two finished films. Release assets stream both 1080p films, silent previews, frame strips and three listening tracks per film. The small Pages archive supplies first-paint stills, English captions, chapters, narration and cue notes. The All Styles catalog and both root READMEs open the lightbox.

## Pop-Up Storybook

Scroll through Lighthouse Point, the button crossing and the delivery in an illustrated book. The three page stops also work by keyboard. Reduced motion selects a still composition at each stop. Both English films have captions, a transcript, chapter seeks and separate music and paper Foley. The Pages archive contains the painted cutouts and chapter materials. The pinned GitHub Release streams the 720p web films and supplies the original 1080p downloads. [The Paper Coast](https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=en) · [纸上海岸](https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh)

[Into the Rings](https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=en) follows the original flying lens from Saturn to a single water molecule. The wheel drives reversible optical transitions and the scale stops can be selected directly. The screening room presents both English shorts, chapter selections, transcripts, captions and separate score and effects tracks. Film masters stream from the Scale Zoom Release.

## Visual Investigation

The wheel moves through Ingenuity’s shadow photograph and a measured HMI solar exposure. The screening includes both full English films, timed chapters, captions and the two isolated scores. [English](https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=en) · [中文](https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh)

## Island Post · Isometric Route Atlas

Carry a postcard from North Quay to East Light with the wheel, then watch The Red Stamp and The Round Trip. The page includes scene selections, English transcripts, isolated scores and effects. [English](https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=en) · [中文](https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh)

- Public showcase pages get WebPage and BreadcrumbList data (library → style page, plus a screening if it has a separate URL). When the page's verified bundle has `media/films.json` or
  `media/manifest.json` (Whiteboard: `demo-assets.json` editions and
  `timeline.json`), each film with a title, an available poster and an MP4 also gets
  a VideoObject, `og:video`, a `video:video` sitemap entry, and a collapsed,
  crawlable list of chapters and transcript text. `uploadDate` is the Git commit time of the
  style's pinned `demo-assets.json`; films without a poster or a commit
  date are omitted rather than given invented values. Chapters are visible text,
  not Clip markup, because the players do not accept a time URL parameter.

- Bare showcase titles shorter than 45 characters are expanded to say whether the
  page offers sample films or an interactive study.
