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
      stCancelled: 'Cancelled',
      colRef: 'Reference',
      colEvent: 'Event & Date',
      colCustomer: 'Customer',
      colGuests: 'Guests',
      colTotal: 'Total & Deposit',
      colStatus: 'Status',
      colActions: 'Actions',
      depositPaid: 'Deposit paid',
      depositUnpaid: 'Deposit pending',
      confirmBtn: 'Confirm',
      cancelBtn: 'Cancel',
      acceptBtn: 'Accept',
      declineBtn: 'Decline',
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
      updatedErr: 'Could not update order status.'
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
      stCancelled: 'ملغي',
      colRef: 'الرقم المرجعي',
      colEvent: 'الحدث والتاريخ',
      colCustomer: 'العميل',
      colGuests: 'الضيوف',
      colTotal: 'الإجمالي والمقدم',
      colStatus: 'الحالة',
      colActions: 'الإجراءات',
      depositPaid: 'تم دفع المقدم',
      depositUnpaid: 'المقدم قيد الانتظار',
      confirmBtn: 'تأكيد',
      cancelBtn: 'إلغاء',
      acceptBtn: 'قبول / تأكيد',
      declineBtn: 'رفض / إلغاء',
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
      updatedErr: 'تعذّر تحديث حالة الطلب.'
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
    if (st === 'cancelled') return dt('stCancelled');
    return dt('stPending');
  }

  function statusBadgeClass(st) {
    if (st === 'confirmed') return 'ind';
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

      const [statsRes, bookingsRes, fbRes, usersRes] = await Promise.all(reqs);
      state.stats = statsRes || {};
      state.bookings = normalizeList(bookingsRes, ['bookings', 'items', 'data']);
      state.feedback = normalizeList(fbRes, ['feedback', 'items', 'data']);
      state.users = isAdmin() ? normalizeList(usersRes, ['users', 'items', 'data']) : [];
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

    const order = ['confirmed', 'pending', 'cancelled'];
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

  function renderOrdersTable(forProvider) {
    const q = state.search.trim().toLowerCase();
    const countsByStatus = { pending: 0, confirmed: 0, cancelled: 0 };
    state.bookings.forEach(b => {
      const s = b.status || 'pending';
      if (countsByStatus[s] !== undefined) countsByStatus[s]++;
    });

    const filtered = state.bookings.filter(b => {
      const st = b.status || 'pending';
      if (state.filterStatus !== 'all' && st !== state.filterStatus) return false;
      if (!q) return true;
      const hay = [
        b.ref,
        b.event,
        eventLabel(b.event),
        b.date,
        b.customer && b.customer.name,
        b.customer && b.customer.phone,
        st
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    const filters = forProvider
      ? [
          ['pending', dt('stPending') + ' (' + countsByStatus.pending + ')'],
          ['confirmed', dt('stConfirmed') + ' (' + countsByStatus.confirmed + ')'],
          ['cancelled', dt('stCancelled') + ' (' + countsByStatus.cancelled + ')'],
          ['all', dt('filterAll') + ' (' + state.bookings.length + ')']
        ]
      : [
          ['all', dt('filterAll') + ' (' + state.bookings.length + ')'],
          ['pending', dt('stPending') + ' (' + countsByStatus.pending + ')'],
          ['confirmed', dt('stConfirmed') + ' (' + countsByStatus.confirmed + ')'],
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
          return `
            <tr>
              <td><b>${esc(b.ref || '—')}</b></td>
              <td>
                <div>${esc(eventLabel(b.event))}</div>
                <span class="mu">${esc(fmtDate(b.date))}</span>
              </td>
              <td>
                <div>${esc(custName)}</div>
                ${custPhone ? `<span class="mu">${esc(custPhone)}</span>` : ''}
              </td>
              <td>${Number(b.guests) || 0}</td>
              <td>
                <b>${esc(fmtMoney(b.total || 0))}</b>
                <div class="mu">${depPaid ? `<span class="ok">✓ ${esc(dt('depositPaid'))}</span>` : esc(dt('depositUnpaid'))}</div>
              </td>
              <td><span class="badge ${statusBadgeClass(st)}">${esc(statusLabel(st))}</span></td>
              <td>
                <div class="dash-tbl-actions">
                  <button class="btn sm" data-dash="status" data-ref="${esc(b.ref)}" data-status="confirmed"${st === 'confirmed' || isBusy ? ' disabled' : ''}>${esc(acceptLabel)}</button>
                  <button class="btn sm danger" data-dash="status" data-ref="${esc(b.ref)}" data-status="cancelled"${st === 'cancelled' || isBusy ? ' disabled' : ''}>${esc(declineLabel)}</button>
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
        ${state.notice ? `<p class="${state.noticeType === 'ok' ? 'ok' : 'bad'}" style="margin:0 0 12px">${esc(state.notice)}</p>` : ''}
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

  function renderProviderPortal() {
    const headerHtml = renderHeader('provider');
    if (state.loading && !state.stats) {
      return headerHtml + `<div class="dash-card" style="text-align:center;padding:36px"><p class="mu">${esc(dt('loading'))}</p></div>`;
    }
    if (state.error && !state.stats) {
      return headerHtml + `<div class="dash-card"><p class="bad">${esc(state.error)}</p><button class="btn" data-dash="refresh" style="margin-top:10px">${esc(dt('refresh'))}</button></div>`;
    }

    const pendingCount = state.bookings.filter(b => (b.status || 'pending') === 'pending').length;
    const confirmedCount = state.bookings.filter(b => b.status === 'confirmed').length;
    const ordersValue = state.bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    const fbCount = state.feedback.length;
    const avgRate = fbCount
      ? (state.feedback.reduce((s, x) => s + (Number(x.rate) || 5), 0) / fbCount).toFixed(1)
      : '—';

    const kpis = [
      { label: dt('kpiNewOrders'), value: String(pendingCount) },
      { label: dt('kpiConfirmedOrders'), value: String(confirmedCount) },
      { label: dt('kpiOrdersValue'), value: fmtMoney(ordersValue) },
      { label: dt('kpiAvgRating'), value: fbCount ? `${avgRate} ★` : '—', sub: dt('reviewsCount').replace('{n}', fbCount) }
    ];

    return `
      ${headerHtml}
      ${state.error ? `<p class="bad" style="margin:0 0 14px">${esc(state.error)}</p>` : ''}
      <section class="dash-kpis">
        ${kpis.map(k => `<div class="dash-kpi"><b>${esc(k.value)}</b><span>${esc(k.label)}</span>${k.sub ? `<span class="mu" style="font-size:12px">${esc(k.sub)}</span>` : ''}</div>`).join('')}
      </section>
      ${renderOrdersTable(true)}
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
