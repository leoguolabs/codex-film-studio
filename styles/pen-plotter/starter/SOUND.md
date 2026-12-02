# Record the plotting bench

Watch the rack close around a barrel. There are three distinct sounds on this bench. The belt and carriage travel before the pen touches the sheet. The nib drags only while it is drawing. The jaws make one short mechanical contact when they seat or release a pen.

## Prepare the recordings

Record a few dry passes of a small belt-driven carriage, strokes on uncoated paper, a clamp closing and a light tip touching the sheet. A desktop printer can supply both the carriage and the clamp. Trim away paper-feed rollers, beeps, room hum and voices. Keep the recordings, permission or licence and excerpt times with the production.

Save the prepared takes as mono 48 kHz WAV or FLAC. Crossfade the ends of the sustained takes into a continuous loop. Trim the lead-in from one-shots and keep a short natural decay. Match levels within each family so a change of take sounds like the same instrument. Put the filenames in `audio/foley/bank.json`, relative to that file:

```json
{
  "travel": ["carriage-pass-a.flac", "carriage-pass-b.flac"],
  "paper": ["paper-stroke-a.flac", "paper-stroke-b.flac"],
  "jaw": ["barrel-seat.flac", "barrel-release.flac"],
  "touch": ["tip-contact-a.flac", "tip-contact-b.flac"]
}
```

## Spot the picture

Run the usual render to capture `audio/machine.json`, then run `python scripts/sound.py`. The recorded-Foley renderer follows each continuous shot separately. Carriage speed shapes the travel bed. Paper follows a moving, lowered, ink-bearing tip. A grip has one contact at its seated frame. A drop has a much lighter contact when the pen reaches the sheet. Group rapid neighboring touches so fine hatching reads as a single gesture.

Use modest stereo movement across the bench. Bring the jaws forward in the rack close-up, keep the nib legible under the red tip, and pull back with the camera on the relief. A held drawing can be silent even when the preceding stroke was fast. Check the picture at cuts and holds before deciding whether to carry any sound across them.

## Check the print

Solo the mechanical stem at normal speed, then check it with dialogue and in mono. Compare a rack grip, an airborne traverse, a drawing stroke and a parked hold. Inspect `audio/foley-cues.json` against the contact frames. If the clamp buries the nib, adjust the two families separately. Check the first and last frames of the closing card for a residual buzz. Keep the source recordings, cue sheet and isolated stems. For a sound-only revision, compare the final encoded picture and caption packets to the accepted cut.
