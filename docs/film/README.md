# The first lift

[Five-second review movie](opening.mp4) · [Shot plan](STORYBOARD.md) · [Opening](stills/000.jpg) · [Lock](stills/018.jpg) · [Clearance](stills/051.jpg) · [Seated](stills/103.jpg) · [Browser captures](../review/README.md)

This is the Cycles pilot. The website plays independently addressable stills using a screen-space pass in the existing WebGL canvas. The MP4 is a review copy. The second through seventh acts remain the live production rig. The cab's dark windows, simplified grille, undeformed tyres and repeating architecture remain visible limitations against automotive photography. Hold the wider offline rollout until a more detailed cab, glazing and dressed set pass the same insert and wider shot review.

## Reproduction

Run at the repository root. Blender 5.3.1, FFmpeg with libx264 and libwebp, Python with Pillow, Node 24 and installed Chrome are used for production and review. The published build only needs a static server. The 2K source maps are included. To reacquire the CC0 originals use `python scripts/film/sources.py` with network access. See [credits](../../assets/README.md).

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
$base = @('--background','--factory-startup','--python-exit-code','1')
& $blender @base --python scripts/film/opening.py -- --width 800 --samples 6 --frames 0,18,29,50,77,78,95,119
& $blender @base --python scripts/film/opening.py -- --save --width 1920 --samples 32 --frames 0,18,51,103 --out docs/film/stills
& $blender @base assets/blender/opening.blend --python scripts/film/check.py
& $blender @base --python scripts/film/opening.py -- --width 1920 --samples 12 --frames all --out .review/warehouse-hd
& $blender @base --python scripts/film/opening.py -- --portrait --width 576 --samples 10 --frames all --out .review/portrait
python scripts/film/encode.py
node scripts/film/compare.mjs .review/warehouse-hd
npm test
npm run build
npm run preview
```

In another PowerShell session run the following.

```powershell
$env:SITE_URL = 'http://localhost:4173'
node tests/loading.mjs
npm run test:film
node tests/film-pixels.mjs
npm run test:browser
npm run review
```

Blender uses the existing source assemblies, a packed HDR environment, scanned surface maps, screen-printed corrugation geometry, an overhead runway and a separately keyed cable rig. The file assets/blender/opening.blend contains the four desktop shots at still settings. The generator creates a separate 62 mm portrait pickup with a shifted lens. Rebuilding with --save overwrites the editable desktop file. Use an alternate filename for hand edits.

The film controller spans cues 0 to 15. A full-frame paper transition covers the change from the hall to the exterior. Use ?live to force the entirely real-time version. Slow connections reporting 2G, a data-saving preference, a missing image, a decode failure or an unserved target trigger the live route. The WebGL-disabled experience still uses the existing annotated still renders of the virtual journey. Forms have local validation and preview only.

## Desktop sharpness update

The deployed warehouse now uses 120 native 1920 × 1080 WebPs with depth of field disabled. This pass took 445 seconds and totals 37.44 MB, preloaded before interaction. Six decoded desktop frames occupy about 47.5 MiB. Run python scripts/film/encode.py --wide to rebuild only this set. The review movie, saved Blender scene and performance records below describe the earlier pilot.

## Original pilot measurements

- Blender 5.3.1, Windows, RTX 2050 via OptiX, adaptive sampling, OptiX denoising and AgX. The four 1920 × 1080 stills took about 12–13 seconds each. Desktop animation took 514.6 seconds including startup. [120 per-frame timings](timing.txt) average 4.24 seconds with 1.72–9.47 seconds observed. The 13 portrait frames took 45 seconds including startup.
- Source JPEGs for the desktop sequence total 43.63 MB. Wide plates total 12.14 MB and small plates total 5.12 MB. The 13 alternate portrait plates total 1.02 MB and replace the first 13 on narrow displays. The bundled MP4 review copy is outside the published site.
- At that measured desktop cost another minute at 24 fps would take about 102 minutes and 524 MB of intermediate JPEGs, before alternate formats. Water, foliage and more complex geometry could materially change that estimate. No full-journey render was scheduled.
- [The 24-image 800 × 450 comparison](compare-24.json) favoured WebP decode over short-GOP seeking. [The full-size comparison](compare-120.json) favoured H.264 on size and serial seek time. The comparison uses the same compressed inputs in memory, 25 fps FFmpeg concat timestamps, GOP up to eight and a browser seeked event versus createImageBitmap. These timings omit compositing and network costs. The comparison WebPs use FFmpeg, while the final plates use Pillow. Separate WebP images allow parallel look-ahead, exact frame indexing, immediate direction changes and loading only the selected poses for reduced motion. A single blocking video seek per wheel event would consume most of a display interval.
- A maximum of ten decoded desktop plates occupies 35.16 MiB of RGBA pixels. Seven mobile plates occupy at most 15.75 MiB at portrait resolution. The cache also retains up to 40 encoded blobs, allows five pending requests and releases the film texture, bitmaps and blobs when leaving the sequence. These are cache bounds. Browser decoders, GPU resources, the live world and HTTP cache use additional memory.
- [Browser results](browser.json) record CDP JavaScript heap snapshots separately from decoded pixel storage. Network bytes are browser Resource Timing values across seeks, repeat sweeps and direction changes on localhost. A 150-animation-frame rapid forward/reverse sweep measures distinct frame IDs and gaps, then a five-second forward pass measures paced frame coverage. The positions tested include the first transition into live WebGL. A draw call alone does not establish that a new image was visible. No physical mobile device or sustained display-rate measurement was available.

## Browser verification

Chrome on the production preview showed all 120 distinct frame IDs during a five-second paced pass at 1366 × 768 and in a 390 × 844 emulated viewport. The rapid forward and reverse stress sweep skipped frames. In the recorded run it displayed 88 distinct IDs on desktop and 28 in the mobile viewport without falling back or leaving an empty canvas. This count varied between runs. Median direct-seek settling times were 40 ms and 27 ms, with maxima of 290 ms and 131 ms. Very fast scrubbing can visibly hold an earlier frame while the requested image decodes.

The pilot's original portrait-to-wide cut retained stale WebGL texture storage. The revised pass reallocates only on a resolution change. The mobile opening, lock and raised container were inspected and checked for identical screenshot bytes on reverse playback. The wide transfer shots intentionally retain mattes in portrait to keep the trailer and spreader in the same frame.