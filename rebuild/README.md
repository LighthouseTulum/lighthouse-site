# Lighthouse Church site: how to rebuild the pictures and run the checks

This bundle holds the scripts that draw the moving pictures of the church website (the walk up to the door and the round church inside), and the scripts that check the finished pages in a real browser.

It does not hold the website itself. The finished site folder (`site-v3g`: HTML, CSS, JavaScript, fonts, pictures, films) is already in your repository. Everything below works against a copy of that folder.

## What is in each folder

| Folder | What it is |
|---|---|
| `build/r3/` | The outside scene: a headland, a tower, steps and a door, drawn in a headless browser. `world.js` is the scene (three.js, see "What the 3D is made with"). `stills.mjs` opens it and takes pictures; `live.mjs` takes the separate light layers the site relights live; `walk.mjs` takes the walk to the door frame by frame. |
| `build/live/` | `all.sh` runs the renderers for every view the site needs. `pack.sh` turns what they drew into the files in the site's `live/` and `img/` folders (webp pictures, the two walk films, the walk table). |
| `build/air/` | Makes the clouds, sea-wave and noise textures (`clouds.jpg`, `water.jpg`, `noise.jpg`) from code. The renderer in `build/r3/` needs them. |
| `build/paper/` | Makes the note paper picture (`paper.webp`) from numbers alone. |
| `build/interior/` | Draws the round church inside with Blender: `church.py` is the scene, `kit.py` its materials and furniture, `render.sh` runs it (in strips) on the machine you use, `stitch.py` and `post_turn.py` join and finish the strips, `sea.mjs` makes the sea picture seen through the open arch. `assets/` holds everything the scene reads (Poly Haven models and surfaces, the sea picture, two framed photographs). |
| `build/interior-pictures/` | The steps after the inside of the church has been drawn: the floor under the page (`floor.mjs`), how much of the light is the sun's or the lamps' (`share.mjs`, `light.mjs`), the numbers the page uses (`turn-places.py`), and `bring.sh` which puts the finished pictures in a site folder. They take the pictures `build/interior/` draws. |
| `build/share-card/` | Makes the 1200 x 630 share picture from a frame of the outside scene plus the church's logo. |
| `tests/` | Browser checks of the finished pages, and two scripts that take pictures of sections while reporting page errors. `site.mjs` is the helper all of them use: it serves the site folder on a local port and opens it in Playwright. |
| `licences/` | Licence texts for the fonts (SIL Open Font Licence), the map data (ODbL, OpenStreetMap), and the models and surfaces used for the church interior (Poly Haven, CC0; `CC0-PolyHaven-interior-assets.txt`). |

## Tools you need

| Tool | Version used when this was checked | Where it is needed |
|---|---|---|
| Node.js | 20 or newer (Playwright 1.63.0 asks for this); checked on 22.23.1. The scripts are `.mjs` files that use top-level `await` | everything in `build/` and `tests/` |
| Playwright (npm) | 1.63.0, pinned in `package.json` | all browser scripts |
| Playwright browsers: WebKit and Chromium | the builds that Playwright 1.63.0 installs | tests use WebKit by default; the renderers use Chromium |
| ImageMagick (`magick`), built with WebP support (`magick -list format` must list `WEBP` as `rw`; the Homebrew build does) | 7.1.2-30 | `build/live/pack.sh`, `build/air/air.sh`, `build/paper`, `build/interior-pictures`, `build/share-card`, three tests |
| ffmpeg | 8.1.1 (libx264 encoder) | the walk films in `build/r3/walk.mjs` and `build/live/pack.sh` |
| cwebp | 1.6.0 | `build/paper/paper.mjs` |
| zsh | any recent version (the `.sh` files use zsh syntax) | `build/live/*.sh`, `build/air/air.sh`, `build/share-card/comp.sh` |
| bash | any | `build/interior-pictures/bring.sh` |
| Python 3 | 3.15.2 (standard library only) | `build/interior-pictures/turn-places.py`, `build/interior/render.sh` |
| Blender | 5.3.0 (macOS, Apple silicon), Cycles. `church.py` asks for the GPU through Metal (`compute_device_type='METAL'`); on another system change that line (not tried) | `build/interior/` |
| Network access | needed while rendering | `build/r3/index.html` loads `three@0.160.0` from `cdn.jsdelivr.net`; the page carries the SHA-384 hash of that exact file (identical to the file in the `three@0.160.0` npm package), so a changed file is refused |

