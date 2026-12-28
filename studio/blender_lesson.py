"""More Ways In - one-time fees. Blender background scene builder.

Run with ordinary Python and --check to validate the storyboard without Blender.
The scene has no external assets, drivers, linked data, or downloaded fonts.
"""
import argparse
import math
import sys
from pathlib import Path

FPS = 24
DURATION = 16
JOIN, RATE, COUNT = 20, 15, 4
TOTAL = JOIN + RATE * COUNT
CUES = [
    (0, 4, "Four visits cost $15 each."),
    (4, 8, "Four times $15 is $60. What is missing?"),
    (8, 12, "You pay $20 to join, just once."),
    (12, 16, "The total is $20 plus $60, or $80."),
]


def frame(seconds):
    return min(DURATION * FPS, round(seconds * FPS) + 1)


def captions():
    def stamp(t):
        return f"00:00:{t:02d}.000"
    return "WEBVTT\n\n" + "\n\n".join(
        f"{stamp(s)} --> {stamp(e)}\n{line}" for s, e, line in CUES
    ) + "\n"


def check():
    assert COUNT == 4 and RATE * COUNT == 60 and TOTAL == 80
    assert CUES[0][0] == 0 and CUES[-1][1] == DURATION
    assert all(a[1] == b[0] for a, b in zip(CUES, CUES[1:]))
    assert all(s < e and frame(s) <= frame(e) for s, e, _ in CUES)
    assert captions().count("-->") == len(CUES)
    print(f"Storyboard OK: {DURATION * FPS} frames, {len(CUES)} captions, total ${TOTAL}.")


