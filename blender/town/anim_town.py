# Moving shots for In This Town: real camera moves through the v2 street, walking figures, swaying signs, name lights.
# blender -b -P tools/anim_town.py -- <shot> [every N frames]     -> out/town-frames-v3/<shot>/0000.jpg (existing frames are skipped)
import bpy, json, math, os, re, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sets_town_v2 as V2, sets_town as T
from bpy_extras.object_utils import world_to_camera_view as project
HERE = T.HERE; FPS = 30
args = sys.argv[sys.argv.index('--') + 1:]; shot = args[0]; STEP = int(args[1]) if len(args) > 1 else 1
# shot: state, camera, first frame, last frame (exclusive), dolly metres (start, end) back from the solved position, truck metres
SHOTS = {'wide': ('cold', 'wide', 0, 117, (.45, 0), (.16, 0)), 'row': ('cold', 'row', 117, 255, (0, 0), (.55, -.10)), 'hero': ('cold', 'hero', 255, 480, (.50, -.04), (0, 0)),
         'closecold': ('cold', 'close', 480, 560, (.35, 0), (0, 0)), 'closewarm': ('warm', 'close', 530, 576, (.35, 0), (0, 0)), 'end': ('warm', 'wide', 576, 690, (0, .45), (0, .16))}
state, cam, F0, F1, dolly, truck = SHOTS[shot]
CLOSE_SPAN = (480, 576)                                     # both close shots share one path so they can be blended
walkers = []
def person(x, y, h, colour, walk=.16, yaw=0.0):
    y = -1.95 if x == -3.35 else y                            # clear of the planter
    base(x, y, h, colour, walk, yaw); o = next(ob for ob in bpy.context.scene.objects if ob.name.startswith('person') and ob not in [w[0] for w in walkers])
    o.shape_key_add(name='a'); k = o.shape_key_add(name='b')
    for i in (5, 6, 7, 8, 9, 10, 12, 13, 15, 16):             # the mirrored stride: legs and arms swap ends
        lead = {7: .13, 10: .12}.get(i, 0); p = o.data.vertices[i].co; k.data[i].co = (-(p.x - lead) + lead, p.y, p.z)
    walkers.append((o, k, -1 if yaw else 1, x))
base, V2.person = V2.person, person
signs = []
tab0 = V2.tab_sign
def tab_sign(x, label, st, hero=False):
    before = set(bpy.data.objects); tab0(x, label, st, hero); e = bpy.data.objects.new(f'pivot_{label}', None); bpy.context.collection.objects.link(e); e.location = (x, -.37, 3.2 + .62)
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - before - {e}:
        if o.name.startswith('rod') or o.parent: continue
        m = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = m
    signs.append((e, x, label))
V2.tab_sign = tab_sign
sc = V2.build(state)
if cam == 'row':
    c = bpy.data.cameras.new('row'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 18; o = bpy.data.objects.new('row', c); bpy.context.collection.objects.link(o)
    o.location = (-2.6, -5.0, 1.65); o.rotation_euler = (math.radians(90), 0, math.radians(38)); E = [Vector((-9.85, -.5, 3.2)), Vector((-2.75, -.5, 3.2))]; up = bpy.context.view_layer.update
    for _ in range(14):
        up(); l, r = (project(sc, o, v).x for v in E); c.lens *= .88 / (r - l); up(); r = project(sc, o, E[1]).x; s0 = c.shift_x; c.shift_x = s0 + .01; up(); c.shift_x = s0 + (.94 - r) / ((project(sc, o, E[1]).x - r) / .01)
    up(); y0 = project(sc, o, E[1]).y; c.shift_y = .01; up(); c.shift_y = (1 - 640 / 1920 - y0) / ((project(sc, o, E[1]).y - y0) / .01); up()
    c.dof.use_dof = True; c.dof.aperture_fstop = 2.2; focus = Vector((-6.3, -.5, 3.2))
else:
    o, m = {'wide': lambda: V2.solve(sc, 'wide', (3.3, -5.4, 1.65), 40, .46, .94, roof=625, fstop=.5), 'hero': lambda: V2.solve(sc, 'hero', (1.1, -5.2, 1.9), 10, .82, .91, roof=625, fstop=.9),
            'close': lambda: V2.solve(sc, 'close', (.7, -4.2, 2.3), 8, .90, .95, sign_y=860, fstop=.8)}[cam](); focus = Vector((0, -.5, 3.2))
bpy.context.view_layer.update(); home = o.location.copy(); q = o.matrix_world.to_quaternion(); fwd, right = q @ Vector((0, 0, -1)), q @ Vector((1, 0, 0))
if cam == 'wide':
    for k in range(400):
        p = home + fwd * 1.9 + right * (-2 + k * .01)
        if project(sc, o, Vector((p.x, p.y, 2))).x >= .03: V2.lamp(p.x, p.y, .7, 5.2); break
glow = {}
for lab, at in (('Bloom Bakery', 4.94), ('Petal & Stem', 6.89)):
    b = next(n for n in bpy.data.materials[f'face_{lab}'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']; glow[lab] = (b, b.default_value, at)
out = os.path.join(HERE, '..', '..', 'out', 'town-frames-v3', shot); os.makedirs(out, exist_ok=True)
r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96; sc.camera = o
ease = lambda u: 1 - (1 - u) ** 2.2
for f in range(F0, F1, STEP):
    path = os.path.join(out, f'{f - F0:04d}.jpg')
    if os.path.exists(path): continue
    t = f / FPS; a, b = CLOSE_SPAN if cam == 'close' else (F0, F1); u = (f - a) / (b - 1 - a); e = u * u * (3 - 2 * u) if shot == 'end' else ease(u)
    o.location = home - fwd * (dolly[0] + (dolly[1] - dolly[0]) * e) + right * (truck[0] + (truck[1] - truck[0]) * e)
    if cam == 'hero':                                        # push for the first 1.6 s, then an almost still hold under the card
        e = ease(min(1, u / .42)); o.location = home - fwd * (dolly[0] * (1 - e) + dolly[1] * u)
    for i, (p, x, lab) in enumerate(signs):
        p.rotation_euler = (math.radians(.9 * math.sin(2 * math.pi * t / 2.3 + x)), math.radians(.45 * math.sin(2 * math.pi * t / 2.875 + x * .7)), 0)   # both periods divide 23 s, so the loop has no jump
    for w, k, d, x in walkers:
        s = (t % 23.0) - (0 if shot != 'end' else 23.0); w.location.x = x + d * .62 * s; k.value = .5 - .5 * math.cos(math.pi * s * 1.75); w.location.z = .018 * math.sin(math.pi * s * 1.75) ** 2
        if shot == 'row': w.location.x -= 1.3 if d > 0 else 0
        hide = cam in ('hero', 'close') or (shot == 'row' and x == -3.35); [setattr(z, 'hide_render', hide) for z in (w, *w.children)]
    for bsdf, v0, at in glow.values(): s = t - at; bsdf.default_value = v0 + (.75 * math.exp(-s / .35) * min(1, s / .05 + .01) if s > 0 else 0)
    bpy.context.view_layer.update(); o.data.dof.focus_distance = project(sc, o, focus).z
    r.filepath = path; bpy.ops.render.render(write_still=True)
print('DONE', shot)
