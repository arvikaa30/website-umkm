const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const produkBaruGrid = document.querySelector("#produk-baru");
const produkBaruLabel = document.querySelector("#produk-baru-label");
const produkLainLabel = document.querySelector("#produk-lain-label");
const tombolFilter = document.querySelectorAll("[data-filter]");

const unggulanGrid = document.querySelector("#unggulan-grid");
const unggulanStatus = document.querySelector("#unggulan-status");

const adaKatalog =
  catalogStatus && produkGrid && produkRingkasan && produkUnggulan &&
  produkBaruGrid && produkBaruLabel && produkLainLabel;
const adaUnggulan = unggulanGrid && unggulanStatus;

let products = [];
let activeCategory = "Semua";

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function statusStok(stok) {
  if (stok <= 0) return { label: "Habis", className: "empty" };
  if (stok <= 5) return { label: "Stok terbatas", className: "warning" };
  return { label: "Tersedia", className: "" };
}

function labelKategori(kategori) {
  switch (kategori) {
    case "Klasik":
      return "Racikan tradisional";
    case "Fresh":
      return "Sajian dingin segar";
    case "Creamy":
      return "Manis dan lembut";
    case "Matcha":
      return "Pilihan pencinta matcha";
    default:
      return "Produk UMKM";
  }
}

function isProdukValid(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.nama === "string" &&
    item.nama.trim() !== "" &&
    typeof item.kategori === "string" &&
    typeof item.harga === "number" &&
    typeof item.stok === "number"
  );
}

function validasiData(data) {
  if (!Array.isArray(data)) {
    throw new Error("Data JSON harus berupa Array of Objects.");
  }
  for (let i = 0; i < data.length; i++) {
    if (!isProdukValid(data[i])) {
      throw new Error(`Produk ke-${i + 1} tidak lengkap (wajib: nama, kategori, harga, stok).`);
    }
  }
  return data;
}

function createBadge(teks, className) {
  const badge = document.createElement("span");
  badge.className = className;
  badge.textContent = teks;
  return badge;
}

function createEmptyState(message) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = message;
  return empty;
}

function createProductCard(product, onHide) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  if (product.gambar) {
    const image = document.createElement("img");
    image.classList.add("catalog-thumb");
    image.src = product.gambar;
    image.alt = `Foto ${product.nama}`;
    image.width = 800;
    image.height = 600;
    image.loading = "lazy";
    card.append(image);
  }

  const badges = document.createElement("div");
  badges.classList.add("badge-row");
  if (product.unggulan) badges.append(createBadge("Produk unggulan", "featured-badge"));
  if (product.baru) badges.append(createBadge("Baru", "new-badge"));

  const title = document.createElement("h3");
  title.textContent = product.nama;

  const category = document.createElement("p");
  category.textContent = `${product.kategori} · ${labelKategori(product.kategori)}`;

  const description = document.createElement("p");
  description.textContent = product.deskripsi ?? "";

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(product.harga);

  const status = statusStok(product.stok);
  const stockBadge = createBadge(status.label, "stock-badge");
  if (status.className) {
    stockBadge.classList.add(status.className);
  }

  const footer = document.createElement("div");
  footer.classList.add("product-footer");
  footer.append(price, stockBadge);

  const actions = document.createElement("div");
  actions.classList.add("product-actions");

  const askLink = document.createElement("a");
  askLink.classList.add("ghost-button");
  askLink.href = `kontak.html?produk=${encodeURIComponent(product.nama)}`;
  askLink.textContent = "Tanya Produk";
  askLink.setAttribute("aria-label", `Tanya tentang ${product.nama}`);
  actions.append(askLink);

  if (onHide) {
    const hideButton = document.createElement("button");
    hideButton.type = "button";
    hideButton.textContent = "Sembunyikan";
    hideButton.classList.add("ghost-button");
    hideButton.setAttribute("aria-label", `Sembunyikan kartu ${product.nama}`);
    hideButton.addEventListener("click", () => {
      card.remove();
      onHide(product);
    });
    actions.append(hideButton);
  }

  card.append(badges, title, category, description, footer, actions);

  return card;
}

// Status UI: loading | success | empty | error (P13) 
function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) catalogStatus.classList.add(state);
  catalogStatus.textContent = message;
}

function setFilterEnabled(enabled) {
  tombolFilter.forEach((button) => {
    button.disabled = !enabled;
  });
}

// Halaman produk: render + filter 
function tampilkanUnggulan(items) {
  const daftar = items.filter((product) => product.unggulan);
  produkUnggulan.textContent = daftar.length
    ? `Produk unggulan: ${daftar.map((product) => product.nama).join(", ")}`
    : "Tidak ada produk unggulan pada tampilan ini.";
}

