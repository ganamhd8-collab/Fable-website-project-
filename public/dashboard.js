(function () {
  'use strict';

  const PALETTE = {
    indigo: '#3B3486',
    coral: '#F2705F',
    lavender: '#C9BDF2',
    gold: '#E8B14A',
    ink: '#1E1B3A',
    mist: '#F4F1FB',
    line: '#E3DDF6',
    muted: '#5C577A',
    white: '#FFFFFF'
  };

  const DT = {
    en: {
      adminTitle: 'Admin Statistics',
      adminSub: 'Platform-wide analytics, users directory, bookings oversight, and customer feedback.',
      provTitle: 'Provider Orders',
      provSub: 'Manage your incoming event booking requests, confirm or decline orders, and review customer feedback.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      loading: 'Loading portal data…',
      errLoad: 'Could not load data. Please ensure you are logged in with an authorized account.',
      restrictedTitle: 'Access Restricted',
      restrictedMsg: 'This portal is only available to Admin and Provider accounts. Log in with an authorized account to continue.',
      restrictedRoleMsg: 'You are currently signed in as a standard User ({email}). Switch to an Admin or Provider account to access this portal.',
      loginBtn: 'Log in',
      switchBtn: 'Switch account',
      backHome: 'Back to marketplace',
      kpiBookings: 'Total Bookings',
      kpiRevenue: 'Total Revenue',
      kpiDeposits: 'Deposits Paid',
      kpiProviders: 'Total Providers',
      kpiUsers: 'Total Users',
      kpiFeedback: 'Feedback',
      kpiNewOrders: 'New / Pending Requests',
      kpiConfirmedOrders: 'Confirmed Orders',
      kpiOrdersValue: 'Total Orders Value',
      kpiAvgRating: 'Customer Rating',
      reviewsCount: '{n} reviews',
      chartEventTitle: 'Bookings by Event Type',
      chartEventSub: 'Distribution of bookings across FABLE event categories.',
      chartStatusTitle: 'Booking Status Breakdown',
      chartStatusSub: 'Current confirmation state across all bookings.',
      bookingsTitle: 'Bookings Overview',
      bookingsSub: 'Review platform booking requests and update their confirmation status.',
      provOrdersTitle: 'Incoming / New Orders',
      provOrdersSub: 'Accept or decline incoming booking requests from FABLE customers.',
      searchPh: 'Search ref, customer, event…',
      filterAll: 'All',
      stPending: 'New / Pending',
      stConfirmed: 'Confirmed',
      stCompleted: 'Completed',
      stCancelled: 'Cancelled',
      colRef: 'Reference',
      colEvent: 'Event, Date & Package',
      colCustomer: 'Customer',
      colGuests: 'Guests',
      colTotal: 'Total & Deposit',
      colStatus: 'Status',
      colActions: 'Actions',
      depositPaid: 'Deposit paid',
      depositUnpaid: 'Deposit pending',
      confirmBtn: 'Confirm',
      completeBtn: 'Complete',
      cancelBtn: 'Cancel',
      acceptBtn: 'Accept',
      declineBtn: 'Decline',
      kpiCompletedEarnings: 'Completed Earnings',
      kpiDepositsCollected: 'Deposits Collected',
      kpiCompletedOrders: 'Completed Orders',
      provOverviewTitle: 'Provider Profile & Account Summary',
      provVerifiedBadge: 'Verified Partner',
      provDemoBadge: 'Sample Operational Data',
      provFinTitle: 'Financial & Balance Summary',
      provFinCompleted: 'Completed Earnings',
      provFinConfirmed: 'Confirmed Upcoming',
      provFinPending: 'Pending Requests',
      provFinDeposits: 'Deposits Collected (25%)',
      provFinTotal: 'Total Booked Value',
      provRatingTitle: 'Rating & Reviews Summary',
      provServicesLbl: 'Service Categories',
      provLocationsLbl: 'Governorates & Districts',
      provPackagesLbl: 'Active Packages',
      provBlockedLbl: 'Upcoming Blocked Dates',
      provListingsLbl: 'Managed Listings',
      provSampleNote: 'Includes sample demo bookings (FBL-100001..FBL-100004) and preliminary sample reviews for operational testing.',
      noBookings: 'No orders match the current filter.',
      feedbackTitle: 'Recent Customer Feedback',
      feedbackSub: 'Reviews, ratings, and notes submitted by FABLE customers.',
      noFeedback: 'No customer feedback submitted yet.',
      anonymous: 'Anonymous',
      fbBug: 'Bug',
      fbIdea: 'Idea',
      fbOther: 'Other',
      usersTitle: 'Platform Users Directory',
      usersSub: 'Registered accounts and role assignments (Admin only).',
      colName: 'Name',
      colEmail: 'Email',
      colRole: 'Role',
      colJoined: 'Joined',
      noUsers: 'No users found.',
      role_admin: 'Admin',
      role_provider: 'Provider',
      role_user: 'User',
      bookingsWord: 'bookings',
      noData: 'No data yet',
      updatedOk: 'Order {ref} updated to {status}.',
      updatedErr: 'Could not update order status.',
      myListingsTitle: 'My Listings, Packages & Availability',
      myListingsSub: 'Update your business details, EGP package tiers, and block unavailable dates to prevent double-booking.',
      noListings: 'No provider listings are currently assigned to your account.',
      listingName: 'Business name',
      listingArea: 'District / Area',
      listingCap: 'Capacity (guests)',
      packagesTitle: 'Packages & Pricing (EGP)',
      saveListingBtn: 'Save listing & packages',
      savingListing: 'Saving…',
      listingSavedOk: 'Listing and packages saved.',
      listingSaveErr: 'Could not save listing changes.',
      availTitle: 'Blocked / Unavailable Dates',
      availSub: 'Dates listed here cannot be booked by customers. Click × to release a date.',
      blockDateBtn: 'Block date',
      noBlockedDates: 'No upcoming blocked dates.',
      availUpdatedOk: 'Availability updated.',
      availUpdateErr: 'Could not update availability.'
    },
    ar: {
      adminTitle: 'إحصائيات الإدارة',
      adminSub: 'تحليلات المنصة الشاملة، دليل المستخدمين، متابعة الحجوزات، وملاحظات العملاء.',
      provTitle: 'طلبات مقدم الخدمة',
      provSub: 'أدِر طلبات الحجز الواردة، اقبل أو ارفض الطلبات الجديدة، وراجع تقييمات العملاء.',
      refresh: 'تحديث',
      refreshing: 'جارٍ التحديث…',
      loading: 'جارٍ تحميل البيانات…',
      errLoad: 'تعذّر تحميل البيانات. تأكد من تسجيل الدخول بحساب مصرح له.',
      restrictedTitle: 'الوصول مقيّد',
      restrictedMsg: 'هذه البوابة متاحة فقط لحسابات المدير (Admin) ومقدم الخدمة (Provider). سجّل الدخول بحساب مصرح له للمتابعة.',
      restrictedRoleMsg: 'أنت مسجّل الدخول حاليًا كمستخدم عادي ({email}). بدّل إلى حساب مدير أو مقدم خدمة للوصول إلى هذه البوابة.',
      loginBtn: 'تسجيل الدخول',
      switchBtn: 'تبديل الحساب',
      backHome: 'العودة إلى السوق',
      kpiBookings: 'إجمالي الحجوزات',
      kpiRevenue: 'إجمالي الإيرادات',
      kpiDeposits: 'المقدمات المدفوعة',
      kpiProviders: 'إجمالي مقدمي الخدمات',
      kpiUsers: 'إجمالي المستخدمين',
      kpiFeedback: 'الملاحظات',
      kpiNewOrders: 'الطلبات الجديدة / المعلقة',
      kpiConfirmedOrders: 'الطلبات المؤكدة',
      kpiOrdersValue: 'إجمالي قيمة الطلبات',
      kpiAvgRating: 'تقييم العملاء',
      reviewsCount: '{n} تقييم',
      chartEventTitle: 'الحجوزات حسب نوع الحدث',
      chartEventSub: 'توزيع الحجوزات على أنواع الأحداث في FABLE.',
      chartStatusTitle: 'توزيع حالات الحجز',
      chartStatusSub: 'حالة التأكيد الحالية لجميع الحجوزات.',
      bookingsTitle: 'نظرة عامة على الحجوزات',
      bookingsSub: 'راجع طلبات الحجز على المنصة وحدّث حالة تأكيدها.',
      provOrdersTitle: 'الطلبات الجديدة والواردة',
      provOrdersSub: 'اقبل أو ارفض طلبات الحجز الواردة من عملاء FABLE.',
      searchPh: 'ابحث برقم الحجز أو العميل أو الحدث…',
      filterAll: 'الكل',
      stPending: 'جديد / قيد الانتظار',
      stConfirmed: 'مؤكّد',
      stCompleted: 'مكتمل',
      stCancelled: 'ملغي',
      colRef: 'الرقم المرجعي',
      colEvent: 'الحدث والتاريخ والباقة',
      colCustomer: 'العميل',
      colGuests: 'الضيوف',
      colTotal: 'الإجمالي والمقدم',
      colStatus: 'الحالة',
      colActions: 'الإجراءات',
      depositPaid: 'تم دفع المقدم',
      depositUnpaid: 'المقدم قيد الانتظار',
      confirmBtn: 'تأكيد',
      completeBtn: 'إكمال',
      cancelBtn: 'إلغاء',
      acceptBtn: 'قبول / تأكيد',
      declineBtn: 'رفض / إلغاء',
      kpiCompletedEarnings: 'الأرباح المكتملة',
      kpiDepositsCollected: 'المقدمات المحصّلة',
      kpiCompletedOrders: 'الطلبات المكتملة',
      provOverviewTitle: 'ملف مقدم الخدمة وملخص الحساب',
      provVerifiedBadge: 'شريك موثّق',
      provDemoBadge: 'بيانات تشغيلية تجريبية',
      provFinTitle: 'الملخص المالي والرصيد',
      provFinCompleted: 'الأرباح المكتملة',
      provFinConfirmed: 'الحجوزات المؤكدة القادمة',
      provFinPending: 'الطلبات المعلقة',
      provFinDeposits: 'المقدمات المحصّلة (25%)',
      provFinTotal: 'إجمالي قيمة الحجوزات',
      provRatingTitle: 'ملخص التقييمات والمراجعات',
      provServicesLbl: 'فئات الخدمات',
      provLocationsLbl: 'المحافظات والمناطق',
      provPackagesLbl: 'الباقات النشطة',
      provBlockedLbl: 'التواريخ المغلقة القادمة',
      provListingsLbl: 'القوائم المُدارة',
      provSampleNote: 'تتضمن حجوزات تجريبية (FBL-100001..FBL-100004) وتقييمات مبدئية لاختبار لوحة مقدم الخدمة.',
      noBookings: 'لا توجد طلبات تطابق التصفية الحالية.',
      feedbackTitle: 'أحدث تقييمات وملاحظات العملاء',
      feedbackSub: 'التقييمات والملاحظات المرسلة من عملاء FABLE.',
      noFeedback: 'لا توجد ملاحظات بعد.',
      anonymous: 'زائر',
      fbBug: 'مشكلة',
      fbIdea: 'فكرة',
      fbOther: 'أخرى',
      usersTitle: 'دليل مستخدمي المنصة',
      usersSub: 'الحسابات المسجلة والأدوار المخصصة (للمدير فقط).',
      colName: 'الاسم',
      colEmail: 'البريد الإلكتروني',
      colRole: 'الدور',
      colJoined: 'تاريخ الانضمام',
      noUsers: 'لا يوجد مستخدمون.',
      role_admin: 'مدير',
      role_provider: 'مقدم خدمة',
      role_user: 'مستخدم',
      bookingsWord: 'حجز',
      noData: 'لا توجد بيانات بعد',
      updatedOk: 'تم تحديث الطلب {ref} إلى {status}.',
      updatedErr: 'تعذّر تحديث حالة الطلب.',
      myListingsTitle: 'ملفي والباقات والتواريخ المتاحة',
      myListingsSub: 'حدّث بيانات نشاطك وأسعار الباقات بالجنيه المصري، وأغلق التواريخ غير المتاحة لمنع الحجز المزدوج.',
      noListings: 'لا توجد قوائم مرتبطة بحسابك حاليًا.',
      listingName: 'اسم النشاط',
      listingArea: 'الحي / المنطقة',
      listingCap: 'السعة (عدد الضيوف)',
      packagesTitle: 'الباقات والأسعار (جنيه مصري)',
      saveListingBtn: 'حفظ البيانات والباقات',
      savingListing: 'جارٍ الحفظ…',
      listingSavedOk: 'تم حفظ بيانات النشاط والباقات بنجاح.',
      listingSaveErr: 'تعذّر حفظ التعديلات.',
      availTitle: 'التواريخ المغلقة / غير المتاحة',
      availSub: 'لا يمكن للعملاء حجز هذه التواريخ. اضغط × لإتاحة تاريخ مجددًا.',
      blockDateBtn: 'إغلاق التاريخ',
      noBlockedDates: 'لا توجد تواريخ مغلقة قادمة.',
      availUpdatedOk: 'تم تحديث التوافر بنجاح.',
      availUpdateErr: 'تعذّر تحديث التوافر.'
    }
  };

  const state = {
    loading: false,
    error: '',
    notice: '',
    noticeType: 'ok',
    stats: null,
    bookings: [],
    feedback: [],
    users: [],
    listings: [],
    ownedPids: [],
    profileSummary: null,
    selectedPid: null,
    listingBusy: false,
    listingNotice: '',
    listingNoticeType: 'ok',
    availBusy: false,
    availNotice: '',
    availNoticeType: 'ok',
    filterStatus: 'all',
    search: '',
    busyRef: ''
  };

  function app() {
    return window.FABLE || {};
  }

  function lang() {
    const a = app();
    return (a.ST && a.ST.lang) || 'en';
  }

  function dt(key) {
    const l = lang();
    return (DT[l] && DT[l][key]) || DT.en[key] || key;
  }

  function esc(s) {
    return app().esc ? app().esc(s) : String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  }

  function fmtMoney(n) {
    return app().f ? app().f(Number(n) || 0) : 'EGP ' + Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function fmtDate(d) {
    if (!d) return '—';
    try {
      const s = String(d);
      if (/^\d{4}-\d{2}-\d{2}$/.test(s) && app().fm) return app().fm(s);
      const dtObj = new Date(s);
      if (isNaN(dtObj.getTime())) return s;
      return dtObj.toLocaleDateString(lang() === 'ar' ? 'ar-EG' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (_) {
      return String(d);
    }
  }

  function eventLabel(key) {
    const evMap = app().EV ? app().EV() : {};
    if (evMap && evMap[key] && evMap[key][0]) return evMap[key][0];
    return key ? key.charAt(0).toUpperCase() + key.slice(1) : '—';
  }

  function statusLabel(st) {
    if (st === 'confirmed') return dt('stConfirmed');
    if (st === 'completed') return dt('stCompleted');
    if (st === 'cancelled') return dt('stCancelled');
    return dt('stPending');
  }

  function statusBadgeClass(st) {
    if (st === 'confirmed') return 'ind';
    if (st === 'completed') return 'lav';
    if (st === 'cancelled') return 'cor';
    return 'gld';
  }

  function roleBadgeClass(role) {
    if (role === 'admin') return 'ind';
    if (role === 'provider') return 'cor';
    return 'lav';
  }

  function currentRole() {
    const st = app().ST;
    return (st && st.user && st.token && st.user.role) || '';
  }

  function isAuthorized() {
    const r = currentRole();
    return r === 'admin' || r === 'provider';
  }

  function isAdmin() {
    return currentRole() === 'admin';
  }

  function isProvider() {
    return currentRole() === 'provider';
  }

  function normalizeMapOrList(raw, keyNames) {
    const out = [];
    if (!raw) return out;
    if (Array.isArray(raw)) {
      raw.forEach(item => {
        if (!item) return;
        const k = keyNames.map(kn => item[kn]).find(v => v !== undefined && v !== null);
        const count = Number(item.count ?? item.value ?? item.total ?? 0);
        if (k !== undefined) out.push({ key: String(k), count });
      });
    } else if (typeof raw === 'object') {
      Object.entries(raw).forEach(([k, v]) => {
        const count = typeof v === 'object' && v !== null ? Number(v.count ?? v.total ?? 0) : Number(v || 0);
        out.push({ key: String(k), count });
      });
    }
    return out;
  }

  function normalizeList(raw, propNames) {
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === 'object') {
      for (const p of propNames) {
        if (Array.isArray(raw[p])) return raw[p];
      }
    }
    return [];
  }

  async function apiFetch(url, opts) {
    const st = app().ST || {};
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      st.token ? { Authorization: 'Bearer ' + st.token } : {},
      (opts && opts.headers) || {}
    );
    const res = await fetch(url, Object.assign({}, opts || {}, { headers }));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function loadData() {
    if (!isAuthorized()) return;
    state.loading = true;
    state.error = '';
    paint();

    try {
      const reqs = [
        apiFetch('/api/v1/admin/stats'),
        apiFetch('/api/v1/admin/bookings'),
        apiFetch('/api/v1/admin/feedback')
      ];
      if (isAdmin()) reqs.push(apiFetch('/api/v1/admin/users'));
      if (isProvider()) reqs.push(apiFetch('/api/v1/provider/listings'));

      const results = await Promise.all(reqs);
      state.stats = results[0] || {};
      state.bookings = normalizeList(results[1], ['bookings', 'items', 'data']);
      state.feedback = normalizeList(results[2], ['feedback', 'items', 'data']);
      if (isAdmin()) {
        state.users = normalizeList(results[3], ['users', 'items', 'data']);
        state.listings = [];
        state.ownedPids = [];
        state.profileSummary = null;
      } else if (isProvider()) {
        state.users = [];
        const provPayload = results[3] || {};
        state.listings = normalizeList(provPayload, ['items', 'listings', 'data']);
        state.ownedPids = Array.isArray(provPayload.ownedPids)
          ? provPayload.ownedPids
          : state.listings.map(l => l.pid);
        state.profileSummary = provPayload.profileSummary || null;
        if (!state.listings.some(l => l.pid === state.selectedPid)) {
          state.selectedPid = state.listings.length ? state.listings[0].pid : null;
        }
      }
    } catch (err) {
      state.error = err.message || dt('errLoad');
    } finally {
      state.loading = false;
      paint();
    }
  }

  async function updateBookingStatus(ref, newStatus) {
    if (!ref || state.busyRef) return;
    state.busyRef = ref;
    state.notice = '';
    paint();

    try {
      await apiFetch('/api/v1/admin/bookings/' + encodeURIComponent(ref) + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      state.noticeType = 'ok';
      state.notice = dt('updatedOk').replace('{ref}', ref).replace('{status}', statusLabel(newStatus));
      state.busyRef = '';
      await loadData();
    } catch (err) {
      state.busyRef = '';
      state.noticeType = 'bad';
      state.notice = err.message || dt('updatedErr');
      paint();
    }
  }

  async function saveListing(pid, formEl) {
    if (!Number.isInteger(pid) || state.listingBusy) return;
    const name = String((formEl.querySelector('[name="name"]') || {}).value || '').trim();
    const area = String((formEl.querySelector('[name="area"]') || {}).value || '').trim();
    const capacity = Number((formEl.querySelector('[name="capacity"]') || {}).value);
    const labelEls = Array.from(formEl.querySelectorAll('[data-pkg-label]'));
    const priceEls = Array.from(formEl.querySelectorAll('[data-pkg-price]'));
    const packages = labelEls.map((el, i) => ({
      label: String(el.value || '').trim(),
      price: Number(priceEls[i] ? priceEls[i].value : NaN)
    }));

    state.listingBusy = true;
    state.listingNotice = '';
    paint();

    try {
      const updated = await apiFetch('/api/v1/provider/listings/' + encodeURIComponent(pid), {
        method: 'PATCH',
        body: JSON.stringify({ name, area, capacity, packages })
      });
      state.listings = state.listings.map(l => (l.pid === pid ? updated : l));
      state.listingNoticeType = 'ok';
      state.listingNotice = dt('listingSavedOk');
    } catch (err) {
      state.listingNoticeType = 'bad';
      state.listingNotice = err.message || dt('listingSaveErr');
    } finally {
      state.listingBusy = false;
      paint();
    }
  }

  async function updateAvailability(pid, { add = [], remove = [] }) {
    if (!Number.isInteger(pid) || state.availBusy) return;
    state.availBusy = true;
    state.availNotice = '';
    paint();

    try {
      const updated = await apiFetch('/api/v1/provider/listings/' + encodeURIComponent(pid) + '/availability', {
        method: 'PATCH',
        body: JSON.stringify({ add, remove })
      });
      state.listings = state.listings.map(l => (l.pid === pid ? Object.assign({}, l, { blocked: updated.blocked }) : l));
      state.availNoticeType = 'ok';
      state.availNotice = dt('availUpdatedOk');
    } catch (err) {
      state.availNoticeType = 'bad';
      state.availNotice = err.message || dt('availUpdateErr');
    } finally {
      state.availBusy = false;
      paint();
    }
  }

  function renderAccessRestricted() {
    const st = app().ST || {};
    const loggedInUser = st.user && st.user.email;
    const msg = loggedInUser
      ? dt('restrictedRoleMsg').replace('{email}', esc(st.user.email))
      : dt('restrictedMsg');

    return `
      <section class="dash-guard">
        <div class="dash-guard-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="3"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h1>${esc(dt('restrictedTitle'))}</h1>
        <p class="mu">${msg}</p>
        <div class="dash-guard-actions">
          <a class="btn" href="/login?next=%2Fmarketplace%23dashboard">${esc(loggedInUser ? dt('switchBtn') : dt('loginBtn'))}</a>
          <a class="btn s" href="#discover">${esc(dt('backHome'))}</a>
        </div>
      </section>
    `;
  }

  function renderEventBarChart(stats) {
    const raw = stats && stats.bookingsByEvent;
    let items = normalizeMapOrList(raw, ['event', '_id', 'key', 'name']);

    if (!items.length && state.bookings.length) {
      const acc = {};
      state.bookings.forEach(b => {
        const k = b.event || 'other';
        acc[k] = (acc[k] || 0) + 1;
      });
      items = Object.entries(acc).map(([key, count]) => ({ key, count }));
    }

    items.sort((a, b) => b.count - a.count);

    if (!items.length) {
      return `<p class="mu" style="margin:24px 0;text-align:center">${esc(dt('noData'))}</p>`;
    }

    const barColors = [PALETTE.indigo, PALETTE.coral, PALETTE.lavender, PALETTE.gold];
    const maxVal = Math.max(1, ...items.map(i => i.count));
    const width = 460;
    const height = 220;
    const padL = 34;
    const padR = 16;
    const padT = 22;
    const padB = 42;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const step = plotW / items.length;
    const barW = Math.min(48, Math.max(18, step * 0.54));

    const ticks = 4;
    let gridSvg = '';
    for (let i = 0; i <= ticks; i++) {
      const y = padT + (plotH * i) / ticks;
      const val = Math.round(maxVal * (1 - i / ticks));
      gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${PALETTE.line}" stroke-dasharray="${i === ticks ? '' : '3 3'}"/>`;
      gridSvg += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${PALETTE.muted}" font-size="11">${val}</text>`;
    }

    let barsSvg = '';
    items.forEach((item, idx) => {
      const h = Math.max(4, (item.count / maxVal) * plotH);
      const x = padL + idx * step + (step - barW) / 2;
      const y = padT + plotH - h;
      const fill = barColors[idx % barColors.length];
      const lbl = eventLabel(item.key);
      const shortLbl = lbl.length > 11 ? lbl.slice(0, 10) + '…' : lbl;

      barsSvg += `
        <g class="svg-bar">
          <title>${esc(lbl)}: ${item.count}</title>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="${fill}"/>
          <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="${PALETTE.ink}" font-size="12" font-weight="700">${item.count}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${(height - 14).toFixed(1)}" text-anchor="middle" fill="${PALETTE.muted}" font-size="11.5">${esc(shortLbl)}</text>
        </g>
      `;
    });

    return `
      <div class="dash-svg-wrap" dir="ltr">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(dt('chartEventTitle'))}" style="width:100%;height:auto;display:block">
          ${gridSvg}
          ${barsSvg}
        </svg>
      </div>
    `;
  }

  function renderStatusDonutChart(stats) {
    const raw = stats && stats.bookingsByStatus;
    let items = normalizeMapOrList(raw, ['status', '_id', 'key', 'name']);

    if (!items.length && state.bookings.length) {
      const acc = {};
      state.bookings.forEach(b => {
        const k = b.status || 'pending';
        acc[k] = (acc[k] || 0) + 1;
      });
      items = Object.entries(acc).map(([key, count]) => ({ key, count }));
    }

    const order = ['confirmed', 'completed', 'pending', 'cancelled'];
    const map = {};
    items.forEach(i => { map[i.key] = (map[i.key] || 0) + i.count; });
    const ordered = order
      .map(k => ({ key: k, count: map[k] || 0 }))
      .concat(items.filter(i => !order.includes(i.key)));

    const total = ordered.reduce((s, i) => s + i.count, 0);
    if (!total) {
      return `<p class="mu" style="margin:24px 0;text-align:center">${esc(dt('noData'))}</p>`;
    }

    const colorOf = {
      confirmed: PALETTE.indigo,
      completed: '#2E7D32',
      pending: PALETTE.gold,
      cancelled: PALETTE.coral
    };

    const r = 64;
    const cx = 92;
    const cy = 92;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    let arcsSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${PALETTE.mist}" stroke-width="22"/>`;
    ordered.forEach(seg => {
      if (!seg.count) return;
      const frac = seg.count / total;
      const len = frac * circ;
      const color = colorOf[seg.key] || PALETTE.lavender;
      arcsSvg += `
        <circle class="svg-bar" cx="${cx}" cy="${cy}" r="${r}" fill="none"
          stroke="${color}" stroke-width="22"
          stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}"
          transform="rotate(-90 ${cx} ${cy})">
          <title>${esc(statusLabel(seg.key))}: ${seg.count} (${Math.round(frac * 100)}%)</title>
        </circle>
      `;
      offset += len;
    });

    const legendHtml = ordered.map(seg => {
      const pct = total ? Math.round((seg.count / total) * 100) : 0;
      const color = colorOf[seg.key] || PALETTE.lavender;
      return `
        <div class="chart-leg-row">
          <span class="chart-dot" style="background:${color}"></span>
          <span class="chart-leg-lbl">${esc(statusLabel(seg.key))}</span>
          <b>${seg.count}</b>
          <span class="mu">(${pct}%)</span>
        </div>
      `;
    }).join('');

    return `
      <div class="dash-donut-wrap">
        <div dir="ltr" style="width:184px;flex:none">
          <svg viewBox="0 0 184 184" role="img" aria-label="${esc(dt('chartStatusTitle'))}" style="width:100%;height:auto;display:block">
            ${arcsSvg}
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="${PALETTE.ink}" font-size="26" font-weight="800">${total}</text>
            <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="${PALETTE.muted}" font-size="11.5">${esc(dt('bookingsWord'))}</text>
          </svg>
        </div>
        <div class="chart-legend">${legendHtml}</div>
      </div>
    `;
  }

  function getProviderScopedBookings() {
    if (!state.ownedPids || !state.ownedPids.length) return state.bookings;
    const ownedSet = new Set(state.ownedPids);
    const linked = state.bookings.filter(b => (b.items || []).some(it => ownedSet.has(it.pid)));
    return linked.length ? linked : state.bookings;
  }

  function renderOrdersTable(forProvider) {
    const q = state.search.trim().toLowerCase();
    const ownedSet = new Set(state.ownedPids || []);
    const sourceBookings = forProvider ? getProviderScopedBookings() : state.bookings;
    const countsByStatus = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    sourceBookings.forEach(b => {
      const s = b.status || 'pending';
      if (countsByStatus[s] !== undefined) countsByStatus[s]++;
    });

    const filtered = sourceBookings.filter(b => {
      const st = b.status || 'pending';
      if (state.filterStatus !== 'all' && st !== state.filterStatus) return false;
      if (!q) return true;
      const pkgText = (b.items || []).map(it => `${it.providerName || ''} ${it.packageLabel || ''}`).join(' ');
      const hay = [
        b.ref,
        b.event,
        eventLabel(b.event),
        b.date,
        b.customer && b.customer.name,
        b.customer && b.customer.phone,
        pkgText,
        st
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    const filters = forProvider
      ? [
          ['all', dt('filterAll') + ' (' + sourceBookings.length + ')'],
          ['pending', dt('stPending') + ' (' + countsByStatus.pending + ')'],
          ['confirmed', dt('stConfirmed') + ' (' + countsByStatus.confirmed + ')'],
          ['completed', dt('stCompleted') + ' (' + countsByStatus.completed + ')'],
          ['cancelled', dt('stCancelled') + ' (' + countsByStatus.cancelled + ')']
        ]
      : [
          ['all', dt('filterAll') + ' (' + sourceBookings.length + ')'],
          ['pending', dt('stPending') + ' (' + countsByStatus.pending + ')'],
          ['confirmed', dt('stConfirmed') + ' (' + countsByStatus.confirmed + ')'],
          ['completed', dt('stCompleted') + ' (' + countsByStatus.completed + ')'],
          ['cancelled', dt('stCancelled') + ' (' + countsByStatus.cancelled + ')']
        ];

    const acceptLabel = forProvider ? dt('acceptBtn') : dt('confirmBtn');
    const declineLabel = forProvider ? dt('declineBtn') : dt('cancelBtn');

    const rowsHtml = filtered.length
      ? filtered.map(b => {
          const st = b.status || 'pending';
          const isBusy = state.busyRef === b.ref;
          const custName = (b.customer && b.customer.name) || '—';
          const custPhone = (b.customer && b.customer.phone) || '';
          const depPaid = !!b.depositPaid;
          const matchedItems = forProvider && ownedSet.size
            ? (b.items || []).filter(it => ownedSet.has(it.pid))
            : (b.items || []);
          const displayItems = matchedItems.length ? matchedItems : (b.items || []);
          const pkgSummary = displayItems
            .slice(0, 2)
            .map(it => `${it.providerName || ''}${it.packageLabel ? ' · ' + it.packageLabel : ''}`)
            .filter(Boolean)
            .join(', ');
          const displayAmount = forProvider && matchedItems.length
            ? matchedItems.reduce((s, it) => s + (Number(it.price) || 0), 0)
            : (Number(b.total) || 0);
          return `
            <tr>
              <td><b>${esc(b.ref || '—')}</b></td>
              <td>
                <div>${esc(eventLabel(b.event))} · <span class="mu">${esc(fmtDate(b.date))}</span></div>
                ${pkgSummary ? `<div class="mu" style="font-size:12.5px">${esc(pkgSummary)}</div>` : ''}
              </td>
              <td>
                <div>${esc(custName)}</div>
                ${custPhone ? `<span class="mu">${esc(custPhone)}</span>` : ''}
              </td>
              <td>${Number(b.guests) || 0}</td>
              <td>
                <b>${esc(fmtMoney(displayAmount))}</b>
                <div class="mu">${depPaid ? `<span class="ok">✓ ${esc(dt('depositPaid'))}</span>` : esc(dt('depositUnpaid'))}</div>
              </td>
              <td><span class="badge ${statusBadgeClass(st)}">${esc(statusLabel(st))}</span></td>
              <td>
                <div class="dash-tbl-actions">
                  <button class="btn sm" data-dash="status" data-ref="${esc(b.ref)}" data-status="confirmed"${st === 'confirmed' || st === 'completed' || isBusy ? ' disabled' : ''}>${esc(acceptLabel)}</button>
                  ${st === 'confirmed' ? `<button class="btn s sm" data-dash="status" data-ref="${esc(b.ref)}" data-status="completed"${isBusy ? ' disabled' : ''}>${esc(dt('completeBtn'))}</button>` : ''}
                  <button class="btn sm danger" data-dash="status" data-ref="${esc(b.ref)}" data-status="cancelled"${st === 'cancelled' || st === 'completed' || isBusy ? ' disabled' : ''}>${esc(declineLabel)}</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="7" class="mu" style="text-align:center;padding:24px">${esc(dt('noBookings'))}</td></tr>`;

    return `
      <section class="dash-card" style="margin-top:20px">
        <div class="dash-sec-head">
          <div>
            <h3>${esc(forProvider ? dt('provOrdersTitle') : dt('bookingsTitle'))}</h3>
            <p class="mu" style="margin:4px 0 0">${esc(forProvider ? dt('provOrdersSub') : dt('bookingsSub'))}</p>
          </div>
          <input type="search" data-dash-search="1" placeholder="${esc(dt('searchPh'))}" value="${esc(state.search)}" style="min-width:210px">
        </div>
        <div class="chips" style="margin:12px 0 14px">
          ${filters.map(([k, lbl]) => `<button class="chip${state.filterStatus === k ? ' on' : ''}" data-dash="filter" data-v="${k}">${esc(lbl)}</button>`).join('')}
        </div>
        ${state.notice ? `<p class="${state.noticeType === 'ok' ? 'ok' : 'bad'}" role="status" aria-live="polite" style="margin:0 0 12px">${esc(state.notice)}</p>` : ''}
        <div class="tw">
          <table>
            <thead>
              <tr>
                <th>${esc(dt('colRef'))}</th>
                <th>${esc(dt('colEvent'))}</th>
                <th>${esc(dt('colCustomer'))}</th>
                <th>${esc(dt('colGuests'))}</th>
                <th>${esc(dt('colTotal'))}</th>
                <th>${esc(dt('colStatus'))}</th>
                <th>${esc(dt('colActions'))}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderFeedbackSection() {
    const typeLabel = k => (k === 'bug' ? dt('fbBug') : k === 'idea' ? dt('fbIdea') : dt('fbOther'));
    const typeCls = k => (k === 'bug' ? 'cor' : k === 'idea' ? 'ind' : 'lav');

    const listHtml = state.feedback.length
      ? state.feedback.slice(0, 12).map(fb => {
          const rating = Math.min(5, Math.max(1, Number(fb.rate) || 5));
          const who = fb.name || fb.email || dt('anonymous');
          return `
            <div class="fb-item">
              <div class="fb-item-top">
                <div class="badges" style="margin:0">
                  <span class="badge ${typeCls(fb.type)}">${esc(typeLabel(fb.type))}</span>
                  <span class="star" aria-label="${rating} stars">${'★'.repeat(rating)}</span>
                </div>
                <span class="mu">${esc(fmtDate(fb.createdAt || fb.at))}</span>
              </div>
              <p style="margin:6px 0 4px">${esc(fb.msg || '')}</p>
              <span class="mu">${esc(who)}${fb.email && fb.name ? ' · ' + esc(fb.email) : ''}</span>
            </div>
          `;
        }).join('')
      : `<p class="mu" style="margin:14px 0 0">${esc(dt('noFeedback'))}</p>`;

    return `
      <section class="dash-card">
        <h3>${esc(dt('feedbackTitle'))}</h3>
        <p class="mu" style="margin:4px 0 12px">${esc(dt('feedbackSub'))}</p>
        <div class="fb-list">${listHtml}</div>
      </section>
    `;
  }

  function renderUsersSection() {
    if (!isAdmin()) return '';
    const rowsHtml = state.users.length
      ? state.users.map(u => {
          const r = u.role || 'user';
          return `
            <tr>
              <td><b>${esc(u.name || '—')}</b></td>
              <td>${esc(u.email || '—')}</td>
              <td><span class="badge ${roleBadgeClass(r)}">${esc(dt('role_' + r))}</span></td>
              <td class="mu">${esc(fmtDate(u.createdAt))}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="4" class="mu" style="text-align:center;padding:20px">${esc(dt('noUsers'))}</td></tr>`;

    return `
      <section class="dash-card">
        <h3>${esc(dt('usersTitle'))}</h3>
        <p class="mu" style="margin:4px 0 12px">${esc(dt('usersSub'))}</p>
        <div class="tw">
          <table>
            <thead>
              <tr>
                <th>${esc(dt('colName'))}</th>
                <th>${esc(dt('colEmail'))}</th>
                <th>${esc(dt('colRole'))}</th>
                <th>${esc(dt('colJoined'))}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderHeader(role) {
    const user = (app().ST && app().ST.user) || {};
    const title = role === 'admin' ? dt('adminTitle') : dt('provTitle');
    const sub = role === 'admin' ? dt('adminSub') : dt('provSub');
    return `
      <section class="dash-head">
        <div>
          <div class="badges" style="margin:0 0 8px">
            <span class="badge ${roleBadgeClass(role)}">${esc(dt('role_' + role))}</span>
            <span class="badge lav">${esc(user.email || '')}</span>
          </div>
          <h1 style="margin:0">${esc(title)}</h1>
          <p class="mu" style="margin:6px 0 0">${esc(sub)}</p>
        </div>
        <button class="btn s" data-dash="refresh"${state.loading ? ' disabled' : ''}>${esc(state.loading ? dt('refreshing') : dt('refresh'))}</button>
      </section>
    `;
  }

  function renderProviderListingManager() {
    if (!state.listings.length) {
      return `<section class="dash-card" style="margin-top:20px"><h3>${esc(dt('myListingsTitle'))}</h3><p class="mu" style="margin:6px 0 0">${esc(dt('noListings'))}</p></section>`;
    }
    const active = state.listings.find(l => l.pid === state.selectedPid) || state.listings[0];
    const todayIso = new Date().toISOString().slice(0, 10);
    const upcomingBlocked = (active.blocked || []).filter(d => d >= todayIso).sort().slice(0, 24);
    const switcherHtml = state.listings.length > 1
      ? `<div class="chips" style="margin:12px 0 14px">${state.listings.map(l => `<button type="button" class="chip${l.pid === active.pid ? ' on' : ''}" data-dash="select-listing" data-pid="${l.pid}">${esc(l.name)}</button>`).join('')}</div>`
      : '';

    const pkgRows = (active.packages || []).map((pk, idx) => `
      <div class="bar" style="margin:8px 0;padding:10px 12px">
        <label style="flex:1;min-width:160px"><span>#${idx + 1}</span><input type="text" data-pkg-label="${idx}" value="${esc(pk.label)}" maxlength="80" required></label>
        <label style="width:150px"><span>EGP</span><input type="number" data-pkg-price="${idx}" value="${Number(pk.price) || 0}" min="0" step="100" required></label>
      </div>
    `).join('');

    const blockedChips = upcomingBlocked.length
      ? upcomingBlocked.map(d => `<button type="button" class="chip" data-dash="unblock-date" data-pid="${active.pid}" data-date="${esc(d)}" aria-label="Unblock ${esc(d)}"${state.availBusy ? ' disabled' : ''}>${esc(fmtDate(d))} ×</button>`).join('')
      : `<span class="mu">${esc(dt('noBlockedDates'))}</span>`;

    return `
      <section class="dash-card" style="margin-top:20px">
        <h3>${esc(dt('myListingsTitle'))}</h3>
        <p class="mu" style="margin:4px 0 0">${esc(dt('myListingsSub'))}</p>
        ${switcherHtml}
        <form data-dash-listing-form="${active.pid}" style="margin-top:12px">
          <div class="bar" style="margin:0 0 12px">
            <label style="flex:1;min-width:180px">${esc(dt('listingName'))}<input type="text" name="name" value="${esc(active.name)}" maxlength="100" required></label>
            <label style="flex:1;min-width:150px">${esc(dt('listingArea'))}<input type="text" name="area" value="${esc(active.area)}" maxlength="80" required></label>
            <label style="width:140px">${esc(dt('listingCap'))}<input type="number" name="capacity" value="${Number(active.capacity) || 100}" min="10" max="10000" required></label>
          </div>
          <h4 style="margin:10px 0 6px;font-size:14px">${esc(dt('packagesTitle'))}</h4>
          ${pkgRows}
          ${state.listingNotice ? `<p class="${state.listingNoticeType === 'ok' ? 'ok' : 'bad'}" role="status" aria-live="polite" style="margin:8px 0">${esc(state.listingNotice)}</p>` : ''}
          <button type="submit" class="btn sm"${state.listingBusy ? ' disabled' : ''}>${esc(state.listingBusy ? dt('savingListing') : dt('saveListingBtn'))}</button>
        </form>

        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--ln)">
          <h4 style="margin:0 0 4px;font-size:15px">${esc(dt('availTitle'))}</h4>
          <p class="mu" style="margin:0 0 10px">${esc(dt('availSub'))}</p>
          <div class="bar" style="margin:0 0 12px">
            <label><input type="date" id="dash-block-date" min="${todayIso}" aria-label="${esc(dt('blockDateBtn'))}"></label>
            <button type="button" class="btn s sm" data-dash="block-date" data-pid="${active.pid}"${state.availBusy ? ' disabled' : ''}>${esc(dt('blockDateBtn'))}</button>
          </div>
          ${state.availNotice ? `<p class="${state.availNoticeType === 'ok' ? 'ok' : 'bad'}" role="status" aria-live="polite" style="margin:0 0 10px">${esc(state.availNotice)}</p>` : ''}
          <div class="chips">${blockedChips}</div>
        </div>
      </section>
    `;
  }

  function serviceLabel(key) {
    const svMap = app().SV ? app().SV() : {};
    if (svMap && svMap[key] && svMap[key][0]) return svMap[key][0];
    return key ? key.charAt(0).toUpperCase() + key.slice(1) : '—';
  }

  function renderProviderOverview() {
    const ps = state.profileSummary;
    if (!ps) return '';
    const acc = ps.account || {};
    const fin = ps.financials || {};
    const rb = ps.ratingBreakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const totalRevs = Number(ps.reviewCount) || 0;
    const svcsText = (ps.services || []).map(serviceLabel).join(', ') || '—';
    const locsText = (ps.locations || []).map(l => `${l.area} (${l.gov})`).join(' · ') || '—';

    const ratingBarsHtml = [5, 4, 3, 2, 1].map(star => {
      const cnt = Number(rb[star]) || 0;
      const pct = totalRevs ? Math.round((cnt / totalRevs) * 100) : 0;
      return `
        <div style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:4px 0">
          <span style="width:28px;font-weight:600">${star}★</span>
          <div style="flex:1;height:8px;border-radius:999px;background:var(--bx);overflow:hidden">
            <div style="width:${pct}%;height:100%;background:${PALETTE.gold};border-radius:999px"></div>
          </div>
          <span class="mu" style="width:28px;text-align:end">${cnt}</span>
        </div>
      `;
    }).join('');

    return `
      <section class="dash-charts" style="margin-top:20px">
        <div class="dash-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
            <div>
              <h3 style="margin:0">${esc(dt('provOverviewTitle'))}</h3>
              <p class="mu" style="margin:4px 0 0">${esc(acc.name || '')} · ${esc(acc.email || '')}</p>
            </div>
            <div class="badges" style="margin:0">
              <span class="badge ind">${esc(dt('provVerifiedBadge'))}</span>
              ${ps.isDemoSample ? `<span class="badge lav">${esc(dt('provDemoBadge'))}</span>` : ''}
            </div>
          </div>
          <p style="margin:10px 0 12px;font-size:13.5px">${esc(acc.bio || '')}</p>
          <div class="row"><span>${esc(dt('provServicesLbl'))}</span><b>${esc(svcsText)}</b></div>
          <div class="row"><span>${esc(dt('provLocationsLbl'))}</span><span class="mu" style="text-align:end">${esc(locsText)}</span></div>
          <div class="row"><span>${esc(dt('provListingsLbl'))}</span><b>${Number(ps.listingsCount) || 0}</b></div>
          <div class="row"><span>${esc(dt('provPackagesLbl'))}</span><b>${Number(ps.activePackagesCount) || 0}</b></div>
          <div class="row"><span>${esc(dt('provBlockedLbl'))}</span><b>${Number(ps.upcomingBlockedCount) || 0}</b></div>
          ${ps.isDemoSample ? `<p class="mu" style="margin:10px 0 0;font-size:12px">${esc(dt('provSampleNote'))}</p>` : ''}
        </div>
        <div class="dash-card">
          <h3 style="margin:0 0 8px">${esc(dt('provFinTitle'))}</h3>
          <div class="row"><span>${esc(dt('provFinCompleted'))}</span><b class="ok">${esc(fmtMoney(fin.completedEarnings || 0))}</b></div>
          <div class="row"><span>${esc(dt('provFinConfirmed'))}</span><b>${esc(fmtMoney(fin.confirmedUpcoming || 0))}</b></div>
          <div class="row"><span>${esc(dt('provFinPending'))}</span><b>${esc(fmtMoney(fin.pendingPipeline || 0))}</b></div>
          <div class="row"><span>${esc(dt('provFinDeposits'))}</span><b>${esc(fmtMoney(fin.depositsCollected || 0))}</b></div>
          <div class="row"><b>${esc(dt('provFinTotal'))}</b><b>${esc(fmtMoney(fin.totalBookedValue || 0))}</b></div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--ln)">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
              <h4 style="margin:0;font-size:14px">${esc(dt('provRatingTitle'))}</h4>
              <span><b>${esc(String(ps.rating || 5.0))} ★</b> <span class="mu">(${esc(dt('reviewsCount').replace('{n}', totalRevs))})</span></span>
            </div>
            ${ratingBarsHtml}
          </div>
        </div>
      </section>
    `;
  }

  function renderProviderPortal() {
    const headerHtml = renderHeader('provider');
    if (state.loading && !state.stats) {
      return headerHtml + `<div class="dash-card" style="text-align:center;padding:36px"><p class="mu">${esc(dt('loading'))}</p></div>`;
    }
    if (state.error && !state.stats) {
      return headerHtml + `<div class="dash-card"><p class="bad">${esc(state.error)}</p><button class="btn" data-dash="refresh" style="margin-top:10px">${esc(dt('refresh'))}</button></div>`;
    }

    const ps = state.profileSummary;
    const fin = (ps && ps.financials) || {};
    const scopedBookings = getProviderScopedBookings();
    const pendingCount = scopedBookings.filter(b => (b.status || 'pending') === 'pending').length;
    const confirmedCount = scopedBookings.filter(b => b.status === 'confirmed').length;
    const completedCount = scopedBookings.filter(b => b.status === 'completed').length;
    const completedEarnings = ps ? (fin.completedEarnings || 0) : 0;
    const depositsCollected = ps ? (fin.depositsCollected || 0) : 0;
    const totalBookedValue = ps
      ? (fin.totalBookedValue || 0)
      : scopedBookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    const revCount = ps ? (Number(ps.reviewCount) || 0) : state.feedback.length;
    const avgRate = ps
      ? Number(ps.rating || 5.0).toFixed(1)
      : (state.feedback.length ? (state.feedback.reduce((s, x) => s + (Number(x.rate) || 5), 0) / state.feedback.length).toFixed(1) : '—');

    const kpis = [
      { label: dt('kpiNewOrders'), value: String(pendingCount) },
      { label: dt('kpiConfirmedOrders'), value: String(confirmedCount) },
      { label: dt('kpiCompletedOrders'), value: String(completedCount), sub: fmtMoney(completedEarnings) },
      { label: dt('kpiDepositsCollected'), value: fmtMoney(depositsCollected), sub: dt('kpiOrdersValue') + ': ' + fmtMoney(totalBookedValue) },
      { label: dt('kpiAvgRating'), value: avgRate !== '—' ? `${avgRate} ★` : '—', sub: dt('reviewsCount').replace('{n}', revCount) }
    ];

    return `
      ${headerHtml}
      ${state.error ? `<p class="bad" style="margin:0 0 14px">${esc(state.error)}</p>` : ''}
      <section class="dash-kpis">
        ${kpis.map(k => `<div class="dash-kpi"><b>${esc(k.value)}</b><span>${esc(k.label)}</span>${k.sub ? `<span class="mu" style="font-size:12px">${esc(k.sub)}</span>` : ''}</div>`).join('')}
      </section>
      ${renderProviderOverview()}
      ${renderOrdersTable(true)}
      ${renderProviderListingManager()}
      <section class="dash-bottom">
        ${renderFeedbackSection()}
      </section>
    `;
  }

  function renderAdminDashboard() {
    const headerHtml = renderHeader('admin');
    if (state.loading && !state.stats) {
      return headerHtml + `<div class="dash-card" style="text-align:center;padding:36px"><p class="mu">${esc(dt('loading'))}</p></div>`;
    }
    if (state.error && !state.stats) {
      return headerHtml + `<div class="dash-card"><p class="bad">${esc(state.error)}</p><button class="btn" data-dash="refresh" style="margin-top:10px">${esc(dt('refresh'))}</button></div>`;
    }

    const counts = (state.stats && state.stats.counts) || {};
    const rev = (state.stats && state.stats.revenue) || {};

    const kpis = [
      { label: dt('kpiUsers'), value: String(counts.users ?? state.users.length ?? 0) },
      { label: dt('kpiProviders'), value: String(counts.providers ?? 0) },
      { label: dt('kpiBookings'), value: String(counts.bookings ?? state.bookings.length ?? 0) },
      { label: dt('kpiRevenue'), value: fmtMoney(rev.total ?? 0) },
      { label: dt('kpiDeposits'), value: fmtMoney(rev.depositsPaid ?? 0) },
      { label: dt('kpiFeedback'), value: String(counts.feedback ?? state.feedback.length ?? 0) }
    ];

    return `
      ${headerHtml}
      ${state.error ? `<p class="bad" style="margin:0 0 14px">${esc(state.error)}</p>` : ''}
      <section class="dash-kpis">
        ${kpis.map(k => `<div class="dash-kpi"><b>${esc(k.value)}</b><span>${esc(k.label)}</span></div>`).join('')}
      </section>
      <section class="dash-charts">
        <div class="dash-card">
          <h3>${esc(dt('chartEventTitle'))}</h3>
          <p class="mu" style="margin:4px 0 12px">${esc(dt('chartEventSub'))}</p>
          ${renderEventBarChart(state.stats)}
        </div>
        <div class="dash-card">
          <h3>${esc(dt('chartStatusTitle'))}</h3>
          <p class="mu" style="margin:4px 0 12px">${esc(dt('chartStatusSub'))}</p>
          ${renderStatusDonutChart(state.stats)}
        </div>
      </section>
      <section class="dash-bottom two-col">
        ${renderUsersSection()}
        ${renderFeedbackSection()}
      </section>
      ${renderOrdersTable(false)}
    `;
  }

  function renderDashboardBody() {
    if (isProvider()) return renderProviderPortal();
    return renderAdminDashboard();
  }

  function render() {
    if (!isAuthorized()) return renderAccessRestricted();
    return `<div id="dash-root">${renderDashboardBody()}</div>`;
  }

  function paint() {
    const root = document.getElementById('dash-root');
    if (!root) return;
    if (!isAuthorized()) {
      const appEl = document.getElementById('app');
      if (appEl) appEl.innerHTML = renderAccessRestricted();
      return;
    }
    const active = document.activeElement;
    const keepFocus = active && active.dataset && active.dataset.dashSearch;
    const selStart = keepFocus ? active.selectionStart : null;
    root.innerHTML = renderDashboardBody();
    if (keepFocus) {
      const inp = root.querySelector('[data-dash-search]');
      if (inp) {
        inp.focus();
        if (selStart !== null) inp.setSelectionRange(selStart, selStart);
      }
    }
  }

  function mount() {
    if (!isAuthorized()) return;
    loadData();
  }

  document.addEventListener('click', function (e) {
    const btn = e.target.closest && e.target.closest('[data-dash]');
    if (!btn) return;
    const action = btn.dataset.dash;
    if (action === 'refresh') {
      loadData();
    } else if (action === 'filter') {
      state.filterStatus = btn.dataset.v || 'all';
      paint();
    } else if (action === 'status') {
      updateBookingStatus(btn.dataset.ref, btn.dataset.status);
    } else if (action === 'select-listing') {
      state.selectedPid = Number(btn.dataset.pid);
      state.listingNotice = '';
      state.availNotice = '';
      paint();
    } else if (action === 'block-date') {
      const inp = document.getElementById('dash-block-date');
      const d = inp && inp.value;
      if (d) updateAvailability(Number(btn.dataset.pid), { add: [d] });
    } else if (action === 'unblock-date') {
      const d = btn.dataset.date;
      if (d) updateAvailability(Number(btn.dataset.pid), { remove: [d] });
    }
  });

  document.addEventListener('submit', function (e) {
    const form = e.target;
    if (form && form.dataset && form.dataset.dashListingForm) {
      e.preventDefault();
      saveListing(Number(form.dataset.dashListingForm), form);
    }
  });

  document.addEventListener('input', function (e) {
    const el = e.target;
    if (el && el.dataset && el.dataset.dashSearch) {
      state.search = el.value || '';
      paint();
    }
  });

  window.FABLE_DASHBOARD = { render, mount, refresh: loadData };
})();
