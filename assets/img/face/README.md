# Living portrait — the pictures

The hero photo turns into a living face once these pictures exist. Every expression, glance and blink is its own picture of Omar, and `assets/js/face.js` only chooses which one to show and makes the skin stretch. Until `faces.json` lists a `rest` picture, the site shows the normal photo, so nothing breaks while the set is in progress.

## 1. The base picture: `rest`

`src/rest.jpg` is Omar's base picture: a square studio portrait on a plain black background. Every other picture is an edit of this exact file.

There is no need to cut out the background or to frame anything. `tools/faces.py` removes the black background, places every picture in the square exactly the same way (set in `tools/face-frame.json`), and fades the neck out at the bottom.

## 2. Make every other picture from `src/rest.jpg`

Give `src/rest.jpg` to the image model as the **input picture**. It must be an edit, not a new generation, and always of this file, never of an earlier edit, or the face drifts a little further from the original each time. Use the same instruction each time, filling in the last line from the table:

> Edit this photo. Keep the same person, the same head position, size and angle, the same framing, lighting and curly hair, the same black background and the same square size. Do not move, turn or resize the head. Change only: **…**

Save each result with the name from the table (`closed.png`, `right.png`, …) in `src/`. "Right" and "left" below mean the right and left side **of the picture**, not of Omar.

The pictures must line up with `rest` pixel for pixel. If a picture moves the head even slightly, the face visibly jumps whenever it switches; `tools/faces.py` warns about that.

| Name | Tier | Change only |
| --- | --- | --- |
| `rest` | 1 | (the base picture, already in `src/rest.jpg`) |
| `closed` | 1 | eyes gently closed, face relaxed |
| `half` | 1 | upper eyelids halfway down, mid-blink |
| `right` | 1 | eyes looking fully toward the right edge of the picture |
| `ene` | 1 | eyes looking toward the right edge, slightly up |
| `upright` | 1 | eyes looking diagonally up and to the right |
| `nne` | 1 | eyes looking up, slightly to the right |
| `up` | 1 | eyes looking straight up |
| `nnw` | 1 | eyes looking up, slightly to the left |
| `upleft` | 1 | eyes looking diagonally up and to the left |
| `wnw` | 1 | eyes looking toward the left edge, slightly up |
| `left` | 1 | eyes looking fully toward the left edge of the picture |
| `wsw` | 1 | eyes looking toward the left edge, slightly down |
| `downleft` | 1 | eyes looking diagonally down and to the left |
| `ssw` | 1 | eyes looking down, slightly to the left |
| `down` | 1 | eyes looking straight down, upper lids lowered a little |
| `sse` | 1 | eyes looking down, slightly to the right |
| `downright` | 1 | eyes looking diagonally down and to the right |
| `ese` | 1 | eyes looking toward the right edge, slightly down |
| `shock` | 2 | eyes wide open, eyebrows up, mouth open in surprise |
| `ouch` | 2 | wincing in pain, eyes squeezed, teeth clenched |
| `scared` | 2 | frightened, eyebrows raised and pulled together, mouth stretched wide |
| `scrunch` | 2 | whole face scrunched up, nose wrinkled, eyes squeezed shut |
| `dizzy` | 2 | dazed, eyes unfocused and looking different ways, wobbly smile |
| `deadpan` | 2 | flat, unimpressed look, eyelids half down, straight mouth |
| `angry` | 2 | annoyed frown, eyebrows lowered, lips pressed together |
| `cry` | 2 | crying, tears on the cheeks, mouth turned down |
| `winkl` | 2 | the eye on the left of the picture winking, small smile |
| `winkr` | 2 | the eye on the right of the picture winking, small smile |
| `cross` | 2 | cross-eyed, both eyes looking at the tip of his nose |
| `kiss` | 2 | lips puckered as if blowing a kiss, eyes open |
| `tongue` | 2 | sticking his tongue out playfully |
| `puff` | 2 | both cheeks puffed full of air, lips closed |
| `laugh` | 2 | laughing hard, mouth open, eyes squeezed into crescents |
| `grin` | 2 | big wide grin showing teeth |
| `hearts` | 2 | cartoon heart shapes in place of the irises, smiling |
| `wind` | 2 | hair blown hard to the side by wind, eyes squinting |
| `sick` | 2 | queasy, slightly green skin, cheeks puffed, watery eyes |
| `yawn1` | 3 | start of a yawn, mouth slightly open, eyes narrowing |
| `yawn2` | 3 | yawning halfway, mouth half open, eyes half closed |
| `yawn` | 3 | full wide yawn, mouth wide open, eyes closed |
| `yawn4` | 3 | end of a yawn, mouth closing, sleepy eyes |
| `whistle1` | 3 | lips pursed to whistle, eyes looking up and to the right |
| `whistle2` | 3 | lips pursed to whistle, eyes looking up and to the left |
| `sneeze1` | 3 | about to sneeze, eyes half shut, nostrils flared, mouth open |
| `sneeze2` | 3 | mid-sneeze, eyes shut tight, face scrunched |
| `gum1` | 3 | small pink bubble-gum bubble at his lips |
| `gum2` | 3 | medium pink bubble-gum bubble at his lips |
| `gum3` | 3 | large pink bubble-gum bubble covering his mouth |
| `gumpop` | 3 | the bubble has popped, pink gum stuck on his lips, nose and chin |
| `smug` | 3 | smug half-smile, one eyebrow raised |
| `shy` | 3 | shy smile, blushing cheeks, eyes looking down |
| `raised` | 3 | eyebrows raised and tilted, eyes glossy, about to cry |
| `fish` | 3 | fish face, cheeks sucked in, lips pushed forward |
| `stars` | 3 | sparkling star shapes in his eyes, amazed open smile |
| `snore` | 3 | asleep, eyes closed, mouth slightly open |
| `pink` | 3 | hair dyed pink, neutral face looking straight ahead |
| `blue` | 3 | hair dyed blue, neutral face looking straight ahead |
| `blonde` | 3 | hair dyed blonde, neutral face looking straight ahead |

The tiers let the portrait go live in stages:

- **Tier 1** makes him alive: he wakes up, follows the cursor and blinks, and the skin stretches.
- **Tier 2** adds the reactions to hover, tap, pulling, shaking and the WhatsApp buttons.
- **Tier 3** adds the idle acts that play after 30 to 45 seconds without input.

An act only plays once all of its pictures exist, and a missing gaze direction borrows the nearest one. Any picture he does not want, such as `kiss` or `hearts`, can simply be left out.

## 3. Prepare and publish

1. Put the pictures in `assets/img/face/src/`, named exactly as in the table (PNG, JPG or WebP).
2. From the site root, run:
   ```bash
   pip install pillow rembg onnxruntime
   python tools/faces.py
   ```
   For each picture it removes the background, frames it like `rest` and checks that it lines up. It then writes `assets/img/face/<name>.webp` and updates `faces.json`. The first run downloads the background-removal model, about 180 MB.
3. Fix anything it flags, run it again, and deploy. `src/` and `tools/` are listed in `.vercelignore`, so they are not uploaded.

## Lining up the touch zones

The hover and tap zones (forehead, eyes, nose, mouth, cheeks, chin, neck, hair) are measured on Omar's `rest` picture. Open the site with `?face-debug` to paint the zones over the face. If they do not sit on his features, adjust `FRAME` and `SPOT` at the top of `assets/js/face.js`.
