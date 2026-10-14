# AIGE promo videos: latest HTML source

| Folder | Video | Language |
|---|---|---|
| A-keynote | Keynote particles, white background | English |
| B-dot | The Dot, flat gradient dot | English |
| B-dot-zh | The Dot, flat gradient dot | Chinese |
| C-blocks | Building Blocks | English |
| C-blocks-zh | Building Blocks | Chinese |

Every page loads Three.js and the Chinese font (Noto Sans SC) from `vendor/`, so keep this folder structure as it is.

## Preview

Browsers block ES modules on `file://`, so serve this folder first:

    python3 -m http.server 8000

Then open `http://localhost:8000/B-dot/?play` (or any other folder). Leave off `?play` to see the first frame only.

## Render to MP4

Requirements: Node with `playwright-core`, Chromium and ffmpeg.

    SRC=. PAGE=B-dot/ node render.mjs out 3 30
    python3 music.py B music_B.wav     # A, B or C

`render.mjs` writes video segments to `out/`. Join them and add the soundtrack with ffmpeg (`-f concat -i out/segs.txt -i music_B.wav`).
