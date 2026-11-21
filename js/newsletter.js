"use strict";

/*
 * P12 - Newsletter ringan: validasi email + simpan email terakhir di localStorage.
 * Dibungkus IIFE dan memakai key sendiri, sehingga tidak bentrok dengan js/form.js.
 */
(function () {
  const formNewsletter = document.querySelector("#form-newsletter");
  const inputEmail = document.querySelector("#email-newsletter");
  const errorEmail = document.querySelector("#email-newsletter-error");
  const statusNewsletter = document.querySelector("#status-newsletter");
  const tombolHapus = document.querySelector("#hapus-newsletter");

  if (!formNewsletter || !inputEmail || !errorEmail || !statusNewsletter) {
    return;
  }

  const NEWSLETTER_KEY = "ngopa-ngopi-newsletter";

  function setStatus(teks, sukses = false) {
    statusNewsletter.textContent = teks;
    statusNewsletter.classList.toggle("success", sukses);
  }

  function pesanEmail() {
    if (inputEmail.value.trim() === "") return "Email newsletter wajib diisi.";
    if (inputEmail.validity.typeMismatch) return "Format email belum benar, contoh: nama@email.com.";
    return "";
  }

  function validasiEmail() {
    inputEmail.setCustomValidity("");
    const pesan = pesanEmail();
    inputEmail.setCustomValidity(pesan);
    inputEmail.setAttribute("aria-invalid", pesan ? "true" : "false");
    errorEmail.textContent = pesan;
    return pesan === "";
  }

  function muatNewsletter() {
    try {
      const tersimpan = localStorage.getItem(NEWSLETTER_KEY);
      if (!tersimpan) return;

      const data = JSON.parse(tersimpan);
      if (!data || typeof data.email !== "string") {
        throw new Error("Bentuk data newsletter tidak valid.");
      }

      inputEmail.value = data.email;
      setStatus(`Email newsletter terakhir: ${data.email}`);
    } catch (error) {
      console.warn("Data newsletter tidak valid.", error);
      try {
        localStorage.removeItem(NEWSLETTER_KEY);
      } catch (errorHapus) {
        console.warn("Data rusak tidak bisa dihapus.", errorHapus);
      }
      setStatus("Data newsletter rusak sehingga dihapus.");
    }
  }

  formNewsletter.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiEmail() || !formNewsletter.checkValidity()) {
      setStatus("Periksa kembali email yang diisi.");
      inputEmail.reportValidity();
      inputEmail.focus();
      return;
    }

    const data = { email: inputEmail.value.trim(), updatedAt: new Date().toISOString() };

    try {
      localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(data));
      setStatus("Terima kasih! Email newsletter tersimpan di browser ini.", true);
    } catch (error) {
      console.warn("Email newsletter tidak bisa disimpan.", error);
      setStatus("Email newsletter tidak bisa disimpan di browser ini.");
    }
  });

  inputEmail.addEventListener("input", () => {
    if (inputEmail.getAttribute("aria-invalid") === "true") validasiEmail();
  });

  tombolHapus?.addEventListener("click", () => {
    try {
      localStorage.removeItem(NEWSLETTER_KEY);
    } catch (error) {
      console.warn("Email newsletter tidak bisa dihapus.", error);
    }
    inputEmail.value = "";
    inputEmail.setCustomValidity("");
    inputEmail.removeAttribute("aria-invalid");
    errorEmail.textContent = "";
    setStatus("Email newsletter tersimpan sudah dihapus.");
  });

  muatNewsletter();
})();