"use strict";

console.log("P09 JavaScript aktif");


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

// Bantu debugging: tampilkan data dalam bentuk tabel di Console.
console.table(produkUmkm);

// ---------- Formatter rupiah ----------
const formatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

console.log(formatRupiah.format(produkUmkm[0].harga));

// ---------- Conditional 1: status stok (if) ----------
function statusStok(stok) {
  if (stok === 0) {
    return { label: "Habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

// ---------- Conditional 2: label kategori (switch) ----------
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

// ---------- Render ke DOM ----------
function renderProduk() {
  const grid = document.querySelector("#produk-dinamis");
  const ringkasan = document.querySelector("#produk-ringkasan");

  if (!grid || !ringkasan) {
    return;
  }

  let jumlahTersedia = 0;
  let markup = "";

  for (const produk of produkUmkm) {
    const status = statusStok(produk.stok);
    const kategori = labelKategori(produk.kategori);
    const labelAksi = produk.stok > 0 ? "Siap dipesan" : "Hubungi admin";
    // Conditional 3: badge unggulan hanya muncul jika unggulan === true.
    const badgeUnggulan = produk.unggulan
      ? '<span class="featured-badge">Produk unggulan</span>'
      : "";

    if (produk.stok > 0) {
      jumlahTersedia = jumlahTersedia + 1;
    }

    markup = markup + `
      <article class="js-product-card">
        ${badgeUnggulan}
        <h3>${produk.nama}</h3>
        <p class="js-product-category">${produk.kategori} &middot; ${kategori}</p>
        <p>${produk.deskripsi}</p>
        <p class="price">${formatRupiah.format(produk.harga)}</p>
        <span class="stock-badge ${status.className}">${status.label}</span>
        <p class="js-product-action">${labelAksi}</p>
      </article>
    `;
  }

  grid.innerHTML = markup;
  ringkasan.textContent = `${jumlahTersedia} produk tersedia dari ${produkUmkm.length} data.`;
}

document.addEventListener("DOMContentLoaded", renderProduk);