The renderers ask Chromium for the GPU (`['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']`), which is the macOS setting. On another system, replace that array in `build/r3/stills.mjs`, `build/air/bake.mjs` and `build/share-card/w.mjs` with `['--use-angle=swiftshader','--enable-unsafe-swiftshader']` (software rendering, the value `tests/site.mjs` uses for its `soft` option; much slower, and not tried here for the renderers). The scripts were only run on macOS; the shell scripts need zsh or bash and the paths in them are Unix paths.

The scripts call `magick`, `ffmpeg` and `cwebp` by name, so they must be on your `PATH`.

## Set up

```
npm install
npx playwright install webkit chromium
```

`package-lock.json` pins Playwright 1.63.0 exactly; it is the only npm package the scripts need.

The test files are named `v3-…`, `v3c-…`, `v3d-…`, `v3g-…`: those letters are the project's own version tags and mean nothing for you.

Then put a copy of the finished site folder next to `build/` and `tests/`, named `site-v3g`:

```
handover-bundle/
  build/  tests/  licences/  package.json
  site-v3g/        <- your copy of the finished site
```

To keep the site folder somewhere else, set `LH_ROOT` to the folder that contains it, and `SITE` if it has another name (default `site-v3g`). The site folder must be a real folder, not a symlink: the scripts' local servers refuse a symlink that leads outside the root folder, and the checks then stop with a timeout and a 404. Use `LH_ROOT` and `SITE` instead.

## Rebuild, in order

Use absolute paths for the work folders below, because `all.sh` changes directory.

Where this text says a rebuilt file is the same as the site's file, that was byte-for-byte true on the Apple-silicon Mac used for the check, except that 3 of the 58 render files compared (`open-l-glow.webp`, `open-p-glow.webp`, `vast-l-glow.webp`) differed slightly through GPU rounding, which cannot be seen by eye. On other graphics hardware, expect small differences like that and compare by eye.

1. Textures the renderer needs. About 6 seconds.
   ```
   node build/air/bake.mjs air 0 0 /abs/work/air
   zsh build/air/air.sh /abs/work/air build/textures
   ```
   The three `.jpg` files this makes were byte-for-byte the same as `site-v3g/live/clouds.jpg`, `water.jpg` and `noise.jpg` on the machine used for the check (see the note above). The renderer reads them from `build/textures/` (the second command writes them there). You can also simply copy those three files into `build/textures/`.

2. Draw the living pictures and the walk films. This is the long step: about 33 minutes on the machine used to check this bundle (an Apple-silicon Mac with GPU rendering).
   ```
   zsh build/live/all.sh /abs/work/render
   ```
   (`all.sh rendered-folder door` skips the living layers of the `vast` and `open` views; it still draws the doorway's living layers, all four stills and both walk films.) One render runs at a time: the renderer makes a folder `build/.render-lock` while it works and removes it when it ends; if a run was killed, delete that folder by hand.

3. Turn what was drawn into site files. Point it at a fresh folder, not at your only copy of the site:
   ```
   zsh build/live/pack.sh /abs/work/render /abs/work/site walk
   ```
   This writes `live/*.webp`, `live/way-p.json`, `live/way-l.json`, `live/shore.png`, `live/walk-p.mp4`, `live/walk-l.mp4` and `img/{vast,open,door,bright}-{p,l}.webp` under `/abs/work/site`. Leave out `walk` to skip the films. Copy `clouds.jpg`, `water.jpg` and `noise.jpg` from step 1 into `/abs/work/site/live/`.

4. Note paper: `node build/paper/paper.mjs /abs/work/site/img` (writes `paper.webp` into that folder, which must exist; the result was identical to the file in the site on the machine used for the check; the in-between png goes to your system temp folder).

5. Share picture (optional). `s.mjs` draws frames of the outside scene from a camera you give by hand, and `comp.sh` puts the church's logo on one of them. The camera and logo position that made the church's current `share-1.jpg` are not included in this bundle, so that exact picture cannot be redone from here; you choose a new camera. The command is
   ```
   node build/share-card/s.mjs /abs/work/frames 2400 1260 '[{"name":"f1","P":[<x>,<y>,<z>],"yaw":<radians>,"hh":<number>,"fx":<0 to 1>,"fy":<0 to 1>,"beam":<radians>}]'
   ```
   where `P` is the camera position in the scene's own units, `yaw` is the direction it looks, in radians, `hh` is half the picture's height measured at a distance of 1 from the camera (the tangent of half the vertical angle of view; the width follows from the picture size), `fx` and `fy` say where in the picture (0 to 1 from the top left) the point `at` is placed (`at`, optional, is a point `[x,y,z]` of the scene; the default is the one written in `s.mjs`), `beam` is the beam's direction in radians, and `o` (optional) is more options for the renderer. The parts in angle brackets are numbers you choose; no real values are given, because the original ones are not in this bundle. Frames are 2400 x 1260. Then set `WORK` (the folder holding the frames, named `f<n>.png`, as an absolute path) and `LOGO` (the logo png, as an absolute path), and run `zsh build/share-card/comp.sh 1 logoX logoY logoWidth` (the logo's left and top in the 1200 x 630 picture, and its width). It writes `s1.jpg` and some working pictures (`b1.png`, `s1.png`, `t1.png`, `c1.png`, `k.png`, `q.png`) into `WORK`, overwriting files with those names.

