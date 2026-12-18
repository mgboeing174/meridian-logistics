# Meridian implementation plan
1. [x] Foundation - one fixed canvas, reversible progress and camera sampling.
2. [x] Road - spreader pickup, trailer placement, synchronized wheels and highway.
3. [x] Ocean - dock transfer, vessel motion, wake and arrival.
4. [x] Rail - shuttle, spline consist and final unloading.
5. [x] Refinement - inspect composition, shadows and transitions.
6. [x] Interface - navigation, journey controls, demo quote and footer.
7. [x] Verification - build, seek tests, desktop and mobile browser review, fallback and motion checks.

## Cinematic refinement
- [x] Tagged the clean baseline as meridian-before-cinematic-1083f42 and inspected the running site in Chrome.
- [x] Produced six editable Blender sources, six browser models and a Cycles studio proof.
- [x] Integrated named pivots, modular gantries and physically based materials. Reviewed contact and crane clearance against the original support positions.
- [x] Refined the yards, road, ports, water, track, lighting and camera. Retimed the journey and chapter navigation in src/pacing.ts.
- [x] Added side panels and verified dismissal, keyboard focus, fallback and local quote preview.
- [x] Recorded the production review in docs/review. Each chapter ran for 96 scheduled browser frames at 1440 × 900. Frames with draw submissions ranged from 121 to 144 per second across these short samples. See README.md for the method.

## Verification notes
- Production TypeScript and Vite build passed. Seven automated tests passed, including 10,000 carrier samples and 1,001 reverse seeks.
- Local Chrome passed the browser suite against the dev server and production preview. Inspected desktop and portrait frames across all transfers, transport legs and final unloading.
- Verified simulated WebGL loss at startup, reduced motion, chapter selection, quote preview, wheel input, direct jumps, reverse seeks, resizing and refresh. Chrome reported the RTX 2050 through ANGLE.
- Mobile checks used viewport emulation. No physical phone, Safari or Firefox was tested.
- Real contact details and a submission service remain deployment inputs.