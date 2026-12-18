# Meridian Freight

A fictional logistics company and one reversible 3D journey. The application is React, TypeScript, Vite and React Three Fiber. The first 13% uses an offline Cycles sequence in the same canvas. The rest is live WebGL. Blender is needed only to change the models or render new negatives.

[Opening preview](docs/film/opening.mp4) · [Film workflow and measurements](docs/film/README.md) · [Shot plan](docs/film/STORYBOARD.md)

Use `?live` for an A/B comparison with the original WebGL loading operation. The same fallback is selected if media decoding fails.

[Opening](docs/review/origin.jpg) · [Road](docs/review/road.jpg) · [Ship](docs/review/sea.jpg) · [Train](docs/review/rail.jpg) · [Studio render](docs/review/studio.jpg)

## Local development

Use Node 24. Run `npm ci` and `npm run dev`. Run `npm run build` to type-check and generate dist for static hosting at a domain root. Use `npm run preview` to serve that build. Deploy the whole dist directory including models.

Scroll or use Page Up and Page Down. The Journey returns to the opening frame. Our Network offers five editorial previews. View in the journey seeks the related action. Escape or Close restores the original scene and keyboard focus. Reduced motion uses discrete poses. Without WebGL 2 the same scroll range presents stills and descriptions with access to the same navigation and forms.

## Retiming and mechanics

| Page % | Cue | Operation |
| --- | --- | --- |
| 0–13 | 0–15 | Loading onto the trailer |
| 13–28 | 15–27 | Highway |
| 28–43 | 27–40 | Export quay |
| 43–63 | 40–54 | Ocean crossing |
| 63–78 | 54–74 | Arrival, dock shuttle, rail crane |
| 78–92 | 74–87 | Inland railway |
| 92–100 | 87–100 | Unloading and pullback |

Edit page boundaries in src/pacing.ts. Hermite interpolation preserves the speed across chapter boundaries and reserves the last 2.45% for the pullback. src/titles.tsx samples masked line positions from the same cue as the camera. Its windows leave attach, lift and release unobstructed. src/scroll.ts feeds the shared clock from native scroll and ScrollTrigger, advances Lenis with GSAP, and preserves progress on resize. When tab storage is available, a normalized scroll fraction saved on page hide is restored on reload. The quote preview does not use this storage.

The world uses metres with Y up and X along the main transport corridor. The only hero instance in src/world.ts has its origin at the centre of the container floor. src/journey.ts resolves its carrier or lifting frame from absolute cue time. The local seat transform includes the ship's pitch and roll or the wagon's track tangent. src/cranes.ts uses the same height and reach for the spreader, trolley and variable cable lengths. The rail curve is sampled by arc length for the track, each bogie, wagon centres and couplers.

src/director.ts interpolates camera and aim offsets, field of view and lens shift using slope-limited tangents. The eye travels in the container's moving frame. The world adds 610 m between the fixed quay groups. The same offset reaches its full value on the ship and its cargo before the receiving crane engages. src/valley.ts places the inland landscape and vegetation against a shared riverbank elevation field. src/foliage.ts generates an atlas for the instanced branching crowns and grasses. src/Stage.tsx handles shadows, reduced motion, resolution scaling and on-demand drawing. src/atmosphere.ts creates the sky, reflection environment and surface noise. Only ambient ripples use elapsed time. src/ocean.ts derives the wake from the ship's current position and movement envelope.

## Blender workflow

See [the asset guide](assets/README.md) for model sources, exact commands, export axes, attribution and pivot names. Regenerate only the required assemblies when changing branding or geometry.

The service previews and accessible views share the positions in src/frames.ts. Regenerate their local images with `node tests/stills.mjs` against the running server. Rebuild after generating new images.

## Verification

The [visual review](docs/review/README.md) groups the baseline, storyboard, desktop, mobile and accessibility captures by action.

- `npm test` checks the actual GLBs, seated heights, pivot visibility, timing, motion continuity and train separation.
- `npm run test:browser` uses an installed Chrome via Playwright Core. It tests desktop, a narrow viewport, reduced motion, simulated WebGL failure, navigation, dialogs, focus restoration, quote preview, wheel input, direct seeks, resizing and reload.
- `npm run test:film` exercises decoded frame selection, seeks, forced media failure and cache cleanup.
- `npm run review` writes screenshots and [measurements](docs/review/performance.json) in docs/review. It samples 96 successive scroll updates per chapter in headless Chrome at 1440 × 900. Only animation intervals containing WebGL draw calls count as frames. The measurement includes shadow draws and browser scheduling. It does not measure display presentation, sustained thermal performance or physical phone hardware.

Both browser scripts expect a running Vite server. Default is port 5173. For the built preview set `$env:SITE_URL="http://localhost:4173"` in the PowerShell session running the tests.

## Before publishing

Confirm the fictional Meridian brand and service copy in src/editorial.tsx. Both enquiries are local previews. Connect and test submission endpoints and update the demo language before collecting enquiries. Travel distances and suspension are illustrative. Water reflections, waves and foam are shader approximations. Some foreground structures briefly cross the line of sight as the vessel berths. The camera clears them before the crane picks up the container.