# Film Studio homepage and style pages

The Pages workflow targets <https://codexfilmstudio.top/>. Each of the 76 styles
has one screening. On the public site the film title opens its interactive style
page. A mounted sound edition shows the running time beside the title and
links directly to the player. Select the style name to see production details.
On a README card, the picture opens the page and the title goes straight to
`#screening`. Earlier homepage links with `?edition=short`, `?edition=long` or
`#film` land on the selected Whiteboard film.

`build-info.json` identifies the deployed revision. Local previews and the
external sound edition are separate from the deployed site.

## Design and source

`index.html` and `catalog/` contain the homepage. A light wheel gesture steps
between the film poster (`#premiere`), the full editing desk (`#edit-desk`) and
the collection (`#library`). Touchscreens use native scroll snapping. Inside the
collection, visitors scroll normally. The section links, arrow keys and Page Up
and Page Down also move between screens.

The poster opens *The Full Stop* from the beginning or from a selected frame.
Playback pauses when the visitor scrolls away. The public site streams both
MP4s on demand and keeps a link to the original release for playback errors.
Each page includes the five small subtitle tracks so the opening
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

The editing desk plays a silent video loop with three seconds from each of
76 films (3:48 at 24 fps). It starts when the desk comes into view and pauses
when the visitor leaves. Small screens use 540p and larger screens use 720p.
Reduced motion and data saving start paused. Play, scrub or jump to a cut.
Choose Transitions for the still-frame previews. A mounted sound reel adds a
third choice with its own chapter times and a mute button. Switching modes
keeps the selected style.

The public build derives 288 × 162 WebP thumbnails for the timeline from
the existing gallery frames. The server-rendered strip and the interactive
desk read the same thumbnail paths from the published reel manifest. The
main viewer, transitions and detail cards still use the larger frames.
The library grid serves responsive WebP versions at up to 480 and 960 pixels.
The filenames change only with the image bytes. Both the initial markup
and the interactive grid reference the same files, with the published JPEG
as the fallback.
The image sitemap uses the larger JPEGs in the library and editorial examples.
It also lists posters that match a player in the video sitemap. When a film
has its own watch page, the poster is associated with that page.
Timeline thumbnails and decorative artwork stay out of the image sitemap.

To rebuild the two MP4s from the remastered films, run
`python3 scripts/build_desk_reel.py /path/to/media-root/desk --edition /path/to/screening-room`.
The script matches the edition to the registry and uses the order and in-points
in `catalog/desk-reel.json`. Omitting `--edition` selects the public sources,
which can differ from the remasters. Record the two Release URLs, byte counts
and SHA-256 values in `video` and `mobileVideo`. The preview server uses
matching files under `desk/` in the media root. Keep the MP4s outside Git.
For an authorized deployment, upload and verify both Release assets before
publishing the homepage.

Each style supplies a shape, inks and a duration in `styles.json`. The
`transitions` list in `catalog/desk-reel.json` determines the order, with the
last entry leading back to the first. Use `#transition=ink-wash` to enter at
a particular join. Existing `?transition=ink-wash#edit-desk` bookmarks still
work. Each independent page previews its own transition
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

A style name opens the detail dialog. Its poster links to the one film, and
the dialog also offers the production rules and a prompt for a new project.
Search covers film titles as well as styles. The comparison tool can still
place two different styles side by side.

## One screening per style

- Register a single `showcases` entry in `styles.json`. Keep its localized title,
  page, `film` key and `screening` anchor in sync with the page. The entry’s
  `id` is stable so links and availability checks can find it.
- The page has one `<studio-screening>` with a title, a native `<video controls>`,
  a poster and any caption tracks. The HTML player works without scripts.
  `catalog/feature.mjs` adds the timing, download and optional credits. The
  external sound edition can also supply a listening cue and individual tracks.
- Set `landing.assets` to the files the interactive page actually uses, including
  font licenses. `landing.bundle_files` selects members of the existing release.
  Verify the whole archive before extracting the selected files into the site.
  A preserved playlist or alternate master in a release stays outside the page.
