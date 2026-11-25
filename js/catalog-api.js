// ---------- Konfigurasi & DOM target ----------
const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");


let products = [];
let activeCategory = "Semua";

// ---------- Helper tampilan (dari P10) ----------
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

// ---------- Status UI: loading | success | empty | error ----------
function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}


function setFilterEnabled(enabled) {
  tombolFilter.forEach((button) => {
    button.disabled = !enabled;
  });
}

// ---------- Validasi bentuk data ----------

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
  const indexRusak = data.findIndex((item) => !isProdukValid(item));
  if (indexRusak !== -1) {
    throw new Error(
      `Produk ke-${indexRusak + 1} tidak lengkap (wajib: nama, kategori, harga, stok).`
    );
  }
  return data;
}

// ---------- Pembuat elemen DOM ----------
function createProductCard(product) {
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

  if (product.unggulan) {
    const badge = document.createElement("span");
    badge.classList.add("featured-badge");
    badge.textContent = "Produk unggulan";
    card.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = product.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = `${product.kategori} · ${labelKategori(product.kategori)}`;

  const description = document.createElement("p");
  description.textContent = product.deskripsi ?? "";

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(product.harga);

  const stock = document.createElement("span");
  const status = statusStok(product.stok);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  const hideButton = document.createElement("button");
  hideButton.type = "button";
  hideButton.textContent = "Sembunyikan";
  hideButton.classList.add("ghost-button");
  hideButton.setAttribute("aria-label", `Sembunyikan kartu ${product.nama}`);
  hideButton.addEventListener("click", () => {
    card.remove();
    const sisa = produkGrid.querySelectorAll(".product-card").length;
    if (sisa === 0) {
      produkGrid.append(
        createEmptyState("Semua kartu disembunyikan. Pilih filter lagi untuk menampilkan ulang.")
      );
    }
    produkRingkasan.textContent = `${sisa} produk ditampilkan (sebagian disembunyikan sementara).`;
    console.log("Kartu disembunyikan:", product.nama, "| data products tetap:", products.length);
  });

  card.append(title, category, description, price, stock, hideButton);
  return card;
}

function createEmptyState(message) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = message;
  return empty;
}


function tampilkanUnggulan(items) {
  const daftar = items.filter((product) => product.unggulan);
  produkUnggulan.textContent = daftar.length
    ? `Produk unggulan: ${daftar.map((product) => product.nama).join(", ")}`
    : "Tidak ada produk unggulan pada tampilan ini.";
}

// ---------- Render ----------

function renderProducts(items, emptyMessage = "Belum ada produk pada data JSON.") {
  produkGrid.replaceChildren();
  tampilkanUnggulan(items);

  if (items.length === 0) {
    produkGrid.append(createEmptyState(emptyMessage));
    produkRingkasan.textContent = "0 produk ditemukan.";
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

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

// ---------- Ambil data: async/await + Fetch API ----------
async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");
    setFilterEnabled(false);
    

    const response = await fetch(DATA_URL);

    
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    products = validasiData(data);
    console.log(`Produk dimuat dari ${DATA_URL}:`, products.length);

    if (products.length === 0) {
      renderProducts(products);
      setStatus("empty", "Request berhasil, tetapi data produk kosong.");
      return;
    }

    setFilterEnabled(true);
    applyFilter(activeCategory);
  } catch (error) {
    products = [];
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "Data produk tidak tersedia.";
    produkUnggulan.textContent = "Produk unggulan tidak tersedia.";

    const pesan =
      error instanceof SyntaxError
        ? `Format JSON tidak valid (${error.message})`
        : error.message;
    setStatus("error", `Gagal memuat produk: ${pesan}`);
    console.error("loadProducts gagal:", error);
  }
}

// ---------- Event listener tombol filter ----------
function initFilter() {
  tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
      const tombolAktif = event.currentTarget;

      tombolFilter.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
      tombolAktif.classList.add("is-active");
      tombolAktif.setAttribute("aria-pressed", "true");

      applyFilter(tombolAktif.dataset.filter ?? "Semua");
    });
  });
}

// ---------- Inisialisasi ----------
if (catalogStatus && produkGrid && produkRingkasan && produkUnggulan) {
  initFilter();
  loadProducts();
} else {
  console.warn("Target DOM katalog tidak lengkap; js/catalog-api.js dihentikan.", {
    catalogStatus,
    produkGrid,
    produkRingkasan,
    produkUnggulan,
  });
}