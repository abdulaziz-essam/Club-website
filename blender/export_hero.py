"""Export only the player character (collection "Hero") with its Idle / Walk / Run clips.
Run with: blender -b falcon_city.blend --python export_hero.py -- ../public/models/hero.glb
Does not save the .blend."""
import bpy, sys

out = sys.argv[sys.argv.index("--") + 1]
hero = bpy.data.collections["Hero"]
keep = set(hero.all_objects)
for ob in list(bpy.data.objects):
    if ob not in keep:
        bpy.data.objects.remove(ob, do_unlink=True)
rig = bpy.data.objects["Hero"]
rig.location = (0, 0, 0)
rig.animation_data.action = None
bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", export_apply=False,
    export_animations=True, export_animation_mode="NLA_TRACKS", export_force_sampling=True,
    export_lights=False, export_cameras=False, export_yup=True, export_skins=True,
)
print("EXPORTED", out)