6. Church interior: the round church seen from the middle, all the way round. It needs Blender 5.3.0 (see the tools table) and nothing else downloaded: `build/interior/assets/` holds every model, surface and picture the scene reads. Steps in the order they were run when this was checked. Run every command of step 6 from the bundle folder (the one holding `build/`), in the same shell. Set `BLENDER` to the program (a full path, or a program name your shell can find) if it is not at `/Applications/Blender.app/Contents/MacOS/Blender`; `render.sh` and the commands in 6d use that path when `BLENDER` is not set. Use a work folder of your own (`/abs/work/interior` below). Run one Blender job at a time. Paths with spaces work.

   a. The sea seen through the open arch (`assets/sea94.png`) is already in `assets/`. You only need `sea.mjs` to make it again: with `npm install` done, `LH_ROOT=<folder holding site-v3g> node build/interior/sea.mjs /abs/path/sea94.png` redraws it from the site's own scene; the result was the same picture as the included one on the machine used for the check. Skip this step if you do not need a new sea.

   b. The finished picture, in six upright strips that are joined and finished at the end. 16 minutes on the Apple-silicon Mac used:
   ```
   OUT=/abs/work/interior bash build/interior/render.sh final 4.6 150 6 .9 "w1=5.7"
   ```
   It writes `turn-final.png` (4600 x 3022) and `turn-final.json` (where each arch is in the picture) into `OUT`, and the strips into `OUT/work/`. A stopped run carries on from the strips it already has, but only strips drawn with exactly the same scale, samples, strip count, cut and extra arguments are reused; anything else is drawn again. If joining or finishing the picture fails, `render.sh` says so, prints no `DONE` and exits with a number above 0. A picture or `.json` left by an earlier run with the same name is first moved into `OUT/old-results/`, so it can never be mistaken for the new one. `TAG` must not contain `/`, `STRIPS` must be a whole number above 0 and `SCALE` a number; the script refuses anything else.

   c. Three small renders of the same room (1150 x 755, about a minute each), for the share of the light that is the sun's and the lamps':
   ```
   OUT=/abs/work/interior bash build/interior/render.sh all 1.15 100 3 .9 "w1=5.7"
   OUT=/abs/work/interior bash build/interior/render.sh nosun 1.15 100 3 .9 "w1=5.7 sun=0"
   OUT=/abs/work/interior bash build/interior/render.sh nolamps 1.15 100 3 .9 "w1=5.7 lamps=0"
   ```

   d. The floor seen straight down, with and without the sun (about 4.5 minutes each; 1600 px wide). The first line sets the program (your `BLENDER` if you set one, otherwise the default path); each Blender command is one line:
   ```
   B="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
   "$B" -b --disable-autoexec --python build/interior/church.py -- view=turn part=floor scale=1.6 spp=60 cut=.9 w1=5.7 out=/abs/work/interior/floor.png
   "$B" -b --disable-autoexec --python build/interior/church.py -- view=turn part=floor scale=1.6 spp=60 cut=.9 w1=5.7 sun=0 out=/abs/work/interior/floor-nosun.png
   ```
   The scale and samples of the floor renders behind the live `floor.webp` were not recorded; these are the values used for the check.

   e. Make the finished files in one folder (`/abs/work/interior/fin`, made by the first command). `turn-final.png` and the others are in `/abs/work/interior`. Run this from the bundle folder; the brackets run the work in the other folder and bring you back, so step f works straight after:
   ```
   BUNDLE=$PWD
   mkdir -p /abs/work/interior/fin
   (
   cd /abs/work/interior || exit 1
   magick turn-final.png -quality 62 -define webp:method=6 fin/turn.webp
   magick turn-final.png -resize 3200x -quality 62 -define webp:method=6 fin/turn-p.webp
   node "$BUNDLE/build/interior-pictures/share.mjs" turn-all.png turn-nosun.png fin/sun.webp
   node "$BUNDLE/build/interior-pictures/share.mjs" turn-all.png turn-nolamps.png fin/glow.webp
   NOSUN=floor-nosun.png node "$BUNDLE/build/interior-pictures/floor.mjs" floor.png 2.6 -13.4 turn-final.png fin 1600
   python3 "$BUNDLE/build/interior-pictures/turn-places.py" turn-final.json > fin/turn-places.js
   )
   ```
   `light.mjs turn-all.png turn-nosun.png` prints where the sun lies on the floor; `turn-places.py` already carries those numbers, so you only need it if you change the room. The quality-62 setting is the one that gave the site's own `round.webp` and `round-p.webp` byte for byte from the earlier render of the same picture.

   f. Put them in a site folder. **`bring.sh` overwrites** `img/round.webp`, `img/round-p.webp`, `img/floor.webp`, `img/sun.webp`, `img/glow.webp` and `turn.js` in the site folder you give it, so give it a copy, not your only copy (run from the bundle folder, in the same shell as step e): `bash "$BUNDLE/build/interior-pictures/bring.sh" /abs/work/interior/fin /abs/work/site`. The finished folder must hold `turn.webp`, `turn-p.webp`, `floor-tile.webp`, `sun.webp`, `glow.webp` and `turn-places.js`.

   What to expect: a redraw is not byte for byte the same as the site's picture, because the sampling noise differs. In the check, the redrawn `turn-final.png` differed from the earlier render of it by an RMSE of 3 in 100,000 of full scale, and no arch, chair, lamp or sign moved. `turn.js` came out byte for byte the same as the site's. `sun.webp` and `glow.webp` differed slightly and `floor.webp` differs in grain (the floor script adds random grain).

