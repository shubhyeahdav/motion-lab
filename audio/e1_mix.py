"""E1 events + mix. Run: KOKORO_MODELS=... python audio/e1_mix.py"""
import numpy as np
from mixlib import Film, K, CLICKS, TICKS, t
F = Film('e1'); E = F.E; w = F.word; S = F.SC
E['press'] = 6; E['lift'] = w('hook', 'Right') ; E['did'] = w('hook', 'Did')
E['watch'] = w('journey', 'Watch'); E['pass_inbox'] = w('journey', 'this'); E['lands'] = w('journey', 'lands', off=2)
E['eight'] = w('months', 'Eight'); E['months_to'] = w('months', 'folder')
E['nobody'] = w('months', 'nobody'); E['slow'] = w('months', 'slow')
E['read_from'] = w('check', 'shows'); E['n145'] = w('check', '145'); E['n14'] = w('check', '14'); E['test'] = w('check', 'test')
E['working'] = w('split', 'working'); E['arriving'] = w('split', 'arriving')
E['scan_from'] = w('cta', 'SCAN'); E['scan_letters'] = [E['scan_from'] + 3 * i for i in range(4)]
E['reply'] = E['scan_from'] + 18; E['loop_from'] = F.TL['frames'] - 10

F.fxp(F.sample('ui-audio/click3.ogg', 0.7), E['press'])
F.fxp(K.whoosh(0.6, 200, 6000), E['lift'] - 4, 0.45, width=0.6)
F.fxp(K.chirp(600, 1200, 0.25) * 0.12, E['did'])
F.fxp(K.whoosh(0.7, 250, 8000, 1.3), E['watch'] - 3, 0.5, width=0.8)
F.fxp(K.chirp(900, 700, 0.18) * 0.12, E['pass_inbox'], pan=-0.3)
F.fxp(F.sample('impact-sounds/impactSoft_medium_000.ogg', 0.9), E['lands'] + 1)
F.fxp(K.lp(K.sine(48, 0.9) * K.dec(0.9, 5), 240), E['lands'] + 1, 0.55)
span = E['months_to'] - E['eight']
for i in range(8): F.fxp(K.pluck(55 + i, 0.15, 3000) * 0.12, E['eight'] + int(span * i / 8), pan=-0.4 + 0.1 * i)
F.fxp(K.lp(K.sine(41, 1.4) * K.dec(1.4, 2), 180), E['slow'], 0.4)
F.fxp(K.whoosh(0.5, 200, 6000), S['check']['from'] - 4, 0.4, width=0.6)
F.fxp(F.sample(TICKS[0], 0.4), E['read_from'])
F.fxp(F.sample('impact-sounds/impactSoft_medium_003.ogg', 0.8), E['n145'] + 1)
F.fxp(F.sample(TICKS[1], 0.5), E['n14'])
F.fxp(F.sample('interface-sounds/confirmation_001.ogg', 0.35), E['test'])
F.fxp(K.whoosh(0.45, 300, 7000, 1.4), S['split']['from'] - 3, 0.4, width=0.7)
F.fxp(K.bell(88, 0.9) * 0.2, E['working'])
F.fxp(K.lp(K.sine(44, 0.9) * K.dec(0.9, 4), 200), E['arriving'] + 1, 0.55)
F.fxp(K.whoosh(0.4, 300, 5000), S['cta']['from'] - 3, 0.35)
for i, f in enumerate(E['scan_letters']): F.fxp(F.sample(CLICKS[i % 3], 0.5), f)
F.fxp(F.sample('interface-sounds/confirmation_003.ogg', 0.55), E['reply'])
F.fxp(K.whoosh(0.3, 500, 8000), E['loop_from'], 0.3)
# bed: Em9 -> Cmaj7 -> G -> D, airy; a hole before the folder shuts
F.pad_bed([[40, 47, 50, 54, 59], [36, 43, 47, 52, 59], [43, 50, 54, 59, 62], [38, 45, 50, 54, 57]], cutoff=1600)
for b in np.arange(t(S['months']['from']), t(S['check']['from']), 0.55): K.place(F.bed, K.lp(K.kick(0.5, 0.3), 1000), b, 0.3)
F.finish(holes=[E['lands']])
