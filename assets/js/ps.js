/* ===== Pet shop stores — mirror React useCartStore / useShopStore / useBookingStore =====
   Cart persisted at "ps-cart"; mutable shop/clinic data at "ps-shop"; booking draft at
   "ps-booking-draft". Subscribe() lets pages re-render after a change. */
(function (global) {
  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  const todayISO = () => new Date().toISOString();

  let seq = 9000;
  const nextId = () => ++seq;

  function slugify(name) {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  // ============================================================
  // Cart store (ps-cart)
  // ============================================================
  const CART_KEY = 'ps-cart';
  const FREE_SHIPPING_THRESHOLD = 199;
  const FLAT_SHIPPING = 19.9;

  let cartItems = [];
  const cartListeners = new Set();
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) cartItems = JSON.parse(raw).items || [];
  } catch (_) {}

  function persistCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify({ items: cartItems }));
    } catch (_) {}
  }
  function emitCart() {
    persistCart();
    cartListeners.forEach((cb) => cb(cartItems));
  }

  const Cart = {
    items: () => cartItems,
    subscribe(cb) {
      cartListeners.add(cb);
      return () => cartListeners.delete(cb);
    },
    addItem(product, qty) {
      qty = qty || 1;
      const existing = cartItems.find((i) => i.productId === product.id);
      if (existing) {
        existing.qty = Math.min(product.stock, existing.qty + qty);
        cartItems = cartItems.map((i) => (i.productId === product.id ? existing : i));
      } else {
        cartItems = [
          ...cartItems,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            photoSeed: product.photoSeed,
            stock: product.stock,
            qty: Math.min(product.stock, qty),
          },
        ];
      }
      emitCart();
    },
    removeItem(productId) {
      cartItems = cartItems.filter((i) => i.productId !== productId);
      emitCart();
    },
    setQty(productId, qty) {
      cartItems = cartItems.map((i) =>
        i.productId === productId ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i
      );
      emitCart();
    },
    increment(productId) {
      const item = cartItems.find((i) => i.productId === productId);
      if (item) Cart.setQty(productId, item.qty + 1);
    },
    decrement(productId) {
      const item = cartItems.find((i) => i.productId === productId);
      if (item) Cart.setQty(productId, item.qty - 1);
    },
    clear() {
      cartItems = [];
      emitCart();
    },
    count() {
      return cartItems.reduce((s, i) => s + i.qty, 0);
    },
    subtotal() {
      return cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    },
    shipping() {
      const sub = Cart.subtotal();
      if (sub === 0 || sub >= FREE_SHIPPING_THRESHOLD) return 0;
      return FLAT_SHIPPING;
    },
    total() {
      return Math.max(0, Cart.subtotal() + Cart.shipping());
    },
    FREE_SHIPPING: FREE_SHIPPING_THRESHOLD,
  };

  // ============================================================
  // Shop / clinic data store (ps-shop)
  // ============================================================
  const SHOP_KEY = 'ps-shop';

  let state = {
    products: clone(Data.PRODUCTS),
    services: clone(Data.SERVICES),
    pets: clone(Data.PETS),
    tutors: clone(Data.TUTORS),
    orders: clone(Data.ORDERS),
    appointments: clone(Data.APPOINTMENTS),
    records: clone(Data.MEDICAL_RECORDS),
    vaccines: clone(Data.VACCINES),
    productFilters: { category: 'all', species: 'all', search: '', sort: 'relevance' },
    evolutionDrafts: {},
  };

  const shopListeners = new Set();

  function loadShop() {
    try {
      const raw = localStorage.getItem(SHOP_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          products: p.products || state.products,
          services: state.services,
          pets: p.pets || state.pets,
          tutors: state.tutors,
          orders: p.orders || state.orders,
          appointments: p.appointments || state.appointments,
          records: p.records || state.records,
          vaccines: p.vaccines || state.vaccines,
          productFilters: p.productFilters || state.productFilters,
          evolutionDrafts: p.evolutionDrafts || {},
        };
        const all = []
          .concat(state.products, state.orders, state.appointments, state.records, state.vaccines, state.pets)
          .map((x) => x.id || 0);
        const maxId = Math.max(0, ...all);
        if (maxId >= seq) seq = maxId + 1;
      }
    } catch (_) {}
  }

  function persistShop() {
    try {
      localStorage.setItem(
        SHOP_KEY,
        JSON.stringify({
          products: state.products,
          orders: state.orders,
          appointments: state.appointments,
          records: state.records,
          vaccines: state.vaccines,
          pets: state.pets,
          productFilters: state.productFilters,
          evolutionDrafts: state.evolutionDrafts,
        })
      );
    } catch (_) {}
  }

  function emitShop() {
    persistShop();
    shopListeners.forEach((cb) => cb(state));
  }

  const EMPTY_DRAFT = { complaint: '', exam: '', diagnosis: '', prescription: '', weight: '' };

  const Shop = {
    get: () => state,
    subscribe(cb) {
      shopListeners.add(cb);
      return () => shopListeners.delete(cb);
    },

    // ===== Orders (loja) =====
    createOrder(items, opts) {
      opts = opts || {};
      const id = nextId();
      const orderItems = items.map((i) => ({ productId: i.productId, name: i.name, price: i.price, qty: i.qty }));
      const total = +orderItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2);
      const order = {
        id,
        code: `PS-${2500 + (id % 1000)}`,
        tutorId: opts.tutorId != null ? opts.tutorId : 1,
        date: todayISO(),
        items: orderItems,
        total,
        status: 'paid',
        fulfillment: opts.fulfillment || 'delivery',
      };
      state.orders = [order, ...state.orders];
      state.products = state.products.map((p) => {
        const line = orderItems.find((i) => i.productId === p.id);
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
      });
      emitShop();
      return order;
    },
    setOrderStatus(id, status) {
      state.orders = state.orders.map((o) => (o.id === id ? { ...o, status } : o));
      emitShop();
    },

    // ===== Appointments (banho/tosa/vet) =====
    bookAppointment(a) {
      const id = nextId();
      const appointment = { ...a, id };
      state.appointments = [appointment, ...state.appointments];
      emitShop();
      return appointment;
    },
    setAppointmentStatus(id, status) {
      state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, status } : a));
      emitShop();
    },
    removeAppointment(id) {
      state.appointments = state.appointments.filter((a) => a.id !== id);
      emitShop();
    },

    // ===== Prontuário / vacinas =====
    addEvolution(e) {
      const id = nextId();
      const record = { ...e, id, date: todayISO() };
      state.records = [record, ...state.records];
      if (e.weight) state.pets = state.pets.map((p) => (p.id === e.petId ? { ...p, weight: e.weight } : p));
      emitShop();
      return record;
    },
    setEvolutionDraft(petId, draft) {
      const current = state.evolutionDrafts[petId] || EMPTY_DRAFT;
      state.evolutionDrafts = { ...state.evolutionDrafts, [petId]: { ...current, ...draft } };
      emitShop();
    },
    clearEvolutionDraft(petId) {
      const next = { ...state.evolutionDrafts };
      delete next[petId];
      state.evolutionDrafts = next;
      emitShop();
    },
    getEvolutionDraft(petId) {
      return state.evolutionDrafts[petId] || EMPTY_DRAFT;
    },
    addVaccine(v) {
      const id = nextId();
      const vaccine = { ...v, id };
      state.vaccines = [vaccine, ...state.vaccines];
      emitShop();
      return vaccine;
    },

    // ===== Products & stock =====
    addProduct(p) {
      const id = nextId();
      const product = {
        ...p,
        id,
        slug: p.slug || `${slugify(p.name)}-${id}`,
        photoSeed: p.photoSeed || `new-${id}`,
      };
      state.products = [product, ...state.products];
      emitShop();
      return product;
    },
    updateProduct(id, patch) {
      state.products = state.products.map((p) => (p.id === id ? { ...p, ...patch } : p));
      emitShop();
    },
    adjustStock(id, delta) {
      state.products = state.products.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      );
      emitShop();
    },
    removeProduct(id) {
      state.products = state.products.filter((p) => p.id !== id);
      emitShop();
    },

    // ===== Filters =====
    setProductFilters(patch) {
      state.productFilters = { ...state.productFilters, ...patch };
      emitShop();
    },

    reset() {
      state = {
        products: clone(Data.PRODUCTS),
        services: clone(Data.SERVICES),
        pets: clone(Data.PETS),
        tutors: clone(Data.TUTORS),
        orders: clone(Data.ORDERS),
        appointments: clone(Data.APPOINTMENTS),
        records: clone(Data.MEDICAL_RECORDS),
        vaccines: clone(Data.VACCINES),
        productFilters: { category: 'all', species: 'all', search: '', sort: 'relevance' },
        evolutionDrafts: {},
      };
      emitShop();
    },
  };

  // ============================================================
  // Booking draft store (ps-booking-draft)
  // ============================================================
  const BOOKING_KEY = 'ps-booking-draft';
  const BOOKING_INITIAL = { step: 0, serviceId: null, petId: null, date: null, time: null, notes: '' };
  let booking = { ...BOOKING_INITIAL };
  try {
    const raw = localStorage.getItem(BOOKING_KEY);
    if (raw) booking = { ...BOOKING_INITIAL, ...JSON.parse(raw) };
  } catch (_) {}

  function persistBooking() {
    try {
      localStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
    } catch (_) {}
  }

  const Booking = {
    get: () => booking,
    setStep(s) {
      booking.step = s;
      persistBooking();
    },
    next() {
      booking.step = Math.min(4, booking.step + 1);
      persistBooking();
    },
    back() {
      booking.step = Math.max(0, booking.step - 1);
      persistBooking();
    },
    setService(id) {
      booking.serviceId = id;
      persistBooking();
    },
    setPet(id) {
      booking.petId = id;
      persistBooking();
    },
    setDate(d) {
      booking.date = d;
      booking.time = null;
      persistBooking();
    },
    setTime(t) {
      booking.time = t;
      persistBooking();
    },
    setNotes(n) {
      booking.notes = n;
      persistBooking();
    },
    reset() {
      booking = { ...BOOKING_INITIAL };
      persistBooking();
    },
  };

  loadShop();

  global.Cart = Cart;
  global.Shop = Shop;
  global.Booking = Booking;
})(window);
