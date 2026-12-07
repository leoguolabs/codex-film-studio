# Scene document

Use UTF-8 JSON. Set `width` to 640, 960, 1280 or 1920 and `fps` to an integer from 12 to 60. Defaults are 1280 and 24. The height follows the width at 16:9. `title` is optional. `scenes` is an ordered array of at least one shot. Each shot has a positive `seconds` value of up to 600, optional single-line `title` and `caption`, and an ordered `shapes` array. One shot's title overrides the film title, including with an empty string. Shots cut on frame boundaries, with at least one frame per shot. An overlong caption produces an error so the author can split it across shots.

## Geometry

Draw on an 800 × 320 artboard. (0,0) is its top left. One unit has the same length on both axes; positive Y is down. Draw the farthest objects first and the most important details last. Titles and captions have separate areas above and below the artwork.

| kind | Required geometry |
|---|---|
| `polygon` | `points`: three or more coordinate pairs defining a simple filled outline |
| `line` | `points`: two or more coordinate pairs |
| `rect` or `ellipse` | `box`: [left, top, right, bottom] with positive width and height |

`ink` is an index from 0 to 3 into the selected style's palette (default 0). `weight` controls stroke width in artboard units where the style uses linework (default 4). For compound drawings use several ordered shapes. Keep important features away from the margins. Insets, projection, shadow and pen motion vary by style.

## Motion

Each shape can carry a `keys` array. Each key is `[fraction, dx, dy, scale, angleDegrees]`, where the fraction runs from 0 to 1 through the shot. Keys must be in strictly increasing order. Translation is in artboard units, scale is positive, and positive angles turn clockwise. Poses hold before the first and after the last key. Motion eases between keys. `pivot` is an optional [x,y] rotation and scaling origin in the **original artboard**. It defaults to the average of the original vertices. To rotate several shapes as one part, give them the same pivot and keys. `visible` is an optional inclusive [start,end] fraction range.

For Copper Signal and Isometric Route Atlas, set `"travel":[start,end]` on an open line to move a pulse or map pin along the line during that part of the shot. Other lines remain ordinary marks. In Moving Manga Panels use `"detail":true` on the shape whose first vertex should anchor the inset; the last visible shape is the fallback.

This small input illustrates the syntax. Replace the artwork and words with the film's subject.

```json
{
  "width": 960,
  "fps": 24,
  "scenes": [{
    "seconds": 3,
    "caption": "The arm turns around its left pin.",
    "shapes": [
      {"kind":"rect","box":[190,140,600,155],"ink":1,"pivot":[194,148],
       "keys":[[0,0,0,1,0],[0.8,0,0,1,-16],[1,0,0,1,-16]]},
      {"kind":"ellipse","box":[182,136,206,160],"ink":0}
    ]
  }]
}
```

The optional audio argument accepts a local recording or premixed track that FFmpeg can decode. It starts at frame zero, is padded with silence if short and is trimmed to picture if long. Omit it for silent output. Preserve the original audio and font choice alongside the JSON for future edits. For text in a script unsupported by the default system fonts, pass a local font that covers the desired characters.
