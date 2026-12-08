# Blender sets for "Addy reads your website": a small night stage with a velvet curtain and one spotlight (for Addy),
# and the founder's corner with a desk drawn as a separate front plate (alpha) so he sits behind it.
# blender -b -P blender/addeity_sets_reads.py      -> public/reads/*.png  (1080x1920, EEVEE)
import bpy, math, os, random
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'reads')
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    try:
        sc.render.engine = 'BLENDER_EEVEE_NEXT'
    except Exception:
        sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    try:
        sc.eevee.use_volumetric_shadows = True
        sc.eevee.volumetric_tile_size = '4'
    except Exception:
        pass
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.005, 0.008, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.4
    return sc


def mat(name, color, rough=0.5, metal=0.0, emit=None, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1)
        b.inputs['Emission Strength'].default_value = emit[1]
    return m


def add(obj, m):
    obj.data.materials.append(m)
    for p in getattr(obj.data, 'polygons', []):
        p.use_smooth = True
    return obj


def plane(size, loc, rot, m):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (*size, 1)
    return add(o, m)


def cube(size, loc, m, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width, md.segments = bevel, 3
    return add(o, m)


def curtain(x0, x1, z_back, height, m, folds=26, depth=0.12):
    # a pleated curtain: a strip of vertical waves
    verts, faces = [], []
    n = folds * 8
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        y = z_back + math.sin(i / 8 * math.pi * 2) * depth
        verts += [(x, y, 0), (x, y, height)]
    for i in range(n):
        a = i * 2
        faces.append((a, a + 2, a + 3, a + 1))
    me = bpy.data.meshes.new('curtain'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('curtain', me); bpy.context.scene.collection.objects.link(o)
    return add(o, m)


def camera(loc, look, lens=40):
    c = bpy.data.cameras.new('c'); c.lens = lens
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o


def spot(loc, look, energy, color, size_deg=24, blend=0.25, radius=0.05):
    l = bpy.data.lights.new('s', 'SPOT'); l.energy, l.color = energy, color
    l.spot_size, l.spot_blend, l.shadow_soft_size = math.radians(size_deg), blend, radius
    o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def area(loc, look, energy, color, size=2):
    l = bpy.data.lights.new('a', 'AREA'); l.energy, l.color, l.size = energy, color, size
    o = bpy.data.objects.new('a', l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def haze(density=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 2.5)); o = bpy.context.object; o.scale = (14, 14, 5.2)
    m = bpy.data.materials.new('haze'); m.use_nodes = True; nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    v = nt.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = density
    nt.links.new(v.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
    o.data.materials.append(m)


def floor_planks(m1, m2, z=0):
    for i in range(-14, 15):
        cube((0.28, 12, 0.04), (i * 0.29, 2, z - 0.02), m1 if i % 2 else m2, bevel=0.006)


def render(name, film_transparent=False):
    sc = bpy.context.scene
    sc.render.film_transparent = film_transparent
    sc.render.image_settings.color_mode = 'RGBA' if film_transparent else 'RGB'
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('rendered', name)


# ---------- the stage, for Addy
reset()
wood1, wood2 = mat('w1', (0.16, 0.07, 0.03), 0.38), mat('w2', (0.13, 0.055, 0.025), 0.42)
velvet = mat('velvet', (0.22, 0.012, 0.02), 0.85, sheen=1.0)
floor_planks(wood1, wood2)
curtain(-7, 7, 3.2, 6, velvet)
cube((14, 0.25, 0.22), (0, 2.6, 0.11), mat('edge', (0.05, 0.03, 0.02), 0.4), bevel=0.03)          # the stage lip at the back
spot((0, -0.4, 5.6), (0, 1.0, 0), 2600, (1.0, 0.93, 0.82), size_deg=26, blend=0.35)               # the one spotlight
area((-3, -3, 2.5), (0, 1, 1), 60, (0.5, 0.6, 1.0), 3)                                            # cool fill
haze(0.03)
camera((0, -4.6, 1.15), (0, 1.0, 1.05), lens=36)
render('stage')

# ---------- the founder's corner: back wall, a lamp glow; the desk front as a separate plate
reset()
panel = mat('panel', (0.035, 0.04, 0.05), 0.7)
for i in range(-6, 7):
    cube((0.9, 0.08, 4.5), (i * 0.95, 2.2, 2.25), panel, bevel=0.03)
cube((14, 0.1, 0.06), (0, 2.12, 1.2), mat('rail', (0.6, 0.38, 0.12), 0.3, 1.0), bevel=0.01)
lamp = mat('lamp', (1, 0.7, 0.4), 0.5, emit=((1, 0.62, 0.3), 30))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(1.6, 2.0, 2.1)); add(bpy.context.object, lamp)
spot((1.6, 1.4, 2.6), (0.4, 2.2, 1.0), 900, (1.0, 0.7, 0.45), size_deg=60, blend=0.8, radius=0.3)
area((-2.5, -2, 2.6), (0, 2, 1.4), 120, (0.55, 0.65, 1.0), 3)
floor_planks(mat('f1', (0.05, 0.04, 0.035), 0.5), mat('f2', (0.045, 0.035, 0.03), 0.55))
haze(0.02)
camera((0, -3.2, 1.25), (0, 1.0, 1.15), lens=38)
render('corner')

reset()
deskm = mat('desk', (0.09, 0.05, 0.03), 0.35)
cube((3.0, 0.7, 0.07), (0, 0.15, 0.78), deskm, bevel=0.015)                                       # top
cube((2.9, 0.06, 0.78), (0, -0.18, 0.39), mat('front', (0.07, 0.04, 0.025), 0.45), bevel=0.012)  # front panel
cube((2.9, 0.012, 0.012), (0, -0.215, 0.74), mat('brass', (0.8, 0.55, 0.2), 0.25, 1.0), bevel=0)
area((0, -3, 2.5), (0, 0, 0.8), 260, (1.0, 0.85, 0.7), 4)
area((-2.5, -1, 2), (0, 0, 0.8), 90, (0.55, 0.65, 1.0), 2)
camera((0, -3.2, 1.25), (0, 1.0, 1.15), lens=38)
render('desk_front', film_transparent=True)
