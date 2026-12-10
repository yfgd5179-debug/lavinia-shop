/* ============================================================
   LAVINIA لافينيا — منطق المتجر (سلة + طلب عبر واتساب)
   ============================================================ */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- أدوات ---------- */
  const fmt = n => Number(n).toLocaleString("en-US");
  const money = n => `${fmt(n)} ${SHOP.currency}`;
  const byId = id => PRODUCTS.find(p => p.id === id);
  const catOf = id => CATEGORIES.find(c => c.id === id) || { name: "", emoji: "🎀" };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const media = (p, cls = "") => p.image
    ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" class="${cls}">`
    : `<div class="ph ${cls}">
         <span class="ph-emoji">${catOf(p.category).emoji}</span>
         <span class="ph-note">صورة المنتج</span>
       </div>`;

  /* ---------- حالة الواجهة ---------- */
  let filter = "all";
  let query = "";
  let sort = "default";

  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------- السلة ---------- */
  const KEY = "lavinia_cart_v1";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter(i => byId(i.id)); // نظّف المنتجات المحذوفة

  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const cartCount = () => cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = () => cart.reduce((s, i) => s + i.qty * byId(i.id).price, 0);

  function addToCart(id) {
    const item = cart.find(i => i.id === id);
    item ? item.qty++ : cart.push({ id, qty: 1 });
    save(); renderCart();
    toast(`تمت إضافة «${byId(id).name}» إلى السلة 🛍️`);
  }
  function changeQty(id, d) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += d;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    save(); renderCart();
  }
  function removeItem(id) { cart = cart.filter(i => i.id !== id); save(); renderCart(); }

  function renderCart() {
    const count = cartCount();
    const badge = $("#cartCount");
    badge.hidden = count === 0;
    badge.textContent = count;

    const box = $("#cartItems");
    const foot = $("#cartFoot");
    foot.hidden = count === 0;

    if (!count) {
      box.innerHTML = `<div class="cart-empty"><span>🛍️</span>سلتك فارغة حالياً<br>أضيفي منتجاتك المفضلة</div>`;
      return;
    }

    box.innerHTML = cart.map(i => {
      const p = byId(i.id);
      return `
      <div class="ci">
        <div class="ci-media">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : catOf(p.category).emoji}</div>
        <div class="ci-info">
          <div class="ci-name">${esc(p.name)}</div>
          <div class="ci-price">${money(p.price)}</div>
          <div class="qty">
            <button data-act="dec" data-id="${p.id}" aria-label="أنقص">−</button>
            <span>${i.qty}</span>
            <button data-act="inc" data-id="${p.id}" aria-label="زد">+</button>
          </div>
        </div>
        <button class="ci-remove" data-act="del" data-id="${p.id}" aria-label="حذف">✕</button>
      </div>`;
    }).join("");

    $("#cartTotal").textContent = money(cartTotal());
  }

  $("#cartItems").addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.act === "inc") changeQty(id, 1);
    if (b.dataset.act === "dec") changeQty(id, -1);
    if (b.dataset.act === "del") removeItem(id);
  });

  $("#clearCart").addEventListener("click", () => {
    if (!cart.length) return;
    cart = []; save(); renderCart(); toast("تم تفريغ السلة");
  });

  /* ---------- فتح/غلق السلة ---------- */
  const drawer = $("#drawer"), overlay = $("#overlay");
  const openDrawer = () => {
    overlay.hidden = false; drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
  };
  const closeDrawer = () => {
    overlay.hidden = true; drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
  };
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#closeDrawer").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);

  /* ---------- عرض المنتجات ---------- */
  function visibleProducts() {
    let list = PRODUCTS.filter(p =>
      (filter === "all" || p.category === filter) &&
      (!query || (p.name + " " + (p.desc || "")).toLowerCase().includes(query))
    );
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "ar"));
    return list;
  }

  function renderGrid() {
    const list = visibleProducts();
    $("#empty").hidden = list.length > 0;
    $("#grid").innerHTML = list.map(p => `
      <article class="card">
        <div class="card-media">
          ${media(p)}
          <span class="tag">${catOf(p.category).emoji} ${esc(catOf(p.category).name)}</span>
        </div>
        <div class="card-body">
          <span class="card-cat">${esc(catOf(p.category).name)}</span>
          <h3 class="card-name">${esc(p.name)}</h3>
          <p class="card-desc">${esc(p.desc || "")}</p>
          <div class="card-foot">
            <span class="price">${money(p.price)}</span>
            <button class="add-btn" data-add="${p.id}">أضف للسلة +</button>
          </div>
        </div>
      </article>`).join("");
  }

  $("#grid").addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    addToCart(Number(b.dataset.add));
    b.textContent = "تمت الإضافة ✓";
    b.classList.add("added");
    setTimeout(() => { b.textContent = "أضف للسلة +"; b.classList.remove("added"); }, 1300);
  });

  /* ---------- التصنيفات والبحث والترتيب ---------- */
  function renderChips() {
    const items = [{ id: "all", name: "الكل", emoji: "🎀" }, ...CATEGORIES];
    $("#chips").innerHTML = items.map(c =>
      `<button class="chip ${c.id === filter ? "active" : ""}" data-cat="${c.id}">${c.emoji} ${esc(c.name)}</button>`
    ).join("");
  }
  $("#chips").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    filter = b.dataset.cat;
    renderChips(); renderGrid();
  });
  $("#searchInput").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); renderGrid(); });
  $("#sortSelect").addEventListener("change", e => { sort = e.target.value; renderGrid(); });

  /* ---------- قائمة المحافظات + الإحصاءات ---------- */
  $("#govList").innerHTML = GOVERNORATES.map(g => `<span>${g}</span>`).join("");
  $("#statProducts").textContent = PRODUCTS.length;
  $("#statGovs").textContent = GOVERNORATES.length;
  $("#year").textContent = new Date().getFullYear();

  /* ---------- روابط واتساب العامة ---------- */
  const waLink = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
  $("#waGeneral").href = waLink("السلام عليكم 🌸 أرغب بالاستفسار عن منتجات لافينيا.");

  /* ---------- نافذة إتمام الطلب ---------- */
  const modal = $("#modal");
  $("#fGov").innerHTML = `<option value="">اختر المحافظة</option>` +
    GOVERNORATES.map(g => `<option value="${g}">${g}</option>`).join("");

  function openModal() {
    if (!cart.length) return;
    $("#orderRecap").innerHTML =
      cart.map(i => {
        const p = byId(i.id);
        return `<div class="r-row"><span>${esc(p.name)} × ${i.qty}</span><span>${money(p.price * i.qty)}</span></div>`;
      }).join("") +
      `<div class="r-row r-total"><span>الإجمالي</span><span>${money(cartTotal())}</span></div>`;
    $("#formError").hidden = true;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#fName").focus();
  }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }

  $("#checkoutBtn").addEventListener("click", () => { closeDrawer(); openModal(); });
  $("#closeModal").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeModal(); closeDrawer(); }
  });

  function buildOrder() {
    const lines = cart.map((i, n) => {
      const p = byId(i.id);
      return `${n + 1}) ${p.name} × ${i.qty} — ${money(p.price * i.qty)}`;
    });
    return [
      ` *طلب جديد — ${SHOP.name} 🎀`,
      "—————————————",
      ...lines,
      "—————————————",
      ` *الإجمالي: ${money(cartTotal())}`,
      ` *الاسم: ${$("#fName").value.trim()}`,
      ` *الهاتف: ${$("#fPhone").value.trim()}`,
      ` *المحافظة: ${$("#fGov").value}`,
      ` *العنوان: ${$("#fAddress").value.trim() || "—"}`,
      ` *ملاحظات: ${$("#fNotes").value.trim() || "—"}`,
      "",
      "الدفع عند الاستلام 🛵"
    ].join("\n");
  }

  function validate() {
    const name = $("#fName").value.trim();
    const phone = $("#fPhone").value.replace(/\D/g, "");
    const gov = $("#fGov").value;
    const ok = name.length >= 3 && phone.length >= 10 && gov;
    $("#formError").hidden = ok;
    return ok;
  }

  $("#orderForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!validate() || !cart.length) return;
    window.open(waLink(buildOrder()), "_blank", "noopener");
    toast("تم فتح واتساب لإرسال طلبك ✅");
    cart = []; save(); renderCart(); closeModal();
  });

  $("#copyOrder").addEventListener("click", async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(buildOrder());
      toast("تم نسخ نص الطلب — الصقيه في واتساب");
    } catch {
      toast("تعذّر النسخ، ارسلي الطلب يدوياً عبر واتساب");
    }
  });

  /* ---------- قائمة الجوال ---------- */
  const nav = $("#nav");
  $("#burger").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") nav.classList.remove("open"); });

  /* ---------- الإقلاع ---------- */
  renderChips();
  renderGrid();
  renderCart();
})();
