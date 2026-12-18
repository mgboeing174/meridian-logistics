# Meridian implementation plan
1. [x] Foundation - one fixed canvas, reversible progress and camera sampling.
2. [x] Road - spreader pickup, trailer placement, synchronized wheels and highway.
3. [x] Ocean - dock transfer, vessel motion, wake and arrival.
4. [x] Rail - shuttle, spline consist and final unloading.
5. [x] Refinement - inspect composition, shadows and transitions.
6. [x] Interface - navigation, scene typography, local enquiries and footer.
7. [x] Verification - build, seek tests, desktop and mobile browser review, fallback and motion checks.

## Blender production pass
- [x] Tagged the clean baseline as meridian-before-cinematic-1083f42 and inspected the running site in Chrome.
- [x] Produced six editable Blender sources, six browser models and a Cycles studio proof.
- [x] Integrated named pivots, modular gantries and physically based materials. Reviewed contact and crane clearance against the original support positions.
- [x] Integrated the original road, sea and rail environments with the Blender assemblies.

## Film direction and editorial pass

1. [x] Preserved the running site at Git checkpoint `b0c329e` and saved the [baseline](docs/review/baseline.jpg).
2. [x] Authored the [storyboard](docs/review/README.md) and continuous camera tracks with separate portrait framing.
3. [x] Built a winding valley and riverbanks, a shared foliage atlas, architectural details, bridge supports and road verges.
4. [x] Extended the ocean crossing. Separated river and offshore shading and anchored the wake to the hull.
5. [x] Adjusted directional lighting, sky, shadows, surface wear and distance haze.
6. [x] Retimed scroll transitions and the final pullback while preserving the original carrier and crane coordinates.
7. [x] Synchronized masked type with vehicle movement and cleared the frame during transfer operations.
8. [x] Removed the roadmap, progress controls and scroll instruction.
9. [x] Created full viewport navigation pages, five service previews and validated local enquiry forms.
10. [x] Timed the closing statement and shipment invitation to follow delivery.
11. [x] Limited rendering behind editorial pages, culled distant terminal equipment and retained adaptive resolution.
12. [x] Reviewed the production frames in Chrome. Corrected the obstruction at rail departure, terrain edges, mobile form spacing and the accessible delivery poses.

## Verification notes
- Production TypeScript and Vite build passed. Nine automated tests passed, including 10,000 carrier samples, 1,001 reverse seeks and camera comparisons after arbitrary jumps.
- Chrome passed the browser suite against the production preview. Verified service selection, form validation, focus restoration, wheel input, direct jumps, reverse seeks, resizing and refresh.
- Tested all ten fallback images with WebGL disabled and inspected the reduced motion ending. See the [measurements](docs/review/performance.json) for short samples on the RTX 2050 through ANGLE.
- Mobile checks used viewport emulation. No physical phone, Safari or Firefox was tested.
- Real contact details and a submission service remain deployment inputs.


## Cycles opening pilot • 18 December 2026

- [x] Preserve the current site at 47bebc6 and retain the real-time loading operation.
- [x] Compare random access in Chrome, acquire CC0 lighting and weathering scans, build the loading stage and inspect low-resolution tests.
- [x] Correct foreground obstructions, glare, cable shading and planar lettering. Review four 1080p stills and the door-lock insert.
- [x] Render a 120-frame negative, a separate 13-frame mobile opening and a review movie. Verify the packed Blender scene and compare the rig with live samples.
- [x] Integrate the opening in the persistent canvas and bound its media cache. Verify forward, backward, rapid and reduced-motion sampling, including failure of the whole media route.
- [x] Replace italic titles with Swiss grotesk compositions, update the editorial imagery, apply the new CTA treatment and document the [complete shot plan](docs/film/STORYBOARD.md).
- [ ] Hold offline production for acts II–VII at the requested photorealism gate. The truck cab and warehouse finish still need work. The full road, port, ocean, train and delivery experience remains active in WebGL.

See [measured results and reproduction](docs/film/README.md). The latest suite includes twelve automated checks.