# Promo kit v2: calmer, professional 3D. Image-based light from a real studio (Poly Haven studio_small_09, CC0)
# instead of a toy-box rig; matte materials in the film's palette; motion as Bezier keyframes with anticipation,
# a short overshoot and a settle, rendered once and then held (nothing loops forever on screen).
# Run: blender --background --factory-startup --python promo_kit_v2.py -- <ABSOLUTE outdir> [test] [keys|tag|loop]
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes import reset, bevel, text, mat, hexrgb, light, OUT  # noqa: E402
from mathutils import Vector  # noqa: E402

ARGS = sys.argv[sys.argv.index('--') + 1:]
HDRI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hdri', 'studio_small_09_1k.hdr')

def studio(strength=1.0, exposure=-0.4):
    sc = reset()
    sc.view_settings.exposure = exposure; sc.view_settings.look = 'AgX - Base Contrast'
    nt = sc.world.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDRI)
    nt.links.new(env.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = strength
    return sc

def matte(name, col, rough=0.5, metal=0.0):
    m = mat(name, col, rough, metal, 0.0)
    return m

def cam(loc, target, lens=50):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens
    c = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(c); c.location = loc
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = c

def keys_at(o, path, pts):
    """pts: [(frame, value tuple)] with Bezier ease; the default handles give ease in and out."""
    for f, v in pts:
        setattr(o, path, v); o.keyframe_insert(path, frame=f)

# A row of four graphite keys that press S, C, A, N four frames apart: 2 frames down, 6 frames back up.
def key_row(word='SCAN'):
    sc = studio(1.1, -0.2)
    body, legend = matte('graphite', '#20242C', 0.42), matte('legend', '#F4F6FA', 0.35)
    for i, L in enumerate(word):
        bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.object
        k.scale = (1.0, 1.0, 0.55); bpy.ops.object.transform_apply(scale=True)
        for v in k.data.vertices:
            if v.co.z > 0: v.co.x *= 0.86; v.co.y *= 0.86
        bevel(k, 0.1, 6); k.data.materials.append(body)
        t = text(L, 0.5, 0.012, 0.004, legend); t.rotation_euler = (0, 0, 0); t.location = (0, 0, 0.278); t.parent = k
        x = (i - 1.5) * 1.14
        a = 1 + 4 * i
        keys_at(k, 'location', [(0, (x, 0, 0)), (a, (x, 0, 0)), (a + 2, (x, 0, -0.13)), (a + 8, (x, 0, 0))])
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -0.28)); fl = bpy.context.object
    fl.is_shadow_catcher = True
    cam((0, -5.6, 4.6), (0, 0, -0.1), 46)
    sc.render.resolution_x, sc.render.resolution_y = 1600, 760
    seq_wide(sc, 'key-row', 24)

def seq_wide(sc, name, frames, samples=96):
    sc.cycles.samples = samples; sc.frame_start, sc.frame_end = 0, frames - 1; sc.render.fps = 30
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    if 'test' in ARGS:
        sc.frame_set(frames // 2); sc.render.filepath = os.path.join(OUT, name + '-test.png'); bpy.ops.render.render(write_still=True); print('TEST', name); return
    sc.render.filepath = os.path.join(d, 'f_'); sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(animation=True); print('SEQ', name, frames)

# A paper swing tag on a cord, hung from an eyelet at its top: it drops in, overshoots once and settles.
def tag_drop():
    sc = studio(1.0, 0.25)
    paper = matte('paper', '#F7F2E9', 0.6); ink = matte('ink', '#0A1628', 0.4); brass = matte('brass', '#B49A6A', 0.35, 1.0)
    nt = paper.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 300
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.05
    nt.links.new(nz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    bpy.ops.mesh.primitive_cube_add(size=1); s = bpy.context.object
    s.scale = (2.2, 0.05, 1.25); bpy.ops.object.transform_apply(scale=True)
    for v in s.data.vertices:  # clipped top corners
        if v.co.z > 0: v.co.x *= 1.0
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.09, depth=0.4, location=(0, 0, 0.42), rotation=(math.radians(90), 0, 0)); h = bpy.context.object
    b = s.modifiers.new('hole', 'BOOLEAN'); b.object = h; b.operation = 'DIFFERENCE'
    bpy.context.view_layer.objects.active = s; bpy.ops.object.modifier_apply(modifier='hole'); bpy.data.objects.remove(h)
    bevel(s, 0.025, 3); s.data.materials.append(paper)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.12, minor_radius=0.025, location=(0, 0, 0.42), rotation=(math.radians(90), 0, 0))
    e = bpy.context.object; e.data.materials.append(brass)
    t = text('FIXED', 0.5, 0.006, 0.002, ink); t.location = (0, -0.03, -0.14)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.012, depth=4.0, location=(0, 0, 0.42 + 2.0)); cord = bpy.context.object
    cord.data.materials.append(matte('cord', '#6B5E4E', 0.7))
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv); piv.location = (0, 0, 0.42)
    for o in (s, e, t): o.parent = piv; o.location = o.location - Vector((0, 0, 0.42))
    cord.parent = piv; cord.location = (0, 0, 2.0)
    cam((0.3, -6.0, 0.25), (0, 0, -0.05), 60)
    light('soft', (-1.5, -4.5, 2.2), 4.0, 420, (1, 0.97, 0.92))  # a big soft key from the camera side, so paper reads as paper
    keys_at(piv, 'location', [(0, (0, 0, 2.6)), (9, (0, 0, 0.36)), (13, (0, 0, 0.44)), (18, (0, 0, 0.42))])
    keys_at(piv, 'rotation_euler', [(0, (0, math.radians(-6), 0)), (9, (0, math.radians(7), 0)), (14, (0, math.radians(-3), 0)), (19, (0, math.radians(1), 0)), (23, (0, 0, 0))])
    sc.render.resolution_x = sc.render.resolution_y = 1100
    seq_wide(sc, 'tag-drop', 24)

# "Run it again": the arrow ring makes one eased turn (anticipation back 12 degrees, then round), then holds.
def loop_once():
    sc = studio(1.1, -0.3)
    blue = matte('blue', '#2F5BD8', 0.38)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.11, major_segments=160, minor_segments=32, rotation=(math.radians(90), 0, 0))
    ring = bpy.context.object
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.55, 0, 0.75)); cut = bpy.context.object; cut.scale = (0.8, 1, 0.5)
    b = ring.modifiers.new('gap', 'BOOLEAN'); b.object = cut; b.operation = 'DIFFERENCE'
    bpy.context.view_layer.objects.active = ring; bpy.ops.object.modifier_apply(modifier='gap'); bpy.data.objects.remove(cut)
    ring.data.materials.clear(); ring.data.materials.append(blue)
    for pg in ring.data.polygons: pg.material_index = 0
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.3, depth=0.44, location=(0.3, 0, 0.99), rotation=(0, math.radians(90), 0))
    head = bpy.context.object; bevel(head, 0.02); head.data.materials.append(blue)
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv)
    ring.parent = piv; head.parent = piv
    cam((0, -6.4, 0.6), (0, 0, 0), 55)
    keys_at(piv, 'rotation_euler', [(0, (0, 0, 0)), (5, (0, math.radians(12), 0)), (21, (0, math.radians(-366), 0)), (26, (0, math.radians(-360), 0))])
    sc.render.resolution_x = sc.render.resolution_y = 700
    seq_wide(sc, 'loop-once', 28)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if 'keys' in ARGS: key_row()
    if 'tag' in ARGS: tag_drop()
    if 'loop' in ARGS: loop_once()
