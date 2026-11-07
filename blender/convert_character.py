"""Convert Quaternius' CC0 'Animated Human' into the Vortex FC player character.

Run with:
  blender -b "character_src/unzipped/Animated Human by @Quaternius/Blend/Animated Human.blend" \
          --python convert_character.py -- ../public/models/hero.glb [preview.png]

 - recolours the palette texture (shirt -> Vortex red, trousers -> dark denim)
 - scales to 1.78 m and turns him to face +Y (three.js -Z)
 - keeps only the Idle / Walk / Run clips and exports a GLB
"""
import bpy, os, sys, math
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
out = args[0]
preview = args[1] if len(args) > 1 else None
tex_dir = os.path.join(os.path.dirname(bpy.data.filepath), "Textures")

arm = bpy.data.objects["Human Armature"]
mesh = bpy.data.objects["Human_Mesh"]

# ---- classify every face from the original palette + which bone moves it,
#      then give it one flat colour from our own 8x1 palette (no texture bleeding)
src = bpy.data.images.load(os.path.join(tex_dir, "ClothedLightSkin2.png"))
w, h = src.size
spx = list(src.pixels)
ORIG = {(15, 18): "hair", (17, 23): "dark", (15, 12): "shirt", (15, 27): "skin", (18, 5): "pants"}
PAL = ["skin", "hair", "dark", "shirt", "sleeve", "pants", "shoe", "sole"]
COL = {  # sRGB
    "skin": None, "hair": None, "dark": None,             # keep the artist's colours
    "shirt": (0.81, 0.07, 0.15),                          # Vortex red #CE1126
    "sleeve": (0.96, 0.96, 0.96),                         # white sleeves
    "pants": (0.14, 0.16, 0.22),                          # dark denim
    "shoe": (0.97, 0.97, 0.97),                           # white trainers
    "sole": (0.81, 0.07, 0.15),                           # red soles/trim
}
for (ox, oy), name in ORIG.items():
    if COL.get(name) is None:
        i = (oy * w + ox) * 4
        COL[name] = tuple(spx[i:i + 3])
pal = bpy.data.images.new("VortexFanPalette", len(PAL), 1, alpha=True)
pal.pixels = [c for n in PAL for c in (*COL[n], 1.0)]
pal.pack()

me = mesh.data
uv = me.uv_layers.active.data
mw = mesh.matrix_world
vg_names = {g.index: g.name for g in mesh.vertex_groups}
def dominant_bone(poly):
    tot = {}
    for vi in poly.vertices:
        for g in me.vertices[vi].groups:
            tot[vg_names[g.group]] = tot.get(vg_names[g.group], 0) + g.weight
    return max(tot, key=tot.get) if tot else ""
zs = [(mw @ v.co).z for v in me.vertices]
zmin, zmax = min(zs), max(zs)
for p in me.polygons:
    u = sum(uv[li].uv.x for li in p.loop_indices) / p.loop_total
    v = sum(uv[li].uv.y for li in p.loop_indices) / p.loop_total
    key = (min(w - 1, max(0, int(u * w))), min(h - 1, max(0, int(v * h))))
    cls = ORIG.get(key, "skin")
    bone = dominant_bone(p)
    zr = ((mw @ p.center).z - zmin) / (zmax - zmin)
    if cls == "shirt" and ("Arm" in bone and "Fore" not in bone):
        cls = "sleeve"
    if bone.endswith(("Foot", "ToeBase", "Toe_End")) or zr < 0.06:
        cls = "sole" if zr < 0.012 else "shoe"
    idx = PAL.index(cls)
    for li in p.loop_indices:
        uv[li].uv = ((idx + 0.5) / len(PAL), 0.5)

m = bpy.data.materials.new("VortexFan")
m.use_nodes = True
nt = m.node_tree
for n in list(nt.nodes):
    if n.type != "OUTPUT_MATERIAL":
        nt.nodes.remove(n)
outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
bsdf.inputs["Roughness"].default_value = 0.75
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = pal
tex.interpolation = "Closest"
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
nt.links.new(bsdf.outputs["BSDF"], outn.inputs["Surface"])
mesh.data.materials.clear()
mesh.data.materials.append(m)
for p in mesh.data.polygons:
    p.use_smooth = False   # faceted low-poly look shades cleanly

# ---- scale to 1.78 m, face +Y, feet on the ground
height = 5.535 * (1.0)                          # measured in the source file
k = 1.78 / height
arm.scale = tuple(s * k for s in arm.scale)
arm.rotation_euler = (arm.rotation_euler[0], arm.rotation_euler[1], arm.rotation_euler[2] + math.radians(90))
arm.location = (0, 0, 0)
bpy.context.view_layer.update()
bpy.ops.object.select_all(action="DESELECT")
arm.select_set(True); mesh.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

# ---- keep only Idle / Walk / Run as NLA tracks
ad = arm.animation_data
keep = {"Idle": None, "Walk": None, "Run": None}
for t in list(ad.nla_tracks):
    ad.nla_tracks.remove(t)
for name in keep:
    act = bpy.data.actions[name]
    trk = ad.nla_tracks.new()
    trk.name = name
    st = trk.strips.new(name, int(act.frame_range[0]), act)
    st.name = name
ad.action = None
for a in list(bpy.data.actions):
    if a.name not in keep:
        bpy.data.actions.remove(a)
arm.name = "Hero"
for o in list(bpy.data.objects):
    if o not in (arm, mesh):
        bpy.data.objects.remove(o, do_unlink=True)

# transform_apply on an armature does not rescale existing keyframed bone locations -> rescale them
for a in bpy.data.actions:
    fcs = a.fcurves if hasattr(a, "fcurves") else [fc for l in a.layers for s in l.strips for b in s.channelbags for fc in b.fcurves]
    for fc in fcs:
        if fc.data_path.endswith("location"):
            for kp in fc.keyframe_points:
                kp.co.y *= 1.0  # bone-local values are already relative to the (now scaled) rest pose

bb = [mesh.matrix_world @ v.co for v in mesh.data.vertices]
print("HEIGHT", round(max(v.z for v in bb) - min(v.z for v in bb), 3),
      "FOOT y-dir", round((arm.matrix_world @ arm.data.bones["LeftToeBase"].tail_local).y - (arm.matrix_world @ arm.data.bones["LeftFoot"].head_local).y, 3))

bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", export_apply=False, export_animations=True,
    export_animation_mode="NLA_TRACKS", export_force_sampling=True,
    export_lights=False, export_cameras=False, export_yup=True, export_skins=True,
)
print("EXPORTED", out)

if preview:
    sc = bpy.context.scene
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            sc.render.engine = eng; break
        except TypeError:
            pass
    sc.render.resolution_x, sc.render.resolution_y = 700, 700
    ad.action = bpy.data.actions["Walk"]
    for t in ad.nla_tracks: t.mute = True
    sc.frame_set(6)
    cam = bpy.data.objects.new("PreviewCam", bpy.data.cameras.new("PreviewCam"))
    sc.collection.objects.link(cam)
    loc, tgt = Vector((2.2, 2.6, 1.3)), Vector((0, 0, 0.9))
    cam.location = loc
    cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 50
    sc.camera = cam
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy = 4
    sun.rotation_euler = (math.radians(50), 0, math.radians(30))
    sc.collection.objects.link(sun)
    wd = sc.world or bpy.data.worlds.new("W"); sc.world = wd
    wd.use_nodes = True
    next(n for n in wd.node_tree.nodes if n.type == "BACKGROUND").inputs["Color"].default_value = (0.6, 0.65, 0.7, 1)
    sc.render.filepath = preview
    bpy.ops.render.render(write_still=True)
    print("PREVIEW", preview)
