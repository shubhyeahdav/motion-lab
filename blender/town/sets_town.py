# Blender city for "In this town" (12 Dec 2026): a dawn shopping street, five shopfronts whose signs are browser tabs.
# The hero (Kora Ceramics, EXAMPLE) has a cold frosted "Vite + React" tab or its own warm name; neighbours glow warm.
# Look: Addeity director locks (cream #F7F2E9, ink #0A1628), A2 dawn-street reference: pale warm sky, soft skyline.
# "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P blender/town/sets_town.py  -> public/town/*.png, blender/town.blend
import bpy, math, os, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'public', 'town'); os.makedirs(OUT, exist_ok=True)
FONTS = os.path.join(HERE, '..', '..', 'public', 'fonts')
random.seed(7)

def lin(h):  # sRGB hex -> linear rgb
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

CREAM, INK = lin('F7F2E9'), lin('0A1628')
WARM, COLD = lin('F2B266'), lin('AFC0D2')

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _fonts.clear()
    sc = bpy.context.scene
    for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = eng; break
        except TypeError: pass
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.view_settings.view_transform = 'AgX'
    try: sc.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError: pass
    sc.view_settings.exposure = -0.35
    try: pass
    except TypeError: pass
    for k, v in (('taa_render_samples', 96), ('use_raytracing', True), ('use_shadows', True)):
        try: setattr(sc.eevee, k, v)
        except Exception: pass
    w = bpy.data.worlds.new('dawn'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    # a vertical gradient: warm cream at the horizon, paler cream above
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].position = 0.5; ramp.color_ramp.elements[0].color = (*lin('F1E2CB'), 1)
    ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (*lin('F7F2E9'), 1)
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.15
    return sc

def mat(name, color, rough=0.6, metal=0.0, emit=None, alpha=1.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if trans:
        b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        for attr, val in (('surface_render_method', 'BLENDED'), ('blend_method', 'BLEND')):
            try: setattr(m, attr, val); break
            except Exception: pass
    return m

def cube(size, loc, m, bevel=0.0, name=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object
    o.scale = size
    if name: o.name = name
    o.data.materials.append(m)
    if bevel:
        bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 4
    return o

def cyl(r, d, loc, m, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, vertices=verts); o = bpy.context.object
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

_fonts = {}
def font(f):
    if f not in _fonts: _fonts[f] = bpy.data.fonts.load(os.path.join(FONTS, f))
    return _fonts[f]

def text(body, loc, size, m, f='InterTight-Variable.ttf', align='CENTER', extrude=0.004, name=None):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0)); o = bpy.context.object
    o.data.body = body; o.data.font = font(f); o.data.size = size; o.data.extrude = extrude
    o.data.align_x = align; o.data.align_y = 'CENTER'
    o.data.materials.append(m)
    if name: o.name = name
    return o

# ---------------------------------------------------------------- the street
def street():
    pave = mat('pavement', lin('D9CDB8'), 0.85); road = mat('road', lin('B9AE9D'), 0.9); kerb = mat('kerb', lin('CFC3AE'), 0.8)
    cube((60, 7, 0.1), (0, -3.5, -0.05), pave)
    cube((60, 0.3, 0.16), (0, -7.1, 0.0), kerb)
    cube((60, 10, 0.1), (0, -12.3, -0.1), road)
    # paving joints
    joint = mat('joint', lin('C7BBA5'), 0.9)
    for i in range(-30, 31):
        cube((0.02, 7, 0.002), (i * 1.2, -3.5, 0.001), joint)
    # far skyline, hazed toward the sky colour (aerial perspective)
    for i in range(26):
        x = -50 + i * 4.2 + random.uniform(-0.8, 0.8); h = random.uniform(12, 30); d = random.uniform(45, 80)
        haze = 0.78 + 0.18 * (d - 45) / 35
        c = tuple(a * (1 - haze) + b * haze for a, b in zip(lin('C8BBA6'), lin('EFE4D2')))
        cube((random.uniform(2.4, 4.0), 3, h), (x, d, h / 2), mat(f'sky{i}', c, 0.95))

