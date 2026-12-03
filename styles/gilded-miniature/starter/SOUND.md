# Sound on the painted page

Spot the picture at its delivery frame rate. For each consequential gesture, mark approach, first contact and release. A wing brushing paper, a small metal seat and a resonant body sound different. Give each a distinct attack and decay. On a raking-light shot, sound the object that actually moves. A painted highlight can pass in silence.

When Gemini music is requested, generate an instrumental for each story. Specify the ensemble, pulse, dramatic turn, time reserved for the contact and need for a usable ending. Retain the returned audio or audiovisual master, its prompt, title and private generation receipt in the production. Record actual source times, edits and fades. Check the returned music for intelligible words and unexpected sound effects before mixing. Leave a brief breath before an important impact. Preserve the generated cadence when the source runs longer than the film.

Trim recorded Foley at its audible onset before placing it at frame divided by fps. Layer a short attack with a resonant body when the material warrants it. Vary the level and space with distance. Retain source files, attribution and the cue sheet. Keep the voice, edited score and effects as separate aligned PCM stems beginning at sample zero. Supply a score-only audition with the film's musical edits and a separate effects audition when revising a public soundtrack.

With prepared stems at a common sample rate and duration, run:

    python mix_stems.py --voice audio/voice.wav --score audio/score.wav --foley audio/foley.wav --out audio/premaster.wav
    python master.py --lufs TARGET

The first command lowers music around measured speech, with a short anticipation and a slower recovery. Set TARGET to the screening level measured for the production. Listen across a spoken phrase, the contact and its tail at normal speed. Measure the encoded track's integrated loudness and true peak. For a sound-only revision, copy the accepted video stream through the serialized encoder and compare every video packet hash and timestamp with the previous master. Keep the original mix and independent first encode available.
