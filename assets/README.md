# Model production

All six GLBs were authored for Meridian in Blender 5.3.1. Their editable source scenes are in assets/blender. The browser loads public/models through src/assets.ts. No third-party model, image, HDRI or texture downloads are needed.

## Regenerate

Run these commands in PowerShell from the repository root. The first Blender invocation regenerates and overwrites all six source scenes and runtime models. The second builds an optional studio proof from the two saved scenes.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender --background --factory-startup --python-exit-code 1 --python scripts/blender/export_assets.py
& $blender --background --factory-startup --python-exit-code 1 --python scripts/blender/preview.py
```

Append `-- truck crane` to the export command to regenerate just those two files. Edit scripts/blender to preserve edits across regenerations. Save any hand-edited .blend variants separately. Blender may emit user-cache or thumbnail warnings under a restricted account. Validate the files with `npm test`.

## Geometry contract

workshop.py converts scene points (X, Y, Z) to Blender (X, −Z, Y) in metres. The glTF exporter converts back to Y-up. Rigid assemblies use baked dimensions, local pivots, per-corner colour, material slots and angle-based split normals. The same five material families serve the entire fleet. The app shares material instances by name.

| Assembly | Important objects |
| --- | --- |
| container | MRDU_482104_7, bottom-centred at zero with a 2.60 m roof |
| truck | Tractor, Cab_suspension, Skeletal_trailer at the fifth wheel, RoadAxle_0 through RoadAxle_5 |
| ship | Feeder with lofted sections, deck at 4 m, sea level at −2 m |
| crane | Spreader with corner seats at zero, Hoist with cabin and cable drums |
| locomotive | Diesel with separate running gear supplied from the wagon scene |
| wagon | Well_frame at 1.25 m deck height, Bogie and RailAxle |

Crane spans, rails, cables, deck loads and secondary yard equipment are procedural so each terminal can have different dimensions. Scene-specific meshes use instancing and shared materials. Mobile uses fewer secondary ribs, plants, ballast pieces and water vertices. The 256-pixel noise map and the reflection probe are generated in memory. There are no external bitmap textures to compress.

## Credits

The interface bundles Manrope Variable and Bodoni Moda Variable Italic via Fontsource. Both use the SIL Open Font License. Copies are retained here in Manrope-LICENSE.txt and BodoniModa-OFL.txt. The vegetation atlas, terrain, water and sky are generated in the application. The JPEGs under public/editorial are original frames from tests/stills.mjs. Vehicle markings use Blender's built-in lettering converted to geometry and the original Meridian mark. Preview images are renders of this project.