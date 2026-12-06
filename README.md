# Omar Mahmoud Ali — Portfolio

**Live site:** https://www.omar-mahmoud.site/ (Arabic: https://www.omar-mahmoud.site/?lang=ar)

A static, no-build, bilingual (English / Arabic) portfolio. It is designed for phones first and built with plain HTML, CSS and JavaScript, plus self-hosted GSAP, ScrollTrigger and Lenis for motion.

## At a glance

| What | Where to look |
| --- | --- |
| Semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`) | `index.html` |
| Design tokens: colours, fonts, spacing and easing as CSS custom properties, with a light theme | top of `assets/css/style.css` |
| Responsive layout with Flexbox and Grid, mobile-first, breakpoints at 375, 480, 600, 900, 1000, 1180, 1200 and 1340 px | the Breakpoints block at the end of `style.css` |
| CSS animations (`@keyframes pulse`, `spin`, `shine`, `grain`, `drift`, `cue`) and transitions | `style.css` |
| Scroll and pointer animation, language and theme switching | `assets/js/main.js` |
| WebGL living portrait (GLSL shaders and a small physics simulation) | `assets/js/face.js` |
| Navigation: section links in the header on desktop with the current section underlined, a fullscreen menu on phones, a skip link for keyboards | `.header__nav` in `index.html`, the scroll spy in `main.js` |

Languages used: HTML, CSS, JavaScript, GLSL (shaders) and Python (the picture tool in `tools/`).

## Structure

```
index.html              page, SEO meta, Open Graph/Twitter, JSON-LD (Person, Organization, WebSite, ProfilePage)
404.html                branded not-found page
assets/css/style.css    design tokens → components → sections → breakpoints
assets/js/main.js       i18n, theme, menu, smooth scroll, all animations, WOW mode
assets/js/face.js       living portrait: the hero photo as a face that watches, reacts and stretches (WebGL)
assets/img/face/        living-portrait pictures, faces.json manifest, and the guide to making them (README.md)
tools/faces.py          checks and converts the living-portrait pictures, updates faces.json
assets/js/vendor/       gsap 3.12.5, ScrollTrigger 3.12.5, lenis 1.1.13 (self-hosted, no CDN dependency)
assets/img/             portrait, project image, profile photo, og-image.jpg (1200×630 social card)
assets/icons/           favicon.svg, favicon-32, apple-touch-icon, PWA icons (incl. maskable)
favicon.ico             16/32/48 multi-size icon
manifest.webmanifest    installable-app metadata
robots.txt, sitemap.xml search discovery (sitemap includes image entries)
llms.txt                plain-language summary for AI assistants / LLM crawlers
vercel.json             security headers, asset caching, UTF-8 for llms.txt
```

## Preview locally

Serve the folder (opening `index.html` from disk also works, but a server matches production):

```bash
python -m http.server 8080
```

Then open http://localhost:8080. Add `?lang=ar` to open the Arabic version directly.

## Palette

- **Deep green-black** (`--bg`) is the base.
- **Mint** (`--accent`) is for anything you can click: buttons, links, progress bars and live dots.
- **Champagne gold** (`--gold`, `--gold-grad`) is the premium layer: the italic serif accents (with a slow metallic shine), numbering, the seal badge, hairline card borders, the menu monogram and the footer signature. It nods to Egypt's pharaonic gold.
- Each colour has a light-theme variant in `[data-theme="light"]`.

## Intro

On the first visit of a session the loader (name + counter) lifts away and a small "crew" of cursors sketches the hero as a wireframe (one frame per element, measured from the real layout), then the backdrop lifts and the hero animates into the frames. Markup: `.intro` in `index.html`; styles: the Intro block in `style.css`; logic: `runIntro` / `buildIntro` in `main.js`. The crew names and status lines are in the `I18N` table (`introAgents`, `introSketch`, `introFill`, `introReady`). Later visits in the same session keep a quick counter and skip the sketch (sessionStorage `om-intro`); a "Skip intro" button jumps straight to the page, and reduced-motion visitors (system setting or the in-site toggle, localStorage `om-motion`) never see it. On fine pointers the lead cursor hands over to the site's custom cursor.

Other interaction details added in the same pass: hero letters push away from the pointer, the hero photo tilts with a moving shine (gyroscope on phones), the hover fill of buttons grows from where the pointer entered, the menu shows a preview card per link and navigates behind an accent curtain, the marquee switches to outlined type when scrolling fast, the project image reveals along a slanted edge, skill percentages count up with their bars, the journey draws a line between stations and highlights the current one, the theme icon morphs between sun and moon, and the custom cursor becomes a crosshair over the name.

## Living portrait

The hero photo can become a living face: Omar's eyes follow the cursor in 16 directions and blink, the skin stretches like dough when grabbed, and he reacts to hover, taps, pulls, shaking the cursor and the WhatsApp buttons. After 30 to 45 seconds without input he plays short idle acts. Every expression is a separate, pixel-aligned picture; `assets/js/face.js` only chooses which one to show and runs the skin physics.

It switches on by itself once `assets/img/face/faces.json` lists a `rest` picture (it does now, so the face is live with stretching only). Without it, the normal photo, tilt and shine stay exactly as they are. The full list of 59 pictures, the framing and the instructions for generating them are in `assets/img/face/README.md`. Pictures can be added in stages: missing gaze directions borrow the nearest one, a missing expression borrows the closest real picture (`STAND_IN` in `face.js`: a pull opens his eyes wide then shuts them, a poked eye closes, a tap elsewhere makes him look at the spot), and an act only plays once all of its pictures or stand-ins exist. Each expression's own picture takes over as soon as it is added.

The hero's `<img>` is the `rest` picture itself, so the page opens on Omar's still head (no WebGL or no script: it simply stays). Once the engine has drawn that same picture, and the intro zoom has finished, it takes over in exactly the same box, which makes the hand-over invisible. If nobody has moved yet he then nods off (half, then closed eyes) until the first input wakes him. A one-time hint ("Grab my face and pull", in both languages) appears the first time he wakes in a visit and goes away after 7 seconds or at the first grab. On desktop the custom cursor's ring opens over the face and closes into a grip while pulling, and the skin's physics stops computing whenever the face is at rest.

On desktop the head grows up out of the photo frame and sits in front of the badge, so the layout and name sizing don't change. Phones get 768px copies of the pictures (`<name>.m.webp`) to keep graphics memory low. Before the hand-over the engine reads back one pixel of the face it just drew; if the device failed to draw it, the still stays. If the browser later drops the WebGL context (iOS does this under memory pressure or after switching apps), the still picture returns at once and the living face comes back when the context does, so the frame is never empty. `tools/faces.py` also cleans the cut-out edges (no dark fringe on the light theme) and keeps the hero's `rest.webp?v=` link current. The photo tilt and the "Hi!" cursor label step aside while the face is live, and idle acts follow both the system's and the site's reduced-motion setting. Add `?face-debug` to the URL to see the touch zones.

## Motion

- **Intro:** a 0–100 counter, then the name rises and a curtain lifts with a curved edge. On repeat visits in the same session it is shorter.
- **Smooth scrolling:** Lenis adds inertia to mouse-wheel and trackpad scrolling. Touch keeps native scrolling, which is already smooth on phones.
- **Hero:** the name is fitted to the screen width and its letters rise in a stagger. The photo opens with a clip-path reveal, a badge rotates, and the lines drift apart as you scroll.
- **Marquee:** two crossing bands whose speed and direction follow your scroll.
- **About:** the manifesto lights up word by word as you scroll, and the divider lines draw themselves in.
- **Project:** the image opens up via clip-path, with parallax and popping tags. Two link cards below it lead to Skillifly and Learnifly.
- **Achievements:** the hackathon result beside its photo; the fact rows draw their divider lines in.
- **Skills:** sticky cards stack and recede, and the progress bars fill.
- **Journey:** on desktop it becomes a pinned horizontal scroll (mirrored in Arabic). On phones the cards stagger in.
- **Contact and footer:** a magnetic WhatsApp button, rows that fill on hover, and the giant name rises letter by letter.
- **Desktop only:** a custom cursor with labels and magnetic buttons.
- **Theme switch:** a circular reveal using the View Transitions API, where the browser supports it.

### WOW mode (✦ chip in the header, remembered per visitor)

- Explosive flash and confetti on activation.
- The hero letters scatter, snap back and keep waving.
- The accent colour cycles through green, cyan, violet, pink and gold.
- Headings and cards skew with scroll speed.
- 3D tilt on cards and photos.
- Labels get a text-scramble effect.
- Sparks wherever you tap or click.
- A glow follows your pointer (on phones it drifts around the screen).
- The marquee runs at turbo speed.

Motion is fully disabled for visitors with `prefers-reduced-motion`. Without JavaScript all content still shows.

## Mobile

- Layout is mobile-first and has been checked at 360, 375 and 390 px with no horizontal overflow.
- Photos run edge to edge on phones.
- Safe areas (notch and home indicator) are respected.
- Tap targets are at least 44 px.
- Uses `100svh` and a fullscreen menu.

## Header and navigation

Everything in the header sits in one flex row, so nothing can overlap at any width:

- Below 1000 px: logo, the controls (WOW mode, language, motion, theme) and the Menu button, which opens the fullscreen menu.
- From 1000 px: the six section links join the bar, with tighter spacing. The WOW chip shows only its icon here to make room; the full spacing and the label come back at 1180 px.
- From 1340 px: the Cairo clock appears next to the logo.

The link of the section on screen is underlined and carries `aria-current`. This is done by an `IntersectionObserver` in `main.js` whose root is squeezed to a single line at 45% of the viewport height, so one section at most can match.

## Deploy (Vercel or any static host)

Upload the folder as-is. On Vercel choose **Other**, leave the build command empty and set the output directory to `.`.

The site is served from `www.omar-mahmoud.site`; the bare domain redirects there, so every absolute URL in the project uses the `www` form. If the domain changes, update it in these files:

- `index.html`: canonical, og/twitter URLs and JSON-LD
- `sitemap.xml`
- `robots.txt`
- `llms.txt`

## Editing content

- English copy lives in `index.html`.
- Both languages live in the `I18N` object at the top of `assets/js/main.js`. Keep the keys in sync.
- Update `<lastmod>` in `sitemap.xml` and `dateModified` in the JSON-LD whenever content changes.
