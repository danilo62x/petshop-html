/* ===== Pet shop layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer), an APP shell (sidebar + topbar) for
   app-*.html, or a BLANK shell (auth / 404). Chooses by <body data-shell>.
   Exposes UI.* render helpers (productCard, serviceCard, petCard, speciesIcon,
   appointmentRow, statusPill, vaccineTimeline, medicalRecordTimeline, evolutionForm,
   cartItem, quantityStepper, stockBadge, kpiCard, dataTable, tabs, modal, drawer,
   badge, avatar, pagination, filterBar, emptyState, toast). Mirrors the React layouts. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmt(v) {
    return Data.formatCurrency(v, lang());
  }
  function fmtCompact(v) {
    return Data.formatCompact(v, lang());
  }
  function fmtDate(v) {
    return Data.formatDate(v, lang());
  }
  function fmtTime(v) {
    return Data.formatTime(v, lang());
  }
  function fmtDateTime(v) {
    return Data.formatDateTime(v, lang());
  }
  function fromNow(v) {
    return Data.fromNow(v, lang());
  }

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Pet helpers — age / species
  // ============================================================
  function petAgeLabel(birthdate) {
    const years = Data.petAgeYears(birthdate);
    if (years >= 1) return t('pets.ageYears', { count: years });
    const months = Data.petAgeMonths(birthdate);
    return t('pets.ageMonths', { count: Math.max(1, months) });
  }

  const SPECIES_ICON = { dog: 'dog', cat: 'cat', other: 'paw' };
  function speciesIcon(species, opts) {
    return icon(SPECIES_ICON[species] || 'paw', opts || { size: 16 });
  }

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.theme'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const AVATAR_SIZE = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-16 w-16 text-lg',
  };
  function initials(name) {
    if (!name) return '?';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => (p[0] || '').toUpperCase())
      .join('');
  }
  // avatar(name, size) or avatar({ src, name, size })
  function avatar(a, size) {
    let src, name;
    if (a && typeof a === 'object') {
      src = a.src;
      name = a.name;
      size = a.size || size;
    } else {
      name = a;
    }
    const dims = AVATAR_SIZE[size] || AVATAR_SIZE.md;
    if (src) {
      return `<img src="${src}" alt="${name || ''}" class="shrink-0 rounded-full object-cover ${dims}"/>`;
    }
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-bold text-white ${dims}">${initials(name)}</span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  function badge(label, color, dot) {
    color = color || 'gray';
    const dotEl = dot
      ? `<span class="h-1.5 w-1.5 rounded-full ${
          { success: 'bg-success-500', warning: 'bg-warning-500', error: 'bg-error-500', brand: 'bg-brand-500', gray: 'bg-gray-400' }[color]
        }"></span>`
      : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${dotEl}${label}</span>`;
  }

  // statusPill — appointment or order status (translated, color-coded, dot).
  const APPT_COLOR = { scheduled: 'brand', in_progress: 'warning', completed: 'success', cancelled: 'error' };
  const ORDER_COLOR = { pending: 'warning', paid: 'brand', shipped: 'brand', delivered: 'success', cancelled: 'error' };
  function statusPill(status, kind) {
    if (kind === 'order') return badge(t('orders.statuses.' + status), ORDER_COLOR[status] || 'gray', true);
    return badge(t('appointments.statuses.' + status), APPT_COLOR[status] || 'gray', true);
  }

  // stockBadge(product) — in / low / out badge.
  function stockBadge(product) {
    if (product.stock <= 0) return badge(t('stock.out'), 'error');
    if (product.stock <= product.reorderLevel) return badge(t('stock.low', { count: product.stock }), 'warning');
    return badge(t('stock.in', { count: product.stock }), 'success');
  }

  const STATS_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  // kpiCard(o) — o: { title, value, icon, accent, trend, trendValue }
  function kpiCard(o) {
    const trendUp = o.trend === 'up';
    const trendColor = trendUp ? 'text-success-600' : 'text-error-600';
    const trendIcon = trendUp ? 'trending-up' : 'trending-down';
    return (
      `<div class="surface-card rounded-2xl border p-5">` +
      `<div class="flex items-start justify-between">` +
      `<span class="flex h-11 w-11 items-center justify-center rounded-xl ${STATS_ACCENT[o.accent] || STATS_ACCENT.brand}">${icon(o.icon, { size: 22 })}</span>` +
      (o.trendValue
        ? `<span class="inline-flex items-center gap-1 text-xs font-medium ${trendColor}">${icon(trendIcon, { size: 14 })}${o.trendValue}</span>`
        : '') +
      `</div>` +
      `<p class="mt-4 text-sm text-muted">${o.title}</p>` +
      `<p class="mt-1 text-2xl font-bold text-heading">${o.value}</p>` +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="surface-card flex flex-col items-center justify-center rounded-2xl border py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'paw', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  function ratingStars(rating) {
    return (
      `<span class="inline-flex items-center gap-1 text-xs text-warning-500">${icon('star', { size: 13, className: 'fill-current' })}` +
      `<span class="font-medium text-body">${rating.toFixed(1)}</span></span>`
    );
  }

  // ============================================================
  // Product / Service / Pet cards
  // ============================================================
  function productCard(p) {
    const ribbon = p.isNew
      ? `<span class="absolute left-3 top-3 ${BADGE_COLORS.brand} rounded-full px-2 py-0.5 text-[11px] font-semibold">${t('common.new')}</span>`
      : p.bestseller
      ? `<span class="absolute left-3 top-3 ${BADGE_COLORS.warning} rounded-full px-2 py-0.5 text-[11px] font-semibold">${t('common.bestseller')}</span>`
      : '';
    const oldPrice = p.priceOld
      ? `<span class="text-xs text-muted line-through">${fmt(p.priceOld)}</span>`
      : '';
    const soldOut = p.stock <= 0;
    return (
      `<div class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">` +
      `<a href="produto.html?slug=${p.slug}" class="relative block aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">` +
      `<img src="${Data.productImage(p.photoSeed, 400)}" alt="${p.name}" loading="lazy" class="h-full w-full object-cover transition duration-300 group-hover:scale-105"/>${ribbon}` +
      `<span class="absolute right-3 top-3">${speciesIcon(p.species === 'all' ? 'other' : p.species, { size: 16, className: 'rounded-full bg-white/85 p-1.5 box-content text-brand-600 shadow-theme-xs dark:bg-gray-900/85' })}</span>` +
      `</a>` +
      `<div class="flex flex-1 flex-col p-4">` +
      `<div class="flex items-center justify-between"><span class="text-[11px] font-medium uppercase tracking-wide text-muted">${t('categories.' + p.category)}</span>${ratingStars(p.rating)}</div>` +
      `<a href="produto.html?slug=${p.slug}" class="mt-1 line-clamp-2 text-sm font-semibold text-heading hover:text-brand-600">${p.name}</a>` +
      `<p class="mt-0.5 text-xs text-muted">${p.brand}</p>` +
      `<div class="mt-auto pt-3"><div class="flex items-end justify-between"><div><div class="flex items-center gap-2">${oldPrice}</div><p class="text-lg font-bold text-heading">${fmt(p.price)}</p></div>` +
      `<button type="button" data-add-cart="${p.id}" ${soldOut ? 'disabled' : ''} class="flex h-10 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50">${icon('shopping-cart', { size: 16 })}<span class="hidden sm:inline">${t('product.addToCart')}</span></button></div></div>` +
      `</div></div>`
    );
  }

  function serviceCard(s, opts) {
    opts = opts || {};
    return (
      `<div class="surface-card flex flex-col rounded-2xl border p-6 transition hover:shadow-theme-md">` +
      `<span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(Data.SERVICE_ICONS[s.icon] || 'paw', { size: 24 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${s.name}</h3>` +
      `<p class="mt-2 flex-1 text-sm text-muted">${s.description}</p>` +
      `<div class="mt-5 flex items-center justify-between">` +
      `<div><p class="text-lg font-bold text-heading">${fmt(s.price)}</p><p class="text-xs text-muted">${icon('clock', { size: 12, className: 'inline -mt-0.5 mr-1' })}${s.duration} ${t('common.minutes')}</p></div>` +
      `<a href="agendar.html?service=${s.id}" class="flex h-10 items-center gap-1.5 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">${t('services.book')}${icon('arrow-right', { size: 15 })}</a>` +
      `</div></div>`
    );
  }

  function petCard(pet, opts) {
    opts = opts || {};
    const st = Shop.get();
    const tutor = st.tutors.find((tt) => tt.id === pet.tutorId);
    const allergy = pet.allergies && pet.allergies.length
      ? `<span class="mt-2 inline-flex items-center gap-1 ${BADGE_COLORS.error} rounded-full px-2 py-0.5 text-[11px] font-medium">${icon('alert-triangle', { size: 11 })}${pet.allergies.join(', ')}</span>`
      : '';
    return (
      `<a href="app-prontuario.html?id=${pet.id}" class="surface-card group flex gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md">` +
      `<img src="${Data.petImage(pet.photoSeed, 160)}" alt="${pet.name}" loading="lazy" class="h-20 w-20 shrink-0 rounded-xl object-cover"/>` +
      `<div class="min-w-0 flex-1"><div class="flex items-center gap-2"><h3 class="truncate text-base font-semibold text-heading group-hover:text-brand-600">${pet.name}</h3>${speciesIcon(pet.species, { size: 16, className: 'text-muted' })}</div>` +
      `<p class="text-sm text-muted">${pet.breed} · ${petAgeLabel(pet.birthdate)}</p>` +
      `<p class="mt-0.5 text-xs text-muted">${t('pets.tutor')}: ${tutor ? tutor.name : '—'}</p>${allergy}</div>` +
      `<span class="self-center text-muted group-hover:text-brand-600">${icon('chevron-right', { size: 18 })}</span>` +
      `</a>`
    );
  }

  // appointmentRow(appt, opts) — opts: { actions } show start/complete/record buttons.
  function appointmentRow(appt, opts) {
    opts = opts || {};
    const st = Shop.get();
    const pet = st.pets.find((p) => p.id === appt.petId);
    const svc = st.services.find((s) => s.id === appt.serviceId);
    const tutor = pet && st.tutors.find((tt) => tt.id === pet.tutorId);
    let actions = '';
    if (opts.actions) {
      if (appt.status === 'scheduled')
        actions += `<button type="button" data-appt-start="${appt.id}" class="h-9 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600">${t('agenda.start')}</button>`;
      if (appt.status === 'in_progress')
        actions += `<button type="button" data-appt-complete="${appt.id}" class="h-9 rounded-lg bg-success-500 px-3 text-xs font-medium text-white transition hover:bg-success-600">${t('agenda.complete')}</button>`;
      if (pet)
        actions += `<a href="app-prontuario.html?id=${pet.id}" class="flex h-9 items-center rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${t('agenda.record')}</a>`;
    }
    return (
      `<div class="surface-card flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">` +
      `<div class="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"><span class="text-sm font-bold">${fmtTime(appt.datetime)}</span><span class="text-[11px]">${appt.duration} ${t('common.minutes')}</span></div>` +
      `<div class="flex min-w-0 flex-1 items-center gap-3">${pet ? `<img src="${Data.petImage(pet.photoSeed, 96)}" class="h-11 w-11 shrink-0 rounded-full object-cover" alt="${pet.name}"/>` : ''}` +
      `<div class="min-w-0"><p class="truncate text-sm font-semibold text-heading">${svc ? svc.name : ''}</p><p class="truncate text-xs text-muted">${pet ? pet.name + ' · ' + pet.breed : ''}${tutor ? ' · ' + tutor.name : ''}</p></div></div>` +
      `<div class="flex items-center gap-2">${statusPill(appt.status)}<span class="text-sm font-semibold text-heading">${fmt(appt.price)}</span></div>` +
      (actions ? `<div class="flex items-center gap-2">${actions}</div>` : '') +
      `</div>`
    );
  }

  // vaccineTimeline(vaccines) — carteirinha de vacinação.
  function vaccineTimeline(vaccines) {
    if (!vaccines.length)
      return emptyState({ icon: 'syringe', title: t('vaccines.empty'), description: t('vaccines.emptyDesc') });
    const now = Date.now();
    const items = vaccines
      .map((v) => {
        const overdue = v.nextDose && +new Date(v.nextDose) < now;
        const statusBadge = v.nextDose
          ? badge(overdue ? t('vaccines.overdue') : t('vaccines.nextDose'), overdue ? 'error' : 'success', true)
          : '';
        return (
          `<li class="relative flex gap-4"><span class="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('syringe', { size: 16 })}</span>` +
          `<div class="surface-card flex-1 rounded-xl border p-4"><div class="flex flex-wrap items-center justify-between gap-2"><p class="text-sm font-semibold text-heading">${v.name}</p>${statusBadge}</div>` +
          `<div class="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted sm:grid-cols-4">` +
          `<span>${t('vaccines.applied')}: <span class="text-body">${fmtDate(v.date)}</span></span>` +
          (v.nextDose ? `<span>${t('vaccines.next')}: <span class="text-body">${fmtDate(v.nextDose)}</span></span>` : '') +
          `<span>${t('vaccines.vet')}: <span class="text-body">${v.vet}</span></span>` +
          `<span>${t('vaccines.batch')}: <span class="text-body">${v.batch}</span></span>` +
          `</div></div></li>`
        );
      })
      .join('');
    return `<ol class="relative space-y-5 before:absolute before:left-[18px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--tx-border)]">${items}</ol>`;
  }

  // medicalRecordTimeline(records) — consultation history.
  function medicalRecordTimeline(records) {
    if (!records.length)
      return emptyState({ icon: 'clipboard', title: t('record.timeline.empty'), description: t('record.timeline.emptyDesc') });
    const field = (label, value) =>
      `<div><p class="text-[11px] font-semibold uppercase tracking-wide text-muted">${label}</p><p class="mt-0.5 text-sm text-body">${value}</p></div>`;
    const items = records
      .map(
        (r) =>
          `<li class="relative flex gap-4"><span class="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('stethoscope', { size: 16 })}</span>` +
          `<div class="surface-card flex-1 rounded-xl border p-4"><div class="flex flex-wrap items-center justify-between gap-2"><p class="text-sm font-semibold text-heading">${fmtDateTime(r.date)}</p><span class="text-xs text-muted">${r.vet} · ${r.weight} kg</span></div>` +
          `<div class="mt-3 grid gap-3 sm:grid-cols-2">${field(t('evolution.complaint'), r.complaint)}${field(t('evolution.exam'), r.exam)}${field(t('evolution.diagnosis'), r.diagnosis)}${field(t('evolution.prescription'), r.prescription)}</div></div></li>`
      )
      .join('');
    return `<ol class="relative space-y-5 before:absolute before:left-[18px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--tx-border)]">${items}</ol>`;
  }

  // evolutionForm(petId, draft) — new clinical evolution form (pages wire submit).
  function evolutionForm(petId, draft) {
    draft = draft || {};
    const field = 'w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body outline-none focus:border-brand-300 focus-ring';
    const ta = (name, label, ph) =>
      `<div><label class="mb-1.5 block text-sm font-medium text-heading">${label}</label><textarea name="${name}" rows="2" placeholder="${ph}" class="${field}">${draft[name] || ''}</textarea></div>`;
    return (
      `<form data-evolution-form data-pet="${petId}" class="surface-card space-y-4 rounded-2xl border p-5">` +
      `<div class="flex items-center justify-between"><h3 class="text-base font-semibold text-heading">${t('evolution.newTitle')}</h3><span class="text-xs text-muted">${t('evolution.draftHint')}</span></div>` +
      ta('complaint', t('evolution.complaint'), t('evolution.complaintPlaceholder')) +
      ta('exam', t('evolution.exam'), t('evolution.examPlaceholder')) +
      `<div class="grid gap-4 sm:grid-cols-2">` +
      ta('diagnosis', t('evolution.diagnosis'), t('evolution.diagnosisPlaceholder')) +
      ta('prescription', t('evolution.prescription'), t('evolution.prescriptionPlaceholder')) +
      `</div>` +
      `<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div class="sm:w-40"><label class="mb-1.5 block text-sm font-medium text-heading">${t('evolution.weight')}</label><input type="number" step="0.1" name="weight" value="${draft.weight || ''}" class="${field}"/></div>` +
      `<button type="submit" class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">${icon('check', { size: 16 })}${t('evolution.save')}</button></div>` +
      `</form>`
    );
  }

  // quantityStepper(qty, attrs) — used in cart/product.
  function quantityStepper(qty, attrPrefix) {
    return (
      `<div class="inline-flex items-center rounded-lg border border-themed">` +
      `<button type="button" data-qty-dec="${attrPrefix}" class="flex h-9 w-9 items-center justify-center text-muted hover:text-heading">${icon('minus', { size: 15 })}</button>` +
      `<span data-qty-value="${attrPrefix}" class="w-9 text-center text-sm font-medium text-heading">${qty}</span>` +
      `<button type="button" data-qty-inc="${attrPrefix}" class="flex h-9 w-9 items-center justify-center text-muted hover:text-heading">${icon('plus', { size: 15 })}</button>` +
      `</div>`
    );
  }

  // cartItem(line) — a cart row.
  function cartItem(line) {
    return (
      `<div class="surface-card flex gap-4 rounded-xl border p-4">` +
      `<a href="produto.html?slug=${line.slug}"><img src="${Data.productImage(line.photoSeed, 120)}" alt="${line.name}" class="h-20 w-20 shrink-0 rounded-lg object-cover"/></a>` +
      `<div class="flex min-w-0 flex-1 flex-col"><div class="flex items-start justify-between gap-2"><a href="produto.html?slug=${line.slug}" class="line-clamp-2 text-sm font-semibold text-heading hover:text-brand-600">${line.name}</a>` +
      `<button type="button" data-cart-remove="${line.productId}" class="shrink-0 text-gray-400 hover:text-error-500" aria-label="${t('common.delete')}">${icon('trash', { size: 16 })}</button></div>` +
      `<p class="text-sm text-muted">${fmt(line.price)}</p>` +
      `<div class="mt-auto flex items-center justify-between pt-2">${quantityStepper(line.qty, 'cart-' + line.productId)}<span class="text-base font-bold text-heading">${fmt(line.price * line.qty)}</span></div></div>` +
      `</div>`
    );
  }

  // ---- Drawer ----
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-drawer-close></div>` +
      `<div class="absolute right-0 top-0 flex h-full w-full max-w-md flex-col surface-card border-l shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading">${opts.title || ''}</h2><button type="button" data-drawer-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading">${icon('x', { size: 20 })}</button></div>` +
      `<div class="flex-1 overflow-y-auto px-6 py-5" data-drawer-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="border-t border-themed px-6 py-4">${opts.footer}</div>` : '') +
      `</div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // filterBar(o) — generic filter pill row container (pages fill content).
  function filterBar(content) {
    return `<div class="surface-card mb-6 flex flex-wrap items-center gap-3 rounded-2xl border p-4">${content}</div>`;
  }

  // tabs(items) — items: [{ label, icon, content(HTML string) }]. Self-contained switcher.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5 text-sm text-body" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  // modal(id, opts) — opts: { title, body, footer, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t(
        'common.close'
      )}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4" data-modal-footer>${opts.footer}</div>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // dataTable(opts) — opts: { id, columns:[{key,header,sortable,render}], rows, pageSize, searchable, searchKeys }
  const TABLES = {};
  function dataTable(opts) {
    const id = opts.id;
    TABLES[id] = { ...opts, page: 1, sortKey: null, sortDir: 'asc', search: '' };
    return `<div id="${id}" data-table></div>`;
  }
  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2"><button type="button" data-table-prev ${
        page <= 1 ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', {
        size: 14,
        className: 'rotate-180',
      })}${t('common.previous')}</button><button type="button" data-table-next ${
        page >= pages ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', {
        size: 14,
      })}</button></div></div>`
    );
  }
  function renderTable(id) {
    const cfg = TABLES[id];
    const wrap = document.getElementById(id);
    if (!cfg || !wrap) return;
    const pageSize = cfg.pageSize || 10;
    const searchable = cfg.searchable !== false;
    const searchKeys = cfg.searchKeys || cfg.columns.filter((c) => c.key).map((c) => c.key);

    let rows = cfg.rows;
    if (searchable) rows = Query.searchRows(rows, cfg.search, searchKeys);
    rows = Query.sortRows(rows, cfg.sortKey, cfg.sortDir);
    const total = rows.length;
    const pages = Query.pageCount(total, pageSize);
    if (cfg.page > pages) cfg.page = pages;
    const view = Query.paginate(rows, cfg.page, pageSize);

    const head = cfg.columns
      .map((c) => {
        const sortable = c.sortable !== false && c.key;
        const arrow =
          sortable && cfg.sortKey === c.key ? icon(cfg.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', { size: 12 }) : '';
        return `<th class="px-5 py-3.5 text-left font-medium text-muted ${sortable ? 'cursor-pointer select-none' : ''}" ${
          sortable ? `data-sort="${c.key}"` : ''
        }><span class="inline-flex items-center gap-1.5">${c.header}${arrow}</span></th>`;
      })
      .join('');

    const body = view.length
      ? view
          .map(
            (row, i) =>
              `<tr class="border-b border-themed last:border-0">` +
              cfg.columns.map((c) => `<td class="px-5 py-3.5 text-sm text-body">${c.render ? c.render(row, i) : row[c.key]}</td>`).join('') +
              `</tr>`
          )
          .join('')
      : `<tr><td colspan="${cfg.columns.length}" class="px-5 py-12 text-center text-sm text-muted">${t('common.noResults')}</td></tr>`;

    wrap.innerHTML =
      (searchable
        ? `<div class="mb-4"><div class="relative max-w-xs"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon(
            'search',
            { size: 16 }
          )}</span><input type="search" data-table-search value="${cfg.search}" placeholder="${t(
            'common.search'
          )}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div></div>`
        : '') +
      `<div class="surface-card overflow-hidden rounded-2xl border"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-themed bg-gray-50/50 dark:bg-gray-900/30">${head}</tr></thead><tbody>${body}</tbody></table></div>${pagination(
        cfg.page,
        pages
      )}</div>`;
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  const PUBLIC_LINKS = [
    { href: 'index.html', key: 'nav.home', match: ['index.html', ''] },
    { href: 'loja.html', key: 'nav.shop', match: ['loja.html', 'produto.html'] },
    { href: 'servicos.html', key: 'nav.services', match: ['servicos.html', 'agendar.html'] },
    { href: 'sobre.html', key: 'nav.about' },
    { href: 'contato.html', key: 'nav.contact' },
  ];

  function here() {
    return window.location.pathname.split('/').pop() || 'index.html';
  }
  function isActiveLink(link) {
    const h = here();
    return link.match ? link.match.indexOf(h) !== -1 : link.href === h;
  }

  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const count = Cart.count();
    const links = PUBLIC_LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${
        isActiveLink(l) ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'
      }">${t(l.key)}</a>`
    ).join('');
    const mobileLinks = PUBLIC_LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium ${
        isActiveLink(l) ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
      }">${t(l.key)}</a>`
    ).join('');

    const cartBtn =
      `<a href="carrinho.html" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('nav.cart')}">${icon('shopping-cart', { size: 18 })}` +
      (count ? `<span class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">${count}</span>` : '') +
      `</a>`;

    const cta = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a><a href="agendar.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.book')}</a>`;
    const mobileCta = isAuth
      ? `<a href="app.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">${t('nav.login')}</a><a href="agendar.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.book')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon('paw', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('tx-lang') +
      cartBtn +
      cta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${mobileCta}</div></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const shopLinks = [
      ['nav.shop', 'loja.html'],
      ['nav.services', 'servicos.html'],
      ['nav.book', 'agendar.html'],
      ['nav.cart', 'carrinho.html'],
    ];
    const companyLinks = [
      ['nav.about', 'sobre.html'],
      ['nav.contact', 'contato.html'],
      ['nav.login', 'login.html'],
      ['nav.register', 'registro.html'],
    ];
    const col = (titleKey, links) =>
      `<div><h4 class="text-sm font-semibold text-heading">${t(titleKey)}</h4><ul class="mt-3 space-y-2">${links
        .map((l) => `<li><a href="${l[1]}" class="text-sm text-muted transition hover:text-brand-600">${t(l[0])}</a></li>`)
        .join('')}</ul></div>`;
    const social = ['instagram', 'facebook', 'globe']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">` +
      `<div class="max-w-xs"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon('paw', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t('footer.tagline')}</p><div class="mt-5 flex items-center gap-3">${social}</div></div>` +
      col('footer.shop', shopLinks) +
      col('footer.company', companyLinks) +
      `<div><h4 class="text-sm font-semibold text-heading">${t('contact.infoTitle')}</h4><ul class="mt-3 space-y-2 text-sm text-muted"><li class="flex items-start gap-2">${icon('map-pin', { size: 16, className: 'mt-0.5' })}${t('contact.addressValue')}</li><li class="flex items-center gap-2">${icon('phone', { size: 16 })}${t('contact.phoneValue')}</li><li class="flex items-center gap-2">${icon('mail', { size: 16 })}${t('contact.emailValue')}</li></ul></div>` +
      `</div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('footer.rights')}</p><div class="flex gap-4 text-xs text-muted"><a href="#" class="hover:text-brand-500">${t('footer.privacy')}</a><a href="#" class="hover:text-brand-500">${t('footer.terms')}</a></div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [{ href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' }],
    },
    {
      titleKey: 'appNav.clinic',
      items: [
        { href: 'app-agenda.html', labelKey: 'appNav.agenda', icon: 'calendar' },
        { href: 'app-pets.html', labelKey: 'appNav.pets', icon: 'paw', match: ['app-pets.html', 'app-prontuario.html'] },
      ],
    },
    {
      titleKey: 'appNav.store',
      items: [
        { href: 'app-produtos.html', labelKey: 'appNav.products', icon: 'package' },
        { href: 'app-pedidos.html', labelKey: 'appNav.orders', icon: 'shopping-bag' },
      ],
    },
    {
      titleKey: 'appNav.account',
      items: [{ href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' }],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const h = here();
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${
          collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`
        }<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.match ? item.match.indexOf(h) !== -1 : item.href === h;
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, {
              size: 20,
            })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon('paw', { size: 18 })}</span>${
        collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`
      }</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p><a href="app-configuracoes.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.viewPlans')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', {
        size: 20,
      })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const st = Shop.get();
    const upcoming = Query.upcomingAppointments(st.appointments, 3);
    const notifs = upcoming.length
      ? upcoming
          .map((a) => {
            const pet = st.pets.find((p) => p.id === a.petId);
            const svc = st.services.find((s) => s.id === a.serviceId);
            return `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-brand-500"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t(
              'notifications.newAppointment',
              { name: (pet ? pet.name : '') + ' · ' + (svc ? svc.name : '') }
            )}</p><p class="text-xs text-muted">${fromNow(a.datetime)}</p></div></li>`;
          })
          .join('')
      : `<li class="px-4 py-6 text-center text-sm text-muted">${t('agenda.empty')}</li>`;

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar((user && user.name) || '?', 'md')}${icon(
        'chevron-down',
        { size: 16, className: 'text-muted' }
      )}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li><li><a href="index.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('home', { size: 16 })} ${t('nav.home')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return (
      `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="index.html" class="hover:text-brand-500">${t('nav.home')}</a><a href="contato.html" class="hover:text-brand-500">${t('nav.contact')}</a></div></div>`
    );
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (ui.cookiesAccepted && !ui.showCookieBanner) return '';
    if (!ui.showCookieBanner && ui.cookiesAccepted) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="#" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'alert-triangle', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-sort], [data-table-prev], [data-table-next], [data-tab], [data-modal-close], [data-drawer-close], [data-add-cart], [data-cart-remove], [data-appt-start], [data-appt-complete]'
    );

    if (!trigger || ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 && trigger.getAttribute('data-action') !== 'toggle-lang')) {
      closeAllMenus();
    }
    if (!trigger) return;

    // Quick add-to-cart from product cards.
    if (trigger.hasAttribute('data-add-cart')) {
      const id = Number(trigger.getAttribute('data-add-cart'));
      const product = Shop.get().products.find((p) => p.id === id);
      if (product) {
        Cart.addItem(product, 1);
        notify(t('product.added'), 'success');
        if (SHELL === 'public') updateNavbar();
      }
      return;
    }
    if (trigger.hasAttribute('data-cart-remove')) {
      Cart.removeItem(Number(trigger.getAttribute('data-cart-remove')));
      if (typeof global.renderPage === 'function') global.renderPage();
      if (SHELL === 'public') updateNavbar();
      return;
    }
    if (trigger.hasAttribute('data-appt-start')) {
      Shop.setAppointmentStatus(Number(trigger.getAttribute('data-appt-start')), 'in_progress');
      notify(t('agenda.startedToast'), 'info');
      if (typeof global.renderPage === 'function') global.renderPage();
      return;
    }
    if (trigger.hasAttribute('data-appt-complete')) {
      Shop.setAppointmentStatus(Number(trigger.getAttribute('data-appt-complete')), 'completed');
      notify(t('agenda.completedToast'), 'success');
      if (typeof global.renderPage === 'function') global.renderPage();
      return;
    }

    // Tab switching (self-contained).
    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') {
        global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      }
      return;
    }

    // Table interactions.
    if (trigger.hasAttribute('data-sort')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      const key = trigger.getAttribute('data-sort');
      if (cfg.sortKey === key) cfg.sortDir = cfg.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        cfg.sortKey = key;
        cfg.sortDir = 'asc';
      }
      renderTable(wrap.id);
      return;
    }
    if (trigger.hasAttribute('data-table-prev') || trigger.hasAttribute('data-table-next')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.page += trigger.hasAttribute('data-table-next') ? 1 : -1;
      renderTable(wrap.id);
      return;
    }

    // Modal / drawer close.
    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }
  }

  function handleInput(e) {
    const search = e.target.closest('[data-table-search]');
    if (search) {
      const wrap = search.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.search = search.value;
      cfg.page = 1;
      renderTable(wrap.id);
      const input = document.querySelector(`#${wrap.id} [data-table-search]`);
      if (input) {
        input.focus();
        const v = input.value;
        input.setSelectionRange(v.length, v.length);
      }
    }
  }

  // ============================================================
  // Init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    // Guard app shell + any page with data-guard="true".
    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    // Keep navbar cart badge in sync.
    Cart.subscribe(() => {
      if (SHELL === 'public') updateNavbar();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden), [data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  // Expose helpers for pages.
  global.UI = {
    t,
    lang,
    fmt,
    fmtCompact,
    fmtDate,
    fmtTime,
    fmtDateTime,
    fromNow,
    icon,
    notify,
    avatar,
    badge,
    statusPill,
    stockBadge,
    speciesIcon,
    petAgeLabel,
    ratingStars,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    productCard,
    serviceCard,
    petCard,
    appointmentRow,
    vaccineTimeline,
    medicalRecordTimeline,
    evolutionForm,
    quantityStepper,
    cartItem,
    filterBar,
    tabs,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
    dataTable,
    renderTable,
    pagination,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
