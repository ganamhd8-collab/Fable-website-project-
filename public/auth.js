(() => {
  'use strict';

  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const STATE_KEY = 'fable-state';
  const LEGACY_KEY = 'assembli-state';

  const COPY = {
    en: {
      backHome: '← Home',
      langToggle: 'عربي',
      footerCopy: 'FABLE · Egypt’s curated event marketplace',
      footerExplore: 'Explore marketplace',
      edBadge: 'Curated in Egypt',
      edQuote: 'Plan it. Book it. <em>Throw it.</em>',
      edCopy: 'Compare verified venues, photographers, caterers, and planners with transparent EGP packages and live availability.',
      hl1: 'Event types',
      hl2: 'Service categories',
      hl3: 'Deposit hold',
      signedInAs: 'Signed in as {name}',
      goMarketplace: 'Continue to Marketplace →',
      goDashboard: 'Continue to Dashboard →',
      tabLogin: 'Log in',
      tabSignup: 'Sign up',
      eyebrowLogin: 'Welcome back',
      eyebrowSignup: 'Get started',
      eyebrowForgot: 'Account recovery',
      titleLogin: 'Log in to FABLE',
      subLogin: 'Access your saved events, favorites, and bookings in one place.',
      titleSignup: 'Create your account',
      subSignup: 'Save favorite vendors, compare packages, and book your celebration seamlessly.',
      titleForgot: 'Reset your password',
      subForgot: 'Enter the email associated with your account and we will send reset instructions.',
      nameLabel: 'Full name',
      namePh: 'e.g. Salma Hassan',
      emailLabel: 'Email address',
      emailPh: 'you@example.com',
      passLabel: 'Password',
      passPh: 'Enter your password',
      passNewPh: 'Create a password (4+ characters)',
      passHint: 'Use at least 4 characters.',
      showPw: 'Show',
      hidePw: 'Hide',
      forgotLink: 'Forgot password?',
      loginBtn: 'Log in',
      loginLoading: 'Logging in…',
      signupBtn: 'Create account',
      signupLoading: 'Creating account…',
      forgotBtn: 'Send reset instructions',
      forgotLoading: 'Sending…',
      demoTitle: 'Demo Accounts',
      demoSub: 'Click any role to fill credentials',
      roleAdmin: 'Admin',
      roleProvider: 'Provider',
      roleUser: 'User',
      noAccount: 'New to FABLE?',
      createOne: 'Create an account',
      haveAccount: 'Already have an account?',
      logInLink: 'Log in',
      rememberedPw: 'Remembered your password?',
      backToLogin: 'Back to log in',
      errName: 'Please enter your name.',
      errEmail: 'Please enter a valid email address.',
      errPassReq: 'Please enter your password.',
      errPassMin: 'Password must be at least 4 characters.',
      errNetwork: 'Could not reach the server. Please try again.',
      forgotDoneTitle: 'Check your inbox',
      forgotDoneFallback: 'If an account exists for this email, password reset instructions have been sent.',
      forgotTryAnother: 'Try another email',
      pageTitleLogin: 'FABLE · Log In',
      pageTitleSignup: 'FABLE · Sign Up',
      pageTitleForgot: 'FABLE · Reset Password'
    },
    ar: {
      backHome: 'الرئيسية →',
      langToggle: 'EN',
      footerCopy: 'FABLE · منصة تنظيم الحفلات في مصر',
      footerExplore: 'تصفح المنصة',
      edBadge: 'مختارات مميزة في مصر',
      edQuote: 'خطط لها. احجزها. <em>واحتفظ بها.</em>',
      edCopy: 'قارن بين القاعات والمصورين ومقدمي الطعام والمنظمين بأسعار واضحة بالجنيه المصري وتوافر فوري.',
      hl1: 'أنواع الأحداث',
      hl2: 'فئات الخدمات',
      hl3: 'مقدم الحجز',
      signedInAs: 'مسجّل الدخول باسم {name}',
      goMarketplace: 'الانتقال إلى المنصة ←',
      goDashboard: 'الانتقال إلى لوحة التحكم ←',
      tabLogin: 'تسجيل الدخول',
      tabSignup: 'إنشاء حساب',
      eyebrowLogin: 'أهلًا بعودتك',
      eyebrowSignup: 'ابدأ الآن',
      eyebrowForgot: 'استعادة الحساب',
      titleLogin: 'سجّل الدخول إلى FABLE',
      subLogin: 'تابع أحداثك ومفضلتك وحجوزاتك في مكان واحد.',
      titleSignup: 'أنشئ حسابك الجديد',
      subSignup: 'احفظ مقدمي الخدمات المفضلين، قارن الباقات، واحجز حفلتك بسهولة.',
      titleForgot: 'إعادة تعيين كلمة المرور',
      subForgot: 'أدخل البريد الإلكتروني المرتبط بحسابك وسنرسل لك تعليمات إعادة التعيين.',
      nameLabel: 'الاسم الكامل',
      namePh: 'مثال: سلمى حسن',
      emailLabel: 'البريد الإلكتروني',
      emailPh: 'you@example.com',
      passLabel: 'كلمة المرور',
      passPh: 'أدخل كلمة المرور',
      passNewPh: 'أنشئ كلمة مرور (4 أحرف على الأقل)',
      passHint: 'استخدم 4 أحرف على الأقل.',
      showPw: 'إظهار',
      hidePw: 'إخفاء',
      forgotLink: 'نسيت كلمة المرور؟',
      loginBtn: 'تسجيل الدخول',
      loginLoading: 'جارٍ تسجيل الدخول…',
      signupBtn: 'إنشاء الحساب',
      signupLoading: 'جارٍ إنشاء الحساب…',
      forgotBtn: 'إرسال تعليمات الاستعادة',
      forgotLoading: 'جارٍ الإرسال…',
      demoTitle: 'حسابات تجريبية',
      demoSub: 'اضغط على أي دور لتعبئة البيانات',
      roleAdmin: 'مدير',
      roleProvider: 'مقدم خدمة',
      roleUser: 'مستخدم',
      noAccount: 'جديد في FABLE؟',
      createOne: 'أنشئ حسابًا',
      haveAccount: 'لديك حساب بالفعل؟',
      logInLink: 'تسجيل الدخول',
      rememberedPw: 'تذكّرت كلمة المرور؟',
      backToLogin: 'العودة لتسجيل الدخول',
      errName: 'يرجى إدخال اسمك.',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      errPassReq: 'يرجى إدخال كلمة المرور.',
      errPassMin: 'يجب أن تكون كلمة المرور 4 أحرف على الأقل.',
      errNetwork: 'تعذّر الاتصال بالخادم. حاول مرة أخرى.',
      forgotDoneTitle: 'تحقق من بريدك الإلكتروني',
      forgotDoneFallback: 'إذا كان هناك حساب مرتبط بهذا البريد الإلكتروني، فقد تم إرسال تعليمات إعادة تعيين كلمة المرور.',
      forgotTryAnother: 'تجربة بريد إلكتروني آخر',
      pageTitleLogin: 'FABLE · تسجيل الدخول',
      pageTitleSignup: 'FABLE · إنشاء حساب',
      pageTitleForgot: 'FABLE · إعادة تعيين كلمة المرور'
    }
  };

  const DEMO_ACCOUNTS = [
    { role: 'admin', labelKey: 'roleAdmin', email: 'admin@fable.eg', pass: 'Admin123!' },
    { role: 'provider', labelKey: 'roleProvider', email: 'provider@fable.eg', pass: 'Provider123!' },
    { role: 'user', labelKey: 'roleUser', email: 'user@fable.eg', pass: 'User123!' }
  ];

  const esc = str => String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const readState = () => {
    try {
      const raw = localStorage.getItem(STATE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  };

  const writeStatePatch = patch => {
    const current = readState();
    const next = Object.assign({}, current, patch);
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(next));
    } catch (_) {
      // Ignore storage quota or private-mode errors
    }
    return next;
  };

  const getSafeNextUrl = role => {
    const params = new URLSearchParams(window.location.search);
    const next = (params.get('next') || '').trim();
    const isSafe = next && /^\/(?!\/)[^\s\\]*$/.test(next);

    if (role === 'admin' || role === 'provider') {
      if (isSafe && next.includes('#dashboard')) {
        return next;
      }
      return '/marketplace#dashboard';
    }

    if (isSafe) {
      return next;
    }
    return '/marketplace';
  };

  const getNextQuerySuffix = () => {
    const params = new URLSearchParams(window.location.search);
    const next = (params.get('next') || '').trim();
    if (next && /^\/(?!\/)[^\s\\]*$/.test(next)) {
      return '?next=' + encodeURIComponent(next);
    }
    return '';
  };

  const detectMode = () => {
    const params = new URLSearchParams(window.location.search);
    const qMode = (params.get('mode') || '').toLowerCase();
    if (qMode === 'signup' || qMode === 'register') return 'signup';
    if (qMode === 'forgot' || qMode === 'forgot-password' || qMode === 'reset') return 'forgot';
    if (qMode === 'login' || qMode === 'signin') return 'login';

    const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (p === '/signup') return 'signup';
    if (p === '/forgot-password') return 'forgot';
    return 'login';
  };

  const modeToPath = mode => {
    if (mode === 'signup') return '/signup';
    if (mode === 'forgot') return '/forgot-password';
    return '/login';
  };

  const ui = {
    lang: readState().lang === 'ar' ? 'ar' : 'en',
    mode: detectMode(),
    loading: false,
    error: '',
    forgotSent: false,
    forgotMessage: '',
    forgotEmail: '',
    showPassword: false,
    values: { name: '', email: '', password: '' }
  };

  const t = (key, vars) => {
    const dict = COPY[ui.lang] || COPY.en;
    let str = dict[key] || COPY.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(k => {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return str;
  };

  const applyChrome = () => {
    document.documentElement.lang = ui.lang;
    document.documentElement.dir = ui.lang === 'ar' ? 'rtl' : 'ltr';

    if (ui.mode === 'signup') document.title = t('pageTitleSignup');
    else if (ui.mode === 'forgot') document.title = t('pageTitleForgot');
    else document.title = t('pageTitleLogin');

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setHtml = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    setText('auth-back-home', t('backHome'));
    setText('auth-lang-btn', t('langToggle'));
    setText('auth-footer-copy', t('footerCopy'));
    setText('auth-footer-explore', t('footerExplore'));
    setText('auth-ed-badge', t('edBadge'));
    setHtml('auth-ed-quote', t('edQuote'));
    setText('auth-ed-copy', t('edCopy'));
    setText('auth-hl-1', t('hl1'));
    setText('auth-hl-2', t('hl2'));
    setText('auth-hl-3', t('hl3'));

    const frame = document.getElementById('auth-editorial-frame');
    if (frame) {
      frame.classList.toggle('is-signup', ui.mode === 'signup');
    }

    const st = readState();
    const banner = document.getElementById('auth-session-banner');
    if (banner) {
      if (st.user && st.user.name && st.token) {
        const userRole = st.user.role || 'user';
        banner.hidden = false;
        setText('auth-session-text', t('signedInAs', { name: st.user.name }));
        const link = document.getElementById('auth-session-link');
        if (link) {
          link.textContent = (userRole === 'admin' || userRole === 'provider')
            ? t('goDashboard')
            : t('goMarketplace');
          link.setAttribute('href', getSafeNextUrl(userRole));
        }
      } else {
        banner.hidden = true;
      }
    }
  };

  const captureInputs = () => {
    const nameEl = document.getElementById('auth-name');
    const emailEl = document.getElementById('auth-email');
    const passEl = document.getElementById('auth-password');
    if (nameEl) ui.values.name = nameEl.value;
    if (emailEl) ui.values.email = emailEl.value;
    if (passEl) ui.values.password = passEl.value;
  };

  const setMode = (nextMode, pushHistory = true) => {
    captureInputs();
    ui.mode = nextMode;
    ui.error = '';
    ui.loading = false;
    ui.forgotSent = false;
    ui.forgotMessage = '';
    if (pushHistory) {
      const targetUrl = modeToPath(nextMode) + getNextQuerySuffix();
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState({ mode: nextMode }, '', targetUrl);
      }
    }
    render();
  };

  const renderTabs = () => {
    if (ui.mode === 'forgot') return '';
    const suffix = getNextQuerySuffix();
    return `
      <nav class="auth-tabs" aria-label="Authentication mode">
        <a class="auth-tab${ui.mode === 'login' ? ' is-active' : ''}" href="/login${suffix}" data-nav="login">${esc(t('tabLogin'))}</a>
        <a class="auth-tab${ui.mode === 'signup' ? ' is-active' : ''}" href="/signup${suffix}" data-nav="signup">${esc(t('tabSignup'))}</a>
      </nav>
    `;
  };

  const renderDemoAccounts = () => {
    if (ui.mode !== 'login') return '';
    const buttons = DEMO_ACCOUNTS.map(acc => `
      <button type="button" class="auth-demo-btn" data-demo-email="${esc(acc.email)}" data-demo-pass="${esc(acc.pass)}">
        <span class="auth-role-pill ${esc(acc.role)}">${esc(t(acc.labelKey))}</span>
        <span class="auth-demo-cred">${esc(acc.email)} / ${esc(acc.pass)}</span>
      </button>
    `).join('');

    return `
      <div class="auth-demo">
        <div class="auth-demo-head">
          <span class="auth-demo-title">${esc(t('demoTitle'))}</span>
          <span class="auth-demo-sub">${esc(t('demoSub'))}</span>
        </div>
        <div class="auth-demo-list">${buttons}</div>
      </div>
    `;
  };

  const renderForgotSuccess = () => {
    const suffix = getNextQuerySuffix();
    const msg = ui.lang === 'ar' ? t('forgotDoneFallback') : (ui.forgotMessage || t('forgotDoneFallback'));
    return `
      <div class="auth-eyebrow"><span class="auth-eyebrow-dot"></span>${esc(t('eyebrowForgot'))}</div>
      <div class="auth-success-box" role="status">
        <div class="auth-success-icon" aria-hidden="true">✓</div>
        <h2>${esc(t('forgotDoneTitle'))}</h2>
        <p>${esc(msg)}</p>
        ${ui.forgotEmail ? `<p class="auth-hint" style="direction:ltr;unicode-bidi:plaintext">${esc(ui.forgotEmail)}</p>` : ''}
        <div class="auth-success-actions">
          <a class="auth-submit" style="width:auto;min-height:42px;padding:0 22px;margin-top:0;text-decoration:none" href="/login${suffix}" data-nav="login">${esc(t('backToLogin'))}</a>
          <button type="button" class="auth-btn-secondary" id="auth-forgot-retry">${esc(t('forgotTryAnother'))}</button>
        </div>
      </div>
    `;
  };

  const render = () => {
    applyChrome();
    const root = document.getElementById('auth-root');
    if (!root) return;

    if (ui.mode === 'forgot' && ui.forgotSent) {
      root.innerHTML = renderForgotSuccess();
      bindEvents();
      return;
    }

    const suffix = getNextQuerySuffix();
    const eyebrow = ui.mode === 'signup' ? t('eyebrowSignup') : ui.mode === 'forgot' ? t('eyebrowForgot') : t('eyebrowLogin');
    const title = ui.mode === 'signup' ? t('titleSignup') : ui.mode === 'forgot' ? t('titleForgot') : t('titleLogin');
    const subtitle = ui.mode === 'signup' ? t('subSignup') : ui.mode === 'forgot' ? t('subForgot') : t('subLogin');

    const submitLabel = ui.loading
      ? (ui.mode === 'signup' ? t('signupLoading') : ui.mode === 'forgot' ? t('forgotLoading') : t('loginLoading'))
      : (ui.mode === 'signup' ? t('signupBtn') : ui.mode === 'forgot' ? t('forgotBtn') : t('loginBtn'));

    const nameField = ui.mode === 'signup' ? `
      <div class="auth-field">
        <label class="auth-label" for="auth-name">${esc(t('nameLabel'))}</label>
        <input class="auth-input" id="auth-name" name="name" type="text" autocomplete="name" maxlength="80" placeholder="${esc(t('namePh'))}" value="${esc(ui.values.name)}" required>
      </div>
    ` : '';

    const passField = ui.mode !== 'forgot' ? `
      <div class="auth-field">
        <div class="auth-field-head">
          <label class="auth-label" for="auth-password">${esc(t('passLabel'))}</label>
          ${ui.mode === 'login' ? `<a class="auth-link" href="/forgot-password${suffix}" data-nav="forgot">${esc(t('forgotLink'))}</a>` : ''}
        </div>
        <div class="auth-input-wrap">
          <input class="auth-input auth-input-pw" id="auth-password" name="password" type="${ui.showPassword ? 'text' : 'password'}" autocomplete="${ui.mode === 'signup' ? 'new-password' : 'current-password'}" placeholder="${esc(ui.mode === 'signup' ? t('passNewPh') : t('passPh'))}" value="${esc(ui.values.password)}" required>
          <button type="button" class="auth-pw-toggle" id="auth-pw-toggle" aria-label="${esc(ui.showPassword ? t('hidePw') : t('showPw'))}">${esc(ui.showPassword ? t('hidePw') : t('showPw'))}</button>
        </div>
        ${ui.mode === 'signup' ? `<span class="auth-hint">${esc(t('passHint'))}</span>` : ''}
      </div>
    ` : '';

    const switchHtml = ui.mode === 'login'
      ? `<span>${esc(t('noAccount'))}</span><a class="auth-link" href="/signup${suffix}" data-nav="signup">${esc(t('createOne'))}</a>`
      : ui.mode === 'signup'
        ? `<span>${esc(t('haveAccount'))}</span><a class="auth-link" href="/login${suffix}" data-nav="login">${esc(t('logInLink'))}</a>`
        : `<span>${esc(t('rememberedPw'))}</span><a class="auth-link" href="/login${suffix}" data-nav="login">${esc(t('backToLogin'))}</a>`;

    root.innerHTML = `
      ${renderTabs()}
      <div class="auth-eyebrow"><span class="auth-eyebrow-dot"></span>${esc(eyebrow)}</div>
      <h1 class="auth-title">${esc(title)}</h1>
      <p class="auth-subtitle">${esc(subtitle)}</p>

      <form class="auth-form" id="auth-form" novalidate>
        <div class="auth-alert is-error" id="auth-error" role="alert"${ui.error ? '' : ' hidden'}>${esc(ui.error)}</div>
        ${nameField}
        <div class="auth-field">
          <label class="auth-label" for="auth-email">${esc(t('emailLabel'))}</label>
          <input class="auth-input" id="auth-email" name="email" type="email" autocomplete="email" maxlength="120" placeholder="${esc(t('emailPh'))}" value="${esc(ui.values.email)}" required>
        </div>
        ${passField}
        <button type="submit" class="auth-submit" id="auth-submit"${ui.loading ? ' disabled' : ''}>
          ${ui.loading ? '<span class="auth-spinner" aria-hidden="true"></span>' : ''}
          <span>${esc(submitLabel)}</span>
        </button>
      </form>

      ${renderDemoAccounts()}

      <div class="auth-switch">${switchHtml}</div>
    `;

    bindEvents();
  };

  const showError = msg => {
    ui.error = msg;
    const errEl = document.getElementById('auth-error');
    if (errEl) {
      errEl.textContent = msg;
      errEl.hidden = !msg;
    } else {
      render();
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (ui.loading) return;

    captureInputs();
    const name = ui.values.name.trim();
    const email = ui.values.email.trim().toLowerCase();
    const password = ui.values.password;

    if (ui.mode === 'signup' && !name) {
      showError(t('errName'));
      document.getElementById('auth-name')?.focus();
      return;
    }
    if (!EMAIL_RE.test(email)) {
      showError(t('errEmail'));
      document.getElementById('auth-email')?.focus();
      return;
    }
    if (ui.mode === 'login' && !password) {
      showError(t('errPassReq'));
      document.getElementById('auth-password')?.focus();
      return;
    }
    if (ui.mode === 'signup' && password.length < 4) {
      showError(t('errPassMin'));
      document.getElementById('auth-password')?.focus();
      return;
    }

    ui.error = '';
    ui.loading = true;
    render();

    try {
      let endpoint = '/api/v1/auth/login';
      let payload = { email, password };

      if (ui.mode === 'signup') {
        endpoint = '/api/v1/auth/signup';
        payload = { name, email, password };
      } else if (ui.mode === 'forgot') {
        endpoint = '/api/v1/auth/forgot-password';
        payload = { email };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        ui.loading = false;
        ui.error = data.error || t('errNetwork');
        render();
        return;
      }

      if (ui.mode === 'forgot') {
        ui.loading = false;
        ui.forgotSent = true;
        ui.forgotEmail = email;
        ui.forgotMessage = data.message || t('forgotDoneFallback');
        render();
        return;
      }

      const role = data.role || 'user';

      writeStatePatch({
        user: {
          name: data.name,
          email: data.email,
          role
        },
        token: data.token,
        lang: ui.lang
      });

      window.location.href = getSafeNextUrl(role);
    } catch (_) {
      ui.loading = false;
      ui.error = t('errNetwork');
      render();
    }
  };

  const bindEvents = () => {
    const form = document.getElementById('auth-form');
    if (form) {
      form.addEventListener('submit', handleSubmit);
    }

    const pwToggle = document.getElementById('auth-pw-toggle');
    if (pwToggle) {
      pwToggle.addEventListener('click', () => {
        captureInputs();
        ui.showPassword = !ui.showPassword;
        render();
        document.getElementById('auth-password')?.focus();
      });
    }

    document.querySelectorAll('[data-nav]').forEach(link => {
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const target = link.getAttribute('data-nav');
        if (target) setMode(target, true);
      });
    });

    document.querySelectorAll('[data-demo-email]').forEach(btn => {
      btn.addEventListener('click', () => {
        const email = btn.getAttribute('data-demo-email') || '';
        const pass = btn.getAttribute('data-demo-pass') || '';
        ui.values.email = email;
        ui.values.password = pass;
        ui.error = '';
        const emailInput = document.getElementById('auth-email');
        const passInput = document.getElementById('auth-password');
        const errEl = document.getElementById('auth-error');
        if (emailInput) emailInput.value = email;
        if (passInput) passInput.value = pass;
        if (errEl) errEl.hidden = true;
        document.getElementById('auth-submit')?.focus();
      });
    });

    const retryBtn = document.getElementById('auth-forgot-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        ui.forgotSent = false;
        ui.error = '';
        render();
        document.getElementById('auth-email')?.focus();
      });
    }
  };

  const langBtn = document.getElementById('auth-lang-btn');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      captureInputs();
      ui.lang = ui.lang === 'ar' ? 'en' : 'ar';
      writeStatePatch({ lang: ui.lang });
      render();
    });
  }

  window.addEventListener('popstate', () => {
    setMode(detectMode(), false);
  });

  render();
})();