- Match the source in `catalog/desk-reel.json`, the frames and GIFs in
  [the README artwork](readme/README.md), and the localized text in
  `catalog/search-content.json`. Keep production notes and links inside the
  expandable section after the screening. The production notes contain a
  transcript only when the selected player supplies captions or a transcript.
- If an older player had a separate public URL, register its file name under
  `landing.redirect_from`. The preview and static builds preserve the language
  and send the visitor to the current screening. These redirects contain no
  media and stay out of the sitemap.
- `scripts/feature_media.py` reads film metadata from the actual player.
  The static build and local preview use that same selection. Keep original
  licenses, media credits, release hashes and historical source archives intact.
  A screened film, a working renderer and a verified full rebuild are distinct
  capabilities.

## Prompt-first film creation

The homepage, style detail dialogs and registered style pages use
`catalog/agent-start.mjs` for the same prompt entry point. Visitors copy a
natural-language brief for a new film or an exact sample recreation. An optional
setup prompt delegates cloning to the Agent. Project creation, environment setup
and production commands belong to the Agent. Visitors stay in one conversation.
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
`catalog-availability.json` checks whether each registered screening is available. Local page links use the current local server, including a custom port.
Install `scripts/pages-requirements.txt` for the Traditional Chinese showcase
preview. The Pages build publishes the equivalent catalog at `/zh-hant/` and
prepares the player copy from the Simplified Chinese interface with OpenCC.

Use `--media-root /absolute/path` to supply a directory containing the
verified asset folders, one per style, and `premiere/`. By default the server
searches the adjacent `codex-film-studio-projects/style-page-media/` and the
equivalent location in the main checkout. It verifies the byte count and
SHA-256 before substituting a local copy of a streamed release. The preview
keeps the requested local port. Restart after replacing media or changing
the server, registry or edition.

To retrieve the Whiteboard demo for a fresh checkout, run
`python3 scripts/fetch_demo.py --edition short`.

### Local sound edition

Run `python3 scripts/serve_styles.py --edition /path/to/screening-room`
with any required `--media-root`. The home cards, player, captions and
transition stills use the selected local files. Open `/_edition/` for the
listening room. The link below a playing film carries the playhead time in
seconds, for example `/_edition/index.html?lang=en&t=12.5#film-id`. The room
can use this time to cue the same film for listening to individual tracks.
The server rejects symlinks and unlisted files.

Keep the room, masters and `edition.json` outside the repository. Version 1
lists public paths in `files` and selected films in `films`. Include
`index.html` and every asset used by the room. For each style include one row
with a unique `id`, the registered `style` ID and `key` matching the screening’s
`film`, plus `title`, `video` and `poster`. Optional fields include localized
titles, `cover`, `captions`, `seconds`, `moment`, `highlight` and `passages`.
The optional `sequence` maps the same set of styles to frames of a single reel.
Only list paths meant to be served. Public builds read the registered release
files independently of this mount.

## Build and preview Pages

With Python 3.11 or later:

```sh
# Install jpegtran from jpeg-turbo (macOS) or libjpeg-turbo-progs (Ubuntu).
python3 -m pip install -r scripts/pages-requirements.txt
python3 scripts/build_pages.py --site-origin https://codexfilmstudio.top --base-path /
python3 styles/whiteboard/studio/scripts/serve.py --port 8248 --directory .site
```

Open <http://127.0.0.1:8248/>. Add `--asset-dir /path/to/release-files` to reuse
downloaded Release archives. The builder refuses to overwrite an existing output.
Use `--output /path/to/a/new-folder` for another preview build.

The workflow builds at the domain root. To test project hosting, use
`--base-path /codex-film-studio/` and serve the output under that directory.
The builder rewrites links, strips private production paths and records
the revision and pinned archive hashes in `build-info.json`.

