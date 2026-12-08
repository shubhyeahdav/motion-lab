# Moving 3D heroes for D3 and E1, rendered as transparent PNG sequences for Remotion.
# Run: blender --background --factory-startup --python turntables.py -- <outdir> [test] [one|envelope]
# Method (cinema skill): build, render ONE test frame at the hero moment, look, then render the sequence.
# The camera stays still; the object moves (premium product-render rule).
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes import reset, rig, camera_on, bevel, text, mat, CERAMIC, OUT, studio_light, THIN  # noqa: E402

ARGS = sys.argv[sys.argv.index('--') + 1:]
TEST = 'test' in ARGS

def sequence(name, frames, size=900, samples=64):
    sc = bpy.context.scene
    sc.render.resolution_x = sc.render.resolution_y = size
    sc.cycles.samples = samples
    sc.frame_start, sc.frame_end = 0, frames - 1
    sc.render.fps = 30
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    if TEST:  # the hero moment only
        sc.frame_set(frames // 2); sc.render.filepath = os.path.join(OUT, name + '-test.png')
        bpy.ops.render.render(write_still=True); print('TEST', name); return
    sc.render.filepath = os.path.join(d, 'f_')
    sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(animation=True); print('SEQ', name, frames)

def key(o, f, rot):
    o.rotation_euler = [math.radians(a) for a in rot]; o.keyframe_insert('rotation_euler', frame=f)

# D3: the ceramic "1" turns from edge-on to facing, overshoots a little and settles (anticipation, settle).
def one():
    reset(); studio_light()
    t = text('1', 1.0, THIN['extrude'], THIN['bev'], CERAMIC())
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv); t.parent = piv
    span = camera_on([t], 0.5)
    rig(span)
    key(piv, 0, (4, 0, -88)); key(piv, 22, (4, 0, -4)); key(piv, 30, (4, 0, -11)); key(piv, 47, (4, 0, -8))
    sequence('one-turn', 48)

# E1: a paper envelope with a blue seal that tumbles through the air (one full loop, so it can repeat).
def envelope():
    reset()
    paper = mat('paper', '#F3EDE2', 0.42, 0, 0.0)
    nt = paper.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 260
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.08
    nt.links.new(nz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    bpy.ops.mesh.primitive_cube_add(size=1); body = bpy.context.object
    body.scale = (2.0, 0.06, 1.3); bpy.ops.object.transform_apply(scale=True); bevel(body, 0.02); body.data.materials.append(paper)
    # flap: an exact triangle from the top corners down to just below the middle, solidified and bevelled
    me = bpy.data.meshes.new('flap'); me.from_pydata([(-0.99, -0.035, 0.64), (0.99, -0.035, 0.64), (0, -0.035, -0.08)], [], [(0, 1, 2)])
    flap = bpy.data.objects.new('flap', me); bpy.context.collection.objects.link(flap)
    so = flap.modifiers.new('thick', 'SOLIDIFY'); so.thickness = 0.018; bevel(flap, 0.006, 2); flap.data.materials.append(paper)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.17, depth=0.04, location=(0, -0.06, -0.02), rotation=(math.radians(90), 0, 0))
    seal = bpy.context.object; bevel(seal, 0.012); seal.data.materials.append(mat('seal', '#2563EB', 0.3, 0, 0.8))
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv)
    for o in (body, flap, seal): o.parent = piv
    span = camera_on([body], 0.55)
    rig(span)
    # one loop: a lazy roll and yaw, as if carried on air; frame 0 equals frame 36 so the sequence repeats
    for f, r in [(0, (8, -10, -18)), (9, (14, 12, 6)), (18, (6, 18, 22)), (27, (2, -4, -4)), (36, (8, -10, -18))]:
        key(piv, f, r)
    sequence('envelope-fly', 36)

if __name__ == '__main__':
    if 'one' in ARGS: one()
    if 'envelope' in ARGS: envelope()
