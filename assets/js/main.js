(function () {
  var S = window.SITE;

  function rupiah(n) { return "Rp" + new Intl.NumberFormat("id-ID").format(n); }

  // Semua pesan WhatsApp WAJIB diawali salam. Fungsi ini satu-satunya pintu keluarnya.
  function waLink(body) {
    var text = S.salam + ".\n\n" + body;
    return "https://wa.me/" + S.waNumber + "?text=" + encodeURIComponent(text);
  }
  window.MS = { rupiah: rupiah, waLink: waLink };

  // banner peringatan hanya muncul jika nomor WA belum diganti
  if (S.waNumber === "6280000000000") {
    var bar = document.createElement("div");
    bar.className = "draft-bar";
    bar.textContent = "Mode draft: nomor WhatsApp belum diisi. Ubah waNumber di assets/js/config.js.";
    document.body.insertBefore(bar, document.body.firstChild);
  }

  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.href = waLink(el.getAttribute("data-wa"));
    el.target = "_blank";
    el.rel = "noopener";
  });

  /* paket harga dari config */
  document.querySelectorAll("[data-packages]").forEach(function (box) {
    S.packages.forEach(function (p) {
      var card = document.createElement("article");
      card.className = "pack" + (p.price === null ? " pack-custom" : "");
      var price = p.price === null ? "Tanya dulu" : rupiah(p.price);
      var items = p.points.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      var cta = p.price === null
        ? '<a class="btn" target="_blank" rel="noopener" href="' +
          waLink("Saya ingin bertanya soal tugas yang lebih kompleks atau tugas lain. Boleh saya ceritakan detailnya?") +
          '">tanya lewat whatsapp</a>'
        : '<a class="btn" href="pesan.html?paket=' + p.id + '">pilih paket ' + p.name + "</a>";
      card.innerHTML = "<h3>" + p.name + "</h3>" +
        '<p class="pack-price">' + price + "</p>" +
        '<p class="pack-desc">' + p.desc + "</p>" +
        "<ul>" + items + "</ul>" + cta;
      box.appendChild(card);
    });
  });

  /* petak layanan di beranda (item terakhir menuju WhatsApp) */
  document.querySelectorAll("[data-tiles]").forEach(function (box) {
    S.services.forEach(function (s, i) {
      var a = document.createElement("a");
      a.className = "tile";
      if (i === S.services.length - 1) {
        a.href = waLink("Saya ingin bertanya soal tugas selain yang ada di daftar.");
        a.target = "_blank"; a.rel = "noopener";
      } else {
        a.href = "pesan.html";
      }
      a.innerHTML = "<h3>" + s.title + "</h3><p>" + s.text + "</p>";
      box.appendChild(a);
    });
  });

  /* menu mobile */
  var toggle = document.querySelector(".nav-toggle"), nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
