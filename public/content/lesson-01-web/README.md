# Lesson 1 web versions

Upload this whole folder to any static web host (GitHub Pages, Netlify, a school server). Open `index.html` for the list of versions.

Each version is the same HTML page that was used to render its MP4, plus `player.js`, which fits the 1920x1080 stage to the window, plays the soundtrack and drives the animation from it.

| Version | Page |
|---|---|
| Original black and gold | `1-original-black-gold/index.html` |
| Minimal math | `2-minimal-math/math/index.html` |
| Flat vector | `3-flat-vector/flat/index.html` |
| Paper collage | `4-paper-collage/paper/index.html` |
| Minimal math, voiced (chosen) | `5-voiced-minimal-math/math/index.html` |

Add `?lang=en` for the English subtitles and audio; the default is Chinese.

- Soundtracks (`audio/zh.mp3`, `audio/en.mp3`) were taken from each version's MP4 (re-encoded as MP3 so every browser can play them), so sound effects, music and voice match the videos exactly.
- Keep the folder structure: pages load `../common/...`, `../player.js` and `../audio/...` by relative path.
- Browsers may block some files when a page is opened straight from disk (`file://`). For a local preview, run `python3 -m http.server` in this folder and open http://localhost:8000.
- Image credits and open rights questions are in each version's `CREDITS.md`.
- To embed one version in another page: `<iframe src="5-voiced-minimal-math/math/index.html" style="width:100%;aspect-ratio:16/9;border:0" allowfullscreen></iframe>`.