def building(x, wall, name, state, w=4.2, h=7.6):
    inkm = mat(f'ink_{name}', INK, 0.45)
    cube((w, 0.5, h), (x, 0.25, h / 2), mat(f'wall_{name}', wall, 0.8))
    cube((w + 0.1, 0.62, 0.18), (x, 0.2, h), inkm)                     # parapet
    cube((w, 0.56, 0.12), (x, 0.22, 3.75), inkm)                      # storey band
    # upper windows, some lit warm
    for k, wx in enumerate((-1.0, 1.0)):
        lit = (hash(name) + k) % 3 == 0
        cube((1.05, 0.06, 1.5), (x + wx, -0.01, 5.5), inkm)
        cube((0.9, 0.06, 1.35), (x + wx, -0.03, 5.5), mat(f'up_{name}{k}', lin('F2D3A6') if lit else lin('C9CFD4'), 0.2, emit=(lin('F6C27E'), 1.2) if lit else None))
    warm = state == 'warm'
    # shop window: ink frame, an interior that glows (warm) or sits cold, shelves of mugs, glass
    wx0 = x - 0.75
    cube((2.3, 0.08, 2.15), (wx0, -0.02, 1.62), inkm)
    inner = mat(f'in_{name}', lin('F3C78E') if warm else lin('8C9FB4'), 0.6, emit=(lin('F2B266') if warm else lin('7F97B2'), 2.2 if warm else 0.35))
    cube((2.1, 0.06, 1.95), (wx0, -0.05, 1.62), inner)
    mugc = mat(f'mug_{name}', lin('9C6B4A') if warm else lin('7E8A96'), 0.35)
    for r, z in enumerate((1.15, 1.85)):
        cube((2.0, 0.22, 0.04), (wx0, -0.15, z - 0.02), inkm)
        for i in range(5):
            cyl(0.11, 0.24, (wx0 - 0.8 + i * 0.4, -0.16, z + 0.12), mugc, 20)
    cube((2.1, 0.02, 1.95), (wx0, -0.3, 1.62), mat(f'glass_{name}', lin('FFFFFF'), 0.05, alpha=0.08))
    if name != 'Kora':
        for i in range(8):
            stripe = cube((0.29, 1.0, 0.03), (wx0 - 1.02 + i * 0.29, -0.52, 2.5), mat(f'awn_{name}{i%2}', CREAM if i % 2 else lin('3A4A5E'), 0.85))
            stripe.rotation_euler = (math.radians(-22), 0, 0)
    # door
    cube((1.12, 0.08, 2.6), (x + 1.35, -0.02, 1.3), inkm)
    cube((0.95, 0.06, 2.45), (x + 1.35, -0.05, 1.27), mat(f'door_{name}', lin('F2D9B5') if warm else lin('C3CDD6'), 0.5, emit=(lin('F2B266'), 0.6) if warm else None))
    cyl(0.04, 0.12, (x + 1.68, -0.12, 1.25), inkm).rotation_euler = (math.radians(90), 0, 0)
    # step
    cube((w, 0.6, 0.12), (x, -0.3, 0.06), mat(f'step_{name}', lin('CFC3AE'), 0.8))
    # EXAMPLE plate on the window, mono
    text('EXAMPLE', (wx0 - 0.62, -0.33, 0.78), 0.12, mat(f'ex_{name}', INK, 0.5), 'JetBrainsMono-Variable.ttf', 'CENTER', 0.0)

def tab_sign(x, label, state, serif=True, name='sign'):
    """A browser tab bolted over the shop: rounded top corners, favicon, name, x."""
    warm = state == 'warm'
    face = mat(f'face_{name}', lin('FFF7EA') if warm else lin('E4EAF0'), 0.35, emit=(lin('FFE6C2') if warm else lin('D4DEE8'), 1.4 if warm else 0.6))
    s = cube((2.9, 0.16, 0.66), (x, -0.35, 3.08), face, bevel=0.05, name=f'{name}_body')
    cube((2.9, 0.16, 0.08), (x, -0.35, 2.76), mat(f'tabbase_{name}', lin('CFCAC0'), 0.5))
    # mounting rods
    for dx in (-1.0, 1.0):
        cyl(0.025, 0.5, (x + dx, -0.2, 3.65), mat(f'rod_{name}{dx}', lin('4A4A4A'), 0.4, 0.8))
    cube((0.2, 0.03, 0.2), (x - 1.18, -0.44, 3.08), mat(f'fav_{name}', lin('9C6B4A') if warm else lin('7A7A7A'), 0.4), bevel=0.03)
    t = text(label, (x + 0.08, -0.445, 3.07), 0.34 if serif else 0.27,
             mat(f'txt_{name}', INK if warm else lin('6F7A86'), 0.4),
             'InstrumentSerif-Italic.ttf' if serif else 'InterTight-Variable.ttf', 'CENTER', 0.003, name=f'{name}_text')
    if not serif:
        t.data.body = label
    text('×', (x + 1.22, -0.445, 3.07), 0.2, mat(f'x_{name}', lin('7A7A7A'), 0.5), 'InterTight-Variable.ttf', 'CENTER', 0.002)
    if not warm:
        # frost: a milky glass pane in front of the starter title (cold = invisible)
        cube((3.0, 0.03, 0.76), (x, -0.52, 3.08), mat(f'frost_{name}', lin('E8EFF6'), 0.55, alpha=0.2), bevel=0.04)
    return s

