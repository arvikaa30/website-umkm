"use strict";

console.log("P11 JavaScript aktif");

// ---------- Data produk Ngopa Ngopi ----------
const produkUmkm = [
  {
    nama: "Kopi Tubruk Signature",
    kategori: "Klasik",
    harga: 18000,
    stok: 24,
    unggulan: true,
    deskripsi: "Diseduh kasar ala tradisional, pekat, dan pahitnya tegas.",
  },
  {
    nama: "Cold Brew Aren",
    kategori: "Fresh",
    harga: 22000,
    stok: 4,
    unggulan: true,
    deskripsi: "Diseduh dingin semalaman, halus di lidah, manis gula aren.",
  },
  {
    nama: "Es Kopi Susu Gula Aren",
    kategori: "Creamy",
    harga: 20000,
    stok: 15,
    unggulan: false,
    deskripsi: "Kopi robusta, susu creamy, dan gula aren yang legit.",
  },
  {
    nama: "Caramel Macchiato",
    kategori: "Creamy",
    harga: 23000,
    stok: 9,
    unggulan: false,
    deskripsi: "Espresso lembut berlapis susu creamy dan saus karamel.",
  },
  {
    nama: "Matcha Espresso",
    kategori: "Matcha",
    harga: 24000,
    stok: 0,
    unggulan: false,
    deskripsi: "Matcha premium dan double shot espresso, pahit-manis seimbang.",
  },
  {
    nama: "Hazelnut Latte",
    kategori: "Creamy",
    harga: 21000,
    stok: 12,
    unggulan: false,
    deskripsi: "Espresso dengan susu creamy dan sentuhan sirup hazelnut yang harum.",
  },
  {
    nama: "Raspberry Danish Latte",
    kategori: "Creamy",
    harga: 26000,
    stok: 3,
    unggulan: true,
    deskripsi: "Espresso, susu creamy, dan saus raspberry bertingkat.",
  },
];

// ---------- Function 1: formatRupiah (P10) ----------
function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

// ---------- Function 2: statusStok (P10) ----------
function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

// ---------- Function 3: labelKategori (P10) ----------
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

// ---------- P11: DOM selection ----------


const produkGrid = document.querySelector("#produk-grid");
const produkStatus = document.querySelector("#produk-status");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

// ---------- Function 4: buatElemenProduk ----------

function buatElemenProduk(produk) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  if (produk.unggulan) {
    const badge = document.createElement("span");
    badge.classList.add("featured-badge");
    badge.textContent = "Produk unggulan";
    card.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = produk.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = `${produk.kategori} · ${labelKategori(produk.kategori)}`;

  const description = document.createElement("p");
  description.textContent = produk.deskripsi;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.harga);

  const stock = document.createElement("span");
  const status = statusStok(produk.stok);
  stock.classList.add("stock-badge");
  if (status.className) {
    stock.classList.add(status.className);
  }
  stock.textContent = status.label;

  
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");
  removeButton.setAttribute("aria-label", `Sembunyikan kartu ${produk.nama}`);

  removeButton.addEventListener("click", () => {
    card.remove();
    if (produkStatus) {
      produkStatus.textContent =
        "Satu kartu disembunyikan dari tampilan sementara.";
    }
    console.log("Kartu disembunyikan:", produk.nama, "| data array tetap:", produkUmkm.length);
  });

  card.append(title, category, description, price, stock, removeButton);
  return card;
}

// ---------- Function 5: buatEmptyState ----------
function buatEmptyState(kategori) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = `Belum ada produk pada kategori ${kategori}.`;
  return empty;
}

// ---------- Function 6: renderProduk ----------
function renderProduk(kategoriAktif = "Semua") {
  
  if (!produkGrid || !produkStatus) {
    console.warn("Target render produk tidak ditemukan.");
    return;
  }

  console.log("Render kategori:", kategoriAktif);

  const produkTampil =
    kategoriAktif === "Semua"
      ? produkUmkm
      : produkUmkm.filter((produk) => produk.kategori === kategoriAktif);

  console.table(produkTampil);

  
  tampilkanUnggulan(produkTampil);

  
  produkGrid.replaceChildren();

  if (produkTampil.length === 0) {
    produkGrid.append(buatEmptyState(kategoriAktif));
    produkStatus.textContent = "0 produk ditemukan.";
    return;
  }

  produkTampil.forEach((produk) => {
    produkGrid.append(buatElemenProduk(produk));
  });

  produkStatus.textContent = `${produkTampil.length} produk ditampilkan.`;
}

// ---------- Ringkasan produk unggulan (P10, kini mengikuti filter) ----------

function tampilkanUnggulan(produkTampil) {
  if (!produkUnggulan) {
    return;
  }

  const daftarUnggulan = produkTampil.filter((produk) => produk.unggulan);
  produkUnggulan.textContent = daftarUnggulan.length
    ? `Produk unggulan: ${daftarUnggulan.map((produk) => produk.nama).join(", ")}`
    : "Tidak ada produk unggulan.";
}

// ---------- Event listener + classList pada tombol filter ----------
tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    const tombolAktif = event.currentTarget;
    const kategori = tombolAktif.dataset.filter;

    // Hanya satu tombol yang boleh aktif.
    tombolFilter.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-pressed", "false");
    });
    tombolAktif.classList.add("is-active");
    tombolAktif.setAttribute("aria-pressed", "true");

    renderProduk(kategori);
  });
});

// ---------- Render awal ----------

if (produkGrid) {
  renderProduk();
}