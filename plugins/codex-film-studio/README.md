# Codex Film Studio plugin

Version 0.4.4 ships the main launcher and all 15 dedicated film skills from the source checkout. It creates editable projects in all 76 catalog styles. Install it from GitHub with these commands.

```sh
codex plugin marketplace add leoguolabs/codex-film-studio --ref plugin-v0.4.4
codex plugin add codex-film-studio@visiontrail
```

`visiontrail` is the marketplace identifier in the published `plugin-v0.1.0`
release. It remains unchanged for existing installs; the repository and website
now use `leoguolabs`.

Open a new local Codex chat in your film workspace. For example, ask “Make a short whiteboard film explaining how a pulley works. Include captions and give me the editable project.” In a local desktop chat you can also select Codex Film Studio from the plugin picker. The plugin contains its style catalog, templates, fonts, engines, production scripts and review tools. Codex creates an independent project in your workspace and installs its dependencies there.

The [style catalog](https://leoguolabs.github.io/codex-film-studio/) distinguishes sample kits, executable production kits, authoring starters and material toolkits. New subjects require authored scenes. Exact sample replay depends on the published inputs or a supplied source bundle.

Use a style ID, its English, Chinese, Japanese or Hindi catalog name, or a Studio showcase link. The launcher resolves links locally. Its `new` command uses the same defaults as `scripts/new_film.py`, including the recorded style when you provide a replay bundle. Project destinations are relative to your workspace when using the installed plugin. Use `--output` to choose an explicit external destination in either workflow.

### Mid-century Cartoon reference images

The source checkout and plugin include the frame index, gallery, checksums and licenses. Creating a Mid-century Cartoon project from either one downloads the [reference archive](https://github.com/leoguolabs/codex-film-studio/releases/tag/midcentury-cartoon-references-v1) when images are missing and verifies its SHA-256 and each cached image. A first download contains 408 reference frames and 35 overview sheets, about 229 MB. Other styles and catalog browsing do not trigger this download.

Each completed project contains its own `reference/frames/`. Later projects can reuse the local cache offline. If a download is interrupted, run the same project creation command again. See the privacy notice for the cache location.

## Environment and data

Use macOS or Linux with Python 3.11+, FFmpeg and FFprobe. On Windows use a Linux workspace under WSL2. For Node projects use Node 22+ (24 recommended) and install npm for projects with a lockfile. Whiteboard also needs Python venv and pip. The Three.js renderer has an additional browser setup step. On minimal Linux hosts the browser renderer may require the system libraries listed by Playwright.

Run `doctor --style ID` with the launcher to check the selected toolchain. For styles that mix audio with a limiter, use an FFmpeg build with `alimiter` latency compensation. Run `prepare PROJECT` to install declared project dependencies. The launcher tries cached wheels through uv when available and uses pip if needed.

If the default Python is too old, the launcher looks for versioned interpreters on PATH and locally installed Python versions known to uv. It can also find tools you place in `~/.local/share/codex-film-studio/bin` when the desktop environment omits them from PATH. For manual builds, put the reported Python directory first on PATH, append that optional tools directory and activate the project's virtual environment if present. The launcher leaves your shell settings unchanged.

Dependency downloads, optional voice synthesis, ASR model downloads and exact sample acquisition need network access when uncached. Imported recordings support local production. Read the [plugin privacy notice](https://github.com/leoguolabs/codex-film-studio/blob/main/docs/plugin-privacy.md) for data handling and deletion. If you choose Edge TTS or another online TTS tool, that provider receives the text you submit for synthesis. Retain accepted WAVs and project inputs for rebuilding. The plugin configures no MCP server, account, background hook or automatic publishing.

## Distribution

The source manifest selects the version for the built marketplace and ZIPs. The repository's older `v0.1.0` tag belongs to the film kit. Keep published plugin refs immutable. For local upgrades, replace the configured Film Studio marketplace with the newly built marketplace, reinstall the plugin and open a new chat.

From the source checkout run `python3 scripts/package_plugin.py --output /absolute/new/directory`. This builds a marketplace under `marketplace/` and one deterministic ZIP with the same plugin files. Configure a local marketplace by passing the generated directory to `codex plugin marketplace add`. The build checks the ZIP against the [OpenAI directory archive size and entry limits](https://developers.openai.com/plugins/deploy/submission-errors#zip-structure-and-limit-errors).

For a release, update the manifest, marketplace ref, user-facing install examples and release notes together. Build from a reviewed clean source revision, publish the contents of the generated marketplace directory at the matching Git ref and test installation from that ref. Upload the plugin ZIP only when public submission is authorized. Select the skills-only flow for the desktop executor. Verified developer identity, appropriate dashboard access and passing official metadata and skill scans are required. See the [packaging guide](https://developers.openai.com/plugins/build/plugins), [desktop-only requirements](https://developers.openai.com/plugins/deploy/desktop-only) and [submission process](https://developers.openai.com/plugins/deploy/submission).

## License

Studio code and documentation use MIT. The original whiteboard demo media use CC BY 4.0. Fonts, instrument samples and other third-party components retain their bundled notices. See the package LICENSE, MEDIA-LICENSE.md and the CREDITS, OFL, upstream license and provenance files under each style.