def props():
    inkm = mat('ink_props', INK, 0.4)
    # lamp posts along the kerb (one becomes the soft foreground)
    for lx, ly in ((-10.5, -6.7), (-2.9, -6.7), (6.06, -9.66)):
        cyl(0.07, 4.6, (lx, ly, 2.3), inkm, 16)
        cube((0.5, 0.5, 0.35), (lx, ly, 4.75), inkm, bevel=0.06)
        cube((0.38, 0.38, 0.2), (lx, ly, 4.5), mat(f'lampglow{lx}', lin('FFF1D6'), 0.3, emit=(lin('FFD49A'), 4.0)))
    # planters with round shrubs
    leaf = mat('leaf', lin('6E7B5F'), 0.8); pot = mat('pot', lin('B49A7C'), 0.7)
    for px in (-6.3, 2.3, 10.6):
        cube((0.7, 0.7, 0.6), (px, -1.2, 0.3), pot, bevel=0.04)
        for j in range(5):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(0.25, 0.38), location=(px + random.uniform(-0.2, 0.2), -1.2 + random.uniform(-0.2, 0.2), 0.85 + random.uniform(0, 0.3)))
            o = bpy.context.object; o.data.materials.append(leaf); bpy.ops.object.shade_smooth()
    # a bench
    cube((1.6, 0.45, 0.06), (-1.9, -2.2, 0.48), mat('bench', lin('8A6A4E'), 0.6), bevel=0.02)
    for bx in (-2.55, -1.25):
        cube((0.06, 0.4, 0.46), (bx, -2.2, 0.23), inkm)

def lights(hero_state):
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.2; sun.color = lin('FFE2BE'); sun.angle = math.radians(3)
    o = bpy.data.objects.new('sun', sun); bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.radians(72), 0, math.radians(-64))      # low dawn sun from front-left
    # cold or warm key on the hero sign: light tells the story
    a = bpy.data.lights.new('herokey', 'AREA'); a.size = 3.5
    a.color = lin('FFC98A') if hero_state == 'warm' else lin('B8CBE0'); a.energy = 260 if hero_state == 'warm' else 160
    o = bpy.data.objects.new('herokey', a); bpy.context.collection.objects.link(o)
    o.location = (0, -3.0, 4.6); o.rotation_euler = (math.radians(55), 0, 0)

def camera(name, loc, target, lens, focus, fstop=2.8):
    c = bpy.data.cameras.new(name); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 24
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

SHOPS = [(-8.4, 'C9D2CF', 'Corner Books'), (-4.2, 'E6D3B8', 'Bloom Bakery'), (0.0, None, 'Kora Ceramics'),
         (4.2, 'DCC9C0', 'Petal & Stem'), (8.4, 'E9E1D3', 'Lumen Optics')]

def build(hero_state):
    sc = reset(); street(); props(); lights(hero_state)
    for x, wall, nm in SHOPS:
        hero = wall is None
        st = hero_state if hero else 'warm'
        building(x, INK if hero else lin(wall), nm.split()[0], st)
        if hero:
            tab_sign(x, 'Kora Ceramics' if st == 'warm' else 'Vite + React', st, serif=(st == 'warm'), name='hero')
        else:
            tab_sign(x, nm, 'warm', True, name=nm.split()[0])
    # the hero's real name, a paper note taped inside the window (small, warm, unseen)
    note = mat('note', lin('FFF9EE'), 0.7)
    n = cube((0.5, 0.01, 0.34), (-1.25, -0.29, 2.2), note); n.rotation_euler = (0, math.radians(-6), 0)
    text('Kora\nCeramics', (-1.25, -0.30, 2.2), 0.1, mat('notetxt', INK, 0.5), 'InstrumentSerif-Italic.ttf', 'CENTER', 0.0).rotation_euler = (math.radians(90), math.radians(-6), 0)
    return sc

def shoot(sc, cam, fname):
    sc.camera = cam; sc.render.filepath = os.path.join(OUT, fname); bpy.ops.render.render(write_still=True)
    print('rendered', fname)

# beat cameras (9:16, sensor fit vertical so lens = vertical field)
CAMS = {
    'wide':  dict(loc=(6.8, -11.8, 1.7), target=(-0.9, 0.0, 3.1), lens=22, focus=(0, -0.45, 3.08), fstop=2.8),   # S1/S6 the town rule
    'row':   dict(loc=(11.0, -5.2, 2.0), target=(-2.0, 0.0, 3.1), lens=30, focus=(4.2, -0.45, 3.08), fstop=2.4),    # S2 the neighbours
    'hero':  dict(loc=(1.3, -4.5, 2.35), target=(0.0, 0.0, 2.85), lens=24, focus=(0, -0.45, 3.08), fstop=2.0),  # S3/S5 push on the sign
}

if __name__ == '__main__':
    import sys
    only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for state in ('cold', 'warm'):
        sc = build(state)
        cams = {k: camera(k, **v) for k, v in CAMS.items()}
        for k in cams:
            if k == 'row' and state == 'warm':
                continue                      # the row shot is about the neighbours; render it once
            if only and f'{k}-{state}' not in only:
                continue
            shoot(sc, cams[k], f'{k}-{state}.png')
        if state == 'warm':
            os.makedirs(os.path.join(HERE, '..', '..', 'out'), exist_ok=True)
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, '..', '..', 'out', 'town.blend'))