// Dipanggil saat kartu disembunyikan. Data di array products tetap utuh.
function onKartuDisembunyikan(product) {
  const sisa =
    produkBaruGrid.querySelectorAll(".product-card").length +
    produkGrid.querySelectorAll(".product-card").length;
  if (sisa === 0) {
    produkGrid.append(
      createEmptyState("Semua kartu disembunyikan. Pilih filter lagi untuk menampilkan ulang.")
    );
  }
  produkRingkasan.textContent = `${sisa} produk ditampilkan (sebagian disembunyikan sementara).`;
  console.log("Kartu disembunyikan:", product.nama, "| data products tetap:", products.length);
}

function renderProducts(items, emptyMessage = "Belum ada produk pada data JSON.") {
  produkBaruGrid.replaceChildren();
  produkGrid.replaceChildren();
  tampilkanUnggulan(items);

  if (items.length === 0) {
    produkBaruLabel.hidden = true;
    produkLainLabel.hidden = true;
    produkGrid.append(createEmptyState(emptyMessage));
    produkRingkasan.textContent = "0 produk ditemukan.";
    return;
  }

  // Produk terbaru ("baru": true) tampil sendiri di atas, produk lainnya di bawah.
  const produkBaru = items.filter((product) => product.baru);
  const produkLain = items.filter((product) => !product.baru);

  produkBaru.forEach((product) => {
    produkBaruGrid.append(createProductCard(product, onKartuDisembunyikan));
  });
  produkLain.forEach((product) => {
    produkGrid.append(createProductCard(product, onKartuDisembunyikan));
  });

  produkBaruLabel.hidden = produkBaru.length === 0;
  produkLainLabel.hidden = produkBaru.length === 0 || produkLain.length === 0;
  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
}

function applyFilter(category) {
  activeCategory = category;

  const filtered =
    category === "Semua"
      ? products
      : products.filter((product) => product.kategori === category);

  if (filtered.length === 0) {
    renderProducts(filtered, `Belum ada produk pada kategori ${category}.`);
    setStatus("empty", `Kategori ${category}: belum ada produk.`);
    return;
  }

  renderProducts(filtered);
  setStatus(
    "success",
    category === "Semua"
      ? `${products.length} produk berhasil dimuat.`
      : `${filtered.length} dari ${products.length} produk ditampilkan (kategori ${category}).`
  );
}

function initFilter() {
  tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
      const tombolAktif = event.currentTarget;

      // Hanya satu tombol yang boleh aktif.
      tombolFilter.forEach((item) => item.classList.remove("is-active"));
      tombolFilter.forEach((item) => item.setAttribute("aria-pressed", "false"));
      tombolAktif.classList.add("is-active");
      tombolAktif.setAttribute("aria-pressed", "true");

      applyFilter(tombolAktif.dataset.filter ?? "Semua");
    });
  });
}

// Beranda: 3 produk unggulan 
function renderUnggulanBeranda() {
  const unggulan = products.filter((product) => product.unggulan).slice(0, 3);

  unggulanGrid.replaceChildren();

  if (unggulan.length === 0) {
    unggulanStatus.textContent = "Belum ada produk unggulan.";
    return;
  }

  unggulan.forEach((product) => {
    unggulanGrid.append(createProductCard(product));
  });
  unggulanStatus.textContent = "";
}

async function loadProducts() {
  try {
    if (adaKatalog) {
      setStatus("loading", "Memuat data produk...");
      setFilterEnabled(false);
    }

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    products = validasiData(await response.json());
    console.log(`Produk dimuat dari ${DATA_URL}:`, products.length);

    if (adaUnggulan) {
      renderUnggulanBeranda();
    }

    if (adaKatalog) {
      if (products.length === 0) {
        renderProducts(products);
        setStatus("empty", "Request berhasil, tetapi data produk kosong.");
        return;
      }
      setFilterEnabled(true);
      applyFilter(activeCategory);
    }
  } catch (error) {
    products = [];
    const pesan = `Gagal memuat produk: ${error.message}. Jika halaman dibuka dari file://, jalankan lewat Live Server.`;

    if (adaKatalog) {
      produkBaruGrid.replaceChildren();
      produkBaruLabel.hidden = true;
      produkLainLabel.hidden = true;
      produkGrid.replaceChildren();
      produkRingkasan.textContent = "Data produk tidak tersedia.";
      produkUnggulan.textContent = "Produk unggulan tidak tersedia.";
      setStatus("error", pesan);
    }
    if (adaUnggulan) {
      unggulanStatus.textContent = pesan;
    }
    console.error("loadProducts gagal:", error);
  }
}

// Inisialisasi 
if (adaKatalog) {
  initFilter();
} else if (produkGrid) {
  console.warn("Target katalog belum lengkap: periksa #produk-baru, #produk-baru-label, dan #produk-lain-label di produk.html.");
}
if (adaKatalog || adaUnggulan) {
  loadProducts();
}