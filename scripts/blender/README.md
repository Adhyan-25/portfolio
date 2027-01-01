# 3D buildings

The project panels and the link preview use Blender renders of the same pixel designs as the street.

    pip install bpy pillow
    node scripts/blender/export-buildings.mjs > buildings.json
    python scripts/blender/render.py buildings.json out turn      # strips for public/images/buildings
    python scripts/blender/render.py buildings.json out street    # the row in link-preview.html

After changing a featured building, render it again. `link-preview.html` lays out the 1200 × 630 image; replace `STREET` with the path of `street.png`, serve the repository root and capture the page.
