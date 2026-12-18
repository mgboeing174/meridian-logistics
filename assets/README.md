# Model production

All six GLBs were authored for Meridian in Blender 5.3.1. Their editable source scenes are in assets/blender. The browser loads public/models through src/assets.ts. No external runtime requests are needed. The offline set adds CC0 scans and an environment map.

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

Crane spans, rails, cables, deck loads and secondary yard equipment are procedural so each terminal can have different dimensions. Scene-specific meshes use instancing and shared materials. Mobile uses fewer secondary ribs, plants, ballast pieces and water vertices. The 256-pixel noise map and the reflection probe are generated in memory. The film uses separately encoded WebP plates.

## Credits

The interface bundles Manrope Variable and Space Grotesk Variable via Fontsource. Both use the SIL Open Font License. Copies are retained here in Manrope-LICENSE.txt and SpaceGrotesk-OFL.txt. The vegetation atlas, terrain, water and sky are generated in the application. The JPEGs under public/editorial are original frames from tests/stills.mjs. Vehicle markings use Blender's built-in lettering converted to geometry and the original Meridian mark. Preview images are renders of this project.

## Cycles opening

[Poly Haven's CC0 licence](https://polyhaven.com/license) covers the following assets, retained locally at 2K. The script scripts/film/sources.py checks each file against the digest supplied by the asset API.

- [Industrial Sunset (Pure Sky)](https://polyhaven.com/a/industrial_sunset_puresky) supplies the HDR sky and lighting.
- [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) supplies diffuse, height, normal and roughness scans for the hall floor.
- [Rusty Metal 02](https://polyhaven.com/a/rusty_metal_02) supplies weathering, height and roughness for the painted steel. Its normal map is in the source set. The rig uses height-based bump on box projections.

No third-party vehicles are distributed. The hall, printed panels, lock fittings and cab trim are original work on top of the project's rigged models. The external truck candidates reviewed had incompatible box trailers or lacked the detail needed for a close insert. The truck still uses the existing cab geometry. See [the offline workflow](../docs/film/README.md).