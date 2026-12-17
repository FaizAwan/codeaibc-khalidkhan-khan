// STRIDE store logic: filtering, sorting, cart (localStorage), quick view and UI feedback.

const CART_KEY = "stride-cart";
const state = { filter: "all", sort: "featured" };
const $ = (sel) => document.querySelector(sel);
const fmt = (n) => "$" + n;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Products ---------- */

function filteredProducts() {
  let list = PRODUCTS.slice();
  const f = state.filter;
  if (f === "new") list = list.filter((p) => p.tag === "new");
  else if (f === "sale") list = list.filter((p) => p.tag === "sale");
  else if (f !== "all") list = list.filter((p) => p.cat === f);

  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

function priceHTML(p) {
  return `${fmt(p.price)}${p.oldPrice ? ` <s>${fmt(p.oldPrice)}</s>` : ""}`;
}

function renderProducts() {
  const grid = $("#product-grid");
  const list = filteredProducts();
  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card reveal">
        <figure class="card-media" style="background:${p.bg}">
          ${p.tag ? `<span class="card-tag tag-${p.tag}">${p.tag}</span>` : ""}
          <button data-view="${p.id}" aria-label="Quick view ${p.name}">${svgFor(p.type, p.color)}</button>
        </figure>
        <div class="card-body">
          <button class="card-name" data-view="${p.id}">${p.name}</button>
          <p class="card-cat">${p.cat}</p>
          <p class="card-price">${priceHTML(p)}</p>
          <button class="btn btn-add" data-add="${p.id}">add to bag</button>
        </div>
      </article>`
    )
    .join("");
  observeReveals();
}

function updateFilterButtons() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    if (btn.classList.contains("chip") || btn.classList.contains("nav-link")) {
      btn.setAttribute("aria-pressed", btn.dataset.filter === state.filter ? "true" : "false");
    }
  });
}

function setFilter(filter, scroll) {
  state.filter = filter;
  updateFilterButtons();
  renderProducts();
  if (scroll) {
    $("#shop").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }
}

/* ---------- Cart ---------- */

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.filter((i) => i && PRODUCTS.some((p) => p.id === i.id)) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Storage unavailable (private mode): cart works for this session only.
  }
}

let cart = loadCart();

function cartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const p = PRODUCTS.find((x) => x.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
}

function addToCart(id) {
  const line = cart.find((i) => i.id === id);
  if (line) line.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  const p = PRODUCTS.find((x) => x.id === id);
  toast(p.name + " added to bag");
}

function changeQty(id, delta) {
  const line = cart.find((i) => i.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function removeLine(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const lines = $("#cart-lines");
  const empty = $("#cart-empty");
  const foot = $("#cart-foot");
  const badge = $("#cart-count");

  lines.innerHTML = cart
    .map((item) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      return `
      <li class="cart-line">
        <span class="cart-thumb" style="background:${p.bg}">${svgFor(p.type, p.color)}</span>
        <span class="cart-info">
          <span class="cart-name">${p.name}</span>
          <span class="cart-price">${fmt(p.price)}</span>
        </span>
        <span class="cart-line-actions">
          <span class="qty">
            <button data-dec="${p.id}" aria-label="Decrease quantity of ${p.name}">&minus;</button>
            <span aria-live="polite">${item.qty}</span>
            <button data-inc="${p.id}" aria-label="Increase quantity of ${p.name}">+</button>
          </span>
          <button class="cart-remove" data-remove="${p.id}" aria-label="Remove ${p.name} from bag">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>
          </button>
        </span>
      </li>`;
    })
    .join("");

  const count = cartCount();
  badge.textContent = count;
  badge.hidden = count === 0;
  empty.hidden = cart.length > 0;
  foot.hidden = cart.length === 0;
  $("#cart-subtotal").textContent = fmt(cartTotal());
}

/* ---------- Cart drawer ---------- */

function openCart() {
  $("#cart-drawer").classList.add("open");
  $("#cart-drawer").setAttribute("aria-hidden", "false");
  $("#drawer-overlay").classList.add("open");
  document.documentElement.classList.add("modal-open");
  $("#cart-close").focus();
}

function closeCart() {
  $("#cart-drawer").classList.remove("open");
  $("#cart-drawer").setAttribute("aria-hidden", "true");
  $("#drawer-overlay").classList.remove("open");
  document.documentElement.classList.remove("modal-open");
  $("#cart-open").focus();
}

/* ---------- Quick view ---------- */

let quickProduct = null;
let quickReturnFocus = null;

function openQuickView(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  quickProduct = p;
  $("#quick-media").style.background = p.bg;
  $("#quick-media").innerHTML = svgFor(p.type, p.color);
  $("#quick-name").textContent = p.name;
  $("#quick-cat").textContent = p.cat + (p.tag ? " · " + p.tag : "");
  $("#quick-price").innerHTML = priceHTML(p);
  $("#quick-desc").textContent =
    "Sample demo copy for learning: the " + p.name + " sits in our " + p.cat +
    " line and is built for comfort, pace and everyday wear.";
  $("#quick-overlay").hidden = false;
  $("#quick-view").hidden = false;
  document.documentElement.classList.add("modal-open");
  quickReturnFocus = document.activeElement;
  $("#quick-add").focus();
}

function closeQuickView() {
  $("#quick-overlay").hidden = true;
  $("#quick-view").hidden = true;
  document.documentElement.classList.remove("modal-open");
  if (quickReturnFocus) quickReturnFocus.focus();
}

/* ---------- Toasts ---------- */

function toast(message) {
  const region = $("#toast-region");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ---------- Scroll reveal ---------- */

let observer = null;

function observeReveals() {
  const items = document.querySelectorAll(".reveal:not(.is-visible)");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }
  items.forEach((el) => observer.observe(el));
}

/* ---------- Events ---------- */

document.addEventListener("click", (e) => {
  const filterBtn = e.target.closest("[data-filter]");
  if (filterBtn) {
    setFilter(filterBtn.dataset.filter, true);
    closeMobileNav();
    return;
  }
  const viewBtn = e.target.closest("[data-view]");
  if (viewBtn) {
    openQuickView(Number(viewBtn.dataset.view));
    return;
  }
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.add));
    return;
  }
  const incBtn = e.target.closest("[data-inc]");
  if (incBtn) return changeQty(Number(incBtn.dataset.inc), 1);
  const decBtn = e.target.closest("[data-dec]");
  if (decBtn) return changeQty(Number(decBtn.dataset.dec), -1);
  const remBtn = e.target.closest("[data-remove]");
  if (remBtn) return removeLine(Number(remBtn.dataset.remove));
});

$("#sort").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
});

$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeCart);
$("#drawer-overlay").addEventListener("click", closeCart);
$("#checkout").addEventListener("click", () => {
  toast("Demo store: checkout is not connected.");
});
$("#quick-close").addEventListener("click", closeQuickView);
$("#quick-overlay").addEventListener("click", closeQuickView);
$("#quick-add").addEventListener("click", () => {
  if (quickProduct) addToCart(quickProduct.id);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!$("#quick-view").hidden) closeQuickView();
    if ($("#cart-drawer").classList.contains("open")) closeCart();
    closeMobileNav();
  }
});

/* Mobile navigation */
function closeMobileNav() {
  const nav = $("#mobile-nav");
  nav.hidden = true;
  $("#nav-toggle").setAttribute("aria-expanded", "false");
}

$("#nav-toggle").addEventListener("click", () => {
  const nav = $("#mobile-nav");
  const open = nav.hidden;
  nav.hidden = !open;
  $("#nav-toggle").setAttribute("aria-expanded", String(open));
});

/* Newsletter */
$("#join-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#join-email");
  const msg = $("#join-msg");
  const value = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    msg.textContent = "Please enter a valid email address.";
    msg.className = "form-msg err";
    input.focus();
    return;
  }
  msg.textContent = "You're in. Your 10% code is on its way. (Demo form: nothing was sent.)";
  msg.className = "form-msg ok";
  e.target.reset();
});

/* ---------- Init ---------- */
renderProducts();
renderCart();
observeReveals();