Large films can stream from the HTTPS assets listed under `videos` in the
corresponding `demo-assets.json`. Keep their byte counts and SHA-256 values
with the archive pin. Posters, captions and credits are packaged with the
site. Keep full-resolution masters in the external productions. The builder
rejects output over 1,000,000,000 bytes. Review the encoded pictures and sound
separately from these packaging checks.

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
- Page modification dates use the relevant Git history. Actions checks out
  full history for this reason. Keep video publication dates separate. The
  premiere uses the first public upload of the 1080p file. For a new screening
  release, record its public timestamp in the screening manifest and override
  individual film entries with their original publication time when reusing a
  master. Changing artwork or text must not change a film's publication time.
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

The Pages workflow and local builder default to
`--site-origin https://codexfilmstudio.top --base-path /`. Project-prefix
hosting remains available with explicit overrides. Use the directory URL
for a public screening and append `#screening` to jump to the film. Keep
revision queries on assets so a new release preserves existing page URLs.

Approved Release archives keep their original checksums. During site assembly,
repository links in their published media manifests are updated to the current
repository; the input archives and media digests remain unchanged.

### Hosted videos and chapter navigation

The four entries marked `host_on_site` in `catalog/style-screenings.json`
use the original released MP4 bytes. The builder checks size and SHA-256 and
writes the file once under the corresponding exhibit's `sound/` directory.
When using `--asset-dir`, also supply these masters at the top level of the
asset directory, named `<style-id>-<first 12 hex characters of sha256>.mp4`.
Also include the two MP4s in the `streams` section of `catalog/premiere.json`
under their release filenames. The normal Pages build fetches all six from
the pinned releases and checks the byte counts and SHA-256 digests.
Keep these binaries outside Git.

Entries with a `watch` object get a single-film page with the English
caption track, chapter links and a searchable transcript. Maintain chapter
starts and titles against the same released edit. A dedicated page takes
the exhibit's place in the video sitemap. Both pages keep independent
canonical URLs and an ordinary link between them. Verify chapter deep links
such as [the first study](https://codexfilmstudio.top/watch/does-ai-help-you-learn/?t=34)
and check range responses for the MP4 after deployment.

Link to a preselected prompt with a fragment, for example
[a whiteboard prompt](https://codexfilmstudio.top/tools/style-finder/#style-whiteboard).
The style choice is local to the tool. Earlier `?style=whiteboard` links
still work. Check the selected example, prompt and return to the picker on
narrow screens. Without JavaScript the links open the examples directly.

The five editions of the [subtitle time shifter](https://codexfilmstudio.top/tools/srt-subtitle-retimer/)
share one local parser. Run `node --test scripts/test_subtitle_retimer.mjs` when
changing how it reads SRT, WebVTT or offsets. No upload is needed.

Robots rules apply at the **origin root**. Check
`https://codexfilmstudio.top/robots.txt` and the sitemap it declares.
For a project-prefix preview the host controls the root crawler policy.

The intended policy allows search crawlers, including OAI-SearchBot. No separate
GPTBot training policy is introduced. Search crawling and model-training
preferences are independent. A missing robots restriction and a successful
HTTP fetch do not establish indexing or citation by an AI answer.

### Google Search Console

Use the URL-prefix property `https://codexfilmstudio.top/`. Compare the
former GitHub Pages project property separately during the migration.
`site-verification/google4f5a2a3073124a07.html` is the public verification document
provided by Google for the owner's property; the build copies it to the site
root unchanged. It is public ownership proof, not an API key. Keep it deployed
after verification.

After a successful deployment, check the latest read of
`https://codexfilmstudio.top/sitemap.xml`. Use URL Inspection
for the English/Chinese homepages and representative style pages. Check Page
indexing and the Search results performance report after Google processes data.
Track impressions, clicks, queries and landing pages; do not infer ranking or
AI citations from deployment success. The deployment supports optional
Cloudflare Web Analytics and Plausible. Report those visits separately from
Search Console clicks.

References: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics),
[localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions),
[sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[robots.txt scope](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt),
[Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features),
[OpenAI search crawler](https://developers.openai.com/api/docs/bots).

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
