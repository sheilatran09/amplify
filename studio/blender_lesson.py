"""More Ways In - one-time fees. Blender background scene builder.

Run with ordinary Python and --check to validate the storyboard without Blender.
The scene has no external assets, drivers or linked data. Pass --font for Lexend.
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


def build(out, proof, font_path=None):
    import bpy
    from mathutils import Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "More Ways In | One fee, four visits"
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 4
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 2
    scene.render.use_persistent_data = True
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
    scene.world.color = (.010, .012, .040)
    font = bpy.data.fonts.load(str(font_path)) if font_path else None

    def material(name, rgb, glow=0, rough=.3, coat=.6):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        p = mat.node_tree.nodes.get("Principled BSDF")
        p.inputs["Base Color"].default_value = (*rgb, 1)
        p.inputs["Roughness"].default_value = rough
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Emission Color"].default_value = (*rgb, 1)
        p.inputs["Emission Strength"].default_value = glow
        return mat

    floor = material("Studio floor", (.010, .012, .045), rough=.16, coat=0)
    blue = material("Visit - recurring", (.055, .13, .86), .10)
    yellow = material("Membership - paid once", (.98, .62, .035), .10)
    pale = material("White type", (.96, .97, 1), .9)
    mint = material("Mint type", (.115, .74, .46), .85)
    gold = material("Gold type", (1, .64, .04), .85)
    ink = material("Ink", (.006, .007, .024), 0, .6, 0)

    # A soft glow behind the cards, built from the site's own background colors.
    back = bpy.data.materials.new("Glow")
    back.use_nodes = True
    n, link = back.node_tree.nodes, back.node_tree.links
    n.clear()
    place, ball, ramp = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeTexGradient"), n.new("ShaderNodeValToRGB")
    move, shine, end = n.new("ShaderNodeMapping"), n.new("ShaderNodeEmission"), n.new("ShaderNodeOutputMaterial")
    ball.gradient_type = "SPHERICAL"
    move.inputs["Scale"].default_value = (2.6, 2.6, 1)
    ramp.color_ramp.elements[0].color = (.0037, .0040, .0160, 1)
    ramp.color_ramp.elements[1].color = (.030, .042, .30, 1)
    link.new(place.outputs["Object"], move.inputs["Vector"])
    link.new(move.outputs["Vector"], ball.inputs["Vector"])
    link.new(ball.outputs["Color"], ramp.inputs["Fac"])
    link.new(ramp.outputs["Color"], shine.inputs["Color"])
    link.new(shine.outputs[0], end.inputs["Surface"])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-1, 13, 4))
    wall = bpy.context.object
    wall.scale, wall.rotation_euler = (64, 36, 1), (math.pi / 2, 0, 0)
    wall.data.materials.append(back)
    bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, 0))
    bpy.context.object.data.materials.append(floor)

    def panel(name, pos, size, color, parent=None, radius=.1):
        bpy.ops.mesh.primitive_cube_add(size=1)
        obj = bpy.context.object
        obj.name = name
        obj.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.parent = parent
        obj.location = pos
        obj.data.materials.append(color)
        mod = obj.modifiers.new("Soft corners", "BEVEL")
        mod.width, mod.segments = radius, 6
        for face in obj.data.polygons:
            face.use_smooth = True
        return obj

    def text(name, body, pos, width, height, color, parent=None):
        data = bpy.data.curves.new(name, "FONT")
        data.body = body
        if font:
            data.font = font
        data.align_x = data.align_y = "CENTER"
        data.size = 1
        data.resolution_u = 10
        data.extrude = .012
        data.materials.append(color)
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.parent = parent
        obj.location = pos
        obj.rotation_euler = (math.pi / 2, 0, 0)
        bpy.context.view_layer.update()
        # Fit the native font to a fixed typographic box.
        scale = min(width / max(obj.dimensions.x, .01), height / max(obj.dimensions.y, .01))
        obj.scale = (scale,) * 3
        return obj

    def animate(obj, prop, t, value):
        setattr(obj, prop, value)
        obj.keyframe_insert(data_path=prop, frame=frame(t))

    STEP, LIFT = 2.42, 1.62
    for i in range(COUNT + 1):
        fee = i == 0
        title = "JOIN" if fee else f"VISIT {i}"
        holder = bpy.data.objects.new(title, None)
        scene.collection.objects.link(holder)
        x = (i - 2.5) * STEP
        card = yellow if fee else blue
        typer = ink if fee else pale
        panel(title + " card", (0, 0, 0), (2.1, .42, 2.9), card, holder, .16)
        text(title + " label", title, (0, -.235, .88), 1.5, .24, typer, holder)
        text(title + " value", f"${JOIN if fee else RATE}", (0, -.235, .02), 1.66, .74, typer, holder)
        text(title + " note", "ONCE" if fee else "EACH TIME", (0, -.235, -.9), 1.42, .19, typer, holder)
        when = 8.0 if fee else .1 + (i - 1) * .79
        # Each card drops, lands with weight, bounces once and settles.
        for dt, z, lean in [(0, 9.5, .30), (.42, 0, -.05), (.60, .42, .05), (.78, 0, -.02), (.98, 0, 0)]:
            animate(holder, "location", when + dt, (x, 0, LIFT + z - .15))
            animate(holder, "rotation_euler", when + dt, (0, lean, lean * .8))
        for idle, turn in [(DURATION / 2, .035), (DURATION - .1, -.035)]:
            if idle > when + 1.2:
                animate(holder, "rotation_euler", idle, (0, 0, turn))

    # The equation above the cards grows with the scene.
    for start, end_, body, x, tint in [
        (.5, 4, "4 visits", 0, pale),
        (4, 8, "4 \u00d7 $15 = $60", 0, mint),
        (8.45, 12, "$20 + $60", -STEP / 2, gold),
        (12, 16, "$20 + 4 \u00d7 $15 = $80", -STEP / 2, mint),
    ]:
        eq = text("Math " + str(start), body, (x, -.2, 4.35), 9.6, .74, tint)
        full = eq.scale.copy()
        animate(eq, "scale", 0, (0, 0, 0))
        animate(eq, "scale", start, (0, 0, 0))
        animate(eq, "scale", start + .22, full * 1.07)
        animate(eq, "scale", start + .36, full)
        if end_ < DURATION:
            animate(eq, "scale", end_ - .16, full)
            animate(eq, "scale", end_, (0, 0, 0))
    for t, name in [(0, "Visits"), (4, "Subtotal"), (8, "Joining fee"), (12, "Total")]:
        scene.timeline_markers.new(name, frame=frame(t))

    def light(name, pos, energy, size, color, aim=(0, 0, 1.5)):
        data = bpy.data.lights.new(name, type="AREA")
        data.energy, data.size, data.color = energy, size, color
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = pos
        obj.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
        return obj

    light("Key", (-6, -9, 10), 1500, 6, (1, .95, .88))
    light("Fill", (8, -9, 5), 420, 8, (.62, .72, 1))
    rim = light("Rim", (0, 7, 7), 1700, 9, (.36, .48, 1))
    rim.visible_glossy = False
    spot = light("Fee light", (-6, -3.5, 7), 0, 2, (1, .78, .34), (-6, 0, 1.5))
    for t, power in [(0, 0), (8, 0), (8.6, 620), (12, 220)]:
        spot.data.energy = power
        spot.data.keyframe_insert(data_path="energy", frame=frame(t))
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.name = "Slow dolly"
    cam.data.lens = 40
    for t, pos, aim in [(0, (2.4, -13.6, 2.2), (.3, 0, 2.25)), (4, (.3, -14.4, 2.7), (0, 0, 2.35)),
                        (7.4, (0, -13.8, 2.8), (0, 0, 2.35)), (9.0, (-2.6, -16.6, 3.0), (-1.2, 0, 2.35)),
                        (12, (-1.6, -16.6, 3.1), (-1.2, 0, 2.35)), (15.95, (-1.0, -15.9, 3.0), (-1.2, 0, 2.35))]:
        animate(cam, "location", t, Vector(pos))
        animate(cam, "rotation_euler", t, (Vector(aim) - Vector(pos)).to_track_quat("-Z", "Y").to_euler())

    scene.frame_set(frame(13))
    out.mkdir(parents=True, exist_ok=True)
    (out / "frames").mkdir(exist_ok=True)
    (out / "join.vtt").write_text(captions(), encoding="utf-8")
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "join.blend"), relative_remap=False)
    if proof:
        for t in [2.05, 6, 8.5, 14]:
            scene.frame_set(frame(t))
            scene.render.filepath = str(out / f"proof-{frame(t)}.png")
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--out", type=Path, default=Path("render"))
    cli.add_argument("--check", action="store_true")
    cli.add_argument("--proof", action="store_true")
    cli.add_argument("--font", type=Path, help="Lexend ExtraBold .ttf; Blender's own font is used without it")
    options = cli.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])
    check()
    if not options.check:
        build(options.out.resolve(), options.proof, options.font)
