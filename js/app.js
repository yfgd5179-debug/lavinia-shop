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
    refreshFoots();
    const count = cartCount();
    const badge = $("#cartCount");
    badge.hidden = count === 0;
    badge.textContent = count;

    const box = $("#cartItems");
    const foot = $("#cartFoot");
    foot.hidden = count === 0;

    /* شريط السلة السفلي — قبل أي return */
    const bar = $("#cartBar");
    if (bar) {
      bar.hidden = count === 0;
      document.body.classList.toggle("has-bar", count > 0);
      $("#cbCount").textContent = count;
      $("#cbTotal").textContent = money(cartTotal());
    }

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
          <div class="qty" dir="ltr">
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
  $("#cartBarOpen").addEventListener("click", openDrawer);
  $("#cartBarBtn").addEventListener("click", openDrawer);
  $("#closeDrawer").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);

  /* ---------- عرض المنتجات ---------- */
  function visibleProducts() {
    let list = PRODUCTS.filter(p =>
      p.category !== "mabkhara" && /* المبخرات لها قسمها الخاص */
      (filter === "all" || p.category === filter) &&
      (!query || (p.name + " " + (p.desc || "")).toLowerCase().includes(query))
    );
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "ar"));
    return list;
  }

  function renderGrid() {
    const grid = $("#grid");
    if (!grid) return; /* الصفحة الحالية بلا شبكة منتجات */
    const list = visibleProducts();
    const empty = $("#empty");
    if (empty) empty.hidden = list.length > 0;
    grid.innerHTML = list.map(p => `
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
            ${footHTML(p)}
          </div>
        </div>
      </article>`).join("");
  }

  /* ---------- تذييل البطاقة: زر إضافة أو عدّاد الكمية ---------- */
  const qtyOf = id => (cart.find(i => i.id === id) || { qty: 0 }).qty;

  function footHTML(p, showPrice = true) {
    const price = showPrice ? `<span class="price">${money(p.price)}</span>` : "";
    const q = qtyOf(p.id);
    if (q > 0) {
      return `${price}
        <div class="stepper" dir="ltr">
          <button class="step-btn" data-dec="${p.id}" aria-label="إنقاص">−</button>
          <span class="step-val">${q}</span>
          <button class="step-btn" data-inc="${p.id}" aria-label="زيادة">+</button>
        </div>`;
    }
    return `${price}<button class="add-btn" data-add="${p.id}">أضف للسلة +</button>`;
  }

  function refreshFoots() {
    document.querySelectorAll("#grid .card, #mabGrid .card").forEach(card => {
      const btn = card.querySelector("[data-add],[data-inc],[data-dec]");
      if (!btn) return;
      const id = Number(btn.dataset.add || btn.dataset.inc || btn.dataset.dec);
      const p = byId(id);
      if (!p) return;
      const dyn = card.querySelector(".card-foot-dyn");
      const foot = dyn || card.querySelector(".card-foot");
      if (foot) foot.innerHTML = footHTML(p, !dyn);
    });
  }

  if ($("#grid")) $("#grid").addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (add) addToCart(Number(add.dataset.add));
    else if (inc) changeQty(Number(inc.dataset.inc), 1);
    else if (dec) changeQty(Number(dec.dataset.dec), -1);
  });

  /* ---------- التصنيفات والبحث والترتيب ---------- */
  function renderChips() {
    const box = $("#chips");
    if (!box) return;
    const items = [{ id: "all", name: "الكل", emoji: "🎀" }, ...CATEGORIES];
    box.innerHTML = items.map(c =>
      `<button class="chip ${c.id === filter ? "active" : ""}" data-cat="${c.id}">${c.emoji} ${esc(c.name)}</button>`
    ).join("");
  }
  if ($("#chips")) $("#chips").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    filter = b.dataset.cat;
    renderChips(); renderGrid();
  });
  if ($("#searchInput")) $("#searchInput").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); renderGrid(); });
  if ($("#sortSelect")) $("#sortSelect").addEventListener("change", e => { sort = e.target.value; renderGrid(); });

  /* ---------- قائمة المحافظات + الإحصاءات ---------- */
  if ($("#govList")) $("#govList").innerHTML = GOVERNORATES.map(g => `<span>${g}</span>`).join("");
  if ($("#statProducts")) $("#statProducts").textContent = PRODUCTS.filter(p => p.category !== "mabkhara").length;
  if ($("#statGovs")) $("#statGovs").textContent = GOVERNORATES.length;
  if ($("#year")) $("#year").textContent = new Date().getFullYear();

  /* ---------- روابط واتساب العامة ---------- */
  const waLink = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
  if ($("#waGeneral")) $("#waGeneral").href = waLink("السلام عليكم 🌸 أرغب بالاستفسار عن منتجات لافينيا.");

  /* رابط الصورة المطلق (يعمل محلياً وفي النشر) — يُسقط صور base64 */
  const imgUrl = p => (p.image && !/^(data:|blob:)/i.test(p.image) ? new URL(p.image, location.href).href : "");
  /* صور المنتجات الموجودة في السلة فقط */
  const cartImages = () => cart.map(i => byId(i.id)).filter(p => p.image);

  /* تحويل الصورة (رابط أو base64) إلى ملف قابل للمشاركة */
  async function imageToFile(p) {
    const u = p.image;
    const raw = (u.split("/").pop() || "image.jpg").replace(/[?#].*$/, "");
    const fname = `p${p.id}_${/\.[a-z0-9]+$/i.test(raw) ? raw : "image.jpg"}`;
    try {
      const blob = await (await fetch(u)).blob();
      if (blob.size) return new File([blob], fname, { type: blob.type || "image/jpeg" });
    } catch { /* يحاول base64 يدوياً أدناه */ }
    const m = typeof u === "string" && u.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
    if (m) {
      const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new File([arr], fname, { type: m[1] || "image/jpeg" });
    }
    return null;
  }

  /* تحويل ملف الصورة إلى PNG للنسخ إلى الحافظة */
  async function toPngBlob(file) {
    try {
      const bmp = await createImageBitmap(file);
      const c = document.createElement("canvas");
      c.width = bmp.width; c.height = bmp.height;
      c.getContext("2d").drawImage(bmp, 0, 0);
      bmp.close && bmp.close();
      return await new Promise(res => c.toBlob(res, "image/png"));
    } catch { return null; }
  }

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
    if (e.key === "Escape") { closeCfg(); closeModal(); closeDrawer(); }
  });

  function buildOrder() {
    const lines = cart.map((i, n) => {
      const p = byId(i.id);
      const base = `${n + 1}) ${p.name} × ${i.qty} — ${money(p.price * i.qty)}`;
      const link = imgUrl(p);
      return link ? `${base}\n   🔗 ${link}` : base;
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

  /* إرفاق صور المنتجات كملفات حقيقية عبر قائمة المشاركة */
  $("#shareImgs").addEventListener("click", async () => {
    const items = cartImages();
    if (!items.length) { toast("لا توجد صور لهذه المنتجات"); return; }

    const files = [];
    for (const p of items) {
      try {
        const f = await imageToFile(p);
        if (f) files.push(f);
      } catch { /* تجاهل الصورة التي لا تُحمّل */ }
    }
    if (!files.length) { toast("تعذّر تحضير الصور"); return; }

    /* 1) الطريقة الأفضل: قائمة المشاركة (الجوال) */
    if (navigator.canShare && navigator.canShare({ files })) {
      try {
        await navigator.share({ files, text: `صور طلب ${SHOP.name} 🎀` });
        toast("تمت مشاركة الصور ✅");
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return; /* ألغى المستخدم */
      }
    }

    /* 2) بديل المكتبي: نسخ الصور إلى الحافظة ثم لصقها في واتساب */
    try {
      const pngs = await Promise.all(files.map(toPngBlob));
      const good = pngs.filter(Boolean);
      if (good.length && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": good.length > 1 ? good : good[0] })]);
        window.open(waLink(buildOrder()), "_blank", "noopener");
        toast("الصور نُسخت — الصقها في واتساب (Ctrl+V) ✅");
        return;
      }
    } catch { /* انتقل إلى الخيار الأخير */ }

    /* 3) الخيار الأخير: فتح الطلب — والصور تُرفق يدوياً */
    window.open(waLink(buildOrder()), "_blank", "noopener");
    toast("تم فتح واتساب — أرفق الصور يدوياً من الألبوم 📷");
  });

  /* ---------- قائمة الجوال ---------- */
  const nav = $("#nav");
  $("#burger").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") nav.classList.remove("open"); });

  /* ============================================================
     المبخرات — بطاقات القسم + لوحة التخصيص
     ============================================================ */
  function renderMab() {
    const box = $("#mabGrid");
    if (!box) return; /* الصفحة الحالية بلا قسم مبخرات */
    box.innerHTML = MAB.base.map(b => {
      const def = MAB.card(b.id) || MAB.items[0];
      return `
      <article class="card mab-card">
        <div class="card-media" data-open="${b.id}" role="button" tabindex="0"
             aria-label="خصّص مبخرة ${esc(b.name)}">
          <img src="${esc(def.image)}" alt="${esc(def.name)}" loading="lazy">
          <span class="tag">🎨 اختاري الشعار</span>
        </div>
        <div class="card-body">
          <span class="card-cat">مبخرات</span>
          <h3 class="card-name">مبخرة ${esc(b.name)}</h3>
          <p class="card-desc">${esc(b.note)} — قاعدة بيضاء وغطاء ذهبي مزخرف</p>
          <div class="card-foot">
            <span class="price">${money(MAB.price)}</span>
            <div class="card-foot-dyn">${footHTML(def, false)}</div>
            <button type="button" class="btn-custom" data-open="${b.id}">🎨 صمّميها — اختاري القاعدة والشعار</button>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  if ($("#mabGrid")) {
    $("#mabGrid").addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      const inc = e.target.closest("[data-inc]");
      const dec = e.target.closest("[data-dec]");
      const open = e.target.closest("[data-open]");
      if (add) addToCart(Number(add.dataset.add));
      else if (inc) changeQty(Number(inc.dataset.inc), 1);
      else if (dec) changeQty(Number(dec.dataset.dec), -1);
      else if (open) openCfg(open.dataset.open);
    });

    $("#mabGrid").addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const open = e.target.closest("[data-open]");
      if (open) { e.preventDefault(); openCfg(open.dataset.open); }
    });
  }

  /* ---------- لوحة تخصيص المبخرة ---------- */
  let cfgBase = MAB.base[0].id;
  let cfgLogo = MAB.logo[0].id;

  function cfgRender() {
    if (!$("#cfgModal")) return;
    const combo = MAB.find(cfgBase, cfgLogo);
    const img = $("#cfgImg");
    if (combo && img && img.getAttribute("src") !== combo.image) {
      img.classList.add("swap");
      img.src = combo.image;
      setTimeout(() => img.classList.remove("swap"), 180);
    }
    $("#cfgName").textContent = combo ? combo.name : "هذه التركيبة غير متوفرة";
    $("#cfgPrice").textContent = combo ? money(combo.price) : "—";
    $("#cfgAdd").disabled = !combo;
    $("#cfgHint").hidden = !!combo;

    $$("#cfgBases .cfg-opt").forEach(o => {
      const on = o.dataset.base === cfgBase;
      o.classList.toggle("active", on);
      o.setAttribute("aria-checked", on);
      o.disabled = !MAB.find(o.dataset.base, cfgLogo);
    });
    $$("#cfgLogos .cfg-opt").forEach(o => {
      const on = o.dataset.logo === cfgLogo;
      o.classList.toggle("active", on);
      o.setAttribute("aria-checked", on);
      o.disabled = !MAB.find(cfgBase, o.dataset.logo);
    });
  }

  function openCfg(baseId) {
    const m = $("#cfgModal");
    if (!m) return;
    cfgBase = MAB.base.some(b => b.id === baseId) ? baseId : MAB.base[0].id;
    if (!MAB.find(cfgBase, cfgLogo)) cfgLogo = MAB.logo[0].id;
    cfgRender();
    m.hidden = false;
    document.body.style.overflow = "hidden";
    if ($("#cfgClose")) $("#cfgClose").focus();
  }
  function closeCfg() {
    const m = $("#cfgModal");
    if (!m || m.hidden) return;
    m.hidden = true;
    document.body.style.overflow = "";
  }

  if ($("#cfgModal")) {
    $("#cfgBases").innerHTML = MAB.base.map(b => `
      <button type="button" class="cfg-opt" data-base="${b.id}" role="radio" aria-checked="false">
        <span class="cfg-opt-img"><img src="${esc(MAB.img(b.id, MAB.logo[0].id))}" alt="" loading="lazy"></span>
        <span class="cfg-opt-name">${esc(b.name)}</span>
      </button>`).join("");

    $("#cfgLogos").innerHTML = MAB.logo.map(l => `
      <button type="button" class="cfg-opt" data-logo="${l.id}" role="radio" aria-checked="false">
        <span class="cfg-opt-img"><img src="${esc(MAB.logoImg(l.id))}" alt="" loading="lazy"></span>
        <span class="cfg-opt-name">${l.emoji} ${esc(l.name)}</span>
      </button>`).join("");

    $("#cfgBases").addEventListener("click", e => {
      const o = e.target.closest("[data-base]");
      if (!o || o.disabled) return;
      cfgBase = o.dataset.base;
      cfgRender();
    });
    $("#cfgLogos").addEventListener("click", e => {
      const o = e.target.closest("[data-logo]");
      if (!o || o.disabled) return;
      cfgLogo = o.dataset.logo;
      cfgRender();
    });
    $("#cfgClose").addEventListener("click", closeCfg);
    $("#cfgModal").addEventListener("click", e => { if (e.target === $("#cfgModal")) closeCfg(); });
    $("#cfgAdd").addEventListener("click", () => {
      const combo = MAB.find(cfgBase, cfgLogo);
      if (!combo) return;
      addToCart(combo.id); /* يعرض التنبيه بنفسه */
      closeCfg();
    });
    cfgRender(); /* الحالة الأولى: كوب أسطواني + هلال */
  }

  /* ---------- الإقلاع ---------- */
  renderChips();
  renderGrid();
  renderMab();
  renderCart();
})();
