# Silver Window printing stage

Create a 16:9 production on a computer with desktop OpenGL 3.3, Python 3.11, and FFmpeg. Install the Python packages in requirements.txt. The stage uses the same code for previews and the movie.

## Negatives

Retain your licensed photograph originals and their source records. Trim borders and choose the interior band before drawing. Supply a grayscale or RGB JPEG/PNG per plate. Draw each subject on a transparent 16:9 PNG. Alpha is the physical contour. White RGB receives the photograph fully, dark gray carves details such as seams or feather shafts. The printer derives its edge falloff from alpha. Keep subpixel detail readable at release width. Add a new mask and pictures for each subject.

## Camera and print controls

The blank film.json contains the title, duration in seconds, fps, the path of a stereo mix, and a shots array. Each shot has an integer id, absolute from/to seconds, paths to mask, inside and outside images, and the following controls. All numeric vectors can be constant arrays or keyframes written as [[time, value], [later_time, value]]. The printer interpolates keyframes with eased starts and stops. Coordinates go from top left (0,0) to bottom right (1,1).

| Control | Components |
|---|---|
| body | Screen centre X/Y, scale (1 equals a full-frame matte), rotation in radians |
| plate | Centre X/Y of the interior source crop, width and height spanned across the matte |
| setting | Horizon Y, night amount, moon X, water amount |
| moon | Optional independent screen X/Y of the moon |
| printCtl | Bottom-up development, registration from local to world sampling, outline release, strength of the exterior photograph |
| optical | Interior black offset, gamma, highlight gain, air texture strength |
| motion | Distant horizontal pan distance, plus three values available to the production shader |
| lamps | Up to 16 [photo X, photo Y, ignition time, intensity] fixtures, attached to the photographed place |

Give each time from zero through the final frame one active shot. Two overlapping shots trigger a soft double print over the overlap. For a through-window cut, use one common photograph in the closing and opening shots and match both crops during the overlap. Use an interior warm highlight only where the source can actually contain a lamp. Try the active registration with an architectural edge visible in both images.

The blank material in lib/neutral.glsl documents the shader hooks. To articulate a subject, copy it to content/subject.glsl and edit the inverse coordinate in articulate. The same mapping moves mask and photograph. Use environment for distant and foreground grayscale motion, environmentLight for reflections, material for folds or engraved detail, and detail for fine local emissive marks. outerUV and outerGrade set the registered image placement and its photographic grade. Keep the sky quiet around a complicated subject. Check a preview when the moon and its reflection pass between two exposures.

## English lettering and sound

Supply content/narration.json with unique line IDs, start times (at), text, total duration, voice, lang and speed. Run scripts/voice.py with --models pointing to the public Kokoro v1.0 ONNX model and voice bank when recording new text. Existing takes are reused. The script retains the WAVs, writes measured cues and exports English.srt. A recorded mix may also be supplied directly. Compose and preserve score and effects in the production, then set film.json mix to its final WAV path. The subtitles draw on picture; captionStyle may override pos and align for individual cue IDs. End titles use a titles array with from/to, normalized pos, fade seconds, and rows with text, size (fraction of height), spacing (fraction of width), and leading.

Render a single frame or the entire movie inside the copied project.

    python scripts/render.py --still 2.0 --width 960 --out review/frame.png
    python scripts/render.py --out media/film.mp4

The encoder waits for prior FFmpeg jobs through scripts/ffmpeg_serial.py. For a picture-only QA excerpt with the matching segment of the final mix use --start and --end in seconds. Keep first independent renders sealed before checking outside references.

Use [the material sound method](FOLEY.md) for recording selection, sound perspective, dialogue clearance and final audio checks.
