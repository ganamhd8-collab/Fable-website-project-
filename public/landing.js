/* FABLE — Cinematic Scrolling Narrative Controller */
(() => {
  'use strict';

  const STORAGE_KEY = 'fable-state';

  const DICT = {
    en: {
      navHome: 'Home',
      navExperience: 'Experience',
      navHow: 'How It Works',
      navAbout: 'About',
      navLogin: 'Log In',
      navGetStarted: 'Get Started',
      s1Title: 'Every Great Story Starts With a Moment.',
      s1Sub: 'Discover talented creators and trusted event professionals, all in one place. Find everything you need to bring your next celebration to life.',
      s1Primary: 'Start Your Story',
      s1Secondary: 'Explore Services',
      hmWed: 'Wedding',
      hmWedSub: 'Unforgettable vows & celebration',
      hmGrad: 'Graduation',
      hmGradSub: 'Milestone moments',
      hmBday: 'Celebration',
      hmBdaySub: 'Joyful moments',
      hmEng: 'Engagement',
      hmEngSub: 'The start of forever',
      hmBride: 'Bride To Be',
      hmBrideSub: 'Special moments',
      hmNight: 'Celebration',
      hmNightSub: 'Shared evenings',
      hmRing: 'Proposal',
      hmRingSub: 'Saying yes',
      hmGrad2: 'Graduation',
      hmGrad2Sub: 'Golden confetti',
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
      ourStatsTitle: 'Our Stats',
      ourStatsSub: 'Trusted creative pros & moments across Egypt',
      ourServicesTitle: 'Our Services',
      ourServicesSub: 'Everything your celebration needs — from venues and decor to beauty, photography, and music.',
      mProvidersShort: 'Verified Providers',
      mServicesShort: 'Creative Categories',
      mReviewsShort: 'Customer Reviews',
      mRatingShort: 'Average Rating',
      svc1: 'Makeup & Beauty',
      svc2: 'Photography',
      svc3: 'Videography',
      svc4: 'Event Decoration',
      svc5: 'Catering & Food',
      svc6: 'DJ & Music',
      svc7: 'Hair Styling',
      svc8: 'Event Planning',
      svc9: 'Flowers & Bouquets',
      svc10: 'Wedding Services',
      svc11: 'Entertainment',
      svc12: 'Event Accessories',
      howKicker: 'HOW IT WORKS',
      howTitleHtml: 'From scattered ideas to <span class="editorial-accent">one seamless celebration.</span>',
      howLead: 'Align makeup artists, hair stylists, decor, photographers, design arts, and DJs around your exact event date, guest count, and governorate in Egypt.',
      howS1Title: 'Set Your Date & Governorate',
      howS1Desc: 'Pick your celebration type, event date, guest count, and governorate across all 27 Egyptian governorates.',
      howS2Title: 'Compare Verified Creatives',
      howS2Desc: 'Explore makeup artists, hair stylists, decor, photographers, design arts, and DJs with real availability and transparent pricing.',
      howS3Title: 'Book Your Team in One Place',
      howS3Desc: 'Reserve your entire creative lineup with a clear 25% deposit, instant booking reference, and zero coordination chaos.',
      s5Kicker: 'Scene 05 · Real Stories, Real People',
      s5TitleHtml: 'Hear What Our Clients<br><span class="stories-title-light">Say About Us.</span>',
      s5Lead: 'Couples, families, and hosts across Egypt love how effortless it feels to discover verified photographers, venues, stylists, and planners in one place — with transparent packages, real availability, and zero guesswork.',
      testimonialTag: 'Testimonial',
      s6Kicker: 'Scene 06 · The Final Reveal',
      s6TitleHtml: 'Your next story <span class="editorial-accent">starts here.</span>',
      s6Lead: 'Discover trusted photographers, venues, stylists, and planners — and bring your celebration to life in one place.',
      s6Primary: 'Get Started',
      s6Secondary: 'Browse Marketplace',
      footerTagline: 'FABLE is where all the pieces of a memorable story come together.',
      footerNav: 'Story',
      footerAccount: 'Platform',
      footerConnect: 'Connect',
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
      navHome: 'الرئيسية',
      navExperience: 'التجربة',
      navHow: 'كيف نعمل',
      navAbout: 'عن FABLE',
      navLogin: 'تسجيل الدخول',
      navGetStarted: 'ابدأ الآن',
      s1Title: 'كل قصة عظيمة تبدأ بلحظة.',
      s1Sub: 'اكتشف المبدعين ومحترفي تنظيم الفعاليات الموثوقين في مكان واحد. كل ما تحتاجه لتنفيذ مناسبتك القادمة بكل تفاصيلها.',
      s1Primary: 'ابدأ قصتك',
      s1Secondary: 'استكشف الخدمات',
      hmWed: 'حفل زفاف',
      hmWedSub: 'لحظات فرح لا تُنسى',
      hmGrad: 'حفل تخرج',
      hmGradSub: 'فرحة الإنجاز معًا',
      hmBday: 'احتفال',
      hmBdaySub: 'لحظات مبهجة',
      hmEng: 'حفل خطوبة',
      hmEngSub: 'بداية حكاية جديدة',
      hmBride: 'عروس',
      hmBrideSub: 'لحظات خاصة',
      hmNight: 'أمسية احتفالية',
      hmNightSub: 'ذكريات تجمع الأحباب',
      hmRing: 'خطوبة',
      hmRingSub: 'لحظة القبول',
      hmGrad2: 'حفل تخرج',
      hmGrad2Sub: 'فرحة النجاح',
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
      ourStatsTitle: 'أرقامنا',
      ourStatsSub: 'محترفو فعاليات موثوقون ولحظات سعيدة في مصر',
      ourServicesTitle: 'خدماتنا',
      ourServicesSub: 'كل ما تحتاجه لمناسبتك في مكان واحد — من القاعات والديكور إلى التجميل والتصوير والموسيقى.',
      mProvidersShort: 'مقدم خدمة موثوق',
      mServicesShort: 'فئات إبداعية',
      mReviewsShort: 'تقييمات العملاء',
      mRatingShort: 'متوسط التقييم',
      svc1: 'المكياج والجمال',
      svc2: 'التصوير الفوتوغرافي',
      svc3: 'تصوير الفيديو',
      svc4: 'ديكور المناسبات',
      svc5: 'الضيافة والطعام',
      svc6: 'الدي جي والموسيقى',
      svc7: 'تصفيف الشعر',
      svc8: 'تخطيط الفعاليات',
      svc9: 'الزهور والباقات',
      svc10: 'خدمات الزفاف',
      svc11: 'الترفيه والعروض',
      svc12: 'إكسسوارات المناسبات',
      howKicker: 'كيف نعمل',
      howTitleHtml: 'من أفكار متفرقة إلى <span class="editorial-accent">احتفال متكامل.</span>',
      howLead: 'نسّق خبراء المكياج، مصففي الشعر، الديكور، المصورين، فنون التصميم، والدي جي حول تاريخ مناسبتك وعدد ضيوفك ومحافظتك في مصر.',
      howS1Title: 'حدد التاريخ والمحافظة',
      howS1Desc: 'اختر نوع المناسبة والتاريخ وعدد الضيوف والمحافظة من بين جميع محافظات مصر الـ 27.',
      howS2Title: 'قارن المبدعين الموثوقين',
      howS2Desc: 'استعرض خبراء المكياج، الشعر، الديكور، التصوير، فنون التصميم، والدي جي بتوافر حقيقي وأسعار واضحة.',
      howS3Title: 'احجز فريقك في مكان واحد',
      howS3Desc: 'أكد حجز فريقك بالكامل بعربون 25% واضح ورقم مرجعي فوري دون أي عناء في التنسيق.',
      s5Kicker: 'المشهد 05 · قصص حقيقية',
      s5TitleHtml: 'اسمع ما يقوله عملاؤنا<br><span class="stories-title-light">عن تجربتهم معنا.</span>',
      s5Lead: 'يُشيد عملاؤنا في جميع أنحاء مصر بسهولة اكتشاف المصورين والقاعات ومنسقي الديكور والمحترفين الموثوقين في مكان واحد — مع باقات واضحة وتوافر حقيقي دون أي عناء.',
      testimonialTag: 'تقييم عميل',
      s6Kicker: 'المشهد 06 · الختام',
      s6TitleHtml: 'قصتك القادمة <span class="editorial-accent">تبدأ من هنا.</span>',
      s6Lead: 'اكتشف المصورين والقاعات والمنسقين المناسبين لك، وابدأ في صنع مناسبتك القادمة في مكان واحد.',
      s6Primary: 'ابدأ الآن',
      s6Secondary: 'تصفح السوق',
      footerTagline: 'FABLE هي المكان الذي تجتمع فيه كل تفاصيل القصة التي لا تُنسى.',
      footerNav: 'القصة',
      footerAccount: 'المنصة',
      footerConnect: 'تواصل معنا',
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
  let activeMomentIdx = 0;
  let switchMoment = null;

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

  const FALLBACK_TESTIMONIALS = [
    { author: 'Salma Hassan', role: 'Wedding · Cairo', text: 'Every detail came together seamlessly. Comparing photographers and floral stylists in one place saved us weeks of scattered messages.', avatar: '/img/photo-1.jpg' },
    { author: 'Omar El-Masry', role: 'Engagement · Giza', text: 'Transparent packages and instant date availability made booking our engagement venue and decor completely stress-free.', avatar: '/img/photo-2.jpg' },
    { author: 'Nourhan Tarek', role: 'Bride To Be · Alexandria', text: 'Found my makeup artist and wedding planner on FABLE within an hour. Both arrived right on time and exceeded every expectation.', avatar: '/img/photo-3.jpg' },
    { author: 'Youssef Adel', role: 'Graduation · New Cairo', text: 'Booked photography, catering, and lighting for our graduation party with zero guesswork. Everything matched the portfolio photos.', avatar: '/img/photo-4.jpg' },
    { author: 'Mariam Sherif', role: 'Celebration · Zamalek', text: 'The reviews are genuine and detailed. Having verified pricing upfront helped us stay right on budget while keeping high quality.', avatar: '/img/photo-5.jpg' },
    { author: 'Karim Nabil', role: 'Wedding · Sheikh Zayed', text: 'Our videographer and DJ coordinated smoothly from the first timeline check. Guests are still talking about the atmosphere.', avatar: '/img/photo-6.jpg' },
    { author: 'Hana Mostafa', role: 'Proposal · Maadi', text: 'From custom florals to candid photography, every creative we booked through FABLE delivered with warmth and professionalism.', avatar: '/img/photo-7.jpg' },
    { author: 'Tarek Mansour', role: 'Birthday · Heliopolis', text: 'Simple, curated, and reliable. FABLE turned what usually feels like logistics into the most exciting part of our celebration.', avatar: '/img/photo-8.jpg' }
  ];

  function buildTestimonialCard(item, isAccent) {
    const quoteSvg = '<svg class="t-card-quote-mark" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true"><path d="M12.6 0C5.6 2.3 1.4 7.7 1.4 14.5c0 4.6 3.1 8 7.3 8 3.6 0 6.3-2.6 6.3-6.1 0-3.3-2.4-5.7-5.6-5.7-.9 0-1.7.2-2.4.5.7-3.4 3-6.2 6.8-7.9L12.6 0zm17.4 0c-7 2.3-11.2 7.7-11.2 14.5 0 4.6 3.1 8 7.3 8 3.6 0 6.3-2.6 6.3-6.1 0-3.3-2.4-5.7-5.6-5.7-.9 0-1.7.2-2.4.5.7-3.4 3-6.2 6.8-7.9L30 0z"/></svg>';
    return `
      <article class="t-card ${isAccent ? 't-card--accent' : 't-card--neutral'}">
        <span class="t-card-tag">${esc(t('testimonialTag'))}</span>
        <p class="t-card-text">“${esc(item.text)}”</p>
        ${quoteSvg}
        <div class="t-card-author">
          <img class="t-card-avatar" src="${esc(item.avatar)}" alt="${esc(item.author)}" width="40" height="40" loading="lazy">
          <div class="t-card-author-info">
            <span class="t-card-name">${esc(item.author)}</span>
            <span class="t-card-role">${esc(item.role)}</span>
          </div>
        </div>
      </article>`;
  }

  function renderTestimonials(items) {
    const topRow = document.getElementById('testimonials-row-top');
    const bottomRow = document.getElementById('testimonials-row-bottom');
    if (!topRow || !bottomRow) return;

    const list = (items && items.length >= 8 ? items.slice(0, 8) : [...(items || []), ...FALLBACK_TESTIMONIALS].slice(0, 8));
    const firstHalf = list.slice(0, 4);
    const secondHalf = list.slice(4, 8);

    const renderTrack = (arr, startAccent) => {
      const doubled = [...arr, ...arr];
      return doubled.map((item, idx) => buildTestimonialCard(item, (idx + (startAccent ? 0 : 1)) % 2 === 0)).join('');
    };

    topRow.innerHTML = renderTrack(firstHalf, true);
    bottomRow.innerHTML = renderTrack(secondHalf, false);
  }

  function renderCatalogContent() {
    if (!catalog) {
      renderTestimonials(FALLBACK_TESTIMONIALS);
      return;
    }

    const providers = catalog.providers || [];
    const services = catalog.services || [];
    const allReviews = providers.reduce((acc, p) => {
      if (Array.isArray(p.reviews) && p.reviews.length) {
        for (const r of p.reviews) acc.push(r);
      }
      return acc;
    }, []);
    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0
      ? (allReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / totalReviews).toFixed(1)
      : '—';

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt('metric-providers', providers.length.toLocaleString('en-US'));
    setTxt('metric-services', services.length.toLocaleString('en-US'));
    setTxt('metric-reviews', totalReviews.toLocaleString('en-US'));
    setTxt('metric-rating', avgRating);
    const starEl = document.getElementById('metric-rating-star');
    if (starEl) starEl.hidden = totalReviews === 0;

    // Real Customer Voices (8 genuine reviews from catalog)
    const quotes = [];
    const seenTexts = new Set();
    for (let i = 0; i < providers.length; i++) {
      const p = providers[i];
      if (!p.reviews || !p.reviews.length) continue;
      for (const r of p.reviews) {
        if (seenTexts.has(r.text)) continue;
        seenTexts.add(r.text);
        quotes.push({
          author: r.author,
          text: r.text,
          role: `${serviceLabel(p.s)} · ${govLabel(p.gov) || p.n}`,
          avatar: (p.photos && p.photos[0]) || `/img/photo-${(quotes.length % 12) + 1}.jpg`
        });
        break;
      }
      if (quotes.length === 8) break;
    }

    renderTestimonials(quotes);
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

      // SCENE 01 — Sticky Scroll-Through-Phone Showcase
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } });
      heroTl
        .from('.hero-headline', { y: 26, autoAlpha: 0, duration: 0.85, clearProps: 'transform,opacity,visibility' })
        .from('.hero-sub', { y: 16, autoAlpha: 0, duration: 0.6, clearProps: 'transform,opacity,visibility' }, '-=0.5')
        .from('.hero-actions .btn', { y: 14, autoAlpha: 0, stagger: 0.1, duration: 0.5, clearProps: 'transform,opacity,visibility' }, '-=0.45')
        .from('.phone-titanium-frame', { y: 22, autoAlpha: 0, duration: 0.85, clearProps: 'transform,opacity,visibility' }, '-=0.55');

      if (!ScrollTrigger) return;

      // Desktop-only sticky scroll-through-phone showcase (headline scrolls naturally off-screen above)
      mm.add('(min-width: 768px)', () => {
        const showcase = document.getElementById('hero-showcase-scroll');
        const viewport = document.getElementById('hero-gallery-viewport');
        const track = document.getElementById('hero-gallery-track');
        const cards = gsap.utils.toArray('.hero-card');
        if (showcase && viewport && track && cards.length >= 7) {
          const getMetrics = () => {
            const w = cards[0].offsetWidth || 224;
            const gap = parseFloat(getComputedStyle(track).gap) || 20;
            const step = w + gap;
            return { step, half: w / 2 };
          };
          const xForIndex = idx => {
            const { step, half } = getMetrics();
            return (viewport.clientWidth / 2) - (idx * step + half);
          };

          const updateCardScales = trackX => {
            const { step, half } = getMetrics();
            const centerScreen = viewport.clientWidth / 2;
            cards.forEach((card, i) => {
              const cardCenter = trackX + i * step + half;
              const dist = Math.abs(cardCenter - centerScreen) / step;
              // Keep full scale(1) while passing through the center phone; shrink flanking cards cleanly
              const ratio = Math.max(0, Math.min(1, (dist - 0.35) / 0.65));
              const s = 1 - 0.14 * ratio;
              gsap.set(card, { scale: s });
            });
          };

          const startX = xForIndex(1);
          gsap.fromTo(track,
            { x: startX + 200, autoAlpha: 0 },
            {
              x: startX,
              autoAlpha: 1,
              duration: 0.95,
              ease: 'power3.out',
              onUpdate: () => updateCardScales(gsap.getProperty(track, 'x'))
            }
          );

          const st = ScrollTrigger.create({
            trigger: showcase,
            start: 'top 76px',
            end: 'bottom bottom',
            scrub: 1,
            snap: { snapTo: 1 / 4, duration: { min: 0.2, max: 0.45 }, delay: 0.05, ease: 'power2.out' },
            invalidateOnRefresh: true,
            onUpdate: self => {
              const sX = xForIndex(1);
              const eX = xForIndex(5);
              const curX = sX + (eX - sX) * self.progress;
              gsap.set(track, { x: curX });
              updateCardScales(curX);
            }
          });

          switchMoment = targetIdx => {
            const clamped = Math.max(1, Math.min(5, targetIdx));
            const prog = (clamped - 1) / 4;
            const targetScroll = st.start + (st.end - st.start) * prog;
            window.scrollTo({ top: targetScroll, behavior: 'smooth' });
          };
        }
      });

      // Our Stats — Seamless Editorial Reveal + Count-Up
      gsap.from(['.stats-strip-head', '.strip-stat'], {
        y: 22,
        autoAlpha: 0,
        stagger: 0.09,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: '.stats-strip-section',
          start: 'top 82%',
          once: true,
          onEnter: () => {
            ['metric-providers', 'metric-services', 'metric-reviews', 'metric-rating'].forEach(id => {
              const el = document.getElementById(id);
              if (!el) return;
              const raw = (el.textContent || '').replace(/,/g, '').trim();
              const target = parseFloat(raw);
              if (!Number.isFinite(target)) return;
              const isDecimal = raw.includes('.');
              const counter = { val: 0 };
              gsap.to(counter, {
                val: target,
                duration: 1.2,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = isDecimal
                    ? counter.val.toFixed(1)
                    : Math.round(counter.val).toLocaleString('en-US');
                }
              });
            });
          }
        }
      });

      // Our Services — 12-Icon Staggered Reveal + Ambient Float
      gsap.from('.svc-item', {
        y: 26,
        scale: 0.82,
        autoAlpha: 0,
        stagger: { each: 0.05, from: 'center' },
        duration: 0.7,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: '.services-visual-section',
          start: 'top 82%',
          once: true,
          onEnter: () => {
            const sec = document.getElementById('scene-services');
            if (sec) sec.classList.add('is-visible');
          }
        }
      });

      // How It Works — Connection Stage Reveal
      gsap.from('.connection-intro > *', {
        y: 20,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '#how-it-works', start: 'top 82%', once: true }
      });

      gsap.from(['.conn-node', '.conn-center'], {
        y: 22,
        scale: 0.96,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '.connection-stage', start: 'top 84%', once: true }
      });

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

    gsap.from('.stories-header', {
      y: 22,
      autoAlpha: 0,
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

    // Hero Sticky Carousel Controls: click any card or X/Heart buttons to scroll/center it
    const viewport = document.getElementById('hero-gallery-viewport');
    document.querySelectorAll('.hero-card[data-card-idx]').forEach(card => {
      const idx = parseInt(card.getAttribute('data-card-idx'), 10);
      card.addEventListener('click', e => {
        const btn = e.target.closest('.phone-btn[data-step]');
        const step = btn ? parseInt(btn.getAttribute('data-step'), 10) : 0;
        const target = idx + step;
        if (switchMoment && window.innerWidth >= 768) {
          switchMoment(target);
        } else if (viewport) {
          const cards = viewport.querySelectorAll('.hero-card');
          const el = cards[Math.max(0, Math.min(cards.length - 1, target))];
          if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    });
  }

  async function init() {
    loadState();
    bindEvents();
    applyTranslations();
    renderTestimonials(FALLBACK_TESTIMONIALS);
    initStoryMotion();

    try {
      const res = await fetch('/api/v1/catalog', { cache: 'no-store' });
      if (!res.ok) throw new Error('Catalog load failed');
      catalog = await res.json();
      renderCatalogContent();
    } catch (_) {
      // Keep clean empty/zero metrics if API is unavailable
      ['metric-providers', 'metric-services', 'metric-reviews'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = '0';
      });
      const rEl = document.getElementById('metric-rating');
      if (rEl) rEl.textContent = '—';
      const starEl = document.getElementById('metric-rating-star');
      if (starEl) starEl.hidden = true;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
