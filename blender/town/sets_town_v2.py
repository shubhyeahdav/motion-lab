# "In this town" street, version 2 (13 Dec 2026): the five fixes from the direction sheet.
# blender -b -P tools/sets_town_v2.py [-- wide-cold hero-cold ...]   -> public/town-v2/*.png, metrics.json, blender/town-v2.blend
# Reuses the v1 helpers. Cameras are level (true verticals) and solved from numbers: sign width, sign edge, roofline.
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as project
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sets_town as T
from sets_town import lin, mat, cube, cyl, text, INK, CREAM

T.OUT = OUT = os.path.join(T.HERE, '..', '..', 'public', 'town-v2'); os.makedirs(OUT, exist_ok=True)
ROOF = 4.45
SHOPS = [(-16.8, 'D8C7B0', 'Corner Books'), (-12.6, 'C9D2CF', 'Lumen Optics'), (-8.4, 'DCC9C0', 'Petal & Stem'),
         (-4.2, 'E6D3B8', 'Bloom Bakery'), (0.0, None, 'Kora Ceramics'), (4.2, 'E9E1D3', 'Fern & Co')]

def nodes(m):
    nt = m.node_tree
    return nt, next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')

def bumpy(m, scale=40, strength=0.25, colour_var=0.06):
    """Fine grain plus a slight colour drift, so big surfaces stop reading as flat plastic."""
    nt, b = nodes(m); L = nt.links
    tc = nt.nodes.new('ShaderNodeNewGeometry')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = 0.02
    L.new(tc.outputs['Position'], n.inputs['Vector']); L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.3; n2.inputs['Detail'].default_value = 4
    r = nt.nodes.new('ShaderNodeValToRGB'); c = b.inputs['Base Color'].default_value[:3]
    r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.7
    r.color_ramp.elements[0].color = (*[x * (1 - colour_var * 2.5) for x in c], 1)
    r.color_ramp.elements[1].color = (*[min(1, x * (1 + colour_var)) for x in c], 1)
    L.new(tc.outputs['Position'], n2.inputs['Vector']); L.new(n2.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
    return m

def glass(name):
    """Window glass that mirrors the sky at a glancing angle and stays clear face-on."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfAnisotropic'); gl.inputs['Roughness'].default_value = 0.03
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.22
    mx = nt.nodes.new('ShaderNodeMixShader')
    k = nt.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .38; nt.links.new(lw.outputs['Fresnel'], k.inputs[0]); nt.links.new(k.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m

def street():
    pave = bumpy(mat('pavement', lin('D6C9B3'), 0.7), 30, 0.35, 0.10)
    road = bumpy(mat('road', lin('9C9488'), 0.75), 60, 0.6, 0.12)
    cube((80, 7, 0.1), (0, -3.5, -0.05), pave); cube((80, 14, 0.1), (0, -14.3, -0.16), road)
    cube((80, 0.3, 0.2), (0, -7.1, -0.03), bumpy(mat('kerb', lin('CFC3AE'), 0.8)), bevel=0.03)
    joint = mat('joint', lin('A89C87'), 0.95)
    for i in range(-40, 40):
        cube((0.018, 7, 0.004), (i * 1.0, -3.5, 0.001), joint)
    for j in range(1, 7):
        cube((80, 0.018, 0.004), (0, -j * 1.0, 0.001), joint)
    for i in range(34):                                  # skyline, kept low so it never reaches the headline
        d = random.uniform(45, 80); haze = 0.80 + 0.16 * (d - 45) / 35
        c = tuple(a * (1 - haze) + b * haze for a, b in zip(lin('B9AB97'), lin('EFE4D2')))
        h = random.uniform(0.10, 0.24) * d
        cube((random.uniform(3, 6), 3, h), (-110 + i * 5 + random.uniform(-1, 1), d, h / 2), mat(f'sky{i}', c, 0.95))

def building(x, wall, name, state, w=4.2):
    ink = mat(f'ink_{name}', INK, 0.4); warm = state == 'warm'
    cube((w, 0.5, ROOF - 0.1), (x, 0.25, (ROOF - 0.1) / 2), bumpy(mat(f'wall_{name}', wall, 0.8), 55, 0.3, 0.05))
    cube((w + 0.04, 0.72, 0.14), (x, 0.1, ROOF - 0.07), ink if wall == INK else mat(f'corn_{name}', lin('CDBFA8'), 0.7), bevel=0.02)
    cube((w + 0.02, 0.6, 0.06), (x, 0.14, ROOF - 0.24), ink if wall == INK else mat(f'corn2_{name}', lin('BEB09A'), 0.7))
    for px in (-w / 2 + 0.11, w / 2 - 0.11):              # pilasters give the facade relief
        cube((0.2, 0.12, ROOF - 0.3), (x + px, -0.04, (ROOF - 0.3) / 2), ink if wall == INK else mat(f'pil_{name}{px:.1f}', tuple(c * .88 for c in wall), 0.8), bevel=0.015)
    wx = x - 0.62
    # recessed window: back wall, floor, shelves and stock sit behind the glass
    cube((2.3, 0.10, 2.2), (wx, -0.02, 1.62), ink)
    inner = mat(f'in_{name}', lin('E9B777') if warm else lin('6F8399'), 0.7, emit=(lin('F0A850') if warm else lin('6C86A3'), 1.35 if warm else 0.28))
    cube((2.12, 0.04, 2.02), (wx, -0.08, 1.62), inner)
    stock = [mat(f'st_{name}{k}', lin(c), 0.4) for k, c in enumerate(('8A4F31', 'D9B48C', '5E4634') if warm else ('5F6F80', '8797A7', '4C5A69'))]
    for z in (0.98, 1.66):
        cube((2.06, 0.26, 0.04), (wx, -0.22, z), ink)
        for i in range(6):
            h = random.uniform(0.2, 0.36); r = random.uniform(0.08, 0.13); px = wx - 0.84 + i * 0.335
            if name in ('Corner', 'Lumen'):
                cube((r * 1.3, 0.16, h + .06), (px, -0.23, z + .05 + h / 2), stock[i % 3], bevel=0.01)
            else:
                cyl(r, h, (px, -0.23, z + .02 + h / 2), stock[i % 3], 28)
                if name == 'Petal':
                    bpy.ops.mesh.primitive_ico_sphere_add(radius=.16, subdivisions=2, location=(px, -.23, z + h + .12)); bpy.context.object.data.materials.append(mat(f'bl{x}{z}{i}', lin(random.choice(['7F8C66', 'D9A679', 'E7C9B1'])), .8))
    cube((2.12, 0.012, 2.02), (wx, -0.40, 1.62), glass(f'glass_{name}'))
    for dx in (-1.1, 0, 1.1):
        cube((0.05, 0.07, 2.2), (wx + dx, -0.40, 1.62), ink)
    for dz in (0.55, 2.69):
        cube((2.3, 0.36 if dz < 1 else .07, 0.07), (wx, -0.26 if dz < 1 else -.40, dz), ink)
    # door with a glazed panel
    cube((1.08, 0.12, 2.55), (x + 1.3, -0.02, 1.28), ink); cube((0.9, 0.08, 2.4), (x + 1.3, -0.07, 1.24), mat(f'door_{name}', tuple(c * .75 for c in wall) if wall != INK else lin('15263F'), 0.45), bevel=0.02)
    cube((0.6, 0.03, 1.4), (x + 1.3, -0.12, 1.55), inner); cube((0.6, 0.01, 1.4), (x + 1.3, -0.15, 1.55), glass(f'dg_{name}'))
    cyl(0.018, 0.4, (x + 0.95, -0.17, 1.2), mat(f'h_{name}', lin('C9A66B'), 0.25, 1.0), 12)
    cube((w, 0.5, 0.1), (x, -0.3, 0.05), mat(f'step_{name}', lin('BFB29C'), 0.8), bevel=0.02)

def tab_sign(x, label, state, hero=False):
    """A browser tab as a shop sign: rounded top corners, favicon, title, close mark."""
    warm = state == 'warm'; y = -0.42; z = 3.2; W, H, D = (3.0, 0.74, 0.14) if hero else (2.9, 0.66, 0.14)
    me = bpy.data.meshes.new('tab'); bm = bmesh.new(); r = 0.2; pts = [(-W / 2, -H / 2), (W / 2, -H / 2)]
    pts += [(W / 2 - r + r * math.cos(a), H / 2 - r + r * math.sin(a)) for a in [i * math.pi / 20 for i in range(11)]]
    pts += [(-W / 2 + r + r * math.cos(a), H / 2 - r + r * math.sin(a)) for a in [math.pi / 2 + i * math.pi / 20 for i in range(11)]]
    f = bm.faces.new([bm.verts.new((px, -D / 2, pz)) for px, pz in pts])
    g = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, D, 0), verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(f'sign_{label}', me); bpy.context.collection.objects.link(o); o.location = (x, y, z)
    me.materials.append(mat(f'face_{label}', lin('FFF3DF') if warm else lin('DCE8F3'), 0.4, emit=(lin('FFDDAE') if warm else lin('BFD6EC'), (0.75 if hero else 0.5) if warm else 0.55)))
    md = o.modifiers.new('b', 'BEVEL'); md.width = 0.015; md.segments = 3
    fy = y - D / 2 - 0.012
    cube((W + .12, 0.22, 0.06), (x, y, z - H / 2 - 0.03), mat(f'base_{label}', lin('3A4658'), 0.5), bevel=0.01)
    for dx in (-1.05, 1.05):
        cyl(0.02, 0.5, (x + dx, y + .05, z + H / 2 + .12), mat(f'rod{label}{dx}', lin('4A4A4A'), 0.35, 0.8), 12)
    cube((0.22, 0.02, 0.22), (x - W / 2 + .3, fy, z), mat(f'fav_{label}', lin('8A5A3C') if warm else lin('64758A'), 0.5), bevel=0.04)
    text(label, (x - W / 2 + .52, fy, z), (0.45 if hero else 0.40) if warm else 0.44, mat(f'tx_{label}', INK if warm else lin('15263D'), 0.5),
         'InstrumentSerif-Italic.ttf' if warm else 'InterTight-Variable.ttf', 'LEFT', 0.004)
    text('×', (x + W / 2 - .24, fy, z), 0.22, mat(f'cx_{label}', lin('5F6A78'), 0.5), 'InterTight-Variable.ttf', 'CENTER', 0.002)
    if hero and not warm:                                 # frost: thin milky pane with a crystalline edge, title still legible
        fr = mat('frost', lin('EAF3FB'), 0.5, alpha=0.16); nt, b = nodes(fr)
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 12; n.inputs['Roughness'].default_value = .75
        tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
        sub = nt.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = .5
        add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'; mr = nt.nodes.new('ShaderNodeMapRange')
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
        nt.links.new(sp.outputs['Z'], sub.inputs[0]); nt.links.new(sub.outputs[0], ab.inputs[0]); nt.links.new(ab.outputs[0], add.inputs[0]); nt.links.new(n.outputs[0], add.inputs[1])
        nt.links.new(add.outputs[0], mr.inputs['Value']); mr.inputs['From Min'].default_value = .74; mr.inputs['From Max'].default_value = 1.0
        mr.inputs['To Min'].default_value = .0; mr.inputs['To Max'].default_value = .8; nt.links.new(mr.outputs[0], b.inputs['Alpha'])
        fo = bpy.data.objects.new('frostpane', me.copy()); bpy.context.collection.objects.link(fo); fo.data.materials.clear(); fo.data.materials.append(fr)
        fo.location = (x, fy - .03, z); fo.scale = (1, .06, 1)

def awning(x, a, b):
    for i in range(10):
        s = cube((0.236, 0.85, 0.025), (x - .62 - 1.06 + i * .236, -.72, 2.62), mat(f'aw{x}{i}', lin(a if i % 2 else b), .9)); s.rotation_euler = (math.radians(20), 0, 0)

def person(x, y, h, colour, walk=0.16, yaw=0.0):
    """A passer-by as one soft skinned form (coat, legs, head). Always out of focus."""
    m = mat(f'p{x}', lin(colour), 0.9); k = h / 1.75
    V = [(0, 0, .92), (0, 0, 1.2), (0, 0, 1.43), (0, 0, 1.52), (0, 0, 1.66),
         (walk, .07, .5), (walk * 1.5, .07, .05), (walk * 1.5 + .13, .07, .04), (-walk, -.07, .5), (-walk * 2, -.07, .10), (-walk * 2 + .12, -.07, .04),
         (0, .19, 1.40), (-walk * .8, .25, 1.1), (walk * .2, .24, .88), (0, -.19, 1.40), (walk * .8, -.25, 1.1), (walk * 1.6, -.24, .9)]
    E = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (5, 6), (6, 7), (0, 8), (8, 9), (9, 10), (2, 11), (11, 12), (12, 13), (2, 14), (14, 15), (15, 16)]
    R = [.17, .15, .13, .055, .105, .085, .055, .04, .085, .055, .04, .07, .055, .04, .07, .055, .04]
    me = bpy.data.meshes.new('p'); me.from_pydata(V, E, []); o = bpy.data.objects.new('person', me); bpy.context.collection.objects.link(o)
    sk = o.modifiers.new('s', 'SKIN'); sk.use_smooth_shade = True
    for i, r in enumerate(R): me.skin_vertices[0].data[i].radius = (r, r)
    me.skin_vertices[0].data[0].use_root = True
    o.modifiers.new('d', 'SUBSURF').render_levels = 2; me.materials.append(m)
    o.location = (x, y, 0); o.scale = (k, k, k); o.rotation_euler = (0, 0, yaw)
    for r, dx, z, c in ((.115, .02, 1.665, 'B98C6E'), (.125, -.015, 1.695, '2E2620')):      # head and hair
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=16); h = bpy.context.object; bpy.ops.object.shade_smooth()
        h.parent = o; h.location = (dx, 0, z); h.scale = (1, .86, 1.12 if c[0] == 'B' else .95); h.data.materials.append(mat(f'hd{x}{c}', lin(c), .8))

def lamp(x, y, s=1.0, tall=2.8):
    ink = mat(f'lp{x}', lin('1B2A40'), 0.4)
    cyl(0.05 * s, tall, (x, y, tall / 2), ink, 20); cyl(0.09 * s, .5 * s, (x, y, .25 * s), ink, 20)
    cube((0.3 * s, 0.3 * s, 0.42 * s), (x, y, tall + .15), mat(f'lg{x}', lin('FFF1D6'), 0.3, emit=(lin('FFD49A'), 2.5)), bevel=0.03); cube((0.38 * s, 0.38 * s, 0.06), (x, y, tall + .33), ink)

def planter(x):
    cube((0.62, 0.62, 0.5), (x, -1.0, 0.25), mat(f'pot{x}', lin('8E8170'), 0.8), bevel=0.03)
    leaf = [mat(f'leaf{x}{i}', lin(c), 0.85) for i, c in enumerate(('5F6E50', '74835F', '4C5B43'))]
    for j in range(170):
        a, b = random.uniform(0, 6.28), random.uniform(0, 1.5); r = .38 * random.uniform(.6, 1)
        bpy.ops.mesh.primitive_plane_add(size=.13, location=(x + r * math.cos(a) * math.sin(b), -1 + r * math.sin(a) * math.sin(b), .62 + r * math.cos(b) * 1.2), rotation=[random.uniform(0, 3) for _ in range(3)])
        bpy.context.object.data.materials.append(leaf[j % 3])

def dawn(sc):
    nt = sc.world.node_tree; L = nt.links; N = nt.nodes
    out = next(n for n in N if n.type == 'OUTPUT_WORLD'); bg = next(n for n in N if n.type == 'BACKGROUND'); sep = next(n for n in N if n.type == 'SEPXYZ')
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = .22; e[0].color = (*lin('F7C48C'), 1); e[1].position = .85; e[1].color = (*lin('F4EEE2'), 1)
    m = e.new(.5); m.color = (*lin('F8E2C2'), 1)
    b2 = N.new('ShaderNodeBackground'); b2.inputs['Strength'].default_value = 2.1; lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader')
    L.new(sep.outputs['Z'], r.inputs['Fac']); L.new(r.outputs['Color'], b2.inputs['Color']); L.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    L.new(bg.outputs[0], mx.inputs[1]); L.new(b2.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])

def build(state):
    random.seed(7); sc = T.reset(); sc.view_settings.exposure = -0.1; dawn(sc); street()
    for x, wall, nm in SHOPS:
        hero = wall is None; st = state if hero else 'warm'
        building(x, INK if hero else lin(wall), nm.split()[0], st); tab_sign(x, ('Kora Ceramics' if st == 'warm' else 'Vite + React') if hero else nm, st, hero)
    awning(-4.2, 'F1E6D2', '3A4A5E'); awning(-12.6, 'F1E6D2', '8C6A4C')
    planter(-2.1); planter(-10.5)
    person(-3.35, -1.05, 1.72, '3A4658', .17); person(-5.3, -1.15, 1.64, '7A6450', .12, 3.14); person(-9.4, -1.2, 1.76, '4A5460', .15)
    # light: low dawn sun raking from the left, soft sky fill, and the hero key that tells the story
    def add(kind, name, energy, colour, loc, target, size=1.0):
        l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = lin(colour)
        if kind == 'SUN': l.angle = math.radians(2)
        else: l.size = size
        o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    add('SUN', 'sun', 3.6, 'FFD3A1', (-9, -8, 5.2), (0, 0, 0))
    warm = state == 'warm'
    add('AREA', 'key', 130 if warm else 90, 'FFC27C' if warm else 'A9CBEE', (0.6, -3.2, 4.4), (0, -.4, 2.6), 2.0)
    add('AREA', 'rim', 60, 'FFD9A6' if warm else 'CFE4FA', (2.4, -1.2, 4.9), (0, -.4, 3.2), 1.0)
    return sc

SIGN = [Vector((sx * 1.5, -.5, 3.2 + sz * .37)) for sx in (-1, 1) for sz in (-1, 1)]

def solve(sc, name, loc, yaw, width, right, roof=None, sign_y=None, fstop=0.6):
    """Level camera. Find lens and shifts so the hero sign spans `width` of the frame, its right edge sits at `right`,
    and either the highest visible roofline is at `roof` px or the sign centre at `sign_y` px (1920 high)."""
    c = bpy.data.cameras.new(name); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 18
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (math.radians(90), 0, math.radians(yaw))
    up = lambda: bpy.context.view_layer.update()
    P = lambda v: project(sc, o, v)
    def edges(): xs = [P(v).x for v in SIGN]; return min(xs), max(xs)
    def roofline():
        ys = [p.y for p in (P(Vector((x / 4, -.26, ROOF))) for x in range(-160, 40)) if 0 <= p.x <= 1 and p.z > 0]; return (1 - max(ys)) * 1920
    for _ in range(14):
        up(); a, b = edges(); c.lens *= width / (b - a); up()
        a, b = edges(); s0 = c.shift_x; c.shift_x = s0 + .01; up(); g = (edges()[1] - b) / .01; c.shift_x = s0 + (right - b) / g; up()
        want, f = (roof, roofline) if roof else (sign_y, lambda: (1 - sum(P(v).y for v in SIGN) / 4) * 1920)
        y0 = f(); s0 = c.shift_y; c.shift_y = s0 + .01; up(); g = (f() - y0) / .01; c.shift_y = s0 + (want - y0) / g; up()
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = P(Vector((0, -.5, 3.2))).z
    a, b = edges()
    return o, dict(sign_width_pct=round((b - a) * 100, 1), sign_x=[round(a * 1080), round(b * 1080)], sign_y=round((1 - sum(P(v).y for v in SIGN) / 4) * 1920), roofline_y=round(roofline()), lens=round(c.lens, 1))

if __name__ == '__main__':
    only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    M = {}
    for state in ('cold', 'warm'):
        sc = build(state)
        cams = {'wide': solve(sc, 'wide', (3.3, -5.4, 1.65), 40, .46, .94, roof=625, fstop=.5),
                'hero': solve(sc, 'hero', (1.1, -5.2, 1.9), 10, .82, .91, roof=625, fstop=.9),
                'close': solve(sc, 'close', (.7, -4.2, 2.3), 8, .90, .95, sign_y=860, fstop=.8)}
        # the row shot: same level camera further down the street, bakery and florist in frame
        c = bpy.data.cameras.new('row'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 18
        o = bpy.data.objects.new('row', c); bpy.context.collection.objects.link(o); o.location = (-2.6, -5.0, 1.65); o.rotation_euler = (math.radians(90), 0, math.radians(38))
        E = [Vector((-8.4 - 1.45, -.5, 3.2)), Vector((-4.2 + 1.45, -.5, 3.2))]; up = bpy.context.view_layer.update
        for _ in range(14):
            up(); l, r = (project(sc, o, v).x for v in E); c.lens *= .88 / (r - l); up(); r = project(sc, o, E[1]).x; s0 = c.shift_x; c.shift_x = s0 + .01; up(); c.shift_x = s0 + (.94 - r) / ((project(sc, o, E[1]).x - r) / .01)
        up(); y0 = project(sc, o, E[1]).y; c.shift_y = .01; up(); c.shift_y = (1 - 640 / 1920 - y0) / ((project(sc, o, E[1]).y - y0) / .01); up()
        c.dof.use_dof = True; c.dof.aperture_fstop = 2.2; c.dof.focus_distance = project(sc, o, Vector((-6.3, -.5, 3.2))).z
        cams['row'] = (o, dict(signs_x=[round(project(sc, o, v).x * 1080) for v in E], sign_y=round((1 - project(sc, o, E[1]).y) * 1920)))
        # foreground lamp for the wide only: in the outer 12%, soft, 30% smaller than v1
        bpy.context.view_layer.update(); w = cams['wide'][0]; f = w.matrix_world.to_quaternion() @ Vector((0, 0, -1)); r = w.matrix_world.to_quaternion() @ Vector((1, 0, 0))
        half = None; before = set(bpy.data.objects)
        for k in range(400):
            p = w.location + f * 1.9 + r * (-2 + k * .01); q = project(sc, w, Vector((p.x, p.y, 2)))
            if q.x >= .03: half = p; break
        lamp(half.x, half.y, .7, 5.2); lampobjs = [ob for ob in bpy.data.objects if ob not in before]
        for k, (cam, m) in cams.items():
            key = f'{k}-{state}'; M[key] = m
            if (k == 'row' and state == 'warm') or (k == 'hero' and state == 'warm') or (only and key not in only): continue
            for ob in lampobjs: ob.hide_render = k != 'wide'
            for ob in bpy.data.objects:                  # nobody walks behind the caption in the row shot
                if ob.name.startswith('person') and ob.location.x > -4: 
                    for q in (ob, *ob.children): q.hide_render = k == 'row'
            T.shoot(sc, cam, f'{key}.png'); print('METRIC', key, m)
    json.dump(M, open(os.path.join(OUT, 'metrics.json'), 'w'), indent=1)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(T.HERE, '..', '..', 'out', 'town-v2.blend'))
