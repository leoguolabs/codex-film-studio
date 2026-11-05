---
name: codex-film
description: Make an editable film, recommend a Codex Film Studio style, or create, adapt, save and reuse a personal film style. Use for whiteboard explainers, caption news, animated shorts and films in a registered personal style. 支持选风格做片、改编或新建风格，以及点名使用我的风格。
---

Use the absolute path of **this** SKILL.md from the skill listing. The sibling
`studio.py` is the launcher. Run `python3 "/absolute/path/to/studio.py" root`
to locate the installed library. Resolve every library path below against that
printed directory. The user's working directory is the production workspace.
The commands below refer to that launcher. Use `list` for the available
styles and `resolve "STYLE NAME"` to identify a named style and its scope.

## Start from the user's brief

When opened without a brief, offer these starting points in the user's language:

- Make a film in a built-in style. Ask for the topic if it is missing.
- Find a style for a topic. Recommend two or three matches with their sample links.
- Adapt a style or create one from scratch. Follow [the personal style workflow](personal-styles.md).
- Make a film in one of My Styles. Offer this when personal styles are registered.

When the request is clear, go directly to that workflow. For a film request
without a style, choose a suitable one and explain the choice. When a user names a
style, resolve it by name, ID or alias. Use a style page link or reference to
identify the matching style in the catalog. Take ownership of setup, choose a
safe project name and continue in the same conversation.
Use reasonable defaults for optional creative details. Do not hand terminal
commands back to the user, ask them to create the project, or require another
chat. Ask only when a missing input, asset, service access or permission blocks
the next necessary step. Report the concrete gap; never invent credentials or
silently substitute a different reproduction. Carry the request through
production, review and delivery of the actual MP4 and editable project.
A starter, plan or material proof is not the finished film.

## Personal styles

When `resolve` returns `scope: personal`, read the returned `skill` file and
the kit's guides. Create an external working copy with
`new NAME --style "STYLE NAME" --output PATH`, adding `--language LANGUAGE`
if the kit accepts it. Use the kit's dependency, production and review workflow.
Read [the personal style workflow](personal-styles.md) to register an existing
kit, or to create, review and save a style.

## Built-in film production

Read the catalog entry, `DIRECTOR.md`, `TECHNIQUE.md` and the selected
`styles/<id>/STYLE.md`. Check the entry's completion status, capabilities and
template kind. For a new topic run `new NAME --style ID` from the requested
workspace. The launcher creates NAME there outside the library, or accepts
`--output PATH`. Run `prepare PROJECT` once to check the environment and
install the project's declared dependencies, including a separate browser
renderer when applicable. Treat dependency commands in project guides as
manual setup instructions once preparation succeeds. Keep the reported Python first on
PATH for subsequent builds. On failure, fix the reported prerequisite and
retry in the same project. For a starter or toolkit, author any missing renderer,
model, soundtrack or scene code in the project before building. Adapt the narration,
sources, drawings and camera together. Keep people and objects meaningful to
the story. Use the user's requested language and duration. For whiteboard,
account for its English lettering limitation before using a different script;
other styles follow their own typography rules.

Each fresh project includes `methods/README.md` and the common review tools.
Renderer-ready blank projects also include `PRODUCTION.md`, pinned npm dependencies, licensed
fonts, `scripts/render.mjs`, `src/scene.mjs`, and the empty executable timeline
`content/production.json`. After preparation, run `npm run proof` to check the material
pipeline, then author scenes and run `npm run build`. A proof is diagnostic only.
Microgame carries its engine; no project may depend on a separate library checkout.
For Exploded Teardown, author the new model and assembly JSON. The calibration
object is not a sample replay. After authoring the timeline,
`npm run preview -- --start FRAME --end FRAME` cuts picture, captions and sound
to the same source interval; `npm run verify -- media/preview.mp4` rechecks the
encoded delivery. `npm run serve` opens the project's loopback preview server.
Apply reference adaptation, media selection and revision guidance when relevant,
including in other visual styles. Keep the new brief authoritative; no fixed
story count, cast, runtime or previous production's acceptance is inherited.

Return only generic methods, tools and empty input contracts to this library.
Keep all story-specific material and per-production review in the external
project. For a specific real person, request a user-supplied portrait; matching
the reference person's face is not required for matching the visual style.

Existing local showcase pages are indexed separately from published demos.
Open the public catalog linked in the package README for showcases. Keep their stories separate from a new blank starter.

For a whiteboard sample reproduction, use the installed `scripts/fetch_demo.py --target PROJECT` and the existing
composition. Released narration and timing avoid a TTS dependency for replay.
For any other exact sample, use the launcher with `new NAME --style ID --replay-bundle PATH`
with a sealed external source bundle. Read `methods/reproduction.md`.
Acquire an available source archive with `scripts/fetch_source.py --index INDEX
--style ID --output EXTERNAL_DIRECTORY` before restoring it. Use a real supplier
index; `local-source-bundle` does not mean publicly downloadable. Read
`sample_rebuild` independently: a verified excerpt is not a full rebuild.
Showcase MP4 archives are not editable source bundles. Verify hashes before restoration;
follow the bundle's recorded dependency and render commands. Never replace a
missing original composition with a generic material proof and claim equivalence.
For new narration use imported recordings, the configured Chatterbox service, or the optional online Edge workflow in `methods/narration.md`. Use independent word timing when the style requires it. Never invent a voice endpoint or credential.

Check representative stills and a motion preview before the complete build.
Inspect the final MP4, repair observed failures and deliver the file with its
editable source. Report actual verification scope. A local film request does
not authorize publishing it or creating an external account.