## Run the checks

All commands run from the bundle folder, against `site-v3g`. They print `BAD` lines for failures. Several write pictures to the folder you name or to `OUT` (default `./out`).

| Command | What it checks |
|---|---|
| `node tests/v3-tests.mjs out webkit` | every page at eight screen sizes in English and Spanish: nothing off the side, touch sizes, text contrast, order and names of arches. Optional arguments: a size such as `390x844`, a language `en` or `es`. Add `chromium` instead of `webkit` for the second browser. |
| `node tests/v3-note.mjs webkit` | the note on the floor and the sheet it opens into. |
| `node tests/v3-living.mjs out webkit 390x844` | the moving room: what moves and what stays still, and frame time. Also `1440x900`. |
| `node tests/v3-invite.mjs out webkit 390x844` | which arches brighten and when they rest. Also `1440x900`. |
| `node tests/v3-motion.mjs out webkit` | the walk, the door, turning, swiping, and the view without WebGL. |
| `node tests/v3-sub.mjs` | the site served from a sub-folder (`/v3/`): the page must make no request outside `/v3/` and none to an outside address, and no picture may be broken. (The test's own local server answers only for files inside the site folder.) |
| `GO_URL='<directions address>' node tests/v3c-go.mjs` | the "Navigate" / "Cómo llegar" button opens the directions address you give (copy it from the page). |
| `node tests/v3d-tap.mjs site-v3g webkit 390x844 direct 1` | a timing probe: the timings are not pass/fail, but it exits 1 if the page showed an error or the picture never appeared. It adds 400 ms to every request (`DELAY=ms` to change) and prints one JSON line with how long the "go" arch takes to show its picture, which files were fetched, and whether turning still works. `direct` opens straight at the church, `walk` goes through the door first; the last argument `1` = reduced motion, `0` = normal. |
| `node tests/v3g-shots.mjs`, `node tests/v3g-outreach-shots.mjs` | pictures of the "what to expect", "where we meet", "who we are" and outreach sections in two languages; exit code 1 on a page error. |

How to read the results. Each script sets its exit code: 0 when every check passed, 1 when it printed a `BAD` or `PROBLEMS` line (or, for `v3-sub`, a missing, outside or broken item). The last line each script prints:

| Script | Last line when everything passed |
|---|---|
| `v3-tests` | `all ok N of N` (a failure prints `PROBLEMS n`, and every failed check has a `BAD` line) |
| `v3c-go` | `all ok` (a failure prints `PROBLEMS n`) |
| `v3-note`, `v3-living`, `v3-invite`, `v3-motion` | `N of N`, the same number twice; failed checks print `BAD` lines. `v3-note` prints only the failures unless you set `ALL=1`. |
| `v3-sub` | `missing or outside: none | broken pictures: none` (it also prints where `hall.html` leads) |
| `v3d-tap` | one JSON line; `err` or `errors` in it, or `"tapToPicture":"NEVER"`, is a failure |
| `v3g-shots`, `v3g-outreach-shots` | `errors: none` for each size and language |

The motion checks (`v3-note` with the moving view, `v3-living`, `v3-motion`) time things on the screen, so run them on a machine that is not busy with something else; one check failed once while a render was running and passed on the same site afterwards.

## What the 3D is made with

Only what the code shows:

- The outside scene (the walk, the door): `build/r3/world.js` imports `three` (version 0.160.0, loaded from jsdelivr by `build/r3/index.html`) and builds a headland, a tower, steps, a door and palms from code, using noise functions written in the same file. It is drawn in headless Chromium through WebGL (`stills.mjs`). Each view is saved as layers (colour, sky light, low sun, distance, glow, sway) rather than one finished picture, and the website relights them live with its own WebGL2 shader code (`scene.js` in the site folder). The site does not load three.js.
- The clouds, sea-wave and noise textures: shader code in `build/air/air.js`, run in WebGL2.
- The round church inside: the site folder holds one wide picture of the church (`img/round.webp`, with a phone version) that `round.js` bends into a view with WebGL2, with a 2D canvas fallback when WebGL is missing. The picture is drawn by `build/interior/church.py` in Blender 5.3.0 (Cycles): a ring of stone arches, a floor, a sea picture outside the open arch, the furniture built from code in `kit.py`, and two Poly Haven models (a plant, a round table) and five Poly Haven surfaces, all CC0 and included in `build/interior/assets/` (list in `licences/`). The camera is a cylinder: one standing point, all the way round.
- Films: the walk films are encoded with ffmpeg (libx264).

## What is not included, and why

- The finished website (`site-v3g`): it is already in your repository.
- The generator that writes `build/r3/world.js` from earlier drafts of the scene: `world.js` is included as the finished, working file and can be edited directly. Regenerating it from the earlier parts is not possible from this bundle.
- Photographs other than the two framed ones the church interior uses, the logo, the map picture, the flyer and the other pictures in the site folder: they are in your repository; they are supplied by the church or covered by the licences in `licences/`.
- A Blender working file of the church scene itself: `church.py` builds the scene from code each time. The only `.blend` files in the bundle are the two Poly Haven models (the plant and the round table) in `build/interior/assets/`.
- Earlier versions of the site, review pictures, working notes and the scripts that made one-off proofs.
- A publishing or upload script: the site is plain static files and can be served by any static host.

## A note on `out/` and local files

Scripts that take pictures write to `out/` (or the folder you name). `build/.render-lock` appears only while a render is running. Setting up and rebuilding also create `node_modules/` (`npm install`) and `build/textures/` (step 1) inside the bundle; the folders you give the scripts as arguments are written to as described above, and the browsers Playwright downloads go to its own cache outside the bundle. Nothing else is written inside the bundle. `.gitignore` lists `node_modules/`, `out/`, `build/textures/`, `build/.render-lock` and your copy of the site (`site-v3g/`), plus common local files (`.DS_Store`, `.env*`, `__pycache__/`), so they are not committed by accident.
