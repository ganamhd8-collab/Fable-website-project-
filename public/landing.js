/* FABLE — Cinematic Scrolling Narrative Controller */
(() => {
  'use strict';

  const STORAGE_KEY = 'fable-state';
  const WA_NUM = '201000000000';

  const DICT = {
    en: {
      navStory: 'The Story',
      navPieces: 'Services',
      navConnection: 'How It Works',
      navStories: 'Stories',
      navLogin: 'Log In',
      navGetStarted: 'Get Started',
      s1Kicker: 'Scene 01 · The Beginning',
      s1TitleHtml: 'Every great story starts with a <span class="editorial-accent">moment.</span>',
      s1Sub: 'From scattered ideas to one beautiful story — FABLE brings together Egypt’s creative event professionals so your celebration feels effortless.',
      s1Primary: 'Start Your Story',
      s1Secondary: 'Explore How It Works',
      s1Cue: 'Scroll to see how every piece comes together',
      fragPhoto: 'Photography',
      fragDecor: 'Decor',
      s2Kicker: 'Scene 02 · The Pieces',
      s2TitleHtml: 'Every detail has a <span class="editorial-accent">part</span> to play.',
      s2Lead: 'An unforgettable celebration is woven from many distinct crafts — from the light in the room to the music that fills it.',
      p1Tag: 'Venues',
      p1Cap: 'Spaces with atmosphere, capacity, and character.',
      p2Tag: 'Beauty & Makeup',
      p2Cap: 'Artists who shape timeless, camera-ready confidence.',
      p3Tag: 'Decoration',
      p3Cap: 'Florals, tablescapes, and lighting styled for your story.',
      p4Tag: 'Photography',
      p4Cap: 'Candid frames that outlive the evening.',
      p5Tag: 'Catering',
      p5Cap: 'Hospitality crafted around your guests.',
      p6Tag: 'DJs & Entertainment',
      p6Cap: 'Rhythm and sound that carry the night.',
      p7Tag: 'Videography',
      p7Cap: 'Cinematic films you will revisit for years.',
      p8Tag: 'Cakes & Desserts',
      p8Cap: 'Artisanal tiered cakes crafted to match your theme.',
      s3Kicker: 'Scene 03 · The Connection',
      s3TitleHtml: 'All the right people. <span class="editorial-accent">One place.</span>',
      s3Lead: 'Instead of juggling scattered messages and guesswork, FABLE aligns independent creatives around your date, guest count, and governorate.',
      cn1Title: 'Photography & Film',
      cn1Sub: 'Verified availability',
      cn2Title: 'Decor & Venues',
      cn2Sub: 'Capacity matched',
      cn3Title: 'Makeup & Hair',
      cn3Sub: 'Curated stylists',
      cn4Title: 'Catering & Music',
      cn4Sub: 'Transparent pricing',
      connTag: 'Unified by FABLE',
      connCenterTitle: 'One date. One plan. Zero chaos.',
      connCenterSub: 'Compare portfolios, transparent packages, and real reviews side by side.',
      s4Kicker: 'Scene 04 · The Experience',
      s4TitleHtml: 'You imagine it. <span class="editorial-accent">We bring it together.</span>',
      s4Lead: 'When every creative professional is aligned in one place, planning stops feeling like logistics and starts feeling like anticipation.',
      mProviders: 'Verified providers across Egypt',
      mServices: 'Creative service categories',
      mReviews: 'Genuine customer reviews',
      mRating: 'Average provider rating',
      s4Cta: 'Enter the Marketplace',
      s5Kicker: 'Scene 05 · Real Stories, Real People',
      s5TitleHtml: 'Made memorable by the <span class="editorial-accent">people</span> behind it.',
      s5Lead: 'Real ratings, genuine reviews, and top-rated professionals currently featured on FABLE.',
      s6Kicker: 'Scene 06 · The Final Reveal',
      s6TitleHtml: 'Your next story <span class="editorial-accent">starts here.</span>',
      s6Lead: 'Discover trusted photographers, venues, stylists, and planners — and bring your celebration to life in one place.',
      s6Primary: 'Get Started',
      s6Secondary: 'Browse Marketplace',
      footerTagline: 'FABLE is where all the pieces of a memorable story come together.',
      footerNav: 'Story',
      footerAccount: 'Platform',
      footerConnect: 'Connect',
      footerWa: 'Chat on WhatsApp',
      footerCopy: '© 2026 FABLE · Plan it. Book it. Throw it.',
      footerTerms: 'Terms of Service',
      footerPrivacy: 'Privacy Policy',
      topRated: 'Top rated',
      reviewsWord: 'reviews',
      fromLabel: 'From',
      termsTitle: 'Terms of Service',
      termsBody: 'FABLE connects event hosts with independent creative professionals across Egypt. All package prices and availability are checked against your event date and guest count.',
      privacyTitle: 'Privacy Policy',
      privacyBody: 'Account credentials are protected with salted password hashing. Your favorites, event plans, and bookings are used solely to deliver your FABLE experience.'
    },
    ar: {
      navStory: 'القصة',
      navPieces: 'الخدمات',
      navConnection: 'كيف نعمل',
      navStories: 'التجارب',
      navLogin: 'تسجيل الدخول',
      navGetStarted: 'ابدأ الآن',
      s1Kicker: 'المشهد 01 · البداية',
      s1TitleHtml: 'كل قصة عظيمة تبدأ <span class="editorial-accent">بلحظة.</span>',
      s1Sub: 'من أفكار متفرقة إلى قصة واحدة متكاملة — تجمع FABLE نخبة المبدعين ومقدمي خدمات الفعاليات في مصر لتعيش مناسبتك بلا عناء.',
      s1Primary: 'ابدأ قصتك',
      s1Secondary: 'اكتشف كيف نعمل',
      s1Cue: 'مرّر للأسفل لترى كيف تجتمع كل التفاصيل معًا',
      fragPhoto: 'التصوير',
      fragDecor: 'الديكور',
      s2Kicker: 'المشهد 02 · التفاصيل',
      s2TitleHtml: 'لكل تفصيلة <span class="editorial-accent">دور</span> في المشهد.',
      s2Lead: 'تُنسج المناسبة التي لا تُنسى من حرف إبداعية متعددة — من إضاءة المكان إلى الموسيقى التي تملأ الأجواء.',
      p1Tag: 'القاعات والأماكن',
      p1Cap: 'مساحات مختارة بطابعها وسعتها المثالية لضيوفك.',
      p2Tag: 'الجمال والمكياج',
      p2Cap: 'فنانون يمنحونك إطلالة خالدة تليق بعدسات الكاميرا.',
      p3Tag: 'الديكور والزهور',
      p3Cap: 'تنسيقات وزهور وإضاءة مصممة لتعكس قصتك.',
      p4Tag: 'التصوير الفوتوغرافي',
      p4Cap: 'لقطات عفوية تبقى حية بعد انتهاء الأمسية.',
      p5Tag: 'الضيافة والطعام',
      p5Cap: 'قوائم ضيافة مصممة بعناية لراحة ضيوفك.',
      p6Tag: 'الموسيقى والترفيه',
      p6Cap: 'إيقاع وأجواء تحمل بهجة الليلة من بدايتها.',
      p7Tag: 'تصوير الفيديو',
      p7Cap: 'أفلام سينمائية تعيد إليك أجواء الحدث بكل تفاصيله.',
      p8Tag: 'الكعك والحلويات',
      p8Cap: 'كيكات متعددة الطوابق مصممة خصيصًا لمناسبتك.',
      s3Kicker: 'المشهد 03 · الترابط',
      s3TitleHtml: 'الأشخاص المناسبون. <span class="editorial-accent">في مكان واحد.</span>',
      s3Lead: 'بدلًا من تشتت الرسائل والتخمين، توحّد FABLE المبدعين المستقلين حول تاريخك وعدد ضيوفك ومحافظتك.',
      cn1Title: 'التصوير والفيديو',
      cn1Sub: 'توافر متحقق منه',
      cn2Title: 'الديكور والقاعات',
      cn2Sub: 'سعة متوافقة',
      cn3Title: 'المكياج والشعر',
      cn3Sub: 'متخصصون مختارون',
      cn4Title: 'الضيافة والموسيقى',
      cn4Sub: 'أسعار شفافة',
      connTag: 'تجمعهم FABLE',
      connCenterTitle: 'تاريخ واحد. خطة واحدة. بلا فوضى.',
      connCenterSub: 'قارن الأعمال والباقات الشفافة والتقييمات الحقيقية جنبًا إلى جنب.',
      s4Kicker: 'المشهد 04 · التجربة',
      s4TitleHtml: 'تخيّلها أنت. <span class="editorial-accent">ونحن نجمع تفاصيلها.</span>',
      s4Lead: 'حين يجتمع كل محترف مبدع في مكان واحد، يتحول التخطيط من عبء إلى متعة وترقّب جميل.',
      mProviders: 'مقدم خدمة موثوق في مصر',
      mServices: 'فئات خدمات إبداعية',
      mReviews: 'تقييمات عملاء حقيقية',
      mRating: 'متوسط تقييم مقدمي الخدمات',
      s4Cta: 'ادخل إلى السوق',
      s5Kicker: 'المشهد 05 · قصص حقيقية',
      s5TitleHtml: 'صنعها <span class="editorial-accent">أشخاص</span> شغوفون بالتفاصيل.',
      s5Lead: 'تقييمات حقيقية وآراء موثقة ونخبة من أعلى مقدمي الخدمات تقييمًا على FABLE.',
      s6Kicker: 'المشهد 06 · الختام',
      s6TitleHtml: 'قصتك القادمة <span class="editorial-accent">تبدأ من هنا.</span>',
      s6Lead: 'اكتشف المصورين والقاعات والمنسقين المناسبين لك، وابدأ في صنع مناسبتك القادمة في مكان واحد.',
      s6Primary: 'ابدأ الآن',
      s6Secondary: 'تصفح السوق',
      footerTagline: 'FABLE هي المكان الذي تجتمع فيه كل تفاصيل القصة التي لا تُنسى.',
      footerNav: 'القصة',
      footerAccount: 'المنصة',
      footerConnect: 'تواصل معنا',
      footerWa: 'تواصل عبر واتساب',
      footerCopy: '© 2026 FABLE · خطط لها. احجزها. وعش اللحظة.',
      footerTerms: 'شروط الاستخدام',
      footerPrivacy: 'سياسة الخصوصية',
      topRated: 'الأعلى تقييمًا',
      reviewsWord: 'تقييم',
      fromLabel: 'تبدأ من',
      termsTitle: 'شروط الاستخدام',
      termsBody: 'تربط منصة FABLE أصحاب الفعاليات بمقدمي الخدمات المحترفين في مصر مع التحقق الفوري من التوافر والأسعار.',
      privacyTitle: 'سياسة الخصوصية',
      privacyBody: 'تُحفظ بيانات الحسابات بتشفير آمن وتُستخدم خططك ومفضلتك وحجوزاتك لتقديم تجربتك على FABLE فقط.'
    }
  };

  const SV_AR = {
    venue: 'قاعات',
    decor: 'ديكور',
    catering: 'تقديم الطعام',
    cakes: 'الكعك',
    photo: 'التصوير',
    video: 'الفيديو',
    makeup: 'المكياج',
    hair: 'تصفيف الشعر',
    planner: 'منظمو الحفلات',
    dj: 'الدي جي والموسيقى',
    entertainment: 'الترفيه',
    supplies: 'مستلزمات الحفلات'
  };

  let state = { lang: 'en' };
  let catalog = null;
  let motionActive = false;
  let storiesAnimated = false;

  const t = k => (DICT[state.lang] && DICT[state.lang][k]) || DICT.en[k] || k;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      state.lang = raw.lang === 'ar' ? 'ar' : 'en';
    } catch (_) {
      state.lang = 'en';
    }
  }

  function saveLang(lang) {
    state.lang = lang;
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      raw.lang = lang;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = state.lang === 'ar' ? 'English' : 'العربية';

    if (catalog) renderCatalogContent();
  }

  function serviceLabel(key) {
    if (state.lang === 'ar' && SV_AR[key]) return SV_AR[key];
    const svc = catalog && catalog.services.find(s => s.key === key);
    return svc ? svc.name : key;
  }

  function govLabel(key) {
    const gov = catalog && (catalog.governorates || []).find(g => g.key === key);
    if (!gov) return '';
    return state.lang === 'ar' ? gov.nameAr : gov.name;
  }

  function renderCatalogContent() {
    if (!catalog) return;

    const providers = catalog.providers || [];
    const services = catalog.services || [];
    const totalReviews = providers.reduce((sum, p) => sum + (p.reviews ? p.reviews.length : 0), 0);
    const avgRating = providers.length
      ? (providers.reduce((sum, p) => sum + Number(p.r || 0), 0) / providers.length).toFixed(1)
      : '—';

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt('metric-providers', providers.length.toLocaleString('en-US'));
    setTxt('metric-services', services.length.toLocaleString('en-US'));
    setTxt('metric-reviews', totalReviews.toLocaleString('en-US'));
    setTxt('metric-rating', avgRating);

    // Featured Creators (4 distinct services from real catalog)
    const creatorsEl = document.getElementById('featured-creators-list');
    if (creatorsEl) {
      const sorted = [...providers].sort((a, b) => b.r - a.r || b.nr - a.nr);
      const picked = [];
      const seenSvc = new Set();
      for (const p of sorted) {
        if (!seenSvc.has(p.s)) {
          seenSvc.add(p.s);
          picked.push(p);
        }
        if (picked.length === 4) break;
      }

      creatorsEl.innerHTML = picked.map(p => {
        const photo = (p.photos && p.photos[0]) || '/img/photo-1.jpg';
        const price = p.pk && p.pk[0] ? `EGP ${Math.round(p.pk[0].p).toLocaleString('en-US')}` : '';
        return `
          <article class="creator-row">
            <img src="${esc(photo)}" alt="${esc(p.n)}" loading="lazy">
            <div>
              <div class="creator-meta">
                <span class="creator-tag">${esc(serviceLabel(p.s))}</span>
                <span class="creator-rating"><span class="gold-star">★</span> ${esc(p.r)} (${esc(p.nr)} ${esc(t('reviewsWord'))})</span>
              </div>
              <h3>${esc(p.n)}</h3>
              <p>${esc(govLabel(p.gov))}${p.a ? ' · ' + esc(p.a) : ''}${price ? ' · ' + esc(t('fromLabel')) + ' ' + esc(price) : ''}</p>
            </div>
          </article>`;
      }).join('');
    }

    // Real Customer Voices (genuine reviews from catalog)
    const quotesEl = document.getElementById('real-quotes-list');
    if (quotesEl) {
      const quotes = [];
      const seenTexts = new Set();
      for (const p of providers) {
        if (!p.reviews || !p.reviews.length) continue;
        for (const r of p.reviews) {
          if (seenTexts.has(r.text)) continue;
          seenTexts.add(r.text);
          quotes.push({
            author: r.author,
            rating: r.rating || 5,
            text: r.text,
            provider: p.n,
            service: serviceLabel(p.s)
          });
          break;
        }
        if (quotes.length === 3) break;
      }

      quotesEl.innerHTML = quotes.map(q => `
        <blockquote class="quote-block">
          <div class="quote-stars" aria-label="${q.rating} out of 5 stars">${'★'.repeat(q.rating)}</div>
          <p class="quote-text">“${esc(q.text)}”</p>
          <footer class="quote-author">${esc(q.author)} <span class="quote-context">· ${esc(q.provider)} (${esc(q.service)})</span></footer>
        </blockquote>`).join('');
    }

    animateDynamicStories();
  }

  function initStoryMotion() {
    if (typeof window.gsap === 'undefined') return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      motionActive = true;

      // Optional Lenis smooth scroll synced with ScrollTrigger
      if (typeof window.Lenis !== 'undefined' && ScrollTrigger) {
        const lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }

      // Continuous story progress hairline
      if (ScrollTrigger) {
        gsap.to('#story-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: 'main',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2
          }
        });
      }

      // SCENE 01 — The Beginning (Cinematic Expanding Stage)
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.85 } });
      heroTl
        .from('.hero-headline', { y: 30, autoAlpha: 0, duration: 0.9, clearProps: 'transform,opacity,visibility' })
        .from('.hero-sub', { y: 20, autoAlpha: 0, duration: 0.7, clearProps: 'transform,opacity,visibility' }, '-=0.55')
        .from('.hero-actions .btn', { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.6, clearProps: 'transform,opacity,visibility' }, '-=0.45')
        .from('#hero-cinema-stage', { clipPath: 'inset(10% 6% 10% 6% round 32px)', scale: 0.96, autoAlpha: 0, duration: 1.05, clearProps: 'transform,opacity,visibility,clipPath' }, '-=0.55')
        .from('.cinema-chip', { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.5, clearProps: 'transform,opacity,visibility' }, '-=0.5');

      if (!ScrollTrigger) return;

      // Desktop-only rich scroll choreography
      mm.add('(min-width: 768px)', () => {
        // Scene 01 -> 02 Transition: Expanding cinema stage & subtle lens zoom on scroll
        gsap.to('#hero-cinema-stage', {
          scale: 1.03,
          y: -18,
          ease: 'none',
          scrollTrigger: { trigger: '#scene-beginning', start: 'top top', end: 'bottom top', scrub: 1 }
        });
        gsap.to('#hero-cinema-img', {
          scale: 1.09,
          ease: 'none',
          scrollTrigger: { trigger: '#scene-beginning', start: 'top top', end: 'bottom top', scrub: 1 }
        });

        // Scene 02 — Kinetic Dual-Track Filmstrip moving in opposing directions
        gsap.from('.piece-frame', {
          clipPath: 'inset(100% 0% 0% 0% round 24px)',
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '#scene-pieces', start: 'top 80%', once: true }
        });

        gsap.to('#pieces-track-1', {
          xPercent: -14,
          ease: 'none',
          scrollTrigger: { trigger: '#scene-pieces', start: 'top bottom', end: 'bottom top', scrub: 1.1 }
        });

        gsap.fromTo('#pieces-track-2',
          { xPercent: -16 },
          {
            xPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: '#scene-pieces', start: 'top bottom', end: 'bottom top', scrub: 1.1 }
          }
        );

        // Scene 03 — The Connection: Scattered nodes converge + SVG threads draw
        const connStage = document.getElementById('connection-stage');
        if (connStage) {
          gsap.from('.conn-node-tl', {
            x: -44, y: -24, autoAlpha: 0.5, ease: 'power2.out', clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: connStage, start: 'top 82%', end: 'center 62%', scrub: 1 }
          });
          gsap.from('.conn-node-tr', {
            x: 44, y: -24, autoAlpha: 0.5, ease: 'power2.out', clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: connStage, start: 'top 82%', end: 'center 62%', scrub: 1 }
          });
          gsap.from('.conn-node-bl', {
            x: -44, y: 24, autoAlpha: 0.5, ease: 'power2.out', clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: connStage, start: 'top 82%', end: 'center 62%', scrub: 1 }
          });
          gsap.from('.conn-node-br', {
            x: 44, y: 24, autoAlpha: 0.5, ease: 'power2.out', clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: connStage, start: 'top 82%', end: 'center 62%', scrub: 1 }
          });

          gsap.utils.toArray('.conn-thread').forEach(path => {
            const len = path.getTotalLength ? path.getTotalLength() : 320;
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
            gsap.to(path, {
              strokeDashoffset: 0,
              ease: 'none',
              scrollTrigger: { trigger: connStage, start: 'top 78%', end: 'center 55%', scrub: 1 }
            });
          });
        }
      });

      // Scene 04 — The Experience: Unified celebration reveal
      const expVis = document.getElementById('experience-visual');
      if (expVis) {
        gsap.from(expVis, {
          clipPath: 'inset(10% 10% 10% 10% round 30px)',
          scale: 0.96,
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: { trigger: expVis, start: 'top 82%', once: true }
        });
      }

      // Scene 06 — The Final Reveal
      gsap.from('.final-box > *', {
        y: 22,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '#scene-final', start: 'top 82%', once: true }
      });
    });
  }

  function animateDynamicStories() {
    if (!motionActive || storiesAnimated || typeof window.gsap === 'undefined') return;
    storiesAnimated = true;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!ScrollTrigger) return;

    gsap.from('.creator-row', {
      y: 22,
      autoAlpha: 0,
      stagger: 0.09,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: '#scene-stories', start: 'top 80%', once: true }
    });

    gsap.from('.quote-block', {
      y: 22,
      autoAlpha: 0,
      stagger: 0.1,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: '#scene-stories', start: 'top 80%', once: true }
    });
  }

  function openLegalModal(kind) {
    const backdrop = document.getElementById('legal-modal');
    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;
    titleEl.textContent = kind === 'privacy' ? t('privacyTitle') : t('termsTitle');
    bodyEl.innerHTML = `<p style="color:var(--ink-muted);margin:10px 0 0">${esc(kind === 'privacy' ? t('privacyBody') : t('termsBody'))}</p>`;
    backdrop.hidden = false;
  }

  function closeLegalModal() {
    const backdrop = document.getElementById('legal-modal');
    if (backdrop) backdrop.hidden = true;
  }

  function bindEvents() {
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        saveLang(state.lang === 'en' ? 'ar' : 'en');
        applyTranslations();
      });
    }

    const burger = document.getElementById('nav-burger');
    const mobileMenu = document.getElementById('mobile-menu');
    if (burger && mobileMenu) {
      burger.addEventListener('click', () => {
        const open = mobileMenu.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    document.querySelectorAll('[data-legal]').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        openLegalModal(link.getAttribute('data-legal'));
      });
    });

    const closeBtn = document.getElementById('legal-modal-close');
    const backdrop = document.getElementById('legal-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeLegalModal);
    if (backdrop) {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) closeLegalModal();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeLegalModal();
    });

    const waLink = document.getElementById('footer-wa-link');
    if (waLink) waLink.href = `https://wa.me/${WA_NUM}`;
  }

  async function init() {
    loadState();
    bindEvents();
    applyTranslations();
    initStoryMotion();

    try {
      const res = await fetch('/api/v1/catalog');
      if (!res.ok) throw new Error('Catalog load failed');
      catalog = await res.json();
      renderCatalogContent();
    } catch (_) {
      // Keep graceful layout if API is unavailable
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
