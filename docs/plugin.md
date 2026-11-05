# Codex Film Studio plugin

The public Git marketplace currently offers v0.1.0. This guide covers the
v0.2.0 local preview. If you have the v0.2.0 source checkout, build the local
distribution from its root:

```sh
python3 scripts/package_plugin.py --output /absolute/new/distribution
```

Install from the generated `marketplace` directory with Codex CLI.

```sh
codex plugin marketplace add /absolute/new/distribution/marketplace
codex plugin add codex-film-studio@visiontrail
```

Open a new local Codex chat in your film workspace and select Codex Film Studio from the plugin picker. Ask it to recommend a style for your topic, create or adapt a style, or make a film from your brief. For example, “Make a short whiteboard film explaining how a pulley works. Include captions and give me the editable project.” Codex creates an independent project in your workspace and prepares its dependencies once before previewing.

This version includes the renderers and production tools for all 18 built-in styles in the [style catalog](https://visiontrail.github.io/codex-film-studio/). New subjects require authored scenes. Exact sample replay depends on the published inputs or a supplied source bundle.

## My Styles

Ask Codex to register your trusted local style kit and give it a name or alias. Then use that name in a film brief, for example, “Use my Studio Ink style to make a short explainer about levers.” The launcher keeps the registration in `${XDG_CONFIG_HOME:-~/.config}/codex-film-studio/styles`, or in the directory selected by `CODEX_FILM_STYLES_DIR`. Each kit and all projects stay in their existing local directories. The `personal-styles.md` guide beside the installed skill describes the kit format and how to create or adapt a style.

## Environment and data

Use macOS or Linux with Python 3.11+, Node 22+ (24 recommended), npm, FFmpeg and FFprobe on PATH. On Windows use a Linux workspace under WSL2. Whiteboard also needs Python venv and pip. The launcher checks the toolchain, looks for a supported versioned Python on PATH if the system default is too old, and installs declared dependencies inside the project. Use the Python path printed by the preflight for subsequent build commands. The Three.js renderer has an additional browser setup step. System package repair examples are `brew install python node ffmpeg` on macOS or `sudo apt install python3-venv ffmpeg` on Ubuntu, plus a supported Node version. On minimal Linux hosts the browser renderer may require the system libraries listed by Playwright.

Dependency downloads, optional voice synthesis, ASR model downloads and exact sample acquisition need network access when uncached. Imported recordings support local production. Read the [plugin privacy notice](https://github.com/visiontrail/codex-film-studio/blob/main/docs/plugin-privacy.md) for data handling and deletion. The optional Edge or configured Chatterbox integration sends selected narration to that provider. Retain accepted WAVs and project inputs for rebuilding. The plugin configures no MCP server, account, background hook or automatic publishing.

## Distribution

The version in the source manifest is the plugin version. For Git distribution,
publish each version at its matching `plugin-v<version>` ref and keep published
refs immutable. To upgrade, add the target version's marketplace, install the
plugin again and open a new chat.

The source packager builds a standalone marketplace tree and a deterministic
plugin ZIP. Install from the generated marketplace to test discovery and project
creation outside the checkout. Dependency installation remains separate.

For a release, update the manifest, marketplace ref, user-facing install examples and release notes together. Build from a reviewed clean source revision, publish the contents of the generated marketplace directory at the matching Git ref and test installation from that ref. Upload the plugin ZIP only when public submission is authorized. Select the skills-only flow for the desktop executor. Verified developer identity, appropriate dashboard access and passing official metadata and skill scans are required. See the [packaging guide](https://developers.openai.com/plugins/build/plugins), [desktop-only requirements](https://developers.openai.com/plugins/deploy/desktop-only) and [submission process](https://developers.openai.com/plugins/deploy/submission).

## License

Studio code and documentation use MIT. The original whiteboard demo media use CC BY 4.0. Fonts, instrument samples and other third-party components retain their bundled notices. See the package LICENSE, MEDIA-LICENSE.md and the CREDITS, OFL, upstream license and provenance files under each style.
