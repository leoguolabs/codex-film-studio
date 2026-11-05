# Personal film styles

A personal kit is a local directory with `style.json` (an `id`, display
`name` and `version`), a `SKILL.md` describing its production workflow, and
`scripts/new_project.py`. The initializer receives an absolute destination
that must not exist, plus optional `--language LANGUAGE` for kits that
support it. It creates a self-contained production copy with a style lock
and leaves the original kit untouched. Keep the kit and production outside
the plugin and public library.

When the user asks to connect an existing kit, inspect its manifest, skill
and initializer. Run `register /absolute/path/to/kit --alias "SHORT NAME"`
with the launcher. Repeat `--alias` for other names the user uses. Register
only kits the user has identified and authorized for use. Registration stores
a local path and names. Starting a project runs the kit's initializer.

Use `list` to find personal kits and `resolve "NAME"` to read the exact
identity and skill path. When a kit moves or its version changes, review it
and use `unregister ID` followed by `register` to update the pointer.
Removing the pointer leaves the kit and its projects on disk.

## Create or adapt a style

1. Establish the intended films, audience, visual and sound rules. For a
   derivative, identify which rules define the base style and which may
   change. From scratch, choose an appropriate engine or starter from the
   reference and describe the rendering approach. Ask about choices that
   materially affect the result. Confirm the design before the sample.
2. Work in an external project. Render a style frame with the actual
   production renderer. For a derivative, show the same composition in
   both versions. Review the image and revise it with the user.
3. After the style frame is accepted, make a 15–30 second sample that shows
   the intended motion, signature actions and sound. Verify the encoded
   sample and show where each proposed change appears.
4. After the user approves saving the style, create a separate versioned
   kit. Keep reusable rules, source code, an empty starter, licensed assets
   and a reproducible initializer in the kit. Keep any story-specific
   sources, rendered media and review records in the external sample
   project. Test that the initializer makes a fresh project, then register
   the kit and confirm that its name resolves. New films supply a new story
   and scenes and inherit only the agreed style and version.
