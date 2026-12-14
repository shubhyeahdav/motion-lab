"""Download the CC0 recordings used in the palette and write MANIFEST.md.  ../.venv-sound/Scripts/python.exe -I fetch.py"""
import json, os, subprocess, urllib.request, urllib.parse
H = os.path.dirname(os.path.abspath(__file__)); UA = {'User-Agent': 'sound-research/1.0'}
OV = dict(glass_a5='40a1edbe-4c22-48ae-8a4f-54fe47003f6f', glass_e6='10af6a62-4bfa-4b89-a4ed-c689e4e03bbd', glass_fs6='4f190149-3b7f-475b-900c-ff9b25b1e63a',
  glass_b4='0393959e-d012-4a69-ab6d-941e26843aac', glass_e5='f656ace0-0ec2-4cdf-8546-5d2ce8eb4a6d', glass_g5='95d30b86-c1a6-4fa0-8106-4c2dd67f501e', glass_tap='1b026f8d-b929-4e2e-9e76-c303123504bd',
  whoosh_air='f1dc6045-7965-41de-87f8-4731d2583fd2', whoosh_swipe='b7ae7822-8ec5-4a82-b6f8-d539b51caa61', whoosh_slow='1fbddd97-208e-47a0-ba02-f59638f9b290', whoosh_deep='eab8a6e2-0ac8-4615-9e0d-ebde30523783',
  exhale='f923e62d-31a6-45d8-b9bd-54b8b35268ce', keys='c61196d1-e905-481b-9949-a7f79c11f5b5', ice1='ea33aaae-0977-44bd-b455-ab73205da0c2', ice2='f0e06f5e-62d8-4c80-91c1-6b92b60f4b73',
  street='d1a19d16-31df-47fd-b698-ba1b78cfa502', paper='05745fd2-cbfe-4677-a67c-348712d7adc7',
  hum_fridge='3777d89a-efe6-4904-8f7d-4fda765f6464', fridge_open='29e9bcac-bd80-47b7-822f-42f7320fb797', fridge_close='73055bdd-5fb3-4d51-b636-fc36c153cbdd', switch='2ea35434-f43c-48ce-bf11-1e2099bf880b',
  tube_flicker='30c2359e-3f6f-4876-867a-c82d9f839074', tube_on='bf7f105c-f1b1-42a0-9ffd-0cfe9869b1e7', printer='3ee537c8-b3ab-45bb-ab9b-9f5ca9da54fd', printer_cut='a2145471-c2f1-4ce9-aa62-06b30bf9011b',
  box1='33fba93b-3e6c-4264-a1ee-924c77c2a220', box2='92496458-4dae-4bca-a4e9-d2b810f62859', box3='c73fcf52-9711-41f0-85e9-6c423dfd5ef3', box_taps='f07e0b54-ce4a-458e-8e6f-c86112368572', carton='c08e149f-42b5-4f46-8725-9da1e67fb7e9', market='e2632d4a-8dd4-436a-ada1-ee303b62f772')
IR = dict(hall='39c9eb20-e452-4ec8-869a-71e348c67b82', plate='e920fc95-4c66-4201-9610-5112367c7b75', room='d10ef8e2-2e43-4214-91da-ea00879f55f7')
VS = ['Percussion/Glock/glock_medium_G5.wav','Percussion/Glock/glock_medium_C6.wav','Percussion/susCymb1-cresc-Short_v1.wav','Percussion/susCymb1-bow-1.wav','Percussion/BellTree_Stroke1_v1_Sum.wav'] + \
     [f'Strings/Harp/KSHarp_{n}_mf.wav' for n in ('D2','A2','D4','F4','A4','E5','G5','D6','B3','G3','C3')] + ['Keys/Upright Nr1/UR1_C2_pp_RR1.wav','Keys/Upright Nr1/UR1_C3_pp_RR1.wav','Keys/Upright Nr1/UR1_C4_pp_RR1.wav']
def raw(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
tree = [x['path'] for x in json.loads(raw('https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/master?recursive=1'))['tree']]
VS += [p for p in tree if p.startswith('Strings/Cello Section/susvib/') and '_v1' in p.lower()][:14] + [p for p in tree if p.startswith('Strings/Viola Section/susvib/') and '_v1' in p.lower()][:14]
rows = []
for folder, group in (('samples', OV), ('ir', IR)):
    for name, i in group.items():
        out = f'{H}/{folder}/{name}.wav'
        try:
            a = json.loads(raw(f'https://api.openverse.org/v1/audio/{i}/')); assert a['license'] == 'cc0', a['license']
            if not os.path.exists(out):
                open(out + '.src', 'wb').write(raw(a['url'])); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', '60', '-i', out + '.src', '-ar', '48000', out], check=True); os.remove(out + '.src')
            rows.append(f"| {folder}/{name}.wav | {a['title']} | {a['creator']} | {a['foreign_landing_url']} | CC0 | HQ preview (128k MP3) |")
        except Exception as e: print('FAIL', name, e)
for p in VS:
    out = f'{H}/samples/vsco/{os.path.basename(p)}'; os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        if not os.path.exists(out): open(out, 'wb').write(raw('https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/' + urllib.parse.quote(p)))
        rows.append(f'| samples/vsco/{os.path.basename(p)} | {p} | VSCO 2 Community Edition | https://github.com/sgossner/VSCO-2-CE | CC0 | original WAV |')
    except Exception as e: print('FAIL', p, e)
open(f'{H}/MANIFEST.md', 'w', encoding='utf-8').write('# Sound manifest\nFetched 13 Dec 2026. No line here = it does not ship.\n\nTools (`.venv-sound`): pedalboard 0.9.26 (GPL-3.0), DawDreamer 0.9.0 (GPL-3.0), pyloudnorm 0.2.0 (MIT). GPL covers the tools, not the audio rendered with them.\n\n| File | Original | Author | Link | Licence | Quality |\n|---|---|---|---|---|---|\n' + '\n'.join(rows) + '\n')
print(len(rows), 'files')
