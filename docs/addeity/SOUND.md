# Sound (14 Dec 2026)
Working example: `audio/addeity/mix_town.py`. Recordings and licences: `sound/MANIFEST.md`. Nothing ships without a line there.

## Building one effect
1. **Transient:** the sharp first few milliseconds of a real recording.
2. **Body:** the weight, often a second recording or a short low thump under it.
3. **Room:** sent to one of three shared rooms (`room`, `plate`, `hall`), so everything sits in one place.
Trim to the onset so the hit lands on the picture's frame, then log it. The placement list is written to `sound/qc/`.

## Levels
| Layer | Where it sits |
|---|---|
| Voice | loudest; about 10 dB over the rest while speaking |
| Hero hits (switch, drop, set down) | peaks about −8 to −10 dB |
| Small accents | −11 to −16 dB |
| Music and background | duck by roughly half under the voice |
| Master | −14 LUFS, true peak under −1 dB |

## Order
`audio/addeity/voice_reel.py <reel>` speaks and measures each phrase → `audio/addeity/mix_<reel>.py` mixes and writes the timeline the picture reads → `tools/addeity/finish.sh`.
