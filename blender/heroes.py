# Hero 3D assets (numerals, coins, badge) rendered headless in Cycles.
# Run: blender --background --factory-startup --python heroes.py -- <outdir>
# Metric scale, bevelled edges, PBR (metallic 0 or 1, roughness 0.15-0.4 with noise),
# key/fill/rim area lights + reflection strips, 85mm camera, Cycles + denoise, AgX, transparent film.
import bpy, sys, math, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1]
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Inter-UI-Black.ttf')  # Inter, SIL OFL 1.1
os.makedirs(OUT, exist_ok=True)

def hexrgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]

def mat(name, col, rough=0.28, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = hexrgb(col)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.08
    # roughness breakup: noise mapped into a narrow band so it never reads as dirt
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 18
    r = nt.nodes.new('ShaderNodeMapRange')
    r.inputs['To Min'].default_value = rough - 0.04; r.inputs['To Max'].default_value = rough + 0.04
    nt.links.new(n.outputs['Fac'], r.inputs['Value']); nt.links.new(r.outputs['Result'], p.inputs['Roughness'])
    return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            for d in prefs.devices: d.use = True
            sc.cycles.device = 'GPU'; break
        except Exception: pass
    sc.cycles.samples = 128; sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = 1400
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -1.1
    sc.unit_settings.system = 'METRIC'
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.025, 0.035, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
    return sc

def light(name, loc, size, energy, col=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = energy; d.color = col
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def strip(loc, rot, w, h, strength):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); s = bpy.context.object
    s.scale = (w, h, 1); m = bpy.data.materials.new('strip'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0]); s.data.materials.append(m)
    s.visible_camera = False; s.visible_shadow = False

def rig(span):
    k = span * 2.2
    light('key', (-k, -k, k * 0.9), span * 1.6, 900 * span ** 2, (1, 0.97, 0.93))
    light('fill', (k * 1.2, -k * 0.6, k * 0.2), span * 2.4, 260 * span ** 2, (0.9, 0.95, 1))
    light('rim', (k * 0.3, k * 1.3, k * 0.9), span * 1.2, 700 * span ** 2)
    strip((0, -span * 1.6, span * 1.4), (math.radians(55), 0, 0), span * 3, span * 0.25, 6)
    strip((-span * 1.8, -span * 0.4, 0), (0, math.radians(80), 0), span * 0.2, span * 3, 4)

def camera_on(objs, fill=0.78):
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    ctr = (mn + mx) / 2; span = max(mx.x - mn.x, mx.z - mn.z)
    cd = bpy.data.cameras.new('cam'); cd.lens = 85
    cam = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(cam)
    dist = span / fill / (36 / 85)
    cam.location = ctr + Vector((0, -dist, dist * 0.12))
    cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = cam
    return span

def bevel(o, w, seg=3):
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = w; b.segments = seg
    b.limit_method = 'ANGLE'; b.harden_normals = True

def text(body, size=1.0, extrude=0.16, bev=0.022, m=None):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = body
    cu.font = bpy.data.fonts.load(FONT); cu.size = size
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = extrude
    cu.bevel_depth = bev; cu.bevel_resolution = 3; cu.space_character = 1.12
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.radians(90), 0, 0)
    if m: o.data.materials.append(m)
    return o

HDRI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hdri', 'studio_small_09_1k.hdr')

def studio_light(strength=0.7, exposure=-1.15):
    """v3 look: real studio HDRI (Poly Haven, CC0) instead of the dark world, softer contrast."""
    sc = bpy.context.scene
    sc.view_settings.look = 'AgX - Base Contrast'; sc.view_settings.exposure = exposure
    nt = sc.world.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI)
    nt.links.new(env.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = strength

# v3: thin, calm 3D. Shallow extrusion (6 percent of the glyph height), a small bevel, satin coat,
# a three-quarter turn of only 8 degrees, so the type reads as type and the depth is a hint, not a block.
THIN = dict(extrude=0.06, bev=0.011)

def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True); print('RENDERED', name)

CERAMIC = lambda: mat('ceramic', '#F4F7FB', 0.3, 0, 0.25)
INK = lambda: mat('ink', '#0A1628', 0.3, 0, 0.35)
CHROME = lambda: mat('chrome', '#B6C0CE', 0.16, 1.0)

def coin(face_hex, glyph, name):
    sc = reset()
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1, depth=0.1, rotation=(math.radians(90), 0, 0))
    d = bpy.context.object; d.data.materials.append(mat('face', face_hex, 0.32, 0, 0.3)); bevel(d, 0.03)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.035, major_segments=128, minor_segments=24, rotation=(math.radians(90), 0, 0))
    r = bpy.context.object; r.data.materials.append(CHROME())
    objs = [d, r]
    if glyph == 'VS':
        t = text('VS', 0.95, 0.03, 0.008, CERAMIC()); t.location = (0, -0.07, -0.04); objs.append(t)
    else:
        bars = [((-0.2, -0.06), 0.42, 45), ((0.16, 0.12), 0.78, -50)] if glyph == 'tick' else [((0, 0), 1.0, 45), ((0, 0), 1.0, -45)]
        for (x, z), ln, ang in bars:
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -0.07, z), rotation=(0, math.radians(ang), 0))
            b = bpy.context.object; b.scale = (ln, 0.04, 0.17); bpy.ops.object.transform_apply(scale=True)
            bevel(b, 0.015); b.data.materials.append(CERAMIC()); objs.append(b)
    piv = bpy.data.objects.new('pivot', None); bpy.context.collection.objects.link(piv)
    for o in objs: o.parent = piv
    piv.rotation_euler = (math.radians(8), 0, math.radians(-10))  # a badge that just landed, not flat-on
    studio_light(); rig(camera_on(objs, 0.74)); render(name)

def word(body, m, name, yaw=-8, pitch=4):
    sc = reset(); studio_light()
    t = text(body, 1.0, THIN['extrude'], THIN['bev'], m())
    t.rotation_euler = (math.radians(90 + pitch), 0, math.radians(yaw))
    rig(camera_on([t], 0.86)); render(name)

if __name__ == '__main__':
    if 'coins' in sys.argv: coin('#2563EB', 'VS', 'vs-badge'); coin('#20B27A', 'tick', 'coin-tick'); coin('#E43018', 'cross', 'coin-cross')
    for n in ['145', '14', '1', '0', '8']:
        word(n, CERAMIC, f'num-{n}-ceramic')
        word(n, INK, f'num-{n}-ink')
    if 'd5' not in sys.argv: sys.exit(0)
    RED = lambda: mat('red', '#E43018', 0.22, 0, 1.0)
    for w, m in [('FINE.', CERAMIC), ('NO PRICE.', RED), ('NO PHONE.', RED), ('NO PROOF.', RED), ('SOMEONE', CERAMIC), ('ELSE.', CERAMIC), ('SCAN.', CERAMIC)]:
        word(w, m, 'd5-' + w.strip('.').replace(' ', '-').lower())
