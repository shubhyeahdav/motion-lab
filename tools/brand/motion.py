"""Finds stretches of a rendered video where little changes, and draws a contact sheet per shot.
python tools/motion.py out/c1.mp4 src/reels/c1.json   (beats.json for Addy)      (needs ffmpeg and numpy)"""
import json, os, subprocess, sys
import numpy as np

video = sys.argv[1]
data = json.load(open(sys.argv[2], encoding='utf-8'))
shots = data['shots'] if isinstance(data, dict) else [[b['shot'], b['sec']] for b in data]
W, H, FPS = 108, 192, 10

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
                     capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
# share of pixels that visibly change over half a second (film grain stays under the threshold)
gap = FPS // 2
moving = np.array([(np.abs(frames[i + gap] - frames[i]) > 14).mean() for i in range(len(frames) - gap)])

QUIET = 0.04
start = None
slow = []
for i, v in enumerate(np.append(moving, 1.0)):
    if v < QUIET and start is None:
        start = i
    elif v >= QUIET and start is not None:
        if (i - start) / FPS >= 1.5:
            slow.append((start / FPS, i / FPS))
        start = None
for a, b in slow:
    print(f'little movement {a:5.1f}-{b:5.1f}s')
if not slow:
    print('no quiet stretch of 1.5 s or more')

stem = os.path.splitext(video)[0]
t = 0.0
for name, seconds in shots:
    out = f'{stem}-sheet-{name}.jpg'
    count = int(np.ceil(seconds * 2))
    cols = 7
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-t', f'{seconds:.3f}', '-i', video, '-vf',
                    f'fps=2,scale=216:-1,tile={cols}x{int(np.ceil(count / cols))}:padding=6,format=yuvj420p', '-frames:v', '1', out], check=True)
    part = moving[int(t * FPS):int((t + seconds) * FPS)]
    print(f'{name:10s} {seconds:4.1f}s  average change {part.mean() * 100:4.1f}%  {out}')
    t += seconds
