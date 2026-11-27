/* ===== Query helpers — table search/sort/paginate + shop/clinic domain filters & metrics =====
   Ports React src/data/query.ts. Backs DataTable, shop filters and dashboard metrics. */
(function (global) {
  // ---- Generic table helpers (search / sort / paginate) ----
  function getValue(row, key) {
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  }

  function searchRows(list, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) =>
      keys.some((k) => {
        const v = getValue(row, k);
        return v != null && String(v).toLowerCase().includes(q);
      })
    );
  }

  function sortRows(list, key, dir) {
    if (!key) return list;
    const out = [...list];
    out.sort((a, b) => {
      const av = getValue(a, key);
      const bv = getValue(b, key);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return dir === 'desc' ? bv - av : av - bv;
      const cmp = String(av).localeCompare(String(bv));
      return dir === 'desc' ? -cmp : cmp;
    });
    return out;
  }

  function paginate(list, page, perPage) {
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  }

  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  // ===================== Products / shop =====================
  function filterProducts(products, f) {
    f = f || {};
    let out = products.slice();
    if (f.search) {
      const q = f.search.toLowerCase();
      out = out.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    if (f.category && f.category !== 'all') out = out.filter((p) => p.category === f.category);
    if (f.species && f.species !== 'all') {
      out = out.filter((p) => p.species === f.species || p.species === 'all');
    }
    if (f.minPrice != null) out = out.filter((p) => p.price >= f.minPrice);
    if (f.maxPrice != null) out = out.filter((p) => p.price <= f.maxPrice);

    switch (f.sort) {
      case 'price-asc':
        out.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        out.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        out.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    return out;
  }

  function byCategory(products) {
    return products.reduce((acc, p) => {
      (acc[p.category] = acc[p.category] || []).push(p);
      return acc;
    }, {});
  }

  function bestSellers(products, limit) {
    limit = limit || 8;
    return products.filter((p) => p.bestseller).slice(0, limit);
  }

  function relatedProducts(products, product, limit) {
    limit = limit || 4;
    return products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, limit);
  }

  // Products at or below their reorder level.
  function lowStock(products) {
    return products.filter((p) => p.stock <= p.reorderLevel).sort((a, b) => a.stock - b.stock);
  }

  // ===================== Appointments =====================
  function sameDay(iso, ref) {
    const d = new Date(iso);
    return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth() && d.getDate() === ref.getDate();
  }

  function filterAppointments(appointments, opts) {
    opts = opts || {};
    let out = appointments.slice();
    if (opts.date) out = out.filter((a) => sameDay(a.datetime, opts.date));
    if (opts.status) out = out.filter((a) => a.status === opts.status);
    if (opts.serviceId) out = out.filter((a) => a.serviceId === opts.serviceId);
    return out.sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  }

  function todaysAppointments(appointments) {
    return filterAppointments(appointments, { date: new Date() });
  }

  function weekAppointments(appointments, days) {
    days = days || 7;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    return appointments
      .filter((a) => {
        const d = new Date(a.datetime);
        return d >= start && d < end;
      })
      .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  }

  function upcomingAppointments(appointments, limit) {
    limit = limit || 5;
    const now = Date.now();
    return appointments
      .filter((a) => +new Date(a.datetime) >= now && a.status !== 'cancelled')
      .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
      .slice(0, limit);
  }

  function isToday(iso) {
    return sameDay(iso, new Date());
  }

  // ===================== Pets / prontuário =====================
  function petHistory(records, petId) {
    return records.filter((r) => r.petId === petId).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }

  function petVaccines(vaccines, petId) {
    return vaccines.filter((v) => v.petId === petId).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }

  function petsForTutor(pets, tutorId) {
    return pets.filter((p) => p.tutorId === tutorId);
  }

  // ===================== Orders =====================
  function ordersForTutor(orders, tutorId) {
    return orders.filter((o) => o.tutorId === tutorId).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }

  // ===================== Metrics / dashboard =====================
  function computeMetrics(orders, appointments) {
    const paidOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'pending');
    const orderRevenue = paidOrders.reduce((s, o) => s + o.total, 0);
    const completed = appointments.filter((a) => a.status === 'completed');
    const serviceRevenue = completed.reduce((s, a) => s + a.price, 0);
    const productsSold = paidOrders.reduce((s, o) => s + o.items.reduce((q, it) => q + it.qty, 0), 0);
    const petsAttended = new Set(completed.map((a) => a.petId)).size;
    return {
      revenue: +(orderRevenue + serviceRevenue).toFixed(2),
      todayAppointments: todaysAppointments(appointments).length,
      petsAttended,
      productsSold,
    };
  }

  function bestSellingFromOrders(orders, products, limit) {
    limit = limit || 5;
    const tally = new Map();
    orders
      .filter((o) => o.status !== 'cancelled')
      .forEach((o) => o.items.forEach((it) => tally.set(it.productId, (tally.get(it.productId) || 0) + it.qty)));
    return [...tally.entries()]
      .map((e) => ({ product: products.find((p) => p.id === e[0]), qty: e[1] }))
      .filter((x) => x.product)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, limit);
  }

  function appointmentsByService(appointments, services) {
    const tally = new Map();
    appointments
      .filter((a) => a.status !== 'cancelled')
      .forEach((a) => tally.set(a.serviceId, (tally.get(a.serviceId) || 0) + 1));
    return services
      .map((service) => ({ service, count: tally.get(service.id) || 0 }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.count - a.count);
  }

  // Monthly sales series helper for the dashboard chart (last `n` months).
  function salesSeries(n) {
    const S = Data.SALES_SERIES;
    n = n || S.categories.length;
    const start = Math.max(0, S.categories.length - n);
    return {
      categories: S.categories.slice(start),
      sales: S.sales.slice(start),
      revenue: S.revenue.slice(start),
    };
  }

  global.Query = {
    searchRows,
    sortRows,
    paginate,
    pageCount,
    filterProducts,
    byCategory,
    bestSellers,
    relatedProducts,
    lowStock,
    filterAppointments,
    todaysAppointments,
    weekAppointments,
    upcomingAppointments,
    isToday,
    petHistory,
    petVaccines,
    petsForTutor,
    ordersForTutor,
    computeMetrics,
    bestSellingFromOrders,
    appointmentsByService,
    salesSeries,
  };
})(window);
