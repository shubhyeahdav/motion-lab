"""Stage 1 for film A2: speak each line with Kokoro, measure it, and write the timeline the film reads.
Run with the studio venv: python audio/a2_voice.py
The timeline puts each line in its own scene, leaves air between scenes for the transition,
and makes the last scene the longest (studio master §7.3: last beat = 1.3-1.5x the average)."""
import json, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from kokoro_voice import voice_line, SR  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
VOICE, SPEED = 'am_michael', 1.14
LINES = [
    ('hook', "Why doesn't ChatGPT recommend you? Two sites. One question. Watch."),
    ('read', "Left: plain words. Headline, price, phone, all text. Right: a beautiful image, with the words baked in. Guess which one it names."),
    ('named', "It named the left one. Same app, same price. The right one got skipped. Not because it's worse. Because it's unreadable."),
    ('check', "The free check reads what AI reads. 145 checks, 14 questions, in about a minute. It tells you which side you're on."),
    ('side', "Same app. Same price. One side gets named."),
    ('cta', "Comment SCAN. Free, about a minute. Why doesn't it recommend you?"),
]
LEAD, AIR = 0.25, 0.45  # silence before the first word; air between scenes for the move

def main():
    t = LEAD; scenes = []; vo = []
    for key, text in LINES:
        x = voice_line(text, VOICE, SPEED)
        d = len(x) / SR
        scenes.append({'key': key, 'text': text, 'vo_start': round(t, 3), 'vo_len': round(d, 3)})
        vo.append((t, x)); t += d + AIR
    # scene boundaries sit mid-air between lines
    for i, s in enumerate(scenes):
        s['start'] = 0 if i == 0 else round((scenes[i - 1]['vo_start'] + scenes[i - 1]['vo_len'] + s['vo_start']) / 2, 3)
    for i, s in enumerate(scenes[:-1]):
        s['end'] = scenes[i + 1]['start']
    avg = np.mean([s['end'] - s['start'] for s in scenes[:-1]])
    last = scenes[-1]
    last['end'] = round(max(last['vo_start'] + last['vo_len'] + 1.6, last['start'] + avg * 1.35), 3)
    for s in scenes:
        s['from'] = round(s['start'] * FPS); s['dur'] = round(s['end'] * FPS) - s['from']
        s['vo_from'] = round(s['vo_start'] * FPS)
        # word timing without an aligner (tokenizers is blocked on this PC): letters plus pause weight
        # for punctuation, spread over the measured line length. Good to about 2-3 frames on Kokoro.
        words = s['text'].split(); wt = [len(w.strip('.,?!')) + 1.5 + (4 if w[-1] in '.?!' else 2 if w[-1] == ',' else 0) for w in words]
        tot = sum(wt); acc = 0; s['words'] = []
        for w, k in zip(words, wt):
            s['words'].append({'w': w, 'f': round((s['vo_start'] + s['vo_len'] * acc / tot) * FPS)}); acc += k
    total = scenes[-1]['from'] + scenes[-1]['dur']
    buf = np.zeros(int(total / FPS * SR) + SR)
    for st, x in vo:
        i = int(st * SR); buf[i:i + len(x)] += x
    sf.write(os.path.join(HERE, 'a2_vo.wav'), buf, SR)
    out = {'fps': FPS, 'frames': total, 'voice': VOICE, 'speed': SPEED, 'scenes': scenes}
    json.dump(out, open(os.path.join(HERE, '..', 'src', 'films', 'a2.timeline.json'), 'w'), indent=1)
    print(total, 'frames', [(s['key'], s['from'], s['dur']) for s in scenes])

if __name__ == '__main__':
    main()
