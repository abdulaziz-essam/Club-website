"""Run with: blender -b falcon_city.blend --python export_glb.py -- out.glb [--draco]
Optimises a copy of the scene for three.js and exports a GLB. Does not save the .blend."""
import bpy, sys
from collections import defaultdict

out = sys.argv[sys.argv.index("--") + 1]
vl = bpy.context.view_layer

# the player character is exported separately (export_hero.py)
hero = bpy.data.collections.get("Hero")
if hero:
    for ob in list(hero.all_objects):
        bpy.data.objects.remove(ob, do_unlink=True)

# drop lights/cameras (set lighting in three.js)
for ob in list(bpy.data.objects):
    if ob.type in ("LIGHT", "CAMERA") or ob.type == "CURVE":
        bpy.data.objects.remove(ob, do_unlink=True)

animated_roots = {o for o in bpy.data.objects if o.animation_data and o.animation_data.action and o.parent is None}
def in_anim_tree(o):
    while o:
        if o in animated_roots:
            return True
        o = o.parent
    return False

static = [o for o in bpy.data.objects if not in_anim_tree(o)]

def select_only(objs, active):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    vl.objects.active = active

# text -> mesh (static + animated texts like the bus livery)
texts = [o for o in bpy.data.objects if o.type == "FONT"]
if texts:
    select_only(texts, texts[0])
    bpy.ops.object.convert(target="MESH")

# unparent static objects keeping transforms
static = [o for o in bpy.data.objects if not in_anim_tree(o) and o.type == "MESH"]
select_only(static, static[0])
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")

# remove leftover static empties (people/vehicle grouping nodes)
for o in list(bpy.data.objects):
    if o.type == "EMPTY" and not in_anim_tree(o) and not o.children:
        bpy.data.objects.remove(o, do_unlink=True)

# group by (top collection, material) and join
groups = defaultdict(list)
for o in static:
    cname = o.users_collection[0].name if o.users_collection else "Scene"
    mname = o.data.materials[0].name if o.data.materials and o.data.materials[0] else "None"
    groups[(cname, mname)].append(o)
for (cname, mname), objs in groups.items():
    if len(objs) > 1:
        select_only(objs, objs[0])
        bpy.ops.object.join()
    objs[0].name = f"{cname}_{mname}"
    objs[0].data.name = objs[0].name

print("static meshes after join:", len(groups))
draco = "--draco" in sys.argv
bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", export_apply=True,
    export_animations=True, export_animation_mode="SCENE", export_force_sampling=True,
    export_lights=False, export_cameras=False, export_yup=True,
    export_draco_mesh_compression_enable=draco, export_draco_mesh_compression_level=6,
)
print("EXPORTED", out)
