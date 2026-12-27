"""
Shadow Ninja - procedural character builder for Blender.

Run from a terminal:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --python build_ninja.py

Writes next to this script:
  ninja.blend, ninja.glb, preview_front.png, preview_three_quarter.png,
  preview_side.png, preview_back.png

Units are metres. Feet on z = 0, character faces -Y, up is +Z.
"""
import bpy
import bmesh
import math
import os
import random
from mathutils import Vector, Matrix

OUT = os.path.dirname(os.path.abspath(__file__))
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------------------------------------------------------------- materials
def make_mat(name, color, rough=0.6, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = strength
    return m


M = {
    "cloth":   make_mat("Ninja Cloth", (0.035, 0.035, 0.04), 0.75),
    "gear":    make_mat("Gear Dark", (0.10, 0.10, 0.11), 0.5),
    "scarf":   make_mat("Scarf Red", (0.62, 0.03, 0.04), 0.45),
    "skin":    make_mat("Skin", (0.80, 0.58, 0.44), 0.55),
    "hair":    make_mat("Hair Black", (0.015, 0.015, 0.02), 0.35),
    "mask":    make_mat("Face Mask", (0.03, 0.03, 0.035), 0.8),
    "steel":   make_mat("Steel", (0.75, 0.77, 0.80), 0.22, metal=1.0),
    "leather": make_mat("Leather", (0.22, 0.13, 0.07), 0.6),
    "wrap":    make_mat("Wrist Wrap", (0.78, 0.76, 0.70), 0.85),
    "eye":     make_mat("Eye Glow", (1.0, 0.05, 0.05), 0.3,
                        emit=(1.0, 0.05, 0.05), strength=12.0),
}


# ---------------------------------------------------------------- helpers
def _finish(o, name, key, bevel=0.0):
    o.name = name
    o.data.name = name
    o.data.materials.append(M[key])
    for p in o.data.polygons:
        p.use_smooth = True
    if bevel:
        mod = o.modifiers.new("Bevel", 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = 'ANGLE'
    return o


def _bake_scale(o, s):
    # Bake non-uniform scale into the mesh so bevels and exports are correct.
    o.data.transform(Matrix.Diagonal((s[0], s[1], s[2], 1.0)))
    o.scale = (1, 1, 1)


def box(name, loc, size, key, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    _bake_scale(o, size)
    return _finish(o, name, key, bevel)


def sphere(name, loc, radii, key, bevel=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16,
                                         radius=1, location=loc)
    o = bpy.context.active_object
    _bake_scale(o, radii)
    return _finish(o, name, key, bevel)


def cyl(name, loc, r, length, key, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=length,
                                        location=loc, rotation=rot)
    o = bpy.context.active_object
    return _finish(o, name, key, bevel)


def cone(name, loc, r, length, key, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r, radius2=0.0,
                                    depth=length, location=loc, rotation=rot)
    o = bpy.context.active_object
    return _finish(o, name, key)


def torus(name, loc, major, minor, key, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor,
                                     location=loc, rotation=rot)
    o = bpy.context.active_object
    return _finish(o, name, key)


def along(name, p0, p1, key, shape='box', w=0.1, t=0.02, bevel=0.0):
    """Object whose local Z runs from p0 to p1 (sticks, blades, cloth strips)."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    length = d.length
    mid = (p0 + p1) / 2
    if shape == 'box':
        o = box(name, mid, (w, t, length), key, bevel=bevel)
    else:
        o = cyl(name, mid, w, length, key, bevel=bevel)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.normalized().to_track_quat('Z', 'Y')
    return o


def shuriken(name, loc, rot):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ring = []
    for i in range(8):
        a = i * math.pi / 4
        r = 0.07 if i % 2 == 0 else 0.018   # alternating points and roots
        ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0)))
    centre = bm.verts.new((0, 0, 0))
    for i in range(8):
        bm.faces.new((ring[i], ring[(i + 1) % 8], centre))
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(M["steel"])
    sol = o.modifiers.new("Solidify", 'SOLIDIFY')
    sol.thickness = 0.006
    return o


# ---------------------------------------------------------------- legs
for s in (-1, 1):
    x = 0.11 * s
    tag = "L" if s < 0 else "R"
    cyl(f"Thigh_{tag}", (x, 0, 0.77), 0.095, 0.44, "cloth", bevel=0.01)
    cyl(f"Shin_{tag}", (x, 0, 0.35), 0.08, 0.42, "cloth", bevel=0.01)
    box(f"Boot_{tag}", (x, -0.03, 0.07), (0.17, 0.30, 0.14), "gear", bevel=0.03)
    # knee guard
    box(f"KneeGuard_{tag}", (x, -0.07, 0.58), (0.12, 0.05, 0.12), "gear", bevel=0.02)

# ---------------------------------------------------------------- torso
box("Hips", (0, 0, 1.02), (0.38, 0.22, 0.24), "cloth", bevel=0.04)
box("Torso", (0, 0, 1.30), (0.30, 0.22, 0.44), "cloth", bevel=0.05)
sphere("Chest", (0, -0.01, 1.47), (0.22, 0.15, 0.17), "cloth")
# red cape hanging from the shoulders down behind the legs
for s in (-1, 1):
    along(f"Cape_{'L' if s < 0 else 'R'}", (0.16 * s, 0.10, 1.52),
          (0.24 * s, 0.16, 0.42), "scarf", w=0.22, t=0.02, bevel=0.005)
box("Belt", (0, 0, 1.12), (0.42, 0.27, 0.07), "leather", bevel=0.01)
box("Belt_Pouch", (0.20, -0.13, 1.00), (0.12, 0.07, 0.13), "leather", bevel=0.015)
box("Belt_Buckle", (0, -0.14, 1.12), (0.07, 0.02, 0.06), "steel", bevel=0.005)
cyl("Neck", (0, 0, 1.58), 0.055, 0.12, "cloth")

# ---------------------------------------------------------------- arms
for s in (-1, 1):
    tag = "L" if s < 0 else "R"
    # broad shoulder pads, flattened and angled outward
    sphere(f"ShoulderPad_{tag}", (0.25 * s, 0, 1.55), (0.13, 0.12, 0.085), "cloth",
           bevel=0.02)
    cyl(f"UpperArm_{tag}", (0.30 * s, 0, 1.36), 0.07, 0.32, "cloth",
        rot=(0, -0.12 * s, 0), bevel=0.01)
    cyl(f"Forearm_{tag}", (0.33 * s, 0, 1.04), 0.06, 0.30, "cloth",
        rot=(0, -0.10 * s, 0), bevel=0.01)
    cyl(f"WristWrap_{tag}", (0.34 * s, 0, 0.93), 0.058, 0.10, "wrap",
        rot=(0, -0.10 * s, 0))
    sphere(f"Hand_{tag}", (0.35 * s, 0, 0.80), (0.06, 0.06, 0.075), "gear")

# ---------------------------------------------------------------- head
sphere("Head", (0, 0, 1.72), (0.13, 0.12, 0.15), "skin")
sphere("Hair_Base", (0, 0.03, 1.84), (0.145, 0.135, 0.09), "hair")

# messy spikes: (x, y, z, tilt_x, tilt_y)
SPIKES = [
    (-0.09, 0.02, 1.92, -0.15, -0.20),
    (-0.02, 0.04, 1.95, -0.20, -0.05),
    ( 0.07, 0.03, 1.94, -0.15,  0.20),
    ( 0.12, 0.00, 1.88,  0.00,  0.45),
    (-0.13, 0.00, 1.86,  0.00, -0.50),
    ( 0.00,-0.09, 1.90,  0.55,  0.00),
    (-0.07,-0.08, 1.91,  0.50, -0.25),
    ( 0.09,-0.08, 1.90,  0.50,  0.30),
    ( 0.02,-0.10, 1.86,  0.80,  0.00),
]
for i, (x, y, z, rx, ry) in enumerate(SPIKES):
    cone(f"HairSpike_{i}", (x, y, z), 0.035, 0.18, "hair", rot=(rx, ry, 0))

# face mask (covers lower face) and glowing eyes
sphere("Face_Mask", (0, -0.02, 1.66), (0.125, 0.105, 0.095), "mask", bevel=0.01)
for s in (-1, 1):
    sphere(f"Eye_{'L' if s < 0 else 'R'}", (0.05 * s, -0.105, 1.79),
           (0.022, 0.012, 0.016), "eye")

# ---------------------------------------------------------------- scarf
torus("Scarf_Wrap", (0, 0, 1.58), 0.085, 0.04, "scarf")
along("Scarf_Tail_Back", (-0.05, 0.10, 1.56), (-0.12, 0.22, 1.00), "scarf",
      w=0.13, t=0.02, bevel=0.005)
along("Scarf_Tail_Side", (-0.04, 0.12, 1.50), (-0.22, 0.26, 1.10), "scarf",
      w=0.10, t=0.02, bevel=0.005)
along("Scarf_Front_Drape", (0.05, -0.12, 1.52), (0.10, -0.15, 1.05), "scarf",
      w=0.10, t=0.025, bevel=0.005)

# ---------------------------------------------------------------- katana (on back)
HILT = Vector((-0.13, 0.17, 1.72))
DIR = Vector((0.34, 0.0, -0.75)).normalized()
GUARD = HILT + DIR * 0.16
TIP = HILT + DIR * 0.95
along("Katana_Handle", HILT, GUARD, "scarf", shape='cyl', w=0.017)
along("Katana_Guard", GUARD - DIR * 0.006, GUARD + DIR * 0.006, "steel",
      shape='cyl', w=0.04)
along("Katana_Blade", GUARD + DIR * 0.01, TIP, "steel", w=0.035, t=0.008)
sphere("Katana_Pommel", HILT - DIR * 0.02, (0.02, 0.02, 0.02), "steel")

# ---------------------------------------------------------------- shuriken on left hip
shuriken("Shuriken_1", Vector((-0.25, -0.02, 1.00)), (0, math.pi / 2, 0.3))
shuriken("Shuriken_2", Vector((-0.25, -0.03, 0.92)), (0, math.pi / 2, -0.4))

# ---------------------------------------------------------------- camera, lights, world
world = bpy.data.worlds.new("Backdrop")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.02, 0.02, 0.03, 1.0)
bg.inputs["Strength"].default_value = 1.0
scene.world = world


def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def area_light(name, loc, energy, color, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.color = color
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    aim(obj, (0, 0, 1.0))
    return obj


area_light("Key", (1.8, -3.0, 2.6), 120, (1.0, 0.95, 0.9), 2.0)
area_light("Rim_Red", (-2.2, 2.6, 2.2), 260, (1.0, 0.2, 0.15), 1.5)
area_light("Fill", (-2.5, -2.0, 1.2), 25, (0.6, 0.7, 1.0), 3.0)

cam_data = bpy.data.cameras.new("Camera")
cam = bpy.data.objects.new("Camera", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 64
scene.render.resolution_x = 900
scene.render.resolution_y = 1200
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
scene.view_settings.view_transform = 'Standard'   # keep blacks black


def render_view(fname, azimuth_deg, distance=4.4):
    az = math.radians(azimuth_deg)
    loc = Vector((math.sin(az) * distance, -math.cos(az) * distance, 1.1))
    cam.location = loc
    aim(cam, (0, 0, 0.95))
    scene.render.filepath = os.path.join(OUT, fname)
    bpy.ops.render.render(write_still=True)
    print("rendered", scene.render.filepath)


# ---------------------------------------------------------------- export
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "ninja.blend"))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "ninja.glb"),
                          export_format='GLB', export_apply=True)
print("exported", os.path.join(OUT, "ninja.glb"))

render_view("preview_front.png", 0)
render_view("preview_three_quarter.png", 35)
render_view("preview_side.png", 90)
render_view("preview_back.png", 180)
print("DONE")
