"use strict";

console.log("P10 JavaScript aktif");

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
    nama: "Raspberry Danish Latte",
    kategori: "Creamy",
    harga: 26000,
    stok: 3,
    unggulan: true,
    deskripsi: "Espresso, susu creamy, dan saus raspberry bertingkat.",
  },
];

// ---------- Function 1: formatRupiah ----------
function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

// ---------- Function 2: statusStok ----------
function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

// ---------- Function 3: labelKategori ----------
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

// ---------- Function 4: buatKartuProduk ----------
function buatKartuProduk(produk) {
  const status = statusStok(produk.stok);
  const badgeUnggulan = produk.unggulan
    ? '<span class="featured-badge">Produk unggulan</span>'
    : "";

  return `
    <article class="js-product-card">
      ${badgeUnggulan}
      <h3>${produk.nama}</h3>
      <p class="category-note">${produk.kategori} &middot; ${labelKategori(produk.kategori)}</p>
      <p>${produk.deskripsi}</p>
      <p class="price">${formatRupiah(produk.harga)}</p>
      <span class="stock-badge ${status.className}">${status.label}</span>
    </article>
  `;
}

// ---------- Function 5: renderProduk ----------
function renderProduk() {
  const grid = document.querySelector("#produk-dinamis");
  const ringkasan = document.querySelector("#produk-ringkasan");
  const unggulan = document.querySelector("#produk-unggulan");

  if (!grid) {
    return;
  }

  if (!ringkasan || !unggulan) {
    console.warn("Target render produk belum lengkap.");
    return;
  }

  produkUmkm.forEach((produk) => {
    console.log("Debug produk:", produk.nama, "stok:", produk.stok);
  });
  console.table(produkUmkm);

  const produkTersedia = produkUmkm.filter((produk) => produk.stok > 0);
  const produkUnggulan = produkUmkm.find((produk) => produk.unggulan === true);
  const markupProduk = produkTersedia.map(buatKartuProduk).join("");

  console.log("Produk tersedia:", produkTersedia.length);

  grid.innerHTML = markupProduk;
  ringkasan.textContent = `${produkTersedia.length} produk tersedia dari ${produkUmkm.length} data.`;
 
  unggulan.textContent = produkUnggulan
    ? `Produk unggulan: ${produkUnggulan.nama}`
    : "Belum ada produk unggulan.";
}

document.addEventListener("DOMContentLoaded", renderProduk);