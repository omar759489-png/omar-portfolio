/* ==========================================================================
   Living portrait — the hero photo becomes a face that watches, blinks,
   reacts and stretches like dough.

   Every expression, gaze and blink is a separately generated picture of the
   same face, pixel-aligned; this file only decides which one to show and
   makes the skin move on a soft WebGL sheet. Nothing is faked with code.

   It switches itself on only when assets/img/face/faces.json lists a "rest"
   picture. Until then the site keeps the normal hero photo. Each picture that
   is added starts working on its own: missing gaze directions borrow the
   nearest one, and an act only plays when all of its pictures exist.
   See assets/img/face/README.md for the picture list and tools/faces.py.

   Hard rules (each was a real bug):
   - Only ONE picture is ever on screen; changes are a crossfade of 70ms at most.
   - The sheet never folds: every frame each row and column is put back in order.
   - Physics runs at a fixed 1/240s step whatever the frame rate.
   - Self-playing acts start only after 30–45s with no input, and any input ends them.
   ========================================================================== */
(() => {
  'use strict';

  const DIR = 'assets/img/face/';
  const figure = document.querySelector('.hero__photo');
  const clip = figure && figure.querySelector('.hero__photo-clip');
  if (!clip || !window.WebGLRenderingContext || !window.fetch) return;
  const root = document.documentElement;
  const debug = /[?&]face-debug\b/.test(location.search);

  // Where the face sits in the square pictures (fractions of the picture's width and height).
  // The pictures should be framed to match; if they are not, adjust these and check with ?face-debug.
  const FRAME = {
    cx: .5, cy: .53, rx: .205, ry: .255,    // the face oval, hairline to chin; outside it is hair (or neck)
    hairBelow: .29,                         // everything above this line is hair
    neckBelow: .74,                         // outside the oval and below this line is the neck
    browTo: .405,                           // forehead and brows from the hairline down to here
    eyeY: .45, eyeH: .045, eyeL: [.355, .47], eyeR: [.555, .675],
    noseX: .5, noseW: .065, noseTo: .545,
    mouthX: .487, mouthW: .095, mouthTo: .655, // below the mouth is chin, the rest is cheek
  };
  const SPOT = { nose: [.5, .515], brow: [.5, .37], cheekR: [.638, .57], cheekL: [.362, .57], mouth: [.491, .597] };

  fetch(DIR + 'faces.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => { if (m && Array.isArray(m.pictures) && m.pictures.includes('rest')) start(m); })
    .catch(() => { /* no pictures yet: keep the photo */ });

  function start(manifest) {
    const ext = manifest.ext || 'webp';
    const ver = manifest.v ? '?v=' + encodeURIComponent(manifest.v) : '';
    const available = manifest.pictures;
    // phones get 768px pictures: a third of the graphics memory, which is what iOS runs out of first
    const small = Math.min(innerWidth, innerHeight) < 760 && manifest.small;
    const url = (name) => DIR + name + (small ? '.m' : '') + '.' + ext + ver;
    const still = clip.querySelector('img'); // the still head the page shows first (index.html)
    const hint = figure.querySelector('.face-hint');

    // ---- markup: a square stage centred in the photo frame ----
    const wrap = document.createElement('div');
    wrap.className = 'face';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<canvas class="face__gl"></canvas><div class="face__props">' +
      '<svg class="face__fly" viewBox="0 0 32 32"><path class="wing" d="M15 15C12 9.500 4.500 8.500 2 13c2.500 4.500 10 4.500 13 2z"/><path class="wing r" d="M17 15c3-5.500 10.500-6.500 13-2-2.500 4.500-10 4.500-13 2z"/><ellipse cx="16" cy="19.500" rx="4" ry="6.500"/><circle cx="16" cy="11.500" r="3.300"/></svg>' +
      '<svg class="face__hand" viewBox="0 0 32 32"><path class="open" d="M10.500 16.500V8.200a1.800 1.800 0 0 1 3.600 0V14v-8a1.800 1.800 0 0 1 3.600 0V14 7a1.800 1.800 0 0 1 3.600 0v8-5a1.800 1.800 0 0 1 3.600 0v10.500c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-3.500-5.600c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.600 1z"/><path class="grab" d="M10.500 17v-3.300a1.800 1.800 0 0 1 3.600 0V14v-1.800a1.800 1.800 0 0 1 3.600 0V14v-1.300a1.800 1.800 0 0 1 3.600 0V14v-.3a1.800 1.800 0 0 1 3.600 0v6.800c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-2.300-3.700c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.700 1z"/></svg>' +
      '</div>';
    const canvas = wrap.querySelector('.face__gl');
    const fly = wrap.querySelector('.face__fly'), hand = wrap.querySelector('.face__hand');

    // no antialias: the face's outline is smooth from its own alpha, and MSAA would cost phones a lot of memory
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    figure.appendChild(wrap); // beside the frame, not inside it, so on desktop the head can sit in front of the badge

    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('reduce-motion');
    // The site's custom cursor hides the native one; only set a native cursor when it is not in use.
    const setCursor = (c) => {
      root.classList.toggle('face-grab', c === 'grab'); root.classList.toggle('face-grabbing', c === 'grabbing');
      if (!root.classList.contains('has-cursor')) wrap.style.cursor = c;
    };
    const setGrip = () => setCursor('grabbing');

    // sixteen gaze directions plus half and closed lids: each is a whole picture, swapped like any other face
    const RING = ['e', 'ene', 'ne', 'nne', 'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw', 's', 'sse', 'se', 'ese'];
    const EYEFILE = { e: 'right', ene: 'ene', ne: 'upright', nne: 'nne', n: 'up', nnw: 'nnw', nw: 'upleft', wnw: 'wnw', w: 'left', wsw: 'wsw', sw: 'downleft', ssw: 'ssw', s: 'down', sse: 'sse', se: 'downright', ese: 'ese' };
    const HAIRS = ['pink', 'blue', 'blonde'];

    const OVER = 1.7, N = 72, M = N + 1, SPAN = OVER / N, ORIGIN = .5 - OVER / 2;
    const WOBBLE = 2.3 * 2 * Math.PI, REACH = .085 / SPAN, C = REACH * WOBBLE, GAMMA = 2 * .14 * WOBBLE, NU = .2 * C;

    const VS = `attribute vec2 a, d; attribute float s; varying vec2 vUv; varying float vS;
      uniform vec2 lean; uniform float overS;
      void main(){ vUv = a; vS = s; vec2 p = a + d + lean; gl_Position = vec4(vec2(p.x-.5, .5-p.y)*2./overS, 0., 1.); }`;
    const FS = `precision highp float; varying vec2 vUv; varying float vS;
      uniform sampler2D faceA, faceB;
      uniform float fade;
      void main(){
        if(vUv.x<0.||vUv.y<0.||vUv.x>1.||vUv.y>1.){ gl_FragColor = vec4(0.); return; }
        vec4 c = mix(texture2D(faceA,vUv), texture2D(faceB,vUv), fade);
        if(c.a<.004){ gl_FragColor = vec4(0.); return; }
        gl_FragColor = vec4(c.rgb*vS, c.a);
      }`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    let U = {}, dynBuf = null;

    // ---- the sheet: a damped wave equation on the displacement of each node ----
    const count = M * M, ux = new Float32Array(count), uy = new Float32Array(count), vx = new Float32Array(count), vy = new Float32Array(count);
    const rest = new Float32Array(count * 2), dyn = new Float32Array(count * 3);
    const sx = new Float32Array(count), sy = new Float32Array(count);
    for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { rest[k++] = ORIGIN + i * SPAN; rest[k++] = ORIGIN + j * SPAN; }
    const idx = new Uint16Array(N * N * 6);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
    function initGL() {
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      U = {};
      for (const n of ['overS', 'lean', 'faceA', 'faceB', 'fade']) U[n] = gl.getUniformLocation(pr, n);
      gl.uniform1f(U.overS, OVER);
      gl.uniform1i(U.faceA, 0); gl.uniform1i(U.faceB, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
      const aa = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aa); gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);
      dynBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
      const ad = gl.getAttribLocation(pr, 'd'), as = gl.getAttribLocation(pr, 's');
      gl.enableVertexAttribArray(ad); gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
      gl.enableVertexAttribArray(as); gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      for (const n in imgs) upload(n, imgs[n]); // after a lost context: the pictures go back up from memory
    }

    // a handful of skin: nodes near the point follow the hand, fully at the centre
    let brush = null;
    function takeHold(u, v, radius = .22) {
      const list = [];
      for (let k = 0; k < count; k++) {
        const dx = rest[k * 2] + ux[k] - u, dy = rest[k * 2 + 1] + uy[k] - v, w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        if (w > .02) list.push([k, w, ux[k], uy[k]]);
      }
      brush = { u, v, list, px: 0, py: 0 };
      asleep = false;
    }
    // The sheet must never fold over itself: overlapping triangles draw as a comb of cuts.
    // Every frame each row and column is forced back into order with a minimum gap.
    const GAP = SPAN * .34, lineA = new Float32Array(M), lineB = new Float32Array(M), lineP = new Float32Array(M);
    function order(start, stride, field, base) {
      for (let i = 0; i < M; i++) { const k = start + i * stride; lineP[i] = base[k] + field[k]; }
      lineA[0] = lineP[0]; for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
      lineB[N] = lineP[N]; for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
      for (let i = 0; i < M; i++) { const k = start + i * stride; field[k] = (lineA[i] + lineB[i]) / 2 - base[k]; }
    }
    const restX = new Float32Array(count), restY = new Float32Array(count);
    for (let k = 0; k < count; k++) { restX[k] = rest[k * 2]; restY[k] = rest[k * 2 + 1]; }
    function untangle() {
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
        for (let i = 0; i < M; i++) order(i, M, sy, restY);
      }
    }

    const H = 1 / 240; let simLeft = 0;
    function step(dt) {
      const c2 = C * C, wo2 = WOBBLE * WOBBLE;
      for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) {
        const k = j * M + i, l = k - 1, r = k + 1, t = k - M, b = k + M;
        const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k], ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
        const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k], lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
        vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
        vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
      }
      if (brush) for (const [k, w, u0, v0] of brush.list) {
        const K = 3000 * w, D = 90 * w;
        vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
        vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
      }
      for (let k = 0; k < count; k++) { ux[k] += vx[k] * dt; uy[k] += vy[k] * dt; }
    }
    // a shove from nowhere: sneezes, jolts, a fly landing
    let asleep = false; // the skin is at rest: the physics is skipped until something touches it
    function poke(u, v, dx, dy, radius = .09) {
      asleep = false;
      for (let k = 0; k < count; k++) {
        const ax = rest[k * 2] - u, ay = rest[k * 2 + 1] - v, w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
        vx[k] += dx * w; vy[k] += dy * w;
      }
    }

    // ---- pictures ----
    const tex = {}, imgs = {};
    const has = (n) => !!tex[n];
    const param = () => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
    const load = (name) => new Promise((res) => {
      if (name === 'rest' && still && /face\/rest\./.test(still.currentSrc || still.src)) {
        if (still.complete && still.naturalWidth) return res(still);
        still.addEventListener('load', () => res(still), { once: true }); still.addEventListener('error', () => res(null), { once: true });
        return;
      }
      const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = url(name);
    });
    function upload(name, img) { imgs[name] = img; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); param(); tex[name] = t; }

    let alphaMap = null;
    function hitMap(img) {
      const a = document.createElement('canvas'); a.width = a.height = 128;
      const ac = a.getContext('2d', { willReadFrequently: true }); ac.drawImage(img, 0, 0, 128, 128);
      alphaMap = ac.getImageData(0, 0, 128, 128).data;
    }

    // ---- what he does ----
    // [picture or eye cell, crossfade ms, hold ms, extras]
    const ACTS = {
      yawn: [['yawn1', 140, 240], ['yawn2', 140, 200], ['yawn', 170, 900], ['yawn2', 150, 130], ['yawn4', 180, 700]],
      whistle: [['whistle1', 150, 700], ['whistle2', 100, 700], ['whistle1', 100, 620], ['whistle2', 100, 620]],
      shifty: [['eye:w', 60, 520], ['eye:e', 60, 600], ['eye:w', 60, 400], ['eye:rest', 60, 260]],
      roll: [['eye:w', 70, 200], ['eye:wnw', 50, 55], ['eye:nw', 50, 55], ['eye:nnw', 50, 60], ['eye:n', 50, 140], ['eye:nne', 50, 60], ['eye:ne', 50, 55], ['eye:ene', 50, 55], ['eye:e', 50, 240], ['eye:rest', 90, 200], ['deadpan', 120, 700]],
      sneeze: [['sneeze1', 130, 380], ['half', 90, 120], ['sneeze1', 90, 560], ['sneeze2', 50, 300, { jolt: [.5, .6, 0, 1.5, .34], lean: [0, .03] }], ['dizzy', 110, 620], ['shy', 140, 650]],
      gum: [['gum1', 130, 800], ['gum2', 180, 460], ['gum3', 200, 760], ['gumpop', 40, 1300, { jolt: [.5, .63, 0, -1.1, .3] }], ['deadpan', 200, 700], ['laugh', 130, 700]],
      doze: [['half', 450, 700, { lean: [.006, .006] }], ['closed', 320, 500, { lean: [.012, .012] }], ['half', 200, 340], ['closed', 400, 1100, { lean: [.02, .02] }], ['snore', 260, 3400, { lean: [.03, .03] }], ['shock', 50, 650, { jolt: [.5, .5, 0, -.9, .3] }]],
      flirt: [['smug', 130, 520], ['winkr', 80, 420], ['kiss', 120, 560], ['hearts', 120, 900], ['shy', 160, 620]],
      cheeky: [['winkl', 90, 340], ['tongue', 110, 900], ['grin', 120, 620]],
      cross: [['cross', 140, 800], ['fish', 130, 800], ['puff', 120, 700, { jolt: [.5, .6, 0, -.25, .3] }], ['laugh', 90, 800]],
      sad: [['raised', 140, 500], ['cry', 240, 1500], ['shy', 200, 520]],
      wow: [['stars', 130, 1000], ['grin', 140, 640]],
      fly: 'fly', tug: 'tug', hair: 'hair',
    };
    const ROTATION = ['yawn', 'shifty', 'gum', 'fly', 'flirt', 'roll', 'sneeze', 'hair', 'tug', 'cross', 'whistle', 'doze', 'cheeky', 'wow', 'sad'];
    const ACT_NEEDS = { fly: ['cross', 'whistle1', 'deadpan', 'whistle2', 'smug'], tug: ['shock', 'ouch', 'dizzy', 'angry'] };
    // Until an expression's own picture exists, it borrows the closest real picture that does:
    // still one whole picture on screen, never a patch. Its own picture takes over as soon as it is added.
    const STAND_IN = {
      shock: 'up', ouch: 'closed', scared: 'closed', scrunch: 'closed', wind: 'closed', snore: 'closed',
      dizzy: 'half', deadpan: 'half', smug: 'half', sick: 'half',
      angry: 'down', cry: 'down', cross: 'down',
      whistle1: 'upright', whistle2: 'upleft',
    };
    const face = (n) => (has(n) || !STAND_IN[n] || !has(STAND_IN[n]) ? n : STAND_IN[n]);
    // an act plays only when every picture it shows exists (or has a stand-in), so a half-finished set never shows a gap
    function canPlay(name) {
      const a = ACTS[name];
      if (a === 'hair') return HAIRS.some(has);
      if (ACT_NEEDS[a]) return ACT_NEEDS[a].every((n) => has(face(n)));
      return a.every(([s]) => s.startsWith('eye:') || has(face(s)));
    }
    // taps without their own picture: he looks at the spot that was touched, and shuts the eye that was poked
    const TAP_STAND_IN = { brow: 'up', eyeL: 'closed', eyeR: 'closed', nose: 'down', mouth: 'down', chin: 'down', neck: 'down' };
    // what each part of him answers to
    const ZONES = {
      hover: { eyeL: 'winkl', eyeR: 'winkr', nose: 'cross', mouth: 'kiss' },
      tap: { brow: 'angry', eyeL: 'ouch', eyeR: 'ouch', nose: 'act:sneeze', mouth: 'tongue', cheek: 'puff', chin: 'laugh', neck: 'laugh' }, // a tap on the neck tickles
    };
    const zoneAt = (u, v) => {
      const F = FRAME, a = (u - F.cx) / F.rx, b = (v - F.cy) / F.ry;
      if (a * a + b * b > 1 || v < F.hairBelow) return v > F.neckBelow ? 'neck' : 'hair';
      if (v < F.browTo) return 'brow';
      if (Math.abs(v - F.eyeY) < F.eyeH && u > F.eyeL[0] && u < F.eyeL[1]) return 'eyeL';
      if (Math.abs(v - F.eyeY) < F.eyeH && u > F.eyeR[0] && u < F.eyeR[1]) return 'eyeR';
      if (Math.abs(u - F.noseX) < F.noseW && v < F.noseTo) return 'nose';
      if (v > F.noseTo && v < F.mouthTo && Math.abs(u - F.mouthX) < F.mouthW) return 'mouth';
      return v > F.mouthTo ? 'chin' : 'cheek';
    };

    // state
    let ready = false, tStart = 0, last = performance.now();
    let pu = .5, pv = .5, onHead = false, zone = null, zoneSince = 0;
    let lastInput = -1e9, awake = false, pressed = false, downAt = 0, downU = 0, downV = 0, lastX = 0, lastY = 0, speed = 0, shake = 0;
    let moodFace = null, moodUntil = 0, pulls = [], lookAt = null;
    let act = null, actI = 0, actT = 0, rotation = [], nextIdle = 30000;
    let faceA = 'rest', faceB = 'rest', fadeT = 0, fadeMs = 1;
    let logical = 'rest', logicalMs = 70, eyeNow = 'rest', eyeNowMs = 40;
    let nextBlink = 0, blinkStep = -1, blinkT = 0;
    let leanX = 0, leanY = 0, lvX = 0, lvY = 0, wantLean = [0, 0];
    let wantEyes = null, handHeld = false, handGrip = false;
    let hairI = -1; // -1 is his own hair, then each colour that exists, in turn
    try { const h = sessionStorage.getItem('om-face-hair'); if (h != null) hairI = +h; } catch (e) { /* private mode */ }

    // a gaze direction without its own picture borrows the nearest one that exists
    const fileOf = (cell) => {
      if (cell === 'rest' || cell === 'half' || cell === 'closed') return cell;
      const i = RING.indexOf(cell);
      for (const d of [0, 1, -1, 2, -2]) { const f = EYEFILE[RING[(i + d + 16) % 16]]; if (has(f)) return f; }
      if (cell === 'nw' && has('wnw')) return 'wnw';
      return 'rest';
    };
    const setFace = (n, ms) => { logical = n; logicalMs = ms; };
    const setEye = (cell, ms) => { if (has(fileOf(cell))) { eyeNow = cell; eyeNowMs = ms; } };
    // one picture on screen at a time, always
    function show(n, ms, now) {
      if (!tex[n] || n === faceB) return;
      faceA = (now - fadeT) / fadeMs > .5 ? faceB : faceA; faceB = n; fadeT = now; fadeMs = Math.min(70, Math.max(1, ms));
    }
    const hairs = () => HAIRS.filter(has);
    function compose(now) {
      const hs = hairs();
      if (logical !== 'rest') show(logical, logicalMs, now);
      else if (hairI >= 0 && hs[hairI]) show(hs[hairI], 70, now); // the colour pictures face front, so the eyes rest
      else show(fileOf(eyeNow), eyeNowMs, now);
    }
    const ringFor = (dx, dy) => RING[Math.round(((Math.atan2(-dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 8)) % 16];

    function startAct(name, now) {
      endAct();
      const a = ACTS[name];
      if (a === 'fly') act = flyAct(); else if (a === 'tug') act = tugAct(); else if (a === 'hair') act = hairAct(); else act = a;
      actI = -1; actT = now; advance(now);
    }
    function endAct() {
      act = null; fly.style.opacity = 0; hand.style.opacity = 0; lookAt = null; wantEyes = null; wantLean = [0, 0];
      if (handHeld) { handHeld = false; brush = null; }
      handGrip = false;
    }
    function advance(now) {
      actI++;
      if (!act || actI >= act.length) { endAct(); return; }
      const [pic, fade, , x] = act[actI]; actT = now;
      if (pic.startsWith('eye:')) { setFace('rest', fade); setEye(pic.slice(4), fade); wantEyes = pic.slice(4); }
      else if (pic === 'half' || pic === 'closed') { setFace('rest', fade); setEye(pic, fade); wantEyes = pic; }
      else { wantEyes = null; setFace(face(pic), fade); }
      if (x) {
        if (x.jolt) poke(...x.jolt);
        wantLean = x.lean || [0, 0];
        if (x.call) x.call(now);
      } else wantLean = [0, 0];
    }
    let handFrom = [1.4, .9], handTo = [1.4, .9], flyFrom = [1.4, 0], flyTo = [1.4, 0], moveT = 0, moveMs = 1, flyPos = [1.4, 0];
    const place = (el, u, v) => { el.style.left = ((u - .5) * 100 + 50) + '%'; el.style.top = ((v - .5) * 100 + 50) + '%'; };
    const moveHand = (u, v, ms) => (now) => { handFrom = handTo; handTo = [u, v]; moveT = now; moveMs = ms; };
    const moveFly = (u, v, ms) => (now) => { flyFrom = flyTo; flyTo = [u, v]; moveT = now; moveMs = ms; };

    function flyAct() {
      flyFrom = flyTo = [1.35, .02]; fly.style.opacity = 1; lookAt = () => flyPos;
      const hop = (u, v, ms) => ['rest', 40, ms, { call: moveFly(u, v, ms * .9) }];
      return [hop(.92, .2, 620), hop(.1, .32, 680), hop(.9, .66, 640), hop(.16, .62, 600), hop(...SPOT.nose, 520),
        ['cross', 110, 950, { jolt: [...SPOT.nose, 0, .28, .05] }],
        ['whistle1', 90, 340, { call: moveFly(.5, .3, 280) }], ['deadpan', 110, 480, { call: moveFly(...SPOT.nose, 320) }],
        ['cross', 90, 560, { jolt: [...SPOT.nose, 0, .28, .05] }],
        ['whistle2', 90, 620, { call: moveFly(1.5, -.35, 600) }], ['smug', 120, 600]];
    }
    function tugAct() {
      handFrom = handTo = [1.3, .86]; hand.style.opacity = 1; hand.classList.remove('shut');
      const g = (u, v, ms, face, grip) => [face, 90, ms, { call: (now) => { moveHand(u, v, ms * .8)(now); handGrip = grip; } }];
      return [g(...SPOT.cheekR, 760, 'eye:se', false), g(...SPOT.cheekR, 240, 'shock', 'on'),
        g(.95, .5, 620, 'ouch', 'pull'), g(.86, .56, 240, 'ouch', 'pull'), g(.98, .48, 240, 'ouch', 'pull'), g(.9, .52, 260, 'ouch', 'pull'),
        g(1.4, .22, 1000, 'dizzy', 'off'), ['angry', 120, 620]];
    }
    function hairAct() { return [...hairs().map((h) => [h, 70, 900]), ['rest', 70, 200]]; }

    // ---- input ----
    const toUv = (x, y) => { const r = canvas.getBoundingClientRect(); return [((x - r.left) / r.width - .5) * OVER + .5, ((y - r.top) / r.height - .5) * OVER + .5]; };
    const solid = (u, v) => alphaMap && u >= 0 && v >= 0 && u < 1 && v < 1 && alphaMap[((v * 128 | 0) * 128 + (u * 128 | 0)) * 4 + 3] > 40;
    function wake(now) {
      lastInput = now;
      if (!awake) { awake = true; nextBlink = now + 1600; setEye('half', 90); setTimeout(() => awake && setEye('rest', 100), 110); }
      nextIdle = 30000 + Math.random() * 15000;
    }

    addEventListener('pointermove', (e) => {
      if (!ready) return;
      const now = performance.now();
      const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
      [pu, pv] = toUv(e.clientX, e.clientY);
      speed += Math.hypot(dx, dy) * .004;
      wake(now);
      if (act === ACTS.doze) { if (actI < act.length - 1) { actI = act.length - 2; advance(now); } } // jolted awake
      else if (act && !pressed) endAct();
      onHead = solid(pu, pv);
      const z = onHead ? zoneAt(pu, pv) : null;
      if (z !== zone) { zone = z; zoneSince = now; }
      setCursor(pressed ? 'grabbing' : onHead ? 'grab' : '');
      // a cursor on the skin rubs it along
      if (onHead && !pressed) poke(pu, pv, dx * .00035, dy * .00035, .07);
      if (pressed && brush) {
        let px = pu - brush.u, py = pv - brush.v; const L = Math.hypot(px, py), lim = .24;
        if (L > 0) { const k = lim * (1 - Math.exp(-L / lim)) / L; px *= k; py *= k; }
        brush.px = px; brush.py = py;
      }
    }, { passive: true });
    wrap.addEventListener('pointerdown', (e) => {
      if (!ready) return;
      const now = performance.now(), [u, v] = toUv(e.clientX, e.clientY);
      if (!solid(u, v)) return;
      hintDone(); setGrip();
      wake(now); endAct(); pressed = true; downAt = now; downU = u; downV = v; takeHold(u, v);
      moodFace = null; wrap.setPointerCapture(e.pointerId); e.preventDefault();
    });
    function release() {
      if (!pressed) return;
      const now = performance.now(), L = brush ? Math.hypot(brush.px, brush.py) : 0, z = zoneAt(downU, downV), held = now - downAt;
      pressed = false; brush = null; setCursor(onHead ? 'grab' : '');
      pulls = pulls.filter((t) => now - t < 14000);
      if (L < .03 && held < 380) { // a tap
        if (z === 'hair') {
          const n = hairs().length;
          if (n) { hairI = hairI + 1 >= n ? -1 : hairI + 1; try { sessionStorage.setItem('om-face-hair', hairI); } catch (e) { /* private mode */ } }
        } else {
          const r = ZONES.tap[z];
          let pic = null;
          if (r.startsWith('act:')) { if (canPlay(r.slice(4))) startAct(r.slice(4), now); else pic = TAP_STAND_IN[z]; }
          else pic = has(r) ? r : z === 'cheek' ? (downU < .5 ? 'downleft' : 'downright') : TAP_STAND_IN[z];
          if (pic) { moodFace = pic; moodUntil = now + 1100; }
          poke(downU, downV, 0, .5, .06);
        }
        return;
      }
      pulls.push(now);
      const n = pulls.length;
      moodFace = n >= 8 ? 'cry' : n >= 5 ? 'angry' : L > .22 ? 'dizzy' : L > .1 ? 'scrunch' : 'deadpan';
      moodUntil = now + (n >= 5 ? 2600 : 700 + L * 2800);
    }
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    document.addEventListener('pointerleave', () => { zone = null; });
    // the WhatsApp buttons: heart eyes on the way in, a grin on the way out
    document.querySelectorAll('[data-face-love]').forEach((b) => {
      b.addEventListener('pointerenter', () => { moodFace = 'hearts'; moodUntil = performance.now() + 1e7; });
      b.addEventListener('pointerleave', () => { moodFace = 'grin'; moodUntil = performance.now() + 700; });
    });
    let lastScroll = scrollY, scrollUntil = 0;
    addEventListener('scroll', () => {
      if (!ready) return;
      const n = performance.now();
      if (Math.abs(scrollY - lastScroll) > 2) { scrollUntil = n + 500; lastScroll = scrollY; }
      wake(n);
    }, { passive: true });

    let lost = false;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); // lets the browser give the context back later
      lost = true; living = false; checks = 0;
      figure.classList.remove('is-living'); // the still picture shows again at once: the frame is never empty
    });
    canvas.addEventListener('webglcontextrestored', () => { initGL(); lost = false; });

    let visible = true;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
    new ResizeObserver(() => {
      const r = Math.min(devicePixelRatio || 1, 2), b = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(b.width * r)); canvas.height = Math.max(1, Math.round(b.height * r));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }).observe(canvas);

    // ---- frame ----
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.04, (now - last) / 1000); last = now;
      if (!ready || !visible || lost) return;
      if (living && gl.isContextLost()) { living = false; figure.classList.remove('is-living'); return; }
      const f = (r) => 1 - Math.exp(-dt * r);

      speed *= Math.exp(-dt * 6); shake += ((speed > 1.5 ? 1 : 0) - shake) * f(speed > 1.5 ? 1.2 : .9);

      // acts when the page goes quiet
      if (act) { if (now - actT > act[actI][2]) advance(now); }
      else if (!reduced() && !pressed && tStart && now - Math.max(lastInput, tStart) > nextIdle) {
        if (!rotation.length) rotation = ROTATION.filter(canPlay);
        if (rotation.length) startAct(rotation.shift(), now);
        lastInput = now; nextIdle = 30000 + Math.random() * 15000;
        if (!awake) wake(now);
      }

      // moving props
      const mk = Math.min(1, (now - moveT) / moveMs), me = mk * mk * (3 - 2 * mk), buzz = mk >= 1 ? .15 : 1;
      flyPos = [flyFrom[0] + (flyTo[0] - flyFrom[0]) * me + Math.sin(now * .02) * .012 * buzz, flyFrom[1] + (flyTo[1] - flyFrom[1]) * me + Math.cos(now * .027) * .012 * buzz];
      place(fly, flyPos[0], flyPos[1]);
      const hp = [handFrom[0] + (handTo[0] - handFrom[0]) * me, handFrom[1] + (handTo[1] - handFrom[1]) * me];
      place(hand, hp[0], hp[1]);
      if (handGrip === 'on' && !handHeld) { takeHold(hp[0], hp[1], .22); handHeld = true; hand.classList.add('shut'); handGrip = 'pull'; }
      if (handHeld && brush) { brush.px = hp[0] - brush.u; brush.py = hp[1] - brush.v; }
      if (handGrip === 'off' && handHeld) { handHeld = false; brush = null; hand.classList.remove('shut'); handGrip = false; }

      // which picture
      let want = 'rest';
      const pull = brush ? Math.hypot(brush.px, brush.py) : 0;
      if (act) want = null;
      else if (pressed) want = pull > .24 ? 'scared' : pull > .1 ? 'ouch' : pull > .02 || zoneAt(downU, downV) !== 'hair' ? 'shock' : 'rest';
      else if (moodFace && now < moodUntil) want = moodFace;
      else if (shake > .55) want = shake > .92 ? 'sick' : 'wind';
      else if (zone && now - zoneSince > 80 && ZONES.hover[zone]) want = ZONES.hover[zone];
      if (want && want !== 'rest') want = face(want);
      if (want && want !== 'rest' && !has(want)) want = 'rest'; // a reaction with no picture at all keeps the eyes alive
      if (want) setFace(want, want === 'rest' ? 110 : 90);

      // eyes: only over the resting face, and they go shut when he is left alone
      if (logical === 'rest') {
        if (wantEyes) setEye(wantEyes, 60);
        else if (!awake) setEye(now < sleepAt ? 'rest' : now < sleepAt + 380 ? 'half' : 'closed', 120); // he nods off, gently
        else if (blinkStep >= 0) {
          const s = (now - blinkT) / 62 | 0;
          if (s !== blinkStep) { blinkStep = s; if (s === 0) setEye('half', 20); else if (s === 1) setEye('closed', 20); else if (s === 2) setEye('half', 20); else blinkStep = -1; }
        } else {
          let target;
          if (lookAt) { const p = lookAt(); target = [p[0] - .5, p[1] - .46]; }
          else if (now < scrollUntil) target = [0, 1];
          else target = [pu - .5, pv - .46];
          setEye(Math.hypot(target[0], target[1]) < .13 ? 'rest' : ringFor(target[0], target[1]), 50);
          if (now > nextBlink) { blinkStep = 0; blinkT = now; setEye('half', 20); nextBlink = now + 2200 + Math.random() * 3400; }
        }
      }

      compose(now);

      // the head leans toward the pull, the cursor, and whatever the act asks
      const tx = (pressed || handHeld ? (brush ? brush.px * .16 : 0) : awake ? (pu - .5) * .012 : 0) + wantLean[0] + Math.sin(now * .0009) * .0015;
      const ty = (pressed || handHeld ? (brush ? brush.py * .16 : 0) : awake ? (pv - .46) * .008 : 0) + wantLean[1] + Math.sin(now * .0013) * .0022;
      lvX += ((tx - leanX) * 70 - lvX * 8) * dt; lvY += ((ty - leanY) * 70 - lvY * 8) * dt;
      leanX += lvX * dt; leanY += lvY * dt;

      // skin (skipped entirely while it is at rest)
      if (asleep && !brush) simLeft = 0;
      else {
      simLeft += dt;
      let steps = 0;
      while (simLeft >= H && steps < 9) { step(H); simLeft -= H; steps++; }
      if (steps === 9) simLeft = 0;
      if (!brush) {
        let m = 0;
        for (let k = 0; k < count; k++) m = Math.max(m, Math.abs(ux[k]), Math.abs(uy[k]), Math.abs(vx[k]) * .01, Math.abs(vy[k]) * .01);
        if (m < 2e-5) { ux.fill(0); uy.fill(0); vx.fill(0); vy.fill(0); asleep = true; }
      }
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const k = j * M + i, edge = i === 0 || j === 0 || i === N || j === N;
        sx[k] = edge ? ux[k] : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
        sy[k] = edge ? uy[k] : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
      }
      untangle();
      for (let k = 0, o = 0; k < count; k++) {
        dyn[o++] = sx[k]; dyn[o++] = sy[k];
        const r = k % M, c = k / M | 0;
        let shade = 1;
        if (r > 0 && r < N && c > 0 && c < N) shade = Math.max(.86, Math.min(1.16, 1 - ((sx[k + 1] - sx[k - 1]) + (sy[k + M] - sy[k - M])) * 1.8));
        dyn[o++] = shade;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);
      }

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[faceA] || tex.rest);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[faceB] || tex.rest);
      gl.uniform1f(U.fade, Math.min(1, (now - fadeT) / fadeMs));
      gl.uniform2f(U.lean, leanX, leanY);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      if (!living) goLive(now);
      if (living) hintTick(now);
    }

    let living = false, sleepAt = Infinity, checks = 0; // until the hand-over he looks exactly like the still picture
    const px = new Uint8Array(4);
    function drawnOK() {
      // read one pixel in the middle of his face, straight after drawing it: if it isn't there, something
      // on this device failed (memory, driver), and the still picture simply stays
      gl.readPixels(canvas.width >> 1, Math.round(canvas.height * (1 - .49)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return px[3] > 200;
    }
    function goLive(now) {
      const t = still ? getComputedStyle(still).transform : 'none';
      if (t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)') return; // the intro is still zooming the still picture
      if (!drawnOK()) { if (++checks === 120) console.warn('Living portrait: the face did not draw on this device; keeping the still picture.'); return; }
      living = true; livingSince = now;
      if (!awake) sleepAt = now + 1100;
      figure.classList.add('is-living');
      figure.removeAttribute('data-cursor'); // the cursor label would cover the face
      document.dispatchEvent(new CustomEvent('face:living'));
      if (debug) drawZones();
    }

    // ---- the hint, once per visit: shown when he has woken up and nobody has touched him yet ----
    let livingSince = 0, hintState = 'wait', hintAt = 0;
    try { if (sessionStorage.getItem('om-face-hint')) hintState = 'done'; } catch (e) { /* private mode */ }
    function hintTick(now) {
      if (!hint || hintState === 'done') return;
      if (hintState === 'wait' && awake && now - livingSince > 1200 && now - lastInput < 4000) {
        hintState = 'on'; hintAt = now; hint.classList.add('is-on'); figure.classList.add('hint-on');
      } else if (hintState === 'on' && now - hintAt > 7000) hintDone();
    }
    function hintDone() {
      if (hintState === 'done') return;
      hintState = 'done'; if (hint) hint.classList.remove('is-on'); figure.classList.remove('hint-on');
      try { sessionStorage.setItem('om-face-hint', '1'); } catch (e) { /* private mode */ }
    }

    // ?face-debug paints the touch zones over the face, to line FRAME up with the pictures
    function drawZones() {
      const COL = { neck: '#ffffff', hair: '#d8b46a', brow: '#ff665e', eyeL: '#55f29a', eyeR: '#55f29a', nose: '#5ab0ff', mouth: '#ff5ad1', cheek: '#9d7bff', chin: '#ffa94d' };
      const d = document.createElement('canvas'); d.className = 'face__debug'; d.width = d.height = 128;
      const c = d.getContext('2d');
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
        const u = (x + .5) / 128, v = (y + .5) / 128;
        if (!solid(u, v)) continue;
        c.fillStyle = COL[zoneAt(u, v)]; c.fillRect(x, y, 1, 1);
      }
      wrap.appendChild(d);
    }

    (async () => {
      const base = await load('rest');
      if (!base) { wrap.remove(); return; } // the still picture simply stays
      initGL(); upload('rest', base); hitMap(base);
      ready = true; tStart = performance.now(); requestAnimationFrame(frame);
      const take = async (n) => { const img = await load(n); if (img) upload(n, img); };
      for (const n of ['closed', 'half']) if (available.includes(n)) await take(n);
      // The gaze pictures (about 1.3 MB together) wait until the page itself has finished loading,
      // so they never compete with the fonts, the stylesheet and the first paint.
      if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, { once: true }));
      const names = available.filter((n) => !['rest', 'closed', 'half'].includes(n));
      let i = 0;
      await Promise.all(Array.from({ length: 6 }, async () => { while (i < names.length) await take(names[i++]); }));
    })();
  }
})();
