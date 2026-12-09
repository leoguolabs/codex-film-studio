# Codex Film Studio plugin privacy

LeoGuoLabs publishes this notice for Codex Film Studio versions 0.4.0 and 0.4.1, which run in a local Codex workspace. This notice was updated on December 9, 2026.

## What the plugin uses and stores

Film Studio uses your brief, selected reference images, recordings and other source files, filenames, and output preferences to make and review your film. It writes editable project files, captions, audio, rendered frames, review reports and the final MP4 to the project directory you choose. The plugin has no LeoGuoLabs backend for production data and includes no publisher telemetry. OpenAI handles prompts and files accessed by Codex under the terms and settings that apply to your Codex account or workspace.

## When a workflow uses the network

- When a workflow installs dependencies or downloads a browser, transcription model, sample or source bundle, the package registry, download host, GitHub or selected bundle supplier receives the download request. It may receive your IP address, client information and the name of the resource requested. The bundled Whisper transcription tools process recordings on your computer once the required models are available.
- In the 0.4.1 OpenAI directory package, creating a Mid-century Cartoon project downloads missing reference images from a fixed public revision on `raw.githubusercontent.com`. These requests contain the public image paths. Your brief, project files and recordings stay out of the requests. The full package includes all of these images.
- If you use **Edge TTS**, the bundled `edge-tts` client sends the narration text and selected voice settings to Microsoft's online speech service. Film Studio saves the returned audio and timing, along with the narration text and settings, in the project.
- If you use the whiteboard kit's **Chatterbox-compatible client**, it sends the narration text and synthesis settings to the endpoint you configure. It uses the API key supplied in your environment to authenticate to that endpoint. Generated WAV files and job records, including the synthesis request and job identifier, are saved in the project. The service operator handles and retains requests under its own terms.
- You can import existing recordings to complete the project without sending narration to a speech service. If you choose to use a separate tool or service in your workflow, its own terms and retention policies apply to the material you provide to it.

## Retention and your controls

Film Studio keeps local projects and their backups until you remove them. Uninstalling the plugin leaves those projects on disk. You can delete them and clear dependency or model caches using the corresponding tools. OpenAI and external services apply their own retention rules to the requests they receive. Public sharing requires a separate action.

Downloaded Mid-century Cartoon images are verified and kept under `$XDG_CACHE_HOME/codex-film-studio/midcentury-cartoon/`, defaulting to `~/.cache/codex-film-studio/midcentury-cartoon/`. You can delete this folder to clear the cache. Each project owns a separate copy in `reference/frames/`.

Registering a personal style saves its local path and style metadata, including its name, version and aliases, in the Film Studio configuration directory. Creating a project with that style runs the registered kit's initializer. Unregistering the style removes its registration and leaves the kit and its projects on disk.

For questions about this notice, use the [LeoGuoLabs project support page](https://github.com/leoguolabs/codex-film-studio/issues). Issues are public. Keep private scripts, recordings and credentials out of reports.
