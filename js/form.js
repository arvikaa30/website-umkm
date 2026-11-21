"use strict";


(function () {
  // ---------- DOM selection  ----------
  const form = document.querySelector("#form-kontak");
  const preview = document.querySelector("#preview-form");
  const formFeedback = document.querySelector("#form-feedback");

  if (!form || !preview || !formFeedback) {
    console.warn("Elemen form kontak tidak lengkap; js/form.js dihentikan.");
    return;
  }

  const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"]
    .map((id) => document.querySelector(`#${id}`))
    .filter(Boolean);
  const topikInputs = Array.from(document.querySelectorAll('input[name="topik"]'));
  const topikError = document.querySelector("#topik-error");

  const paketSelect = document.querySelector("#paket");
  const channelInputs = Array.from(document.querySelectorAll("[data-channel]"));
  const tombolSimpan = document.querySelector("#simpan-preferensi");
  const tombolHapus = document.querySelector("#hapus-preferensi");
  const statusPreferensi = document.querySelector("#status-preferensi");

  console.log("Field form ditemukan:", fields);

  const PREVIEW_AWAL = "Data form akan muncul setelah form valid dan tombol dikirim.";
  const STORAGE_KEY = "ngopa-ngopi-preferensi-kontak";

  const paketLabels = {
    rumahan: "Paket rumahan",
    kantor: "Paket kantor",
    reseller: "Paket reseller",
    reservasi: "Reservasi tempat/acara",
  };

  const topikLabels = {
    produk: "Informasi produk",
    pesanan: "Status pesanan",
    "kerja-sama": "Kerja sama",
    "kritik-saran": "Kritik & saran",
  };

  const waktuLabels = {
    pagi: "Pagi (08.00–11.00)",
    siang: "Siang (11.00–15.00)",
    sore: "Sore (15.00–18.00)",
  };

  
  const pesanKosong = {
    nama: "Nama wajib diisi.",
    email: "Email wajib diisi.",
    paket: "Pilih paket yang diminati.",
    pesan: "Pesan wajib diisi.",
    setuju: "Konfirmasi persetujuan wajib dicentang.",
  };

  const namaField = {
    nama: "Nama",
    pesan: "Pesan",
  };

  // ---------- Helper pesan error ----------
  function getFieldError(field) {
    const validity = field.validity;
    const adalahTeks = ["text", "email", "tel", "textarea"].includes(field.type);

    
    if (field.required && adalahTeks && field.value.trim() === "") {
      return pesanKosong[field.id] ?? "Bagian ini wajib diisi.";
    }
    if (validity.valueMissing) return pesanKosong[field.id] ?? "Bagian ini wajib diisi.";

    if (validity.typeMismatch) {
      return field.type === "email"
        ? "Format email belum benar, contoh: nama@email.com."
        : "Format data belum sesuai.";
    }

    
    if (validity.tooShort || (field.minLength > 0 && field.value.length > 0 && field.value.length < field.minLength)) {
      return `${namaField[field.id] ?? "Isian"} minimal ${field.minLength} karakter (sekarang ${field.value.length}).`;
    }

    if (validity.patternMismatch) {
      return field.id === "telepon"
        ? "Format nomor belum sesuai. Awali 08 lalu 8–11 angka, contoh: 081234567890."
        : "Format belum sesuai contoh yang diminta.";
    }

    return "";
  }

  function tampilkanError(field, pesan) {
    const error = document.querySelector(`#${field.id}-error`);
    field.setCustomValidity(pesan); // pesan kosong = valid
    field.setAttribute("aria-invalid", pesan ? "true" : "false");

    if (error) {
      error.textContent = pesan;
    }
  }

  function validasiField(field) {
    field.setCustomValidity(""); 
    const pesan = getFieldError(field);
    tampilkanError(field, pesan);
    return pesan === "";
  }

  
  function validasiTopik() {
    const adaTerpilih = topikInputs.some((input) => input.checked);
    const pesan = adaTerpilih ? "" : "Pilih salah satu topik pertanyaan.";

    topikInputs.forEach((input) => {
      input.setCustomValidity("");
      input.setAttribute("aria-invalid", pesan ? "true" : "false");
    });
    if (pesan && topikInputs[0]) topikInputs[0].setCustomValidity(pesan);
    if (topikError) topikError.textContent = pesan;

    return adaTerpilih;
  }

  function bersihkanError() {
    fields.forEach((field) => {
      field.setCustomValidity("");
      field.removeAttribute("aria-invalid");
      const error = document.querySelector(`#${field.id}-error`);
      if (error) error.textContent = "";
    });
    topikInputs.forEach((input) => {
      input.setCustomValidity("");
      input.removeAttribute("aria-invalid");
    });
    if (topikError) topikError.textContent = "";
  }

  function setFeedback(teks, sukses = false) {
    formFeedback.textContent = teks;
    formFeedback.classList.toggle("success", sukses);
  }

  // ---------- Preview (hanya untuk data valid) ----------
  function tampilkanPreview() {
    const data = new FormData(form);
    const telepon = data.get("telepon")?.toString().trim() || "-";

    preview.textContent = [
      `Nama: ${data.get("nama").toString().trim()}`,
      `Email: ${data.get("email").toString().trim()}`,
      `Telepon: ${telepon}`,
      `Paket: ${paketLabels[data.get("paket")] ?? "-"}`,
      `Topik: ${topikLabels[data.get("topik")] ?? "-"}`,
      `Waktu kontak: ${waktuLabels[data.get("waktu")] ?? "-"}`,
      `Pesan: ${data.get("pesan").toString().trim()}`,
    ].join("\n");

    setFeedback("Form valid. Preview berhasil dibuat.", true);
  }

  // ---------- Submit: validasi + focus management ----------
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Jalankan semua validasi (tanpa berhenti di error pertama) agar semua pesan muncul sekaligus.
    const hasilField = fields.map((field) => validasiField(field));
    const topikValid = validasiTopik();
    const semuaValid = hasilField.every(Boolean) && topikValid;

    if (!semuaValid || !form.checkValidity()) {
      preview.textContent = PREVIEW_AWAL;
      setFeedback("Periksa kembali bagian yang ditandai.");

      form.reportValidity();

      
      const pertamaInvalid = form.querySelector("input:invalid, select:invalid, textarea:invalid");
      pertamaInvalid?.focus();
      return;
    }

    tampilkanPreview();

    
    form.reset();
    bersihkanError();
    muatPreferensi({ senyap: true });
  });

  // ---------- Umpan balik saat mengetik (tidak memindahkan fokus) ----------
  fields.forEach((field) => {
    const event = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "input";

    
    field.addEventListener(event, () => {
      if (field.getAttribute("aria-invalid") === "true") validasiField(field);
    });

   
    field.addEventListener("blur", () => {
      if (field.value.trim() !== "" && field.type !== "checkbox") validasiField(field);
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", validasiTopik);
  });

  // ---------- localStorage + JSON ----------
  function setStatusPreferensi(teks) {
    if (statusPreferensi) statusPreferensi.textContent = teks;
  }

  function simpanPreferensi() {
    const data = new FormData(form);
    const preferensi = {
      paket: data.get("paket") || "",
      topik: data.get("topik") || "",
      channel: channelInputs.filter((input) => input.checked).map((input) => input.value),
      updatedAt: new Date().toISOString(),
    };

    if (!preferensi.paket && !preferensi.topik && preferensi.channel.length === 0) {
      setStatusPreferensi("Belum ada pilihan untuk disimpan. Pilih paket, topik, atau channel dulu.");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
      setStatusPreferensi("Preferensi tersimpan di browser ini.");
      console.log("Preferensi disimpan:", preferensi);
    } catch (error) {
      console.warn("Preferensi tidak bisa disimpan.", error);
      setStatusPreferensi("Preferensi tidak bisa disimpan di browser ini.");
    }
  }

  function muatPreferensi({ senyap = false } = {}) {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);

      if (!tersimpan) {
        if (!senyap) setStatusPreferensi("Belum ada preferensi tersimpan.");
        return;
      }

      const preferensi = JSON.parse(tersimpan);
      if (!preferensi || typeof preferensi !== "object" || Array.isArray(preferensi)) {
        throw new Error("Bentuk data preferensi tidak valid.");
      }

      // Terapkan nilai hanya jika opsinya memang ada di form (data lama bisa tidak cocok).
      if (paketSelect && Array.from(paketSelect.options).some((opt) => opt.value === preferensi.paket)) {
        paketSelect.value = preferensi.paket;
      }

      const topik = topikInputs.find((input) => input.value === preferensi.topik);
      if (topik) topik.checked = true;

      const channel = Array.isArray(preferensi.channel) ? preferensi.channel : [];
      channelInputs.forEach((input) => {
        input.checked = channel.includes(input.value);
      });

      setStatusPreferensi("Preferensi dimuat dari penyimpanan browser.");
      console.log("Preferensi dimuat:", preferensi);
    } catch (error) {
      console.warn("Preferensi tidak valid.", error);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (errorHapus) {
        console.warn("Data rusak tidak bisa dihapus.", errorHapus);
      }
      setStatusPreferensi("Data preferensi rusak sehingga dihapus. Silakan simpan ulang.");
    }
  }

  function hapusPreferensi() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Preferensi tidak bisa dihapus.", error);
    }

    
    if (paketSelect) paketSelect.value = "";
    topikInputs.forEach((input) => {
      input.checked = false;
    });
    channelInputs.forEach((input) => {
      input.checked = false;
    });
    bersihkanError();

    setStatusPreferensi("Preferensi dihapus. Belum ada preferensi tersimpan.");
  }

  tombolSimpan?.addEventListener("click", simpanPreferensi);
  tombolHapus?.addEventListener("click", hapusPreferensi);

  
  muatPreferensi();
})();