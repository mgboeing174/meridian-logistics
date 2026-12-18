# Meridian Freight

A fictional freight company and a single scroll-driven WebGL journey. All scene geometry, leaf sprays, markings, shadows, and water are created locally. No model downloads, API keys or Blender installation are needed. The Manrope variable font is bundled through Fontsource under the SIL Open Font License. See node_modules/@fontsource-variable/manrope/LICENSE.

## Run

Use Node 24 and npm. Install with `npm ci`, start with `npm run dev`, and open the local URL printed by Vite. Run `npm run build` to type-check and generate dist for hosting at the root of a static site. Use `npm run preview` to serve that build locally.

## Controls

Scroll, use Page Up and Page Down, or choose Road, Ocean or Rail. The desktop scroll prompt advances to the next operation. Escape closes a dialog. The operating system's reduced-motion preference at page load selects discrete views and disables smoothing and idle wave motion. A browser without WebGL 2 gets a text version with the same chapters and controls.

## Animation

The fixed canvas uses metres, Y up and X along the route. The hero pivot is the centre of the container floor. There is one hero instance in src/world.ts. It stays in world space throughout. The attachment controller in src/journey.ts samples the current support and transforms its local seat into world space. The hoist and its cables use the same absolute spreader height. No callbacks reparent the load. The rail curve is sampled by arc length for rail beds, bogies, wagon centres, couplers and cargo.

| Scroll percentage | Operation |
| --- | --- |
| 0–15 | Origin crane to trailer |
| 15–27 | Road to quay |
| 27–40 | Trailer to ship |
| 40–54 | Ocean crossing |
| 54–63 | Ship to dock shuttle |
| 63–66 | Shuttle to rail crane |
| 66–74 | Shuttle to flat wagon |
| 74–87 | Inland rail |
| 87–100 | Unload, retract and pull back |

src/scroll.ts drives Lenis through the GSAP ticker. ScrollTrigger and native scroll events read the same normalized page position, including direct scrollbar seeks. src/director.ts stores shot times, relative eye coordinates and aim offsets. src/Stage.tsx schedules rendering on demand outside the water sequence and adapts resolution. Ambient ripples use elapsed time. Vehicle transforms, wake intensity, lighting and camera depend on scroll.

src/parts.ts batches identical geometry with per-instance colour. src/foliage.ts generates the shared cutout material. Mobile presets reduce secondary corrugations, foliage, water subdivisions, shadow resolution and pixel density. The road, ports, ship, cranes, train and rail scenery are assembled in separate modules. The visualization compresses travel distances. Water reflections are shader approximations and vehicle suspension and coupling are kinematic.

## Before publishing

Replace the fictional name, decals and .example address. Search for Meridian in index.html and src. Edit scene labels, dialog content and quote fields in src/interface.tsx. The quote preview only echoes local input. Connect a validated submission endpoint and replace the demo copy before accepting enquiries.

## Verification

Run `npm test` for handoff, clearance, reverse-seek, seat transform and rail separation tests. With Vite running on port 5173, run `npm run test:browser` using locally installed Chrome. To test the built preview instead, set SITE_URL to http://localhost:4173 in the test process. The browser test covers desktop, a portrait viewport, reduced motion, disabled WebGL, navigation, quote preview, scroll seeking, resize and reload. The short browser animation-frame sample is a scheduling measurement, not a sustained GPU benchmark.
