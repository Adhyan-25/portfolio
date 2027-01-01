"""Render the street's buildings in 3D. Needs `pip install bpy pillow`.

  python render.py buildings.json OUT turn [slug ...]   turntable sheets for the project panels
  python render.py buildings.json OUT street            the row used in the link preview
"""
import json, math, os, sys
import bpy
from mathutils import Vector
from PIL import Image

data, out, mode, *only = sys.argv[1:]
buildings = json.load(open(data))
FRAMES, W, H = 12, 300, 340
FIXED = {'trim': '#fff6dc', 'gold': '#eda52a', 'ink': '#2a1a2e', 'win': '#ffd75e'}
PARTS = {
    'apiguard': lambda name, x, z: z >= 28 and name not in ('wall', 'shade') and 'middle',
    'apilimiter': lambda name, x, z: x >= 16 and 'middle',
    'magicmarket': lambda name, x, z: z >= 26 and 'middle',
    'smart-search-engine': lambda name, x, z: x >= 19 and z >= 24 and name in ('trim', 'ink') and 'front',
    'upi-fraud-mern': lambda name, x, z: z >= 43 and name in ('trim', 'ink', 'win') and 'front',
}
materials = {}


def linear(value):
    parts = [int(value[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in parts] + [1]


def material(color, glow=0):
    if (color, glow) not in materials:
        made = bpy.data.materials.new(color)
        made.use_nodes = True
        shader = made.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value = linear(color)
        shader.inputs['Roughness'].default_value = .85
        shader.inputs['Emission Color'].default_value = linear(color)
        shader.inputs['Emission Strength'].default_value = glow
        materials[color, glow] = made
    return materials[color, glow]


def box(parent, color, x, y, z, w, d, h, glow=0):
    """A box from its front-left-bottom corner; y runs away from the viewer."""
    points = [(x + i * w, y + j * d, z + k * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]
    faces = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    mesh = bpy.data.meshes.new('box')
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(material(color, glow))
    item = bpy.data.objects.new('box', mesh)
    item.parent = parent
    bpy.context.collection.objects.link(item)


def build(spec):
    root = bpy.data.objects.new(spec['slug'], None)
    bpy.context.collection.objects.link(root)
    middle = spec['width'] / 2
    depth = min(24, max(14, round(spec['width'] * .55)))
    walls = []
    nudge = 0
    for order, layer in enumerate(spec['layers']):
        name = layer['layer']
        color = FIXED.get(name) or spec['colors'].get(name, '#cccccc')
        lift = .04 * (order + 1)  # later layers paint over earlier ones
        if spec['slug'] == 'halo' and name == 'gold':
            # In 3D the halo is a real ring, lying flat above the dome.
            for x in range(-16, 17):
                for y in range(-16, 17):
                    if 12.2 <= math.hypot(x, y) <= 15.6:
                        box(root, color, x - .5, y - .5, 43, 1, 1, 2, .5)
            continue
        for x, z, w, h in layer['boxes']:
            left = x - middle
            # Battlements stand along the edges of a roof, not right across it.
            if name == 'wall' and w <= 3 and h <= 3:
                for y in (-depth / 2, depth / 2 - 3):
                    box(root, color, left, y, z, w, 3, h)
                continue
            # Signs and machinery: 'middle' stands on the centre line, 'front' on the facade.
            place = PARTS.get(spec['slug'], lambda *_: None)(name, x, z)
            if place:
                y = -1.5 - lift if place == 'middle' else -depth / 2 - 2 - lift
                box(root, color, left, y, z, w, 3 + lift * 2, h, .6 if name == 'win' else 0)
                continue
            thin = (w <= 2 and h >= 9 and name in ('ink', 'gold')) or (name == 'gold' and z > 20)
            if name == 'win':
                box(root, color, left, -depth / 2 - .3, z, w, .6, h, .95)
            elif thin or (name in ('ink', 'trim', 'gold') and z > 36):
                box(root, color, left, -1.5 - lift, z, w, 3 + lift * 2, h, .25 if name == 'gold' else 0)
            elif name in ('ink', 'trim', 'gold', 'shade'):
                # Inset by a hair: coplanar sides would render as black seams.
                box(root, color, left + .03, -depth / 2 - lift, z + .03, w - .06, 1, h - .06)
            else:
                nudge += .015  # overlapping walls must not share a face
                over = (1 if name == 'roof' else 0) + nudge
                box(root, color, left, -depth / 2 - over, z, w, depth + over * 2, h)
                if name == 'wall' and h >= 13:
                    walls.append((left, z, w, h))
    # The pixel art only draws a front. Give the ends windows of their own.
    if walls:
        for left, z, w, h in (min(walls), max(walls, key=lambda wall: wall[0] + wall[2])):
            for row in range(int(z + 6), int(z + h - 4), 7):
                for y in (-depth / 4 - 1, depth / 4 - 1):
                    for side in (left - .2, left + w - .2):
                        box(root, FIXED['win'], side, y, row, .4, 2, 3, .95)
    return root


scene = bpy.context.scene
for item in list(bpy.data.objects):
    bpy.data.objects.remove(item)
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.color_mode = 'RGBA'
world = bpy.data.worlds.new('sky')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (1, .9, .82, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .62
scene.world = world
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.data.angle, sun.data.color = 2.6, .06, (1, .93, .8)
sun.rotation_euler = (math.radians(52), 0, math.radians(-38))
bpy.context.collection.objects.link(sun)
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
camera.data.type = 'ORTHO'
camera.data.clip_end = 2000
bpy.context.collection.objects.link(camera)
scene.camera = camera


def look(pitch, target, scale):
    angle = math.radians(pitch)
    camera.location = Vector(target) + Vector((0, -math.cos(angle), math.sin(angle))) * 400
    camera.rotation_euler = (math.pi / 2 - angle, 0, 0)
    camera.data.ortho_scale = scale


def shoot(path, width, height):
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return Image.open(path).convert('RGBA')


os.makedirs(out, exist_ok=True)
if mode == 'turn':
    for spec in buildings:
        if not spec['featured'] or (only and spec['slug'] not in only):
            continue
        root = build(spec)
        look(24, (0, 0, 29), 74)
        sheet = Image.new('RGBA', (W * FRAMES, H))
        for frame in range(FRAMES):
            root.rotation_euler[2] = math.radians(-52 + 104 * frame / (FRAMES - 1))
            sheet.paste(shoot('/tmp/frame.png', W, H), (W * frame, 0))
        sheet.save(f"{out}/{spec['slug']}.webp", quality=64, alpha_quality=70, method=6)
        small = sheet.resize((W * FRAMES * 3 // 5, H * 3 // 5), Image.LANCZOS)
        small.save(f"{out}/{spec['slug']}-small.webp", quality=64, alpha_quality=70, method=6)
        for item in [*root.children, root]:
            bpy.data.objects.remove(item)
else:
    ground = bpy.data.objects.new('ground', None)
    bpy.context.collection.objects.link(ground)
    x = 0
    gap = 7
    total = sum(spec['width'] + gap for spec in buildings)
    for spec in buildings:
        root = build(spec)
        root.location.x = x + spec['width'] / 2 - total / 2
        root.rotation_euler[2] = math.radians(-24)
        x += spec['width'] + gap
    box(ground, '#6b4a6c', -400, -34, -3, 800, 60, 3)
    box(ground, '#4a3350', -400, -64, -5, 800, 30, 3)
    look(17, (0, 0, 24), total + 14)
    shoot(f'{out}/street.png', 2400, 620)
