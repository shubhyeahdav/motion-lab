"""Measure a reference video instead of eyeballing a screenshot.

For each file: resolution, fps, duration, every cut (ffmpeg scene score), shot lengths, motion energy per
second (mean frame difference), the first 2 seconds (hook) and loudness/onset density. Writes
<out>/<name>.json and a contact sheet <out>/<name>.jpg with one frame per shot, timecoded.
Usage: python -I analyze_ref.py <video> <outdir> [scene_threshold]
"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')

def probe(path):
    j = json.loads(run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', path]).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    n, d = v['r_frame_rate'].split('/')
    return int(v['width']), int(v['height']), float(n) / float(d), float(j['format']['duration']), any(s['codec_type'] == 'audio' for s in j['streams'])

def frames_gray(path, fps=10, w=96):
    h = w * 2
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={fps},scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    return a.reshape(-1, h, w).astype(np.float32)

def cuts(path, thr):
    r = run(['ffmpeg', '-v', 'info', '-i', path, '-vf', f"select='gt(scene,{thr})',showinfo", '-f', 'null', '-'])
    return [round(float(t), 2) for t in re.findall(r'pts_time:([\d.]+)', r.stderr)]

def loudness(path):
    r = run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr); tp = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)
    return (float(I[-1]) if I else None), (float(tp[-1]) if tp else None)

def onsets(path, dur):
    # audio energy rises > 6 dB within 50 ms, counted per second: a proxy for accent density
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True)
    a = np.frombuffer(p.stdout, np.int16).astype(np.float32)
    if a.size == 0: return []
    win = 400; e = np.array([np.sqrt(np.mean(a[i:i + win] ** 2)) + 1 for i in range(0, len(a) - win, win)])
    db = 20 * np.log10(e); rise = np.where(np.diff(db) > 6)[0]
    t = rise * win / 8000
    keep = [t[0]] if len(t) else []
    for x in t[1:]:
        if x - keep[-1] > 0.12: keep.append(x)
    return [round(float(x), 2) for x in keep]

def main():
    path, out = sys.argv[1], sys.argv[2]; thr = float(sys.argv[3]) if len(sys.argv) > 3 else 0.3
    os.makedirs(out, exist_ok=True); name = os.path.splitext(os.path.basename(path))[0]
    W, H, fps, dur, has_a = probe(path)
    g = frames_gray(path)
    energy = np.abs(np.diff(g, axis=0)).mean(axis=(1, 2)) if len(g) > 1 else np.zeros(1)
    per_s = [round(float(energy[i:i + 10].mean()), 2) for i in range(0, len(energy), 10)]
    c = cuts(path, thr); bounds = [0.0] + c + [dur]
    shots = [round(b - a, 2) for a, b in zip(bounds, bounds[1:]) if b - a > 0.04]
    I, tp = loudness(path) if has_a else (None, None)
    on = onsets(path, dur) if has_a else []
    rep = {
        'file': os.path.basename(path), 'size': [W, H], 'aspect': 'vertical' if H > W else 'horizontal' if W > H else 'square',
        'fps': round(fps, 2), 'duration': round(dur, 2), 'cuts': c, 'shots': len(shots),
        'avg_shot_s': round(float(np.mean(shots)), 2) if shots else None, 'shortest_s': min(shots) if shots else None,
        'longest_s': max(shots) if shots else None, 'last_shot_s': shots[-1] if shots else None,
        'cuts_first_3s': sum(1 for x in c if x < 3), 'motion_per_s': per_s,
        'hook_motion_0_2s': round(float(energy[:20].mean()), 2) if len(energy) else None,
        'still_runs_over_1s': int(sum(1 for i in range(0, len(energy) - 10) if energy[i:i + 10].max() < 0.6)),
        'lufs': I, 'true_peak_dbfs': tp, 'audio_onsets': len(on), 'onsets_per_s': round(len(on) / dur, 2) if dur else None,
        'cuts_on_onset': sum(1 for x in c if any(abs(x - o) < 0.1 for o in on)),
    }
    json.dump(rep, open(os.path.join(out, name + '.json'), 'w'), indent=1)
    # contact sheet: the middle frame of each shot
    mids = [(a + b) / 2 for a, b in zip(bounds, bounds[1:]) if b - a > 0.04][:24]
    tw = 180 if H > W else 320; th = int(tw * H / W)
    cols = 8; rows = (len(mids) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 22)), (18, 18, 18)); dr = ImageDraw.Draw(sheet)
    for i, t in enumerate(mids):
        p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-vf', f'scale={tw}:{th}', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
        if not p.stdout: continue
        import io
        im = Image.open(io.BytesIO(p.stdout)).convert('RGB'); x, y = (i % cols) * tw, (i // cols) * (th + 22)
        sheet.paste(im, (x, y)); dr.text((x + 4, y + th + 4), f'{t:5.2f}s  #{i + 1}', fill=(230, 230, 230))
    sheet.save(os.path.join(out, name + '.jpg'), quality=85)
    print(json.dumps({k: rep[k] for k in ('file', 'aspect', 'duration', 'shots', 'avg_shot_s', 'cuts_first_3s', 'hook_motion_0_2s', 'lufs', 'onsets_per_s', 'cuts_on_onset')}))

if __name__ == '__main__':
    main()
