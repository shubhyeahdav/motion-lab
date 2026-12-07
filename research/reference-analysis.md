# Reference analysis (24 videos, measured not eyeballed)

Measured with `tools/analyze_ref.py` (FFmpeg scene detection, frame-difference motion energy, EBU R128 loudness, audio onsets).
The videos themselves are kept out of this repo. Y1–Y8 are short-form SaaS and kinetic-type outliers; the rest are
single-technique motion recipes named by technique.

## Short-form outliers

| ref | length | shots | avg shot | motion profile (per second, 0 = still) | LUFS | onsets/s | cuts on an onset |
|---|---|---|---|---|---|---|---|
| Y1 one-take SaaS ad | 33.1 s | 1 | 33.1 s | 0.6 → 0.9 → … 19 → 23 → 3.5 → … 24.7 → … 0.1 | −13.8 | 0.7 | – |
| Y2 one-take SaaS ad | 20.1 s | 1 | 20.1 s | 10 → 2.9 → 14.7 → 1.5 … 20.6 → 1.0 | −9.8 | 0.05 | – |
| Y3 product spot | 17.3 s | 2 | 8.6 s | steady 7–22, still last 2 s | −13.7 | 1.3 | 0 |
| Y4 product spot | 22.1 s | 4 | 5.5 s | calm 1–3, bursts 9.7 / 23.7 / 17.9, still last 3 s | −14.7 | 1.8 | 2 |
| Y5 kinetic type | 23.5 s | 14 | 1.7 s | 12.8 / 18 / 15–17 bursts | −10.7 | 2.3 | 8 of 13 |
| Y6 long kinetic type | 78.1 s | 32 | 2.4 s | 0.1 opening, bursts of 15–32 | −12.0 | 2.3 | 12 of 31 |
| Y7 explainer | 26.7 s | 6 | 4.5 s | 4–15, fades to 0 | −25.1 | 0.4 | 2 |
| Y8 explainer | 12.3 s | 2 | 6.2 s | flat 2–6 | −13.2 | 1.3 | 0 |

## Technique recipes (10–11 s each)

| technique | shots | motion profile | note |
|---|---|---|---|
| word-per-cut | 13 | 27–47 for 7 s, then ~0 | the only recipe that cuts hard; 0.83 s per word |
| match-cut | 5 | 8.7 → 23.9 → 21.5 → 0 | cuts hide inside matched shapes |
| whip-pan | 1 | 0.9 … 23.6, 28.4, 18.4 spikes | whips are spikes between calm holds |
| light-leak | 1 | spikes 27 / 26 / 35 | leaks punctuate, never sit |
| crash-zoom | 2 | 10.8, 21.6 | one crash per piece |
| infinite-zoom | 1 | alternates 2 ↔ 9 | breath built in |
| text-behind-object | 1 | 6.8 / 7.8 / 7.1 / 13 bursts | type sits behind the hero |
| tilted-ui | 1 | 0.4 → 4.0, slow build | depth from a tilted plane, not speed |
| rack-focus | 1 | 0.2–1.7 | focus moves the eye, not the camera |

## What it means
See `LEARNINGS.md`.
