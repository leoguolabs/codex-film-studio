# Shared production methods · 通用制作方法

This directory contains workflows that apply across visual styles.
All visual styles and their completion status are in [the style catalog](../styles/README.md).

| Method | Purpose |
| --- | --- |
| [Physical continuity](physical-continuity.md) | Check footing, grips, load transfer and depth. Reproduce [slopes, free flight and timed landings](physical-continuity.md#slopes-free-flight-and-timed-landings) |
| [WORKFLOW.md](WORKFLOW.md) | Brief, sources, shots, audio, frame timeline, render and delivery |
| [Sound direction](sound-direction.md) | OpenAI Sound casting, instrumental cues, location beds, material hits and an offline [four-track editor](sound_mix.py) |
| [Narration tools](narration.md) | Recorded speech, optional Edge TTS, measured timing and video integration |
| [Music and material Foley](material-foley.md) | Source a score, place recorded contacts on picture frames and review the encoded mix |
| [REVIEW.md](REVIEW.md) | Stills, motion, listening, encoded-file verification and revision evidence |
| [Reference adaptation](reference-adaptation.md) | Transfer visual functions, motion grammar and aspect-ratio hierarchy |
| [Frame-by-frame style comparison](frame-style-comparison.md) | Compare visual roles and record the scope of frame inspection |
| [Media selection](media-selection.md) | Inspect used intervals, preserve source meaning and verify the primary medium |
| [Aspect-ratio editions](aspect-ratio-editions.md) | Recompose actions and UI, isolate caches and verify each delivery shape |
| [Revision and delivery](revision-delivery.md) | Re-edit, invalidate affected evidence and retain one authoritative delivery |
| [Drawn-story continuity](drawn-story-continuity.md) | Music across cuts, contour-and-colour reveals, planted poses and contact review |
| [Director guide](../DIRECTOR.md) | Story, visible actions, pacing and audience |
| [Frame-review tools](../scripts/frame_review/README.md) | Shared decoding, comparison and FFmpeg coordination |

风格专属的材质、角色、镜头和声音规范放在 `styles/<id>/`。
这里不再按艺术拼贴、蜡笔或卡通等视觉风格建立子目录。

方法只保存可迁移的决策、约束和检查方式。具体选题、脚本、人物、素材、
固定参数及单片验收结果留在制作项目；配色、字体与动效语法留在风格包。
新建影片会带上本目录的独立副本，各类型影片按适用条件选用这些方法。

[Reproduction and source bundles](reproduction.md) covers locked tools, materials,
original-sample restoration and the distinction between integrity and style review.

[Staging physical contact and supported poses](physical-continuity.md)
