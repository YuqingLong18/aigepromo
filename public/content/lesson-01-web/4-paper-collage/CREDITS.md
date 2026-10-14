# Lesson 1 · What Is AI? (第一节 什么是人工智能) · Paper collage audition: credits and notes

**Look:** textured paper background, torn cards and taped halftone photos, black and red label strips, highlighter and red-marker annotations, and 12 fps stop-motion movement.

## Reference text
- 《AI通识》(high-school edition), Chapter 1 "人工智能概述", Section 1 "什么是人工智能", book pp. 14–24 (project file `AI Literacy - zh.pdf`, PDF pages 2–12). All facts, terms and definitions in the video follow this section.

## Images (all taken from the textbook PDF)
| In video | Textbook figure | Credit / note |
|---|---|---|
| Hephaestus relief | Fig. 1.1.1 | Ancient Roman relief (public-domain artwork); scan as reproduced in the textbook. |
| Al-Jazari's robot band | Fig. 1.1.2 | Illustration from al-Jazari's *Book of Knowledge of Ingenious Mechanical Devices* (13th-century manuscript, public domain), as reproduced in the textbook. |
| John McCarthy portrait | Fig. 1.1.3 | The textbook gives no photo credit. Please confirm the rights before publishing the video outside class. |
| AlphaFold amino-acid / protein illustration | Fig. 1.1.4 (p. 22) | © Johan Jarnestad / The Royal Swedish Academy of Sciences (credited on screen, as in the textbook). |
| "Computer + intelligent behavior" cards | Fig. 1.1.4 (p. 18) | Redrawn in the video's style. |

Online image sources (Wikimedia Commons) were blocked from this environment, so no outside photos were used.

## Icons, fonts, sound, code
- Icons: Tabler Icons v3.19 (MIT License), https://tabler.io/icons
- Fonts: Oswald, Libre Franklin, Courier Prime, Noto Sans SC, Noto Serif SC (SIL Open Font License 1.1), via Google Fonts.
- Sound effects: huashu-design SFX library (MIT License, © 2026 alchaincyf), https://github.com/alchaincyf/huashu-design. No music and no voice-over.
- Animation: GSAP 3.12.5. Rendered frame by frame with headless Chromium (Playwright) and encoded with ffmpeg (H.264, 1920×1080, 30 fps, AAC audio).
- Design reference: huashu-design for motion and sound rules (pauses before key information, restrained SFX); the visual style is a genre look common in science-explainer videos, with no third-party branding.

## Accuracy decisions (where the video departs from the textbook wording)
1. **Yan Shi and Lu Ban.** The textbook says Yan Shi lived "in the same era" as Lu Ban. Yan Shi's story (《列子·汤问》) is set in the reign of King Mu of Zhou (Western Zhou, roughly the 10th century BC), while Lu Ban lived in the Spring and Autumn period (5th century BC). The video labels Yan Shi "西周 / Western Zhou" and places him first on the timeline, without "same era".
2. **ChatGPT training data ≈ 1.75 million copies of 《红楼梦》.** Kept because it is the textbook's figure, and labelled on screen "数据来源：本教材 / Figure as given in the textbook". OpenAI has not published ChatGPT's exact training-data size, so this should be treated as an estimate.
3. **2024 Nobel Prize in Chemistry.** The textbook says AlphaFold "won" the prize. The video says the work was recognized by the prize, and adds that it was shared by Demis Hassabis and John Jumper "for protein structure prediction". The other half went to David Baker for computational protein design, which the video does not mention.
4. **McCarthy's definition** is shown with his original English wording: "the science and engineering of making intelligent machines, especially intelligent computer programs".

## Content left out to stay under 5 minutes
- The textbook's "not AI" examples are al-Jazari's water-raising machine and Hero's puppet theater. The quiz uses only the puppet theater.
- The detailed "five habits" for learning AI appear on screen only as short labels.
- Most of the interdisciplinary examples (astronomy, finance, traffic, education) appear as tiles. Only AlphaFold is explained in detail.

## Timing
- 4:49 in both languages. Both versions, and all three auditions, share one timeline and the same subtitle text as the original lesson 1 video. Subtitle timing allows about 6 Chinese characters per second, or 15.5 English characters per second, plus a pause.

## Rebuilding
`source/common` holds the shared timeline (beats.js), subtitles, render pipeline and SFX; `source/paper` holds this style's page and scenes.
From `source/common`: `npm i playwright`, then `./render_one.sh paper zh paper-collage` and `./render_one.sh paper en paper-collage` (needs ffmpeg and Chromium).
