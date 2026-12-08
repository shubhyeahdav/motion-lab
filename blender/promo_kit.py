# Reusable promo assets: keycaps (one per letter, for any comment-keyword CTA), a loop ring ("run it again",
# a seamless spin sequence), a fixed-price tag, and ceramic proof numbers.
# Run: blender --background --factory-startup --python promo_kit.py -- <ABSOLUTE outdir> [test] [keys|loop|tag|nums]
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes import reset, rig, camera_on, bevel, text, mat, render, word, CERAMIC, INK, CHROME, OUT  # noqa: E402
from turntables import sequence, key  # noqa: E402

ARGS = sys.argv[sys.argv.index('--') + 1:]
BLUE = lambda: mat('blue', '#2563EB', 0.24, 0, 1.0)

def pivot(objs, rot):
    p = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(p)
    for o in objs: o.parent = p
    p.rotation_euler = [math.radians(a) for a in rot]
    return p

# A sculpted keycap seen from above at three-quarters, legend in blue. Same camera for every letter,
# so a row of them lines up exactly.
def keycap(letter, name, body=CERAMIC, legend=BLUE):
    reset()
    bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.object
    k.scale = (1.0, 1.0, 0.62); bpy.ops.object.transform_apply(scale=True)
    # taper the top a little, like a real cap
    for v in k.data.vertices:
        if v.co.z > 0: v.co.x *= 0.84; v.co.y *= 0.84
    bevel(k, 0.12, 5); k.data.materials.append(body())
    t = text(letter, 0.8, 0.03, 0.008, legend()); t.rotation_euler = (0, 0, 0); t.location = (0, 0, 0.315)
    pivot([k, t], (0, 0, -12))
    cd = bpy.data.cameras.new('cam'); cd.lens = 70
    cam = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(cam)
    cam.location = (0, -2.35, 2.75); cam.rotation_euler = (math.radians(40.5), 0, 0)
    bpy.context.scene.camera = cam
    rig(1.3)
    bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 700
    render(name)

# The loop ring: a thick blue arc with an arrowhead, spinning once in 40 frames (frame 0 = frame 40).
def loop_ring():
    reset()
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.13, major_segments=160, minor_segments=32, rotation=(math.radians(90), 0, 0))
    ring = bpy.context.object
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.55, 0, 0.75)); cut = bpy.context.object; cut.scale = (0.8, 1, 0.5)
    b = ring.modifiers.new('gap', 'BOOLEAN'); b.object = cut; b.operation = 'DIFFERENCE'
    bpy.context.view_layer.objects.active = ring; bpy.ops.object.modifier_apply(modifier='gap'); bpy.data.objects.remove(cut)
    ring.data.materials.clear(); ring.data.materials.append(BLUE())
    for pg in ring.data.polygons: pg.material_index = 0
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.34, depth=0.5, location=(0.3, 0, 0.99), rotation=(0, math.radians(90), 0))
    head = bpy.context.object; bevel(head, 0.03); head.data.materials.append(BLUE())
    spin = pivot([ring, head], (0, 0, 0))
    tilt = pivot([spin], (12, 0, -16))
    span = camera_on([ring], 0.6); rig(span)
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
    for f, a in [(0, 0), (40, -360)]:
        spin.rotation_euler = (0, math.radians(a), 0); spin.keyframe_insert('rotation_euler', frame=f)
    sequence('loop-ring', 40)

# A swing tag: ceramic slab, chrome eyelet, "FIXED" in ink. The price itself is never shown.
def tag():
    reset()
    bpy.ops.mesh.primitive_cube_add(size=1); s = bpy.context.object
    s.scale = (2.2, 0.09, 1.1); bpy.ops.object.transform_apply(scale=True)
    for v in s.data.vertices:  # cut the left corners into a point
        if v.co.x < 0: v.co.x = -1.1 if abs(v.co.z) > 0.2 else -1.45
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.12, depth=0.5, location=(-1.0, 0, 0), rotation=(math.radians(90), 0, 0)); h = bpy.context.object
    b = s.modifiers.new('hole', 'BOOLEAN'); b.object = h; b.operation = 'DIFFERENCE'
    bpy.context.view_layer.objects.active = s; bpy.ops.object.modifier_apply(modifier='hole'); bpy.data.objects.remove(h)
    bevel(s, 0.05, 4); s.data.materials.append(CERAMIC())
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.035, location=(-1.0, 0, 0), rotation=(math.radians(90), 0, 0))
    e = bpy.context.object; e.data.materials.append(CHROME())
    t = text('FIXED', 0.62, 0.04, 0.01, INK()); t.location = (0.2, -0.07, -0.02)
    pivot([s, e, t], (6, 0, -14)).rotation_euler.y = math.radians(-8)
    rig(camera_on([s], 0.78)); render('tag-fixed')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if 'keys' in ARGS:
        for L in (['S'] if 'test' in ARGS else ['S', 'C', 'A', 'N']): keycap(L, f'key-{L.lower()}')
    if 'loop' in ARGS: loop_ring()
    if 'tag' in ARGS: tag()
    if 'nums' in ARGS:
        for n in ['25+', '13+']: word(n, CERAMIC, f'num-{n[:-1]}plus-ceramic', yaw=-14, pitch=6)
