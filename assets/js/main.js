/* ==========================================================================
   Omar Mahmoud Ali — Portfolio interactions
   Works without GSAP/Lenis (content stays fully visible); adds motion when
   the libraries load and the visitor hasn't asked for reduced motion.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('reduce-motion');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGSAP && !reduceMotion;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* ---------------------------------------------------------------- i18n */
  const I18N = {
    en: {
      skip: 'Skip to content', logoAria: 'Omar Mahmoud Ali — back to top', displayName: 'Omar Mahmoud Ali',
      introAgents: ['Layout', 'Type', 'Photo', 'Motion', 'Copy', 'Review', 'Check'],
      introSketch: 'Sketching the layout', introFill: 'Placing the pieces', introReady: 'Ready', introSkip: 'Skip intro',
      introName1: 'Omar', introName2: 'Mahmoud Ali', motionOn: 'Reduce motion', motionOff: 'Turn motion back on',
      themeToLight: 'Switch to light theme', themeToDark: 'Switch to dark theme',
      langLabel: 'عربي', langAria: 'التبديل إلى العربية',
      menu: 'Menu', close: 'Close',
      navAria: 'Sections', navAbout: 'About', navProject: 'Project', navSkills: 'Skills', navJourney: 'Journey', navContact: 'Contact',
      sayHello: 'Say hello', egypt: 'Egypt',
      available: "Building ideas. Exploring what's next.",
      role: 'Software Engineering · Technology · Innovation',
      photoLabel: 'The person behind the ideas', faceHint: 'Grab my face and pull',
      headline: 'Turning ideas into <em>technology.</em>',
      heroDesc: "I'm passionate about software, innovation, and building technology-driven ideas that can make a difference.",
      fullName: 'Full name', exploreProject: 'Explore my project', getInTouch: 'Chat on WhatsApp', scroll: 'Scroll to discover',
      mq1: 'Software Engineering', mq2: 'Technology', mq3: 'Innovation', mq4: 'Learn', mq5: 'Experiment', mq6: 'Build', mq7: 'Repeat',
      aboutLabel: 'A little about me',
      aboutQuote: 'The best ideas start with curiosity — and grow through learning, experimentation, and the courage to build.',
      aboutTitle: 'Curious by nature.<br><em>Builder by choice.</em>',
      aboutText: "I'm a student at the Faculty of Management Technology and Information Systems, passionate about software engineering, innovation, and building technology-driven projects that explore new possibilities. Through continuous learning and hands-on experience, I work to turn ideas into meaningful digital solutions. As the founder of Explore Misr. AI, I'm exploring how technology and artificial intelligence can create new ways to experience Egypt's cultural heritage.",
      value1: 'Think strategically', value2: 'Learn continuously', value3: 'Build with purpose',
      aboutCardRole: 'Founder &amp; Vision Lead · Explore Misr. AI',
      featured: 'Featured project', projectTitle: 'Technology meets <em>heritage.</em>',
      projectSub: 'A vision to make discovering Egypt more interactive, personal, and accessible.',
      visitAria: 'Visit the Explore Misr. AI website', egyptExperience: 'Egyptian cultural experience',
      founderProject: 'Founder-led initiative',
      projectDesc: "Explore Misr. AI is an Egyptian tourism technology project exploring how artificial intelligence and smart glasses can transform the way visitors discover Egypt's museums, artifacts, and cultural heritage — with interactive guidance, stories, and multilingual experiences.",
      tag1: 'Artificial Intelligence', tag2: 'Smart Tourism', tag3: 'Egyptian Heritage',
      myRole: 'My role', roleDesc: 'Founder &amp; Vision Lead — shaping the concept, vision, and strategic direction.',
      visitWebsite: 'Visit live website',
      venturesLabel: 'Also co-founding', coFounder: 'Co-founder',
      skilliflyDesc: 'A portfolio platform for video editors — reels, long-form work, and client reviews in one link that wins clients.',
      learniflyDesc: 'A platform that gives Egyptian teachers a learning site under their own name — lessons, auto-graded exams, and a report on every student.',
      navAwards: 'Awards', awardsLabel: 'Achievements', awardsTitle: 'Tested in <em>competition.</em>',
      awardsSub: 'Where an idea left the screen and stood in front of judges.',
      awardKind: 'Hackathon', awardRank: '2<sup>nd</sup> <em>place</em>',
      awardDesc: 'Skillifly, the portfolio platform I co-founded, took second place and a 15,000 EGP prize at the Code To Cash Hackathon, held at Creativa Hub Port Said.',
      awardProjectLabel: 'Project', awardPlaceLabel: 'Held at', awardPlace: 'Creativa Hub Port Said',
      awardPrizeLabel: 'Prize', awardPrize: 'EGP 15,000',
      skillsLabel: 'Tools in my toolkit', skillsTitle: 'Learning. Building. <em>Improving.</em>',
      skillsSub: 'A growing foundation — built one concept and one project at a time.',
      htmlDesc: 'Structuring web pages and styling responsive interfaces.',
      jsDesc: 'Bringing pages to life with interaction, animation, and WebGL.',
      cppDesc: 'Practicing programming fundamentals and problem-solving logic.',
      pythonDesc: 'Exploring a versatile language for automation and intelligent applications.',
      skillNote: 'Progress indicators are visual accents, not formal proficiency ratings.',
      journeyLabel: 'The journey', journeyTitle: 'Always in <em>progress.</em>',
      journeySub: 'Every step is part of the process: learn, experiment, reflect, repeat.',
      ongoing: 'Ongoing', building: 'Building', future: 'Ahead',
      stage1Label: 'Foundation', stage1Title: 'Learning the fundamentals',
      stage1Desc: 'Building a foundation in programming, web technologies, and structured problem solving.',
      stage2Label: 'Leadership &amp; vision',
      stage2Desc: "Leading the project's vision and exploring ways to connect emerging technology with Egyptian cultural heritage.",
      stage3Label: "What's next", stage3Title: 'From concepts to real-world impact',
      stage3Desc: 'Continuing to learn, collaborate, and turn promising ideas into useful digital experiences.',
      nextLabel: 'Chapter 04', nextTitle: 'Your idea could be <em>next.</em>', nextLink: "Let's build it together",
      contactLabel: "Let's connect", contactTitle: "Have an idea?<br><em>Let's talk.</em>",
      contactDesc: 'Interested in technology, collaboration, or building something meaningful? Send me a message — no forms, no extra steps.',
      whatsAria: 'Chat with Omar on WhatsApp', emailLabel: 'Email', copyAria: 'Copy email address', copied: 'Email copied to clipboard',
      footerLine: "Designed with curiosity. Built for what's next.", localTime: 'Local time in Egypt', backTop: 'Back to top',
      cursorVisit: 'Visit', cursorHi: 'Hi!',
      wowMode: 'WOW mode', wowOn: 'WOW mode on ✦ tap anywhere', wowOff: 'WOW mode off',
      metaTitle: 'Omar Mahmoud Ali (عمر محمود علي) — Software, Technology & Innovation | Founder of Explore Misr. AI',
      metaDesc: "Omar Mahmoud Ali (Omar Mahmoud · عمر محمود علي) — software engineering, technology and innovation. Founder & Vision Lead of Explore Misr. AI, bringing AI and smart glasses to Egypt's cultural heritage.",
    },
    ar: {
      skip: 'تخطَّ إلى المحتوى', logoAria: 'عمر محمود علي — العودة للأعلى', displayName: 'عمر محمود علي',
      introAgents: ['التخطيط', 'الخطوط', 'الصورة', 'الحركة', 'النص', 'المراجعة', 'الفحص'],
      introSketch: 'بنرسم التخطيط', introFill: 'بنحط العناصر', introReady: 'جاهز', introSkip: 'تخطّي',
      introName1: 'عمر', introName2: 'محمود علي', motionOn: 'تقليل الحركة', motionOff: 'إرجاع الحركة',
      themeToLight: 'التبديل إلى الوضع الفاتح', themeToDark: 'التبديل إلى الوضع الداكن',
      langLabel: 'EN', langAria: 'Switch to English',
      menu: 'القائمة', close: 'إغلاق',
      navAria: 'الأقسام', navAbout: 'عني', navProject: 'المشروع', navSkills: 'المهارات', navJourney: 'رحلتي', navContact: 'تواصل معي',
      sayHello: 'راسلني', egypt: 'مصر',
      available: 'أبني أفكارًا وأستكشف ما هو قادم',
      role: 'هندسة البرمجيات · التكنولوجيا · الابتكار',
      photoLabel: 'الشخص وراء الأفكار', faceHint: 'امسك وجهي واسحبه',
      headline: 'أحوّل الأفكار إلى <em>تكنولوجيا.</em>',
      heroDesc: 'شغوف بالبرمجيات والابتكار وبناء أفكار تقنية قادرة على إحداث فرق حقيقي.',
      fullName: 'الاسم الكامل', exploreProject: 'اكتشف مشروعي', getInTouch: 'تواصل معي على واتساب', scroll: 'انزل لاكتشاف المزيد',
      mq1: 'هندسة البرمجيات', mq2: 'التكنولوجيا', mq3: 'الابتكار', mq4: 'أتعلم', mq5: 'أجرّب', mq6: 'أبني', mq7: 'أكرر',
      aboutLabel: 'نبذة عني',
      aboutQuote: 'أفضل الأفكار تبدأ بالفضول، وتنمو بالتعلم والتجربة والشجاعة لتحويلها إلى واقع.',
      aboutTitle: 'فضولي بطبيعتي.<br><em>وأبني باختياري.</em>',
      aboutText: 'أدرس في كلية تكنولوجيا الإدارة ونظم المعلومات، وأهتم بهندسة البرمجيات والابتكار وبناء المشاريع التقنية التي تفتح آفاقًا جديدة. أعمل على تطوير مهاراتي من خلال التعلم المستمر والتطبيق العملي، بهدف تحويل الأفكار إلى حلول رقمية مفيدة. وبصفتي مؤسس مشروع Explore Misr. AI، أستكشف كيف يمكن للتكنولوجيا والذكاء الاصطناعي تقديم طرق جديدة لاكتشاف التراث الحضاري المصري.',
      value1: 'التفكير الاستراتيجي', value2: 'التعلم المستمر', value3: 'البناء بهدف واضح',
      aboutCardRole: 'المؤسس وقائد الرؤية · <bdi>Explore Misr. AI</bdi>',
      featured: 'المشروع الأبرز', projectTitle: 'حين تلتقي التكنولوجيا <em>بالتراث.</em>',
      projectSub: 'رؤية تجعل اكتشاف مصر أكثر تفاعلية وخصوصية وسهولة.',
      visitAria: 'زيارة موقع Explore Misr. AI', egyptExperience: 'تجربة ثقافية مصرية',
      founderProject: 'مشروع بقيادة المؤسس',
      projectDesc: 'Explore Misr. AI مشروع تكنولوجيا سياحية مصري يستكشف كيف يمكن للذكاء الاصطناعي والنظارات الذكية تطوير تجربة اكتشاف المتاحف والآثار والتراث المصري، من خلال الإرشاد التفاعلي والقصص والمحتوى بلغات متعددة.',
      tag1: 'الذكاء الاصطناعي', tag2: 'السياحة الذكية', tag3: 'التراث المصري',
      myRole: 'دوري في المشروع', roleDesc: 'المؤسس وقائد الرؤية — أعمل على تشكيل الفكرة والرؤية والاتجاه الاستراتيجي.',
      visitWebsite: 'زيارة الموقع الرسمي',
      venturesLabel: 'أشارك أيضًا في تأسيس', coFounder: 'شريك مؤسس',
      skilliflyDesc: 'منصة بورتفوليو لمحرري الفيديو — الريلز والأعمال الطويلة وتقييمات العملاء في رابط واحد يكسب العملاء.',
      learniflyDesc: 'منصة تمنح المدرّس المصري منصته التعليمية باسمه — دروس، واختبارات تُصحَّح تلقائيًا، وتقرير بمستوى كل طالب.',
      navAwards: 'الإنجازات', awardsLabel: 'الإنجازات', awardsTitle: 'أفكار اختُبرت في <em>المنافسة.</em>',
      awardsSub: 'حين خرجت الفكرة من الشاشة ووقفت أمام لجنة تحكيم.',
      awardKind: 'هاكاثون', awardRank: 'المركز <em>الثاني</em>',
      awardDesc: 'حصلت <bdi>Skillifly</bdi>، منصة البورتفوليو التي شاركت في تأسيسها، على المركز الثاني وجائزة 15,000 جنيه في هاكاثون <bdi>Code To Cash</bdi> المقام في <bdi>Creativa Hub</bdi> ببورسعيد.',
      awardProjectLabel: 'المشروع', awardPlaceLabel: 'المكان', awardPlace: '<bdi>Creativa Hub</bdi> — بورسعيد',
      awardPrizeLabel: 'الجائزة', awardPrize: '15,000 جنيه',
      skillsLabel: 'أدواتي التقنية', skillsTitle: 'أتعلم. أبني. <em>أتطور.</em>',
      skillsSub: 'أساس يتطور مع كل مفهوم جديد وكل مشروع أعمل عليه.',
      htmlDesc: 'بناء صفحات الويب وتنسيق واجهات متجاوبة.',
      jsDesc: 'إضافة التفاعل والحركة وتأثيرات WebGL إلى صفحات الويب.',
      cppDesc: 'التدرب على أساسيات البرمجة والتفكير المنطقي وحل المشكلات.',
      pythonDesc: 'استكشاف لغة متعددة الاستخدامات للأتمتة والتطبيقات الذكية.',
      skillNote: 'المؤشرات عناصر بصرية فقط وليست تقييمًا رسميًا لمستوى المهارة.',
      journeyLabel: 'رحلتي', journeyTitle: 'رحلة <em>مستمرة.</em>',
      journeySub: 'كل خطوة جزء من الرحلة: أتعلم، أجرب، أراجع، ثم أكرر.',
      ongoing: 'مستمر', building: 'قيد التطوير', future: 'القادم',
      stage1Label: 'الأساسيات', stage1Title: 'تعلم أساسيات البرمجة',
      stage1Desc: 'بناء أساس في البرمجة وتقنيات الويب وحل المشكلات بطريقة منظمة.',
      stage2Label: 'القيادة والرؤية',
      stage2Desc: 'قيادة رؤية المشروع واستكشاف طرق لربط التكنولوجيا الحديثة بالتراث الحضاري المصري.',
      stage3Label: 'الخطوة القادمة', stage3Title: 'من الأفكار إلى التأثير الواقعي',
      stage3Desc: 'مواصلة التعلم والتعاون وتحويل الأفكار الواعدة إلى تجارب رقمية مفيدة.',
      nextLabel: 'الفصل 04', nextTitle: 'فكرتك ممكن تكون <em>الجاية.</em>', nextLink: 'يلا نبنيها سوا',
      contactLabel: 'لنتواصل', contactTitle: 'عندك فكرة؟<br><em>خلينا نتكلم.</em>',
      contactDesc: 'مهتم بالتكنولوجيا أو التعاون أو بناء شيء له قيمة؟ ابعتلي رسالة — من غير نماذج أو خطوات إضافية.',
      whatsAria: 'راسل عمر على واتساب', emailLabel: 'البريد', copyAria: 'نسخ البريد الإلكتروني', copied: 'تم نسخ البريد الإلكتروني',
      footerLine: 'فضول في الفكرة، واهتمام بالتنفيذ.', localTime: 'الوقت المحلي في مصر', backTop: 'العودة للأعلى',
      cursorVisit: 'زيارة', cursorHi: 'أهلًا!',
      wowMode: 'وضع WOW', wowOn: 'وضع WOW شغّال ✦ المس أي مكان', wowOff: 'تم إيقاف وضع WOW',
      metaTitle: 'عمر محمود علي (Omar Mahmoud Ali) — البرمجيات والتكنولوجيا والابتكار | مؤسس Explore Misr. AI',
      metaDesc: 'عمر محمود علي (عمر محمود · Omar Mahmoud) — هندسة البرمجيات والتكنولوجيا والابتكار. المؤسس وقائد الرؤية لمشروع Explore Misr. AI الذي يربط الذكاء الاصطناعي والنظارات الذكية بالتراث المصري.',
    },
  };

  let lang = root.lang === 'ar' ? 'ar' : 'en';
  const t = (key) => I18N[lang][key] ?? I18N.en[key] ?? '';

  const langBtn = $('[data-lang-toggle]');
  const themeBtn = $('[data-theme-toggle]');
  const menuBtn = $('[data-menu-toggle]');
  const menu = $('#menu');
  const header = $('#header');

  function applyLanguage(next) {
    lang = next;
    root.lang = next;
    root.dir = next === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => { const v = I18N[next][el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    $$('[data-i18n-aria]').forEach((el) => { const v = I18N[next][el.dataset.i18nAria]; if (v) el.setAttribute('aria-label', v); });
    document.title = t('metaTitle');
    $('meta[name="description"]').setAttribute('content', t('metaDesc'));
    langBtn.textContent = t('langLabel');
    langBtn.lang = next === 'ar' ? 'en' : 'ar';
    langBtn.setAttribute('aria-label', t('langAria'));
    $('.roll__in', menuBtn).textContent = menu.classList.contains('is-open') ? t('close') : t('menu');
    updateThemeLabel();
    store.set('om-lang', next);
  }

  /* --------------------------------------------------------------- theme */
  function updateThemeLabel() {
    themeBtn.setAttribute('aria-label', root.dataset.theme === 'light' ? t('themeToDark') : t('themeToLight'));
    const reduced = root.classList.contains('reduce-motion');
    motionBtn.setAttribute('aria-label', reduced ? t('motionOff') : t('motionOn'));
    motionBtn.setAttribute('aria-pressed', String(reduced));
  }
  const motionBtn = $('[data-motion-toggle]');
  motionBtn.addEventListener('click', () => {
    // Animations are wired up at boot, so the cleanest switch is a reload into the other build.
    const reduced = root.classList.contains('reduce-motion');
    store.set('om-motion', reduced ? 'full' : 'reduce');
    try { sessionStorage.setItem('om-intro', '1'); } catch (e) { /* ignore */ }
    location.reload();
  });
  let onThemeChange = () => {};
  function setTheme(theme) {
    root.dataset.theme = theme;
    $('meta[name="theme-color"]').setAttribute('content', theme === 'light' ? '#f2f5f0' : '#08100c');
    store.set('om-theme', theme);
    updateThemeLabel();
    onThemeChange();
  }
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (!document.startViewTransition || reduceMotion) { setTheme(next); return; }
    // Circular reveal of the new theme, growing out of the toggle.
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => setTheme(next));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 800, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });

  /* --------------------------------------------------------- small bits */
  let clockFmt;
  try { clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }); }
  catch (e) { clockFmt = null; }
  function updateClock() {
    if (!clockFmt) return;
    const now = clockFmt.format(new Date());
    $$('[data-clock]').forEach((el) => { el.textContent = now; el.dateTime = now; });
  }
  updateClock();
  setInterval(updateClock, 10000);
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  const toastEl = $('.toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); toast(t('copied')); }
    catch (e) { toast(btn.dataset.copy); }
  }));

  /* Buttons: the hover fill grows from the point the pointer entered */
  $$('.btn').forEach((btn) => btn.addEventListener('pointerenter', (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--bx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    btn.style.setProperty('--by', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  }));

  /* Menu: a preview card follows the hovered link (desktop) */
  const preview = $('.menu__preview');
  if (preview) {
    const items = $$('.menu__preview-item', preview);
    $$('[data-preview-for]').forEach((a) => {
      a.addEventListener('pointerenter', () => {
        items.forEach((it) => it.classList.toggle('is-on', it.dataset.preview === a.dataset.previewFor));
        preview.classList.add('is-on');
      });
    });
    $('.menu__nav').addEventListener('pointerleave', () => preview.classList.remove('is-on'));
  }

  /* ----------------------------------------------------- smooth scrolling */
  let lenis = null;
  if (animate && window.Lenis) {
    // Wheel/trackpad gets inertia; touch keeps the native (already smooth) scrolling.
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const easeInOutExpo = (x) => (x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2);

  function scrollToTarget(hash) {
    const target = hash === '#top' ? 0 : $(hash);
    if (target == null) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: easeInOutExpo });
    else if (target === 0) scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2 || (hash !== '#top' && !$(hash))) return;
    e.preventDefault();
    const go = () => {
      scrollToTarget(hash);
      if (hash === '#main') { const m = $('#main'); m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
      history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
    };
    if (menu.classList.contains('is-open')) curtainTo(hash, go);
    else go();
  });

  /* Menu links: an accent curtain covers the screen, the page jumps behind it, the curtain lifts */
  const curtain = $('.curtain');
  if (animate && curtain) gsap.set(curtain, { y: 0, yPercent: 114 });
  function curtainTo(hash, go) {
    if (!animate || !curtain) { setMenu(false); setTimeout(go, 420); return; }
    const target = hash === '#top' ? 0 : $(hash);
    gsap.timeline()
      .to(curtain, { yPercent: 0, duration: 0.55, ease: 'expo.inOut' })
      .add(() => {
        menu.classList.add('no-transition');
        setMenu(false);
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
        else if (target === 0) scrollTo(0, 0); else target.scrollIntoView();
        history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
        ScrollTrigger.update();
      })
      .to(curtain, { yPercent: -114, duration: 0.65, ease: 'expo.inOut' }, '+=0.08')
      .set(curtain, { yPercent: 114 })
      .add(() => menu.classList.remove('no-transition'));
  }

  /* ---------------------------------------------------------------- menu */
  function setMenu(open) {
    const r = menuBtn.getBoundingClientRect();
    menu.style.setProperty('--mx', `${r.left + r.width / 2}px`);
    menu.style.setProperty('--my', `${r.top + r.height / 2}px`);
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.roll__in', menuBtn).textContent = open ? t('close') : t('menu');
    root.classList.toggle('menu-open', open);
    $$('main, .footer').forEach((el) => { el.inert = open; });
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    else document.body.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => $('a', menu)?.focus({ preventScroll: true }), 500);
    else if (menu.contains(document.activeElement)) menuBtn.focus();
  }
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* ------------------------------------------------------- scroll spy
     The header link of the section crossing the middle of the screen is marked
     as current. The observer's root is squeezed to a single line at 45% of the
     viewport height, so exactly one section (or none, in the hero) can match. */
  const navLinks = $$('[data-nav]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const setCurrent = (id) => navLinks.forEach((a) => {
      if (a.dataset.nav === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = navLinks.find((a) => a.dataset.nav === entry.target.id);
        if (entry.isIntersecting) setCurrent(entry.target.id);
        else if (link?.hasAttribute('aria-current')) setCurrent(null); // left it without entering another
      });
    }, { rootMargin: '-45% 0px -55% 0px', threshold: 0 });
    navLinks.forEach((a) => { const section = $(`#${a.dataset.nav}`); if (section) spy.observe(section); });
  }

  /* --------------------------------------------- header hide / reveal */
  let lastY = 0;
  function onScroll(y) {
    header.classList.toggle('is-scrolled', y > 24);
    if (Math.abs(y - lastY) < 6) return;
    header.classList.toggle('is-hidden', y > lastY && y > 320 && !menu.classList.contains('is-open'));
    lastY = y;
  }
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* -------------------------------------------------------- text split */
  function splitWords(el, mask = true) {
    const out = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const inner = document.createElement('span');
            inner.className = mask ? 'wi' : 'sw';
            inner.textContent = part;
            if (mask) {
              const outer = document.createElement('span');
              outer.className = 'w';
              outer.appendChild(inner);
              frag.appendChild(outer);
            } else frag.appendChild(inner);
            out.push(inner);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return out;
  }
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    return Array.from(text).map((ch) => {
      if (ch === ' ') { el.appendChild(document.createTextNode(' ')); return null; }
      const s = document.createElement('span');
      s.className = 'c';
      s.textContent = ch;
      el.appendChild(s);
      return s;
    }).filter(Boolean);
  }

  /* ---------------------------------------------- fit giant type to width */
  function fitText() {
    const stage = $('.hero__stage');
    const name = $('.hero__name');
    const cs = getComputedStyle(stage);
    const avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    name.style.fontSize = '100px';
    const widest = Math.max(...$$('.hero__line', name).map((l) => l.offsetWidth));
    name.style.fontSize = '';
    if (widest > 0) {
      let size = Math.min((100 * avail) / widest, 340);
      root.style.setProperty('--name-fs', `${size.toFixed(2)}px`);
      // Desktop: keep the whole hero (headline + buttons) above the fold on shorter laptop screens,
      // but never shrink the name below 80% of the full-width size.
      const hero = $('.hero');
      if (innerWidth >= 900) {
        // The photo sits beside the first line and its badge hangs 52px past its left edge into the second,
        // so neither line may run under it: shrink until both clear (everything here scales with the font size).
        const photo = $('.hero__photo');
        const lines = $$('.hero__line', name);
        if (photo && lines.length) {
          const pw = photo.getBoundingClientRect().width;
          const need = Math.max(...lines.map((l, i) => l.offsetWidth + (i === 0 ? 24 : 72))) + pw;
          if (need > avail) {
            size *= avail / need;
            root.style.setProperty('--name-fs', `${size.toFixed(2)}px`);
          }
        }
        hero.style.minHeight = '0';
        const overflow = hero.offsetHeight - innerHeight;
        hero.style.minHeight = '';
        if (overflow > 0) {
          const nameH = name.offsetHeight;
          size *= Math.max(0.8, (nameH - overflow) / nameH);
          root.style.setProperty('--name-fs', `${size.toFixed(2)}px`);
        }
      }
    }

    const giant = $('.footer__giant');
    const word = $('[data-fit]', giant);
    const gcs = getComputedStyle(giant);
    const gAvail = giant.clientWidth - parseFloat(gcs.paddingLeft) - parseFloat(gcs.paddingRight);
    word.style.fontSize = '100px';
    const w = word.offsetWidth;
    word.style.fontSize = '';
    if (w > 0) root.style.setProperty('--foot-fs', `${((100 * gAvail) / w).toFixed(2)}px`);
    // Stretch one gold gradient across the whole word, letter by letter.
    const full = word.offsetWidth;
    $$('.c', word).forEach((c) => {
      c.style.backgroundSize = `${full}px 100%`;
      c.style.backgroundPosition = `${-(c.offsetLeft - word.offsetLeft)}px 0`;
    });
  }

  /* ------------------------------------------------------------ marquee */
  const marquees = $$('[data-marquee]').map((track) => ({
    track, group: track.firstElementChild, dir: Number(track.dataset.marquee) || 1, x: 0, w: 1,
  }));
  function fillMarquees() {
    marquees.forEach((m) => {
      while (m.track.children.length > 1) m.track.lastElementChild.remove();
      m.w = m.group.offsetWidth || 1;
      const copies = Math.ceil((innerWidth * 1.25) / m.w) + 1;
      for (let i = 0; i < copies; i++) m.track.appendChild(m.group.cloneNode(true));
    });
  }

  /* ------------------------------------------------------- language swap */
  let rebuildText = () => {};
  function switchLanguage() {
    const next = lang === 'en' ? 'ar' : 'en';
    const finish = () => {
      applyLanguage(next);
      fillMarquees();
      rebuildText();
      if (hasGSAP) ScrollTrigger.refresh();
    };
    if (!animate) { finish(); return; }
    const targets = ['main', '.footer', '.menu__nav', '.menu__foot', '.header__time'];
    gsap.to(targets, {
      opacity: 0, duration: 0.28, ease: 'power2.in',
      onComplete: () => { finish(); gsap.to(targets, { opacity: 1, duration: 0.6, ease: 'power2.out', clearProps: 'opacity' }); },
    });
  }
  langBtn.addEventListener('click', switchLanguage);

  /* ======================================================= boot sequence */
  if (lang === 'ar') applyLanguage('ar');
  updateThemeLabel();
  $$('[data-split-chars]').forEach(splitChars);
  fillMarquees();
  fitText();

  let lastWidth = innerWidth;
  let resizeTimer;
  addEventListener('resize', () => {
    if (innerWidth === lastWidth) return; // ignore mobile URL-bar height changes
    lastWidth = innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { fitText(); fillMarquees(); if (hasGSAP) ScrollTrigger.refresh(); }, 150);
  });
  if (document.fonts) {
    // Re-measure once the display faces are really in (fonts.ready can resolve before they start loading).
    const refit = () => { fitText(); fillMarquees(); if (hasGSAP) ScrollTrigger.refresh(); };
    Promise.all(['800 100px Manrope', 'italic 400 100px "Instrument Serif"'].map((f) => document.fonts.load(f)))
      .then(refit, refit);
    document.fonts.addEventListener?.('loadingdone', refit);
  }

  if (!animate) {
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    $('.intro')?.remove();
    return;
  }

  /* ============================================================ motion */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  root.classList.add('anim');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  const isDesktop = () => matchMedia('(min-width: 900px)').matches;

  /* Hero intro — built paused so its start state is applied under the intro overlay */
  const heroTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .fromTo('.hero__line .c', { yPercent: 118, rotate: 7 }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.045 }, 0)
    .fromTo('.hero__photo-clip', { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.15)
    .fromTo('.hero__photo-clip img', { scale: 1.45 }, { scale: 1, duration: 2 }, 0.15)
    .fromTo('.hero__caption', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1 }, 1)
    .fromTo('.badge', { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1.3, ease: 'back.out(1.7)' }, 0.85)
    .fromTo('[data-hero-fade]', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.08 }, 0.55)
    .fromTo('.header', { yPercent: -110 }, { yPercent: 0, duration: 1.2, clearProps: 'transform' }, 0.4)
    .add(() => $$('.hero__line').forEach((l) => l.classList.add('is-free')));

  function revealSite() {
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    $('.intro')?.remove();
    lenis?.start();
    ScrollTrigger.refresh();
    if (location.hash && $(location.hash)) setTimeout(() => scrollToTarget(location.hash), 300);
  }

  /* ------------------------------------------------------------- intro
     A small crew of cursors sketches the hero as a wireframe (one frame per
     element, drawn stroke by stroke), then the backdrop lifts while the real
     hero animates into the frames. Plays once per session. */
  const AGENT_PATH = 'M1 1v14.6l3.7-3.4 2.5 5.6 2.5-1.1-2.5-5.5 4.9-.3Z';
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, moved: false };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true; }, { passive: true });
  let introTls = [];
  let introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    introTls.forEach((tl) => tl.kill());
    introTls = [];
    if (heroTl.progress() === 0 && !heroTl.isActive()) heroTl.play();
    revealSite();
  }

  function runIntro() {
    const intro = $('.intro');
    if (!intro || !root.classList.contains('is-loading')) { heroTl.play(); revealSite(); return; }
    lenis?.stop();
    let seen = false;
    try { seen = sessionStorage.getItem('om-intro') === '1'; sessionStorage.setItem('om-intro', '1'); } catch (e) { /* ignore */ }
    $('[data-intro-skip]', intro)?.addEventListener('click', finishIntro);

    // 1. Loader: name + counter, then the panel lifts away.
    const loader = $('.intro__loader', intro);
    const bg = $('.intro__bg', intro);
    $$('[data-intro-name]', intro).forEach((el) => { el.textContent = t(`introName${el.dataset.introName}`); });
    const load = seen ? 0.5 : 1.5;
    const counter = { v: 0 };
    const countEl = $('[data-count]', intro);
    const loadTl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.intro__line > span', { y: 0, yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.05)
      .fromTo('.intro__row', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.1)
      .to(counter, { v: 100, duration: load, ease: 'power2.inOut', onUpdate: () => { countEl.textContent = Math.round(counter.v); } }, 0.1)
      .fromTo('.intro__bar i', { scaleX: 0 }, { scaleX: 1, duration: load, ease: 'power2.inOut' }, 0.1)
      .to('.intro__line > span', { yPercent: -115, duration: 0.7, ease: 'power3.in', stagger: 0.06 }, '>-0.05')
      .to('.intro__row', { opacity: 0, duration: 0.4 }, '<')
      .to(loader, { y: () => -(innerHeight * 1.2), duration: 1.15, ease: 'expo.inOut' }, '>-0.15')
      .fromTo('.intro__curve', { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: 'power2.in' }, '<')
      .to('.intro__curve', { scaleY: 0, duration: 0.6, ease: 'power2.out' }, '>');
    introTls.push(loadTl);

    if (seen) {
      // Later visits in the session: the counter, then straight into the hero (no sketch).
      loadTl.add(() => heroTl.play(), '<-0.55')
        .to(bg, { opacity: 0, duration: 0.5, ease: 'power2.out' }, '<')
        .add(finishIntro);
      return;
    }

    // 2. First visit: the cursor crew sketches the hero while the panel is still lifting.
    const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
    loadTl.add(() => {
      fontsReady.then(() => {
        if (introDone) return;
        try { buildIntro(intro, bg); }
        catch (e) { console.warn('intro sketch skipped', e); finishIntro(); }
      });
    }, '>-0.9');
  }

  function buildIntro(intro, bg) {
    fitText();
    const NS = 'http://www.w3.org/2000/svg';
    const svg = $('.intro__frames', intro);
    const tagsBox = $('.intro__tags', intro);
    const agentsBox = $('.intro__agents', intro);
    const statusEl = $('[data-intro-status]', intro);
    const status = $('.intro__status', intro);
    const vw = innerWidth, vh = innerHeight;

    // What gets sketched, in build order. Rects are measured on the real elements.
    const specs = [
      { el: '.header', tag: 'header', fix: (r) => ({ x: r.x, y: 0, w: r.width, h: r.height }) },
      { el: '.hero__top', tag: 'meta' },
      { el: '.hero__line:nth-child(1)', tag: 'h1' },
      { el: '.hero__line:nth-child(2)', tag: 'h1' },
      { el: '.hero__photo', tag: 'img' },
      { el: '.hero__headline', tag: 'h2', lift: 34 },
      { el: '.hero__copy', tag: 'p', lift: 34 },
      { el: '.hero__cta', tag: 'cta', lift: 34 },
    ];
    const frames = [];
    specs.forEach((sp) => {
      const el = $(sp.el);
      if (!el) return;
      const r = el.getBoundingClientRect();
      let box = sp.fix ? sp.fix(r) : { x: r.x, y: r.y - (sp.lift || 0), w: r.width, h: r.height };
      if (box.w < 8 || box.h < 8 || box.y > vh - 24) return;
      box.h = Math.min(box.h, vh - box.y + 8);
      frames.push({ ...box, tag: sp.tag });
    });
    if (!frames.length) throw new Error('nothing to frame');

    // Crew: seven cursors, each with a colour and a name chip. The last two (red, black) are the small ones.
    const names = t('introAgents');
    const agents = names.map((name, i) => {
      const a = document.createElement('div');
      a.className = 'intro__agent';
      a.dataset.c = String(i + 1);
      const base = i >= 5 ? 0.78 : 1;
      a.innerHTML = `<svg viewBox="0 0 16 20"><path d="${AGENT_PATH}"/></svg><span class="intro__chip">${name}</span>`;
      agentsBox.appendChild(a);
      const sx = vw * gsap.utils.random(0.3, 0.7), sy = vh * gsap.utils.random(0.3, 0.7);
      gsap.set(a, { x: sx, y: sy, opacity: 0, scale: 0.5 });
      return { el: a, x: sx, y: sy, base };
    });

    // Frames: an SVG rect per element, drawn via dash offset, plus corner handles and a tag.
    frames.forEach((f, i) => {
      const agent = agents[i % agents.length];
      f.agent = agent;
      const cs = getComputedStyle(agent.el);
      const colorVar = cs.getPropertyValue('--f').trim() || 'currentColor';
      const inkVar = cs.getPropertyValue('--ink').trim();
      const lineVar = cs.getPropertyValue('--fl').trim() || colorVar;
      const g = document.createElementNS(NS, 'g');
      g.style.setProperty('--f', lineVar);
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', f.x); rect.setAttribute('y', f.y); rect.setAttribute('width', f.w); rect.setAttribute('height', f.h);
      const per = 2 * (f.w + f.h);
      rect.style.strokeDasharray = String(per);
      rect.style.strokeDashoffset = String(per);
      g.appendChild(rect);
      f.handles = [[f.x, f.y], [f.x + f.w, f.y], [f.x + f.w, f.y + f.h], [f.x, f.y + f.h]].map(([hx, hy]) => {
        const h = document.createElementNS(NS, 'rect');
        h.setAttribute('class', 'intro__handle');
        h.setAttribute('x', hx - 3); h.setAttribute('y', hy - 3); h.setAttribute('width', 6); h.setAttribute('height', 6);
        g.appendChild(h);
        return h;
      });
      svg.appendChild(g);
      f.rect = rect; f.per = per; f.g = g;

      const tag = document.createElement('span');
      tag.className = 'intro__tag';
      tag.style.setProperty('--f', colorVar);
      if (inkVar) tag.style.setProperty('--ink', inkVar);
      tag.textContent = f.tag;
      tagsBox.appendChild(tag);
      const th = tag.offsetHeight || 19;
      const above = f.y >= th + 4;
      tag.style.left = `${f.x}px`;
      tag.style.top = `${above ? f.y - th : f.y + f.h}px`;
      if (!above) { tag.style.borderRadius = '0 0 4px 4px'; tag.style.transformOrigin = 'left top'; }
      f.tagEl = tag;
    });

    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    introTls.push(tl);
    statusEl.textContent = t('introSketch');
    tl.to(status, { opacity: 1, duration: 0.5 }, 0.2);
    agents.forEach((a, i) => {
      tl.to(a.el, { opacity: 1, scale: a.base, duration: 0.45, ease: 'back.out(2)' }, 0.1 + i * 0.09);
      // Idle wander until their first job.
      tl.to(a.el, { x: a.x + gsap.utils.random(-60, 60), y: a.y + gsap.utils.random(-40, 40), duration: 0.5, ease: 'sine.inOut' }, 0.25 + i * 0.07);
    });

    let lastEnd = 0;
    frames.forEach((f, i) => {
      const a = f.agent.el;
      const t0 = 0.55 + i * 0.17; // each frame starts a beat after the previous one
      const travel = 0.42;        // cursor flies to the frame's corner
      const draw = 0.42;          // then traces its outline
      // Travel to the frame's top-left corner, then trace its edges while the stroke draws.
      tl.to(a, { x: f.x, y: f.y, duration: travel }, t0);
      const corners = [[f.x + f.w, f.y], [f.x + f.w, f.y + f.h], [f.x, f.y + f.h], [f.x, f.y]];
      const sides = [f.w, f.h, f.w, f.h];
      let at = t0 + travel;
      corners.forEach(([cx, cy], k) => {
        const d = (sides[k] / f.per) * draw;
        tl.to(a, { x: cx, y: cy, duration: d, ease: 'none' }, at);
        at += d;
      });
      tl.to(f.rect, { strokeDashoffset: 0, duration: draw, ease: 'none' }, t0 + travel);
      tl.to(f.handles, { opacity: 1, duration: 0.2, stagger: 0.03 }, t0 + travel + draw - 0.05);
      tl.fromTo(f.tagEl, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' }, t0 + travel + draw);
      lastEnd = Math.max(lastEnd, t0 + travel + draw + 0.3);
    });

    // Lift the backdrop and let the real hero land inside the frames.
    const tReveal = lastEnd - 0.35;
    tl.add(() => { statusEl.textContent = t('introFill'); heroTl.play(); }, tReveal);
    tl.to(bg, { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, tReveal);
    frames.forEach((f, i) => {
      // Each cursor "clicks" the piece it owns as it appears.
      const a = f.agent.el;
      const tx = f.x + Math.min(f.w * 0.5, 160), ty = f.y + Math.min(f.h * 0.5, 90);
      tl.to(a, { x: tx, y: ty, duration: 0.5 }, tReveal + 0.1 + i * 0.08);
      tl.to(a, { scale: f.agent.base * 0.78, duration: 0.09, yoyo: true, repeat: 1, ease: 'power1.inOut' }, tReveal + 0.6 + i * 0.08);
    });

    // Clear the scaffolding; the crew leaves.
    const tOut = tReveal + 1.15;
    tl.to(frames.map((f) => f.tagEl), { opacity: 0, scale: 0.8, duration: 0.3, stagger: 0.03 }, tOut);
    tl.to(frames.map((f) => f.handles).flat(), { opacity: 0, duration: 0.25 }, tOut);
    tl.to(frames.map((f) => f.rect), { opacity: 0, duration: 0.45 }, tOut + 0.05);
    tl.add(() => { statusEl.textContent = t('introReady'); }, tOut);
    tl.to(status, { opacity: 0, duration: 0.4 }, tOut + 0.35);
    agents.forEach((a, i) => {
      if (i === 0 && finePointer) return; // the first one stays and becomes the site cursor
      const ang = (i / agents.length) * Math.PI * 2 + 0.4;
      tl.to(a.el, {
        x: vw / 2 + Math.cos(ang) * vw * 0.9, y: vh / 2 + Math.sin(ang) * vh * 0.9,
        opacity: 0, scale: a.base * 0.7, duration: 0.7, ease: 'power3.in',
      }, tOut + 0.2 + i * 0.05);
    });
    if (finePointer) {
      // Handoff: the lead cursor flies to the real pointer, drops its name and shrinks into the site cursor.
      const lead = agents[0].el;
      tl.to($('.intro__chip', lead), { opacity: 0, scale: 0.6, duration: 0.25 }, tOut + 0.25);
      tl.to(lead, { x: () => pointer.x, y: () => pointer.y, duration: 0.6, ease: 'power3.inOut' }, tOut + 0.3);
      tl.to(lead, { scale: 0.2, opacity: 0, duration: 0.3, ease: 'power2.in' }, tOut + 0.85);
      tl.add(() => { placeCursor(pointer.x, pointer.y); }, tOut + 0.9);
    }
    tl.add(finishIntro, tOut + 1.0);
  }

  /* Hero parallax on scroll */
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__line:nth-child(1)', { xPercent: -14, ease: 'none' }, 0)
    .to('.hero__line:nth-child(2)', { xPercent: 9, ease: 'none' }, 0)
    .to('.hero__photo', { yPercent: isDesktop() ? 30 : -8, ease: 'none' }, 0)
    .to('.hero__glow', { yPercent: 25, ease: 'none' }, 0);

  /* Hero letters push away from the pointer and spring back (WOW mode owns them while it is on) */
  if (finePointer) {
    const chars = $$('.hero__line .c');
    const stage = $('.hero__stage');
    const movers = chars.map((c) => ({
      c, x: gsap.quickTo(c, 'x', { duration: 0.6, ease: 'power3' }), y: gsap.quickTo(c, 'y', { duration: 0.6, ease: 'power3' }),
    }));
    const R = () => Math.min(innerWidth * 0.12, 170);
    let raf = 0;
    stage.addEventListener('pointermove', (e) => {
      if (wowOn || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = R();
        movers.forEach((m) => {
          const b = m.c.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
          const ddx = cx - e.clientX, ddy = cy - e.clientY;
          const d = Math.hypot(ddx, ddy);
          if (d > r || d === 0) { m.x(0); m.y(0); return; }
          const f = (1 - d / r) * 30;
          m.x((ddx / d) * f); m.y((ddy / d) * f);
        });
      });
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { if (!wowOn) movers.forEach((m) => { m.x(0); m.y(0); }); });
  }

  /* Hero photo: tilts toward the pointer with a moving shine; phones use the gyroscope */
  {
    const photo = $('.hero__photo');
    const shine = $('.hero__shine');
    const rotX = gsap.quickTo(photo, 'rotationX', { duration: 0.8, ease: 'power3' });
    const rotY = gsap.quickTo(photo, 'rotationY', { duration: 0.8, ease: 'power3' });
    const shX = gsap.quickTo(shine, 'xPercent', { duration: 0.8, ease: 'power3' });
    const shY = gsap.quickTo(shine, 'yPercent', { duration: 0.8, ease: 'power3' });
    gsap.set(photo, { transformPerspective: 900 });
    const tilt = (nx, ny) => { // nx, ny in -1..1
      rotY(nx * 9); rotX(-ny * 9);
      shX(nx * 28); shY(ny * 28);
    };
    if (finePointer) {
      photo.addEventListener('pointermove', (e) => {
        if (wowOn || photo.classList.contains('is-living')) return;
        const r = photo.getBoundingClientRect();
        photo.classList.add('is-tilting');
        tilt(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
      });
      photo.addEventListener('pointerleave', () => { if (wowOn) return; photo.classList.remove('is-tilting'); tilt(0, 0); });
    } else if ('DeviceOrientationEvent' in window) {
      let base = null;
      const onOrient = (e) => {
        if (e.gamma == null || e.beta == null || photo.classList.contains('is-living')) return;
        if (base == null) base = { g: e.gamma, b: e.beta };
        photo.classList.add('is-tilting');
        tilt(gsap.utils.clamp(-1, 1, (e.gamma - base.g) / 25), gsap.utils.clamp(-1, 1, (e.beta - base.b) / 25));
      };
      const start = () => addEventListener('deviceorientation', onOrient, { passive: true });
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        // iOS needs a gesture to grant motion access: ask on the first tap.
        addEventListener('pointerdown', () => DeviceOrientationEvent.requestPermission().then((st) => st === 'granted' && start()).catch(() => {}), { once: true });
      } else start();
    }
    // The living portrait (face.js) moves on its own: settle the tilt when it takes over.
    document.addEventListener('face:living', () => { photo.classList.remove('is-tilting'); tilt(0, 0); });
  }

  /* Global scroll progress + velocity (feeds the marquee) */
  gsap.to('.scroll-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  let velocity = 0;
  let scrollDir = 1;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => { velocity = self.getVelocity(); scrollDir = self.direction || scrollDir; },
  });

  /* Marquee: constant drift, accelerated and reversed by scrolling */
  let wowOn = false;
  let boost = 0;
  let marqueeFast = false;
  const marqueeEl = $('.marquee');
  const baseSpeed = innerWidth < 600 ? 45 : 70; // px per second
  gsap.ticker.add((time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    boost += (Math.min(Math.abs(velocity) / 350, 7) - boost) * 0.08;
    velocity *= 0.92;
    marquees.forEach((m) => {
      m.x -= baseSpeed * (wowOn ? 2.6 : 1) * (1 + boost) * m.dir * scrollDir * dt;
      if (m.x <= -m.w) m.x += m.w;
      if (m.x > 0) m.x -= m.w;
      m.track.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0)`;
    });
    const fast = boost > 2.2 ? true : boost < 1.1 ? false : marqueeFast;
    if (fast !== marqueeFast) { marqueeFast = fast; marqueeEl?.classList.toggle('is-fast', fast); }
  });

  /* Generic fade-up reveals */
  gsap.set('[data-reveal]', { y: 44, opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 92%', once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true }),
  });

  /* Divider lines draw in */
  $$('[data-line]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => el.classList.add('is-in') }));

  /* Headings (masked word rise) and the manifesto (word-by-word scrub). Re-run on language change. */
  let textTweens = [];
  rebuildText = () => {
    textTweens.forEach((tw) => { tw.scrollTrigger?.kill(); tw.kill(); });
    textTweens = [];
    $$('[data-split-words]').forEach((el) => {
      const words = splitWords(el, true);
      textTweens.push(gsap.fromTo(words, { yPercent: 120 }, {
        yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
      }));
    });
    $$('[data-scrub-words]').forEach((el) => {
      const words = splitWords(el, false);
      textTweens.push(gsap.fromTo(words, { opacity: 0.13 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true },
      }));
    });
  };
  rebuildText();

  /* About avatar spin-in */
  gsap.fromTo('.about__avatar', { rotate: -25, scale: 0.6 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.about__avatar', start: 'top bottom', end: 'top 60%', scrub: 1 } });

  /* Project: clip-path expand + inner parallax */
  gsap.fromTo('.project__clip', { clipPath: 'polygon(0% 100%, 100% 74%, 100% 100%, 0% 100%)' }, {
    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none',
    scrollTrigger: { trigger: '.project__media', start: 'top 95%', end: 'center 55%', scrub: true },
  });
  gsap.fromTo('.project__clip img', { scale: 1.35, yPercent: -7 }, {
    scale: 1.02, yPercent: 7, ease: 'none',
    scrollTrigger: { trigger: '.project__media', start: 'top bottom', end: 'bottom top', scrub: true },
  });
  gsap.fromTo('[data-tags] li', { y: 26, opacity: 0, scale: 0.7 }, {
    y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(2)', stagger: 0.08,
    scrollTrigger: { trigger: '[data-tags]', start: 'top 92%' },
  });

  /* Skills: stacked cards recede as the next one slides over; the percentage counts up with the bar */
  const skills = $$('.skill');
  skills.forEach((card, i) => {
    ScrollTrigger.create({
      trigger: card, start: 'top 85%', once: true,
      onEnter: () => {
        card.classList.add('is-in');
        $$('[data-counter]', card).forEach((el) => {
          const n = { v: 0 };
          gsap.to(n, { v: Number(el.dataset.counter) || 0, duration: 1.8, delay: 0.2, ease: 'expo.out', onUpdate: () => { el.textContent = `${Math.round(n.v)}%`; } });
        });
      },
    });
    gsap.fromTo($('.skill__glyph', card), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 80%' } });
    const next = skills[i + 1];
    if (!next) return;
    gsap.to($('.skill__card', card), {
      scale: 0.9 + i * 0.03, '--dim': 0.35, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: () => `top ${parseFloat(getComputedStyle(next).top)}px`, scrub: true, invalidateOnRefresh: true },
    });
  });

  /* Journey: pinned horizontal scroll on desktop, staggered cards on phones */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const track = $('.journey__track');
    const viewport = $('.journey__viewport');
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const pinST = {
      trigger: '.journey__pin', start: 'top top', end: () => `+=${distance()}`,
      pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
    };
    gsap.timeline({ scrollTrigger: pinST })
      .to(track, { x: () => (root.dir === 'rtl' ? 1 : -1) * distance(), ease: 'none' }, 0)
      .fromTo('.journey__progress i', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      .fromTo('.journey__line i', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      .fromTo('.step__num', { xPercent: 0 }, { xPercent: () => (root.dir === 'rtl' ? 1 : -1) * 30, ease: 'none' }, 0);
    gsap.fromTo('.step', { y: 80, opacity: 0, rotate: 3 }, {
      y: 0, opacity: 1, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: '.journey__pin', start: 'top 70%' },
    });
  });
  mm.add('(max-width: 899px)', () => {
    $$('.step').forEach((step) => gsap.fromTo(step, { y: 70, opacity: 0, rotate: -2 }, {
      y: 0, opacity: 1, rotate: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: step, start: 'top 90%' },
    }));
  });

  /* Journey: the step nearest the viewport centre is the current station */
  const steps = $$('.step:not(.step--cta)');
  let currentStep = null;
  ScrollTrigger.create({
    trigger: '.journey', start: 'top bottom', end: 'bottom top',
    onUpdate: () => {
      const cx = innerWidth / 2, cy = innerHeight / 2;
      let best = null, bestD = Infinity;
      steps.forEach((st) => {
        const r = st.getBoundingClientRect();
        const d = isDesktop() ? Math.abs(r.left + r.width / 2 - cx) : Math.abs(r.top + r.height / 2 - cy);
        if (d < bestD) { bestD = d; best = st; }
      });
      if (best !== currentStep) { currentStep?.classList.remove('is-current'); best?.classList.add('is-current'); currentStep = best; }
    },
    onLeave: () => { currentStep?.classList.remove('is-current'); currentStep = null; },
    onLeaveBack: () => { currentStep?.classList.remove('is-current'); currentStep = null; },
  });

  /* Contact */
  gsap.fromTo('.cta-circle', { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.contact__grid', start: 'top 85%' } });

  /* Footer giant name rises letter by letter */
  gsap.fromTo('.footer__giant .c', { yPercent: 105 }, {
    yPercent: 0, ease: 'none', stagger: 0.04,
    scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
  });

  /* Pointer-only niceties: magnetic buttons + custom cursor */
  let placeCursor = () => {};
  if (finePointer) {
    $$('.magnetic').forEach((el) => {
      const strength = el.classList.contains('cta-circle') ? 0.4 : 0.22;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    const cursor = $('.cursor');
    const dot = $('.cursor__dot');
    const ring = $('.cursor__ring');
    const label = $('.cursor__label');
    root.classList.add('has-cursor');
    cursor.classList.add('is-out');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('pointermove', (e) => {
      cursor.classList.remove('is-out');
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    }, { passive: true });
    placeCursor = (x, y) => {
      gsap.set([dot, ring], { x, y });
      cursor.classList.remove('is-out');
      gsap.fromTo(ring, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(2)' });
    };
    document.addEventListener('pointerleave', () => cursor.classList.add('is-out'));
    document.addEventListener('pointerover', (e) => {
      const labelled = e.target.closest('[data-cursor]');
      const interactive = e.target.closest('a, button');
      const onName = !labelled && !interactive && !!e.target.closest('.hero__stage') && !e.target.closest('.hero__photo.is-living');
      cursor.classList.toggle('is-label', !!labelled);
      cursor.classList.toggle('is-hover', !labelled && !!interactive);
      cursor.classList.toggle('is-cross', onName);
      if (labelled) label.textContent = t(labelled.dataset.cursor);
    });
  }

  /* ============================================================ WOW mode
     Opt-in maximal motion: colour-cycling accent, scroll-velocity skew,
     3D tilt, waving/scattering hero letters, text scramble, tap sparks,
     a glow that follows the finger/pointer and a turbo marquee. */
  const wowBtn = $('[data-wow-toggle]');
  const fxFront = $('.fx--front');
  const blob = $('.wow-blob');
  const WOW_COLORS = ['#55f29a', '#5ee7ff', '#b388ff', '#ff7ad9', '#ffd166'];
  const heroChars = $$('.hero__line .c');
  const skewTargets = $$('.title, .contact__title, .manifesto p, .project__media, .step, .marquee, .footer__giant');
  const tiltTargets = $$('.project__media, .skill__card, .step, .hero__photo, .about__avatar');
  const skewTo = gsap.quickTo(skewTargets, 'skewY', { duration: 0.5, ease: 'power3' });
  const blobX = gsap.quickTo(blob, 'x', { duration: 1.2, ease: 'power3' });
  const blobY = gsap.quickTo(blob, 'y', { duration: 1.2, ease: 'power3' });
  gsap.set(blob, { x: innerWidth / 2, y: innerHeight / 3 });
  let colorCycle = null;
  let wave = null;

  function sparkBurst(x, y, count = 18, spread = 170) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = i % 3 ? 'spark' : 'spark spark--round';
      s.style.background = WOW_COLORS[i % WOW_COLORS.length];
      fxFront.appendChild(s);
      const angle = Math.random() * Math.PI * 2;
      const dist = spread * (0.35 + Math.random() * 0.65);
      gsap.fromTo(s, { x, y, scale: gsap.utils.random(0.8, 1.8), rotate: 0 }, {
        x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist + 60,
        rotate: gsap.utils.random(-720, 720), scale: 0,
        duration: gsap.utils.random(0.8, 1.5), ease: 'expo.out', onComplete: () => s.remove(),
      });
    }
  }

  const SCRAMBLE = { en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>', ar: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي٠١٢٣٤٥٦٧٨٩' };
  function scramble(el) {
    if (el.children.length || el.dataset.scrambling) return;
    const final = el.textContent;
    const pool = SCRAMBLE[lang];
    el.dataset.scrambling = '1';
    const state = { p: 0 };
    gsap.to(state, {
      p: 1, duration: 0.9, ease: 'power2.out',
      onUpdate: () => {
        const done = Math.floor(final.length * state.p);
        el.textContent = final.slice(0, done) + Array.from(final.slice(done), (ch) => (ch === ' ' ? ' ' : pool[(Math.random() * pool.length) | 0])).join('');
      },
      onComplete: () => { el.textContent = final; delete el.dataset.scrambling; },
    });
  }
  const scrambleTargets = () => $$('.eyebrow [data-i18n], .hero__role, .label, .step__state [data-i18n], .step__state[data-i18n], .links__label');
  scrambleTargets().forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', onEnter: () => wowOn && scramble(el) }));

  function startColorCycle() {
    colorCycle?.kill();
    const dark = root.dataset.theme !== 'light';
    root.style.removeProperty('--accent-text');
    colorCycle = gsap.timeline({ repeat: -1 });
    [...WOW_COLORS.slice(1), WOW_COLORS[0]].forEach((c) => {
      colorCycle.to(root, { '--accent': c, ...(dark ? { '--accent-text': c } : {}), duration: 1.8, ease: 'sine.inOut' });
    });
  }
  onThemeChange = () => { if (wowOn) startColorCycle(); };

  function onPointer(e) {
    if (!wowOn) return;
    blobX(e.clientX); blobY(e.clientY);
  }
  function onTap(e) {
    if (!wowOn || e.target.closest('[data-wow-toggle]')) return;
    sparkBurst(e.clientX, e.clientY, 14, 130);
  }
  function onTilt(e) {
    if (!wowOn) return;
    const el = e.currentTarget;
    if (el.classList.contains('is-living')) return;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      rotationY: ((e.clientX - r.left) / r.width - 0.5) * 22,
      rotationX: -((e.clientY - r.top) / r.height - 0.5) * 22,
      transformPerspective: 900, duration: 0.6, ease: 'power3',
    });
  }
  function resetTilt(e) { gsap.to(e.currentTarget, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, .5)' }); }
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerdown', (e) => { onPointer(e); onTap(e); }, { passive: true });
  tiltTargets.forEach((el) => {
    el.addEventListener('pointermove', onTilt);
    el.addEventListener('pointerleave', resetTilt);
    el.addEventListener('pointerup', resetTilt);
  });

  // Velocity skew; phones get a gentle idle drift on the glow so it lives without a pointer.
  let idle = 0;
  gsap.ticker.add((time) => {
    if (!wowOn) return;
    skewTo(gsap.utils.clamp(-12, 12, velocity / -220));
    if (!finePointer && ++idle % 90 === 0) {
      blobX(innerWidth * (0.5 + Math.sin(time * 0.7) * 0.35));
      blobY(innerHeight * (0.45 + Math.cos(time * 0.5) * 0.3));
    }
  });

  function setWow(on, { silent = false } = {}) {
    wowOn = on;
    root.classList.toggle('wow', on);
    wowBtn.setAttribute('aria-pressed', String(on));
    store.set('om-wow', on ? '1' : '0');
    const r = wowBtn.getBoundingClientRect();
    const bx = r.left + r.width / 2;
    const by = r.top + r.height / 2;

    if (on) {
      if (!silent) {
        // Activation: inverted flash from the button + a big confetti burst.
        const flash = document.createElement('div');
        flash.className = 'wow-flash';
        fxFront.appendChild(flash);
        const end = Math.hypot(Math.max(bx, innerWidth - bx), Math.max(by, innerHeight - by));
        gsap.timeline({ onComplete: () => flash.remove() })
          .fromTo(flash, { clipPath: `circle(0px at ${bx}px ${by}px)` }, { clipPath: `circle(${end}px at ${bx}px ${by}px)`, duration: 0.55, ease: 'expo.in' })
          .to(flash, { opacity: 0, duration: 0.6, ease: 'power2.out' });
        sparkBurst(bx, by, 40, Math.min(innerWidth, 520));
        setTimeout(() => sparkBurst(innerWidth / 2, innerHeight / 2, 36, Math.min(innerWidth * 0.8, 600)), 380);
        toast(t('wowOn'));
      }
      startColorCycle();
      // Hero letters explode and snap back, then keep waving.
      gsap.killTweensOf(heroChars);
      gsap.fromTo(heroChars, {
        x: () => gsap.utils.random(-140, 140), y: () => gsap.utils.random(-180, 120),
        rotate: () => gsap.utils.random(-120, 120), scale: () => gsap.utils.random(0.4, 1.8),
      }, {
        x: 0, y: 0, rotate: 0, scale: 1, yPercent: 0, duration: 1.6, ease: 'elastic.out(1, .45)', stagger: 0.025,
        onComplete: () => {
          if (!wowOn) return;
          wave = gsap.to(heroChars, {
            yPercent: -16, rotate: (i) => (i % 2 ? 6 : -6), duration: 0.75, ease: 'sine.inOut',
            stagger: { each: 0.08, repeat: -1, yoyo: true },
          });
        },
      });
      scrambleTargets().forEach((el) => { const b = el.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) scramble(el); });
    } else {
      if (!silent) toast(t('wowOff'));
      colorCycle?.kill(); colorCycle = null;
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-text');
      wave?.kill(); wave = null;
      gsap.to(heroChars, { x: 0, y: 0, yPercent: 0, rotate: 0, scale: 1, duration: 0.8, ease: 'expo.out', overwrite: true });
      gsap.to(skewTargets, { skewY: 0, duration: 0.6, overwrite: 'auto' });
      gsap.to(tiltTargets, { rotationX: 0, rotationY: 0, duration: 0.6, overwrite: 'auto' });
    }
  }
  wowBtn.addEventListener('click', () => setWow(!wowOn));
  const wantWow = store.get('om-wow') === '1';

  runIntro();
  if (wantWow) heroTl.eventCallback('onComplete', () => setWow(true, { silent: true }));
})();
