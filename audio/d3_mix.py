"""D3 events + mix. Run: KOKORO_MODELS=... python audio/d3_mix.py"""
import numpy as np
from mixlib import Film, K, CLICKS, TICKS, t
F = Film('d3'); E = F.E; w = F.word; S = F.SC
E['q'] = {'text': 'What do I fix first?', 'from': 2, 'to': w('hook', 'first', off=4)}
E['n145'] = w('hook', '145'); E['tiles_from'] = E['n145'] - 22
E['answer'] = w('hook', 'answer')
E['sort'] = w('sort', 'Fourteen'); E['n14'] = E['sort'] + 8
E['q1'] = w('sort', 'What'); E['q2'] = w('sort', 'what', 1)
E['fold'] = w('one', 'hundred'); E['one_fix'] = w('one', 'fix'); E['losing'] = w('one', 'losing')
E['chips'] = [w('minute', 'Free'), w('minute', 'Plain'), w('minute', 'minute')]
E['sweep_from'] = S['minute']['from'] + 4
E['kept'] = w('kept', 'kept'); E['lost'] = w('kept', 'lost'); E['knows'] = w('kept', 'knows')
E['scan_from'] = w('cta', 'SCAN'); E['scan_letters'] = [E['scan_from'] + 3 * i for i in range(4)]
E['reply'] = E['scan_from'] + 18; E['ask'] = w('cta', 'What'); E['loop_from'] = F.TL['frames'] - 10

q = E['q']
for i in range(0, len(q['text']), 2):
    F.fxp(F.sample(CLICKS[i % 3], 0.22), int(q['from'] + (q['to'] - q['from']) * i / len(q['text'])), pan=0.1)
for i in range(12):  # counter run: one accent event made of rising plucks
    F.fxp(K.pluck(60 + i, 0.12, 5000) * 0.12, E['tiles_from'] + int(22 * i / 12), pan=-0.5 + i / 12)
F.fxp(F.sample('impact-sounds/impactSoft_medium_003.ogg', 0.85), E['n145'] + 1)
F.fxp(K.lp(K.sine(46, 1.0) * K.dec(1.0, 4), 220), E['n145'] + 1, 0.55)
F.fxp(K.bell(88, 0.9) * 0.18, E['answer'])
F.fxp(K.whoosh(0.5, 200, 5000), S['sort']['from'] - 4, 0.4, width=0.6)
for k in range(3): F.fxp(K.whoosh(0.25, 400, 7000) * 0.6, E['sort'] - 3 + 4 * k, 0.3, pan=-0.4 + 0.4 * k)
F.fxp(F.sample(TICKS[1], 0.5), E['n14'])
F.fxp(F.sample(TICKS[0], 0.35), E['q1']); F.fxp(F.sample(TICKS[2], 0.35), E['q2'])
F.fxp(K.riser(0.6), t(E['one_fix']) - 0.6 - 0.3, 0.3, width=0.6)
F.fxp(F.sample('impact-sounds/impactSoft_medium_002.ogg', 0.95), E['one_fix'] + 1)
F.fxp(K.lp(K.sine(50, 1.1) * K.dec(1.1, 3.5), 240), E['one_fix'] + 1, 0.6)
F.fxp(K.whoosh(0.4, 300, 6000), S['minute']['from'] - 3, 0.35, width=0.5)
for i, f in enumerate(E['chips']): F.fxp(F.sample(TICKS[i % 3], 0.45), f)
F.fxp(K.bell(91, 1.0) * 0.2, E['chips'][2] + 2)
F.fxp(K.whoosh(0.45, 300, 7000, 1.4), S['kept']['from'] - 3, 0.4, width=0.7)
F.fxp(F.sample('interface-sounds/confirmation_001.ogg', 0.45), E['kept'])
F.fxp(K.lp(K.sine(44, 0.8) * K.dec(0.8, 5), 200), E['lost'] + 1, 0.6)
F.fxp(K.whoosh(0.4, 300, 5000), S['cta']['from'] - 3, 0.35)
for i, f in enumerate(E['scan_letters']): F.fxp(F.sample(CLICKS[i % 3], 0.5), f)
F.fxp(F.sample('interface-sounds/confirmation_003.ogg', 0.55), E['reply'])
F.fxp(K.whoosh(0.3, 500, 8000), E['loop_from'], 0.3)
# bed: Am9 -> Fmaj7 -> C -> G, a soft pulse under the sort, out before "one fix"
F.pad_bed([[45, 52, 55, 59, 64], [41, 48, 52, 57, 64], [48, 55, 59, 64, 67], [43, 50, 55, 59, 62]])
for b in np.arange(t(S['sort']['from']), t(E['fold']), 0.5): K.place(F.bed, K.lp(K.kick(0.6, 0.3), 1200), b, 0.33)
F.finish(holes=[E['one_fix']])
