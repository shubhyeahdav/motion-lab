"""Stage 1 for any film: speak each line with Kokoro, measure it, write <film>_vo.wav and src/films/<film>.timeline.json.
Run: python audio/voice.py d3   (lines live in FILMS below; a2 keeps its own script)
Same rules as a2_voice.py: one line per scene, air between scenes for the move, last scene the longest (1.35x)."""
import json, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from kokoro_voice import voice_line, SR  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
FILMS = {
    'd3': ('am_michael', 1.12, [
        ('hook', "What do I fix first? 145 checks run. One answer."),
        ('sort', "Fourteen questions. What to fix first, and what it couldn't check."),
        ('one', "Not a list of a hundred things. One fix. The one losing you customers."),
        ('minute', "Free. Plain English. About a minute."),
        ('kept', "Every check is a customer kept, or lost. The number knows which."),
        ('cta', "Comment SCAN. What do you fix first?"),
    ]),
    'e1': ('am_michael', 1.12, [
        ('hook', "Send yourself an enquiry. Right now. Did it arrive?"),
        ('journey', "Watch where this one lands."),
        ('months', "Eight months of enquiries. In a folder nobody opens. The owner thought business was slow."),
        ('check', "The free check shows what customers and AI can reach. 145 checks, 14 questions. Then send the test."),
        ('split', "Your site might be working. Your enquiries might not be arriving."),
        ('cta', "Comment SCAN. Free, about a minute. Did yours arrive?"),
    ]),
    # X-Ray: a SaaS launch-style promo. Approved claims only.
    'xray': ('af_heart', 1.06, [
        ('hook', "This is your website. This is what the check sees."),
        ('run', "Paste your address. 145 checks, in about a minute."),
        ('questions', "Fourteen questions, answered in plain English."),
        ('fix', "Then the one thing to fix first."),
        ('price', "Want it fixed? A fixed price, agreed first. Then run it again."),
        ('proof', "Twenty-five plus companies. Thirteen plus partners."),
        ('cta', "Comment SCAN. Free. About a minute."),
    ]),
}
LEAD, AIR = 0.25, 0.5

def build(film):
    voice, speed, lines = FILMS[film]
    t = LEAD; scenes = []; vo = []
    for key, text in lines:
        x = voice_line(text, voice, speed); d = len(x) / SR
        scenes.append({'key': key, 'text': text, 'vo_start': round(t, 3), 'vo_len': round(d, 3)})
        vo.append((t, x)); t += d + AIR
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
        words = s['text'].split(); wt = [len(w.strip('.,?!')) + 1.5 + (4 if w[-1] in '.?!' else 2 if w[-1] == ',' else 0) for w in words]
        tot = sum(wt); acc = 0; s['words'] = []
        for w, k in zip(words, wt):
            s['words'].append({'w': w, 'f': round((s['vo_start'] + s['vo_len'] * acc / tot) * FPS)}); acc += k
    total = scenes[-1]['from'] + scenes[-1]['dur']
    buf = np.zeros(int(total / FPS * SR) + SR)
    for st, x in vo:
        i = int(st * SR); buf[i:i + len(x)] += x
    sf.write(os.path.join(HERE, f'{film}_vo.wav'), buf, SR)
    json.dump({'fps': FPS, 'frames': total, 'voice': voice, 'speed': speed, 'scenes': scenes},
              open(os.path.join(HERE, '..', 'src', 'films', f'{film}.timeline.json'), 'w'), indent=1)
    print(film, total, 'frames', [(s['key'], s['from'], s['dur']) for s in scenes])

if __name__ == '__main__':
    for f in sys.argv[1:]: build(f)
