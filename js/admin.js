/* ============================================================
   LAVINIA — Yönetim paneli
   Ürünleri/fiyatları/fotoğrafları düzenler, products.js üretir.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = "lavinia_admin_v1";

  /* ---------- veri kaynağı ---------- */
  const fileData = () => ({
    SHOP: JSON.parse(JSON.stringify(SHOP)),
    CATEGORIES: JSON.parse(JSON.stringify(CATEGORIES)),
    GOVERNORATES: JSON.parse(JSON.stringify(GOVERNORATES)),
    PRODUCTS: JSON.parse(JSON.stringify(PRODUCTS))
  });

  let D;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    D = saved && saved.PRODUCTS ? saved : fileData();
  } catch { D = fileData(); }

  let published = JSON.stringify(fileData());   // diskteki products.js ile aynı
  let editingId = null;                          // null = yeni ürün
  let editingImage = "";                         // formdaki fotoğraf

  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(D));
    renderState();
  };
  const isDirty = () => JSON.stringify(D) !== published;

  /* ---------- yardımcılar ---------- */
  let toastT;
  function toast(msg) {
    const el = $("#aToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove("show"), 2600);
  }
  const money = n => `${Number(n).toLocaleString("en-US")} ${D.SHOP.currency || "د.ع"}`;
  const catOf = id => D.CATEGORIES.find(c => c.id === id) || { name: "بدون تصنيف", emoji: "🎀" };
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nextId = () => D.PRODUCTS.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;

  function renderState() {
    const el = $("#saveState");
    if (isDirty()) {
      el.className = "save-state dirty";
      el.textContent = "● Yayınlamamış değişiklikler var";
    } else {
      el.className = "save-state ok";
      el.textContent = "✓ Kaydedildi — değişiklik yok";
    }
    $("#cntP").textContent = D.PRODUCTS.length;
    $("#cntC").textContent = D.CATEGORIES.length;
    renderPublishInfo();
  }

  /* ============================================================
     ÜRÜNLER
     ============================================================ */
  function renderList() {
    const q = $("#pSearch").value.trim().toLowerCase();
    const list = D.PRODUCTS.filter(p => !q || (p.name + " " + (p.desc || "")).toLowerCase().includes(q));
    $("#pList").innerHTML = list.length ? list.map(p => {
      const thumb = p.image
        ? `<img src="${esc(p.image)}" alt="">`
        : catOf(p.category).emoji;
      const i = D.PRODUCTS.indexOf(p);
      return `
      <div class="p-item ${p.id === editingId ? "active" : ""}" data-id="${p.id}">
        <div class="p-thumb">${thumb}</div>
        <div class="p-meta">
          <b dir="rtl">${esc(p.name)}</b>
          <small>${catOf(p.category).emoji} ${esc(catOf(p.category).name)}${p.image ? "" : " · foto yok"}</small>
        </div>
        <span class="p-price">${money(p.price)}</span>
        <div class="p-move">
          <button data-move="up" data-id="${p.id}" title="Yukarı">▲</button>
          <button data-move="down" data-id="${p.id}" title="Aşağı">▼</button>
        </div>
      </div>`;
    }).join("") : `<p class="hint">Ürün bulunamadı.</p>`;
  }

  function fillCatSelect(selected) {
    $("#fCat").innerHTML =
      D.CATEGORIES.map(c => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${c.emoji} ${esc(c.name)}</option>`).join("") +
      `<option value="__new">＋ Yeni kategori...</option>`;
    $("#newCatBox").hidden = selected !== "__new" && $("#fCat").value !== "__new";
  }

  function previewPhoto() {
    $("#photoPreview").innerHTML = editingImage
      ? `<img src="${esc(editingImage)}" alt="önizleme">`
      : `<span class="ph-note">Fotoğraf yok</span>`;
  }

  function openForm(id = null) {
    editingId = id;
    const p = id ? D.PRODUCTS.find(x => x.id === id) : null;
    $("#formTitle").textContent = p ? "Ürünü düzenle" : "Yeni ürün ekle";
    $("#fName").value = p ? p.name : "";
    $("#fPrice").value = p ? p.price : "";
    fillCatSelect(p ? p.category : (D.CATEGORIES[0] && D.CATEGORIES[0].id));
    $("#fDesc").value = p ? (p.desc || "") : "";
    editingImage = p ? (p.image || "") : "";
    $("#fPhotoPath").value = editingImage && !editingImage.startsWith("data:") ? editingImage : "";
    $("#fPhoto").value = "";
    previewPhoto();
    $("#btnDelete").hidden = !p;
    renderList();
    if (window.innerWidth < 900) $("#formPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* --- fotoğraf yükleme (otomatik küçültme) --- */
  function compress(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const max = 1000;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          const c = document.createElement("canvas");
          c.width = w; c.height = h;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff";                 // şeffaf alanlar beyaz olsun
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          res(c.toDataURL("image/jpeg", 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  $("#fPhoto").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      editingImage = await compress(f);
      $("#fPhotoPath").value = "";
      previewPhoto();
      const kb = Math.round(editingImage.length * 0.75 / 1024);
      toast(`Fotoğraf yüklendi (${kb} KB) ✓`);
    } catch { toast("Fotoğraf okunamadı, başka bir dosya dene"); }
  });

  $("#fPhotoPath").addEventListener("input", e => {
    editingImage = e.target.value.trim();
    previewPhoto();
  });

  $("#btnRemovePhoto").addEventListener("click", () => {
    editingImage = "";
    $("#fPhoto").value = "";
    $("#fPhotoPath").value = "";
    previewPhoto();
  });

  $("#fCat").addEventListener("change", () => {
    $("#newCatBox").hidden = $("#fCat").value !== "__new";
  });

  /* --- kaydet --- */
  $("#pForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#fName").value.trim();
    const price = Number($("#fPrice").value);
    let cat = $("#fCat").value;

    if (!name) return toast("Ürün adı zorunlu");
    if (!Number.isFinite(price) || price < 0) return toast("Geçerli bir fiyat gir");

    if (cat === "__new") {
      const n = $("#fNewCatName").value.trim();
      if (!n) return toast("Yeni kategori adını yaz");
      cat = "cat_" + (D.CATEGORIES.length + 1) + "_" + Date.now().toString(36).slice(-3);
      D.CATEGORIES.push({ id: cat, name: n, emoji: $("#fNewCatEmoji").value.trim() || "🌸" });
      $("#fNewCatName").value = ""; $("#fNewCatEmoji").value = "";
      renderCats();
    }

    const data = {
      name, price, category: cat,
      desc: $("#fDesc").value.trim(),
      image: editingImage
    };

    if (editingId) {
      const p = D.PRODUCTS.find(x => x.id === editingId);
      Object.assign(p, data);
      toast("Ürün güncellendi ✓");
    } else {
      data.id = nextId();
      D.PRODUCTS.push(data);
      editingId = data.id;
      toast("Ürün eklendi ✓");
    }
    save(); renderList(); openForm(editingId);
    $("#btnDelete").hidden = false;
    $("#formTitle").textContent = "Ürünü düzenle";
  });

  $("#btnNew").addEventListener("click", () => openForm(null));
  $("#btnCancel").addEventListener("click", () => openForm(null));
  $("#pSearch").addEventListener("input", renderList);

  $("#btnDelete").addEventListener("click", () => {
    if (!editingId) return;
    const p = D.PRODUCTS.find(x => x.id === editingId);
    if (!confirm(`«${p.name}» silinsin mi?`)) return;
    D.PRODUCTS = D.PRODUCTS.filter(x => x.id !== editingId);
    save(); openForm(null); toast("Ürün silindi");
  });

  $("#pList").addEventListener("click", e => {
    const mv = e.target.closest("[data-move]");
    if (mv) {
      e.stopPropagation();
      const id = Number(mv.dataset.id);
      const i = D.PRODUCTS.findIndex(p => p.id === id);
      const j = mv.dataset.move === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= D.PRODUCTS.length) return;
      [D.PRODUCTS[i], D.PRODUCTS[j]] = [D.PRODUCTS[j], D.PRODUCTS[i]];
      save(); renderList();
      return;
    }
    const item = e.target.closest(".p-item");
    if (item) openForm(Number(item.dataset.id));
  });

  /* ============================================================
     KATEGORİLER
     ============================================================ */
  function renderCats() {
    $("#catList").innerHTML = D.CATEGORIES.map((c, i) => {
      const used = D.PRODUCTS.filter(p => p.category === c.id).length;
      return `
      <div class="cat-row" data-i="${i}">
        <input class="c-emoji" maxlength="4" value="${esc(c.emoji)}" title="Emoji">
        <input class="c-name" dir="rtl" value="${esc(c.name)}" placeholder="اسم التصنيف">
        <span class="cid">${esc(c.id)}</span>
        <div class="cnt">
          ${used} ürün<br>
          <button class="btn btn-danger" data-del="${i}">Sil</button>
        </div>
      </div>`;
    }).join("");
    renderState();
  }

  $("#catList").addEventListener("input", e => {
    const row = e.target.closest(".cat-row");
    if (!row) return;
    const c = D.CATEGORIES[Number(row.dataset.i)];
    if (e.target.classList.contains("c-name")) c.name = e.target.value;
    if (e.target.classList.contains("c-emoji")) c.emoji = e.target.value;
    save();
  });

  $("#catList").addEventListener("click", e => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const i = Number(b.dataset.del);
    const c = D.CATEGORIES[i];
    const used = D.PRODUCTS.filter(p => p.category === c.id).length;
    if (used) return toast(`Bu kategoride ${used} ürün var — önce taşı`);
    if (!confirm(`«${c.name}» kategorisi silinsin mi?`)) return;
    D.CATEGORIES.splice(i, 1);
    save(); renderCats(); renderList(); fillCatSelect($("#fCat").value);
    toast("Kategori silindi");
  });

  $("#btnAddCat").addEventListener("click", () => {
    D.CATEGORIES.push({ id: "cat_" + Date.now().toString(36), name: "تصنيف جديد", emoji: "🌸" });
    save(); renderCats();
    const rows = $$(".cat-row");
    rows[rows.length - 1].querySelector(".c-name").focus();
  });

  /* ============================================================
     AYARLAR
     ============================================================ */
  function fillSettings() {
    $("#sName").value = D.SHOP.name || "";
    $("#sCurrency").value = D.SHOP.currency || "";
    $("#sWa").value = D.SHOP.whatsapp || "";
    $("#sCity").value = D.SHOP.city || "";
    $("#sIg").value = D.SHOP.instagram || "";
    $("#sGovs").value = (D.GOVERNORATES || []).join("\n");
  }

  $("#sForm").addEventListener("submit", e => {
    e.preventDefault();
    D.SHOP.name = $("#sName").value.trim();
    D.SHOP.currency = $("#sCurrency").value.trim() || "د.ع";
    D.SHOP.whatsapp = $("#sWa").value.replace(/\D/g, "");
    D.SHOP.city = $("#sCity").value.trim();
    D.SHOP.instagram = $("#sIg").value.trim();
    D.GOVERNORATES = $("#sGovs").value.split("\n").map(s => s.trim()).filter(Boolean);
    save();
    toast("Ayarlar kaydedildi ✓");
  });

  /* ============================================================
     YAYINLA — products.js üret
     ============================================================ */
  function generateJS() {
    const head =
`/* ============================================================
   LAVINIA لافينيا — Veri dosyası
   Bu dosya yönetim panelinden (admin.html) otomatik üretildi.
   Elle düzenlemek yerine paneli kullanın; elle yapılan
   değişiklikler bir sonraki dışa aktarımda silinir.
   ============================================================ */\n\n`;
    return head +
      `const SHOP = ${JSON.stringify(D.SHOP, null, 2)};\n\n` +
      `const CATEGORIES = ${JSON.stringify(D.CATEGORIES, null, 2)};\n\n` +
      `const GOVERNORATES = ${JSON.stringify(D.GOVERNORATES, null, 2)};\n\n` +
      `const PRODUCTS = ${JSON.stringify(D.PRODUCTS, null, 2)};\n`;
  }

  function renderPublishInfo() {
    const el = $("#publishInfo");
    if (!el) return;
    const withPhoto = D.PRODUCTS.filter(p => p.image && p.image.startsWith("data:")).length;
    const size = Math.round(generateJS().length / 1024);
    el.innerHTML =
      `Hazır: <b>${D.PRODUCTS.length} ürün</b>, <b>${D.CATEGORIES.length} kategori</b>, ` +
      `<b>${D.GOVERNORATES.length} il</b> — üretilecek dosya ≈ <b>${size} KB</b>.<br>` +
      (withPhoto
        ? `⚠️ ${withPhoto} ürünün fotoğrafı dosyaya gömülü. Toplam dosya 1 MB'ı aşarsa fotoğrafları <code>img/</code> klasörüne taşıyıp ürünün “fotoğraf yolu” alanına <code>img/dosya.jpg</code> yazman daha hızlı yüklenir.`
        : `Fotoğraflar <code>img/</code> klasöründen okunuyor — dosya küçük kalır.`);
  }

  function download(filename, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  $("#btnPublish").addEventListener("click", () => {
    const code = generateJS();
    try { new Function(code + ";return {SHOP,CATEGORIES,GOVERNORATES,PRODUCTS};")(); }
    catch (err) { return toast("Dosya oluşturulamadı: " + err.message); }
    download("products.js", code, "text/javascript;charset=utf-8");
    published = JSON.stringify(D);
    save();
    toast("products.js indirildi → js/ klasörüne at 🚀");
  });

  $("#btnPreview").addEventListener("click", () => window.open("index.html", "_blank"));

  $("#btnBackup").addEventListener("click", () => {
    download("lavinia-yedek.json", JSON.stringify(D, null, 2), "application/json");
    toast("Yedek indirildi ✓");
  });

  $("#fRestore").addEventListener("change", e => {
    const f = e.target.files[0];
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const d = JSON.parse(fr.result);
        if (!d.PRODUCTS || !d.SHOP) throw new Error("biçim hatalı");
        D = d; save(); renderAll(); toast("Yedek geri yüklendi ✓");
      } catch (err) { toast("Yedek okunamadı: " + err.message); }
      e.target.value = "";
    };
    fr.readAsText(f);
  });

  $("#btnReset").addEventListener("click", () => {
    if (!confirm("Taslağı silip dosyadaki products.js hâline dönülsün mü?")) return;
    D = fileData();
    localStorage.removeItem(KEY);
    published = JSON.stringify(D);
    renderAll();
    toast("Dosyadaki hâle dönüldü");
  });

  /* ============================================================
     SEKMELER + BAŞLANGIÇ
     ============================================================ */
  $$(".a-tabs button").forEach(b => b.addEventListener("click", () => {
    $$(".a-tabs button").forEach(x => x.classList.remove("active"));
    $$(".tab").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    $("#tab-" + b.dataset.tab).classList.add("active");
    if (b.dataset.tab === "help") renderPublishInfo();
  }));

  function renderAll() {
    renderList();
    renderCats();
    fillSettings();
    fillCatSelect(D.CATEGORIES[0] && D.CATEGORIES[0].id);
    openForm(null);
    renderState();
  }

  renderAll();
})();
