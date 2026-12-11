# The 59-Character Website, long-form: dusk street set for the mock-up stills (Scenes 1 and 2).
# Soft 3D: matte PBR facades, shallow extrusion, warm emissive windows as the key, cool sun as the rim,
# the studio HDRI (Poly Haven, CC0) as a low fill. Transparent film; Remotion paints the dusk sky behind.
# Run: blender --background --factory-startup --python street.py -- <ABSOLUTE outdir> [plate ...] [test]
import bpy, sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from heroes import reset, bevel, mat, hexrgb  # noqa: E402
from mathutils import Vector  # noqa: E402

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT = ARGS[0]; os.makedirs(OUT, exist_ok=True)
HDRI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hdri', 'studio_small_09_1k.hdr')
random.seed(59)

def scene_base():
    sc = reset()
    sc.view_settings.look = 'AgX - Base Contrast'; sc.view_settings.exposure = -0.6
    nt = sc.world.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI)
    tint = nt.nodes.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.inputs['Factor'].default_value = 0.55
    tint.inputs['B'].default_value = (0.32, 0.36, 0.62, 1)  # dusk blue
    nt.links.new(env.outputs['Color'], tint.inputs['A']); nt.links.new(tint.outputs['Result'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.35
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    sc.cycles.samples = 24 if 'test' in ARGS else 96
    # cool low sun from behind-right: the rim
    sd = bpy.data.lights.new('rim', 'SUN'); sd.energy = 1.6; sd.color = (0.62, 0.72, 1.0); sd.angle = math.radians(6)
    so = bpy.data.objects.new('rim', sd); bpy.context.collection.objects.link(so)
    so.rotation_euler = (math.radians(62), 0, math.radians(150))
    return sc

def emissive(name, col, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = hexrgb(col)
    p.inputs['Emission Color'].default_value = hexrgb(col); p.inputs['Emission Strength'].default_value = strength
    return m

def box(loc, size, m, bev=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: bevel(o, bev, 3)
    o.data.materials.append(m); return o

FACADES = ['#D9C7B0', '#C9B7A6', '#B9C3C9', '#D6B8A4', '#C4C9B2', '#CDBFD3']

def shop(x, w=3.2, h=4.2, col='#D9C7B0', hero=False, lit=1.0):
    """A shop front facing -Y at x. The hero shop is taller, deeper green, with a brass-trim sign panel."""
    facade = mat('f%d' % x, col, 0.75)
    box((x, 0.6, h / 2), (w, 1.2, h), facade, 0.04)
    trim = mat('trim%d' % x, '#2E3440' if not hero else '#1F4D45', 0.55)
    box((x, -0.02, h - 0.35), (w + 0.12, 0.16, 0.18), trim, 0.02)                     # cornice
    # window: recessed glow (interior light is the key light of the street)
    win = emissive('win%d' % x, '#FFB874', 1.1 * lit)
    box((x - 0.35, -0.01, 1.55), (w * 0.52, 0.05, 1.7), win, 0.0)
    mull = mat('mull%d' % x, '#2B2F38', 0.5)
    box((x - 0.35, -0.05, 1.55), (0.05, 0.04, 1.7), mull, 0.0)                         # mullions
    box((x - 0.35, -0.05, 1.9), (w * 0.52, 0.04, 0.05), mull, 0.0)
    for k in range(3):                                                                  # goods on a shelf, in silhouette
        box((x - 0.35 - w * 0.18 + k * w * 0.18, -0.03, 1.02 + 0.12 * (k % 2)), (0.32, 0.04, 0.26 + 0.18 * (k % 2)), mull, 0.0)
    box((x - 0.35, -0.04, 0.62), (w * 0.56, 0.1, 0.1), trim, 0.015)                     # sill
    box((x + w * 0.32, -0.01, 1.25), (0.7, 0.05, 2.3), mat('door%d' % x, '#3B3F4A', 0.6), 0.0)
    # awning: thin, slightly tilted
    aw = box((x - 0.2, -0.45, 2.75), (w * 0.8, 0.9, 0.05), mat('aw%d' % x, random.choice(['#B5523B', '#2F5BD8', '#3E7C6B', '#C08A2E']), 0.7), 0.01)
    aw.rotation_euler = (math.radians(-38), 0, 0)
    sign = box((x, -0.06, h - 0.95), (w * 0.78, 0.08, 0.55), mat('sign%d' % x, '#F7F2E9' if not hero else '#183B35', 0.5), 0.02)
    if hero:
        box((x, -0.11, h - 0.95), (w * 0.8, 0.02, 0.6), mat('brass', '#C9A45C', 0.3, 1.0), 0.0)
        sign.location.y = -0.13
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(x - w * 0.46, -0.3, h - 0.95))
        lamp = bpy.context.object; lamp.data.materials.append(emissive('lamp', '#FFE2B0', 6))
    return sign

def street(hero_x=0.0, n=7, lit_mask=None):
    xs = [hero_x + (i - n // 2) * 3.5 for i in range(n)]
    signs = {}
    for i, x in enumerate(xs):
        hero = abs(x - hero_x) < 0.01
        lit = 1.0 if lit_mask is None else lit_mask[i]
        signs[x] = shop(x, 3.2, 4.8 if hero else random.choice([3.8, 4.2, 4.4]), FACADES[i % len(FACADES)], hero, lit)
    # sidewalk + road + kerb
    box((hero_x, -1.6, -0.05), (n * 3.5 + 6, 3.2, 0.1), mat('walk', '#A9A39A', 0.85), 0.0)
    box((hero_x, -3.25, 0.0), (n * 3.5 + 6, 0.12, 0.14), mat('kerb', '#8E8A84', 0.8), 0.02)
    box((hero_x, -6.5, -0.08), (n * 3.5 + 6, 6.4, 0.1), mat('road', '#4A4E58', 0.9), 0.0)
    # street lamps
    for x in xs[::2]:
        box((x + 1.75, -2.9, 1.6), (0.07, 0.07, 3.2), mat('pole', '#2B2F38', 0.5, 1.0), 0.0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.16, location=(x + 1.75, -2.9, 3.25))
        bpy.context.object.data.materials.append(emissive('sl', '#FFE6BE', 5))
        pl = bpy.data.lights.new('pl', 'POINT'); pl.energy = 60; pl.color = (1, 0.85, 0.65)
        po = bpy.data.objects.new('pl', pl); bpy.context.collection.objects.link(po); po.location = (x + 1.75, -2.9, 3.0)
    return xs

def reader(loc, stop=False):
    """The AI Reader: tall, faceless, long coat, notebook. Matte charcoal with a cool rim; no human likeness."""
    coat = mat('coat', '#2A2E38', 0.7)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.42, radius2=0.2, depth=1.7, location=(loc[0], loc[1], 0.95))
    c = bpy.context.object; c.data.materials.append(coat); bevel(c, 0.03)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.2, location=(loc[0], loc[1], 1.98))
    hd = bpy.context.object; bpy.ops.object.shade_smooth(); hd.data.materials.append(mat('head', '#E9E4DA', 0.6))
    # notebook held at the chest; opened when the Reader stops
    nb = box((loc[0] + (0.05 if stop else 0.36), loc[1] - (0.5 if stop else 0.2), 1.32 if stop else 1.1),
             (0.36 if stop else 0.26, 0.02 if stop else 0.06, 0.26), mat('nb', '#F7F2E9', 0.6), 0.01)
    if stop: nb.rotation_euler = (math.radians(-35), 0, 0)
    else: nb.rotation_euler = (0, math.radians(8), 0)
    for o in (c, hd, nb): o.rotation_euler.z += 0

def customer(loc, col):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.16, depth=0.95, location=(loc[0], loc[1], 0.55))
    b = bpy.context.object; bevel(b, 0.06); b.data.materials.append(mat('c', col, 0.75))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13, location=(loc[0], loc[1], 1.17))
    bpy.context.object.data.materials.append(mat('ch', '#E9E4DA', 0.65))

def camera(loc, target, lens=40):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens
    cam = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(cam); cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = cam

def render(name):
    sc = bpy.context.scene; sc.render.film_transparent = True
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('PLATE', name)

PLATES = {
    # Scene 1
    'wide':  lambda: (street(), camera((0, -13, 3.2), (0, 0, 2.2), 32), render('lf-street-wide')),
    'walk':  lambda: (street(), reader((4.2, -1.7)), [customer((x, -2.1 + random.uniform(-0.4, 0.4)), random.choice(['#5B6B8C', '#8C5B5B', '#6B8C6B'])) for x in (-7.5, -2.6)],
                      camera((1.5, -9.5, 2.2), (1.5, 0, 1.8), 35), render('lf-reader-walk')),
    'stop':  lambda: (street(), reader((0.2, -1.5), stop=True), camera((2.6, -7.4, 1.9), (0.1, -0.6, 2.2), 38), render('lf-reader-stop')),
    'sign':  lambda: (street(), camera((0, -3.4, 3.85), (0, 0, 3.85), 50), render('lf-hero-sign')),
    # Scene 2
    'empty': lambda: (street(lit_mask=[0.25] * 7), camera((0, -11, 2.6), (0, 0, 2.0), 35), render('lf-street-empty')),
    'busy':  lambda: (street(), [customer((random.uniform(-6, 6), random.uniform(-2.6, -1.0)), random.choice(['#5B6B8C', '#8C5B5B', '#6B8C6B', '#8C7B5B'])) for _ in range(14)],
                      camera((0, -11, 2.6), (0, 0, 2.0), 35), render('lf-street-busy')),
}

# ── A2 (9:16): a warm readable shop beside a frosted, invisible one ──
def portrait():
    sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1080, 1920

def frosted(x, w=3.2, h=4.2):
    """Frosted glass over the window and sign of the shop at x: the shop is there, but nothing on it can be read."""
    m = bpy.data.materials.new('frost%d' % x); m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = hexrgb('#E4ECF4'); p.inputs['Roughness'].default_value = 0.42
    for k in ('Transmission Weight', 'Transmission'):
        if k in p.inputs: p.inputs[k].default_value = 1.0; break
    p.inputs['IOR'].default_value = 1.45
    box((x - 0.2, -0.55, 1.5), (w * 0.86, 0.05, 2.2), m, 0.02)        # a pane well in front of the window: rough glass blurs by distance
    box((x, -0.6, h - 0.95), (w * 0.9, 0.05, 0.78), m, 0.02)          # and of the sign

def a2_street(lit_frost=0.3):
    xs = street(lit_mask=[1, 1, 1, 1, lit_frost, 1, 1])
    frosted(3.5, 3.2, 4.2)
    return xs

PLATES.update({
    'a2street': lambda: (portrait(), a2_street(), reader((-0.9, -1.9)), customer((5.6, -2.0), '#5B6B8C'),
                         camera((-2.2, -7.2, 1.75), (2.2, 0, 2.1), 30), render('a2-street')),
    'a2pair':   lambda: (portrait(), a2_street(), camera((1.75, -6.8, 1.5), (1.75, 0, 2.35), 22), render('a2-pair')),
    'a2clear':  lambda: (portrait(), street(), camera((1.75, -6.8, 1.5), (1.75, 0, 2.35), 22), render('a2-clear')),
    'a2glass':  lambda: (portrait(), a2_street(), camera((3.3, -4.6, 1.9), (3.4, 0, 2.3), 30), render('a2-glass')),
})

if __name__ == '__main__':
    for k in [a for a in ARGS[1:] if a in PLATES] or list(PLATES):
        scene_base(); random.seed(59); PLATES[k]()