def build(out, proof):
    import bpy
    from mathutils import Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "More Ways In | One fee, four visits"
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 3
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, FPS * DURATION
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.use_file_extension = True
    scene.render.filepath = "//frames/"
    scene.view_settings.view_transform = "Standard"
    scene.world = bpy.data.worlds.new("Midnight studio")
    scene.world.color = (.24, .27, .43)

    def material(name, rgb, ink=False):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        if ink:
            shader = nodes.new("ShaderNodeEmission")
            shader.inputs["Color"].default_value = (*rgb, 1)
            mat.node_tree.links.new(shader.outputs[0], nodes.get("Material Output").inputs["Surface"])
        else:
            p = nodes.get("Principled BSDF")
            p.inputs["Base Color"].default_value = (*rgb, 1)
            p.inputs["Roughness"].default_value = .42
        return mat

    navy = material("Studio floor", (.014, .019, .074))
    blue = material("Visit - recurring", (.045, .105, .67))
    yellow = material("Membership - paid once", (.95, .62, .045))
    pale = material("White type", (.98, .99, 1), True)
    mint = material("Mint type", (.12, .88, .60), True)
    gold = material("Gold type", (1, .72, .046), True)
    ink = material("Ink", (.012, .014, .055), True)

    def panel(name, xy, z, size, color, parent=None, radius=.1):
        bpy.ops.mesh.primitive_cube_add(size=1)
        obj = bpy.context.object
        obj.name = name
        obj.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.parent = parent
        obj.location = (*xy, z)
        obj.data.materials.append(color)
        mod = obj.modifiers.new("Soft corners", "BEVEL")
        mod.width, mod.segments = radius, 5
        return obj

    def text(name, body, pos, width, height, color, parent=None):
        data = bpy.data.curves.new(name, "FONT")
        data.body = body
        data.align_x = data.align_y = "CENTER"
        data.size = 1
        data.resolution_u = 14
        data.materials.append(color)
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.parent = parent
        obj.location = pos
        bpy.context.view_layer.update()
        # Fit the native font to a fixed typographic box.
        scale = min(width / max(obj.dimensions.x, .01), height / max(obj.dimensions.y, .01))
        obj.scale = (scale,) * 3
        return obj

    def animate(obj, prop, t, value):
        setattr(obj, prop, value)
        obj.keyframe_insert(data_path=prop, frame=frame(t))

    def cue(obj, start, end):
        if start > 0:
            animate(obj, "hide_render", 0, True)
        animate(obj, "hide_render", start, False)
        if end < DURATION:
            animate(obj, "hide_render", end, True)

    panel("Midnight floor", (0, 0), -.3, (55, 34, .6), navy)
    for i in range(COUNT + 1):
        fee = i == 0
        title = "JOIN" if fee else f"VISIT {i}"
        holder = bpy.data.objects.new(title, None)
        scene.collection.objects.link(holder)
        x = (i - 2) * 2.49
        card = yellow if fee else blue
        typer = ink if fee else pale
        panel(title + " card", (0, 0), .18, (2.15, 2.65, .35), card, holder, .15)
        panel(title + " rule", (0, .38), .36, (1.61, .025, .008), typer, holder, .002)
        text(title + " label", title, (0, .79, .375), 1.58, .26, typer, holder)
        text(title + " value", f"${JOIN if fee else RATE}", (0, -.13, .375), 1.74, .64, typer, holder)
        text(title + " note", "ONCE" if fee else "EACH", (0, -.85, .375), 1.35, .20, typer, holder)
        when = 8.08 if fee else .28 + (i - 1) * .79
        # A real 3D card slides onto the table and settles at the fee or visit slot.
        animate(holder, "location", when, (-12 if fee else x, 0 if fee else -10, 1.25))
        animate(holder, "rotation_euler", when, (.15, -.25, -.28 if fee else .23))
        animate(holder, "location", when + .67, (x, 0, .03))
        animate(holder, "rotation_euler", when + .67, (0, 0, 0))
        animate(holder, "location", when + .88, (x, 0, 0))

    # The first shot centers the four visits. Pull back to make space for the fee.
    for start, end, heading, equation, center, tint in [
        (0, 4, "GYM A   /   FOUR VISITS", "What do the visits cost?", 1.245, pale),
        (4, 8, "WHAT IS MISSING?", "4 x $15 = $60", 1.245, mint),
        (8, 12, "PAY THE JOINING FEE ONCE", "$20 + $60", 0, gold),
        (12, 16, "TOTAL COST", "$20 + 4 x $15 = $80", 0, mint),
    ]:
        heading_obj = text("Header " + str(start), heading, (center, 2.28, .1), 10, .37, pale)
        eq = text("Math " + str(start), equation, (center, -2.16, .1), 10.2, .66, tint)
        cue(heading_obj, start, end)
        cue(eq, start, end)
        scene.timeline_markers.new(heading, frame=frame(start))

    def light(name, pos, energy, size, color):
        data = bpy.data.lights.new(name, type="AREA")
        data.energy, data.size, data.color = energy, size, color
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = pos
        obj.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()

    light("Key", (-5, -3, 10), 1250, 7, (1, .94, .86))
    light("Fill", (6, 2, 8), 760, 6, (.7, .82, 1))
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.name = "Overhead dolly"
    cam.data.type = "ORTHO"
    for t, center, tilt, span in [(0, 1.245, 4.5, 13.6), (4, 1.245, 2, 12.8),
                                  (6.8, 1.245, 2, 12.8), (8.9, 0, 3, 15.1),
                                  (12, 0, 2.8, 15.1), (15.8, 0, .85, 14.2)]:
        pos = Vector((center, -tilt, 16))
        aim = Vector((center, 0, 0))
        animate(cam, "location", t, pos)
        animate(cam, "rotation_euler", t, (aim - pos).to_track_quat("-Z", "Y").to_euler())
        animate(cam.data, "ortho_scale", t, span)

    scene.frame_set(frame(13))
    out.mkdir(parents=True, exist_ok=True)
    (out / "frames").mkdir(exist_ok=True)
    (out / "join.vtt").write_text(captions(), encoding="utf-8")
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "join.blend"), relative_remap=False)
    if proof:
        scene.render.resolution_percentage = 50
        for t in [3.75, 6, 10, 14]:
            scene.frame_set(frame(t))
            scene.render.filepath = str(out / f"proof-{frame(t)}.png")
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--out", type=Path, default=Path("render"))
    cli.add_argument("--check", action="store_true")
    cli.add_argument("--proof", action="store_true")
    options = cli.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])
    check()
    if not options.check:
        build(options.out.resolve(), options.proof)
