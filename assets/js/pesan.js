(function () {
  var S = window.SITE, MS = window.MS;

  /*
    Semua data pesanan hanya hidup di variabel `state` (memori halaman ini).
    Tidak ada fetch, localStorage, sessionStorage, cookie, atau pengiriman ke server.
    Muat ulang atau tutup halaman = data hilang.
  */
  var state = { step: 1, pkg: null, nama: "", topik: "", deadline: "", catatan: "", code: "", unique: 0, total: 0 };

  var $ = function (id) { return document.getElementById(id); };
  var panels = document.querySelectorAll("[data-step]");
  var inds = document.querySelectorAll("[data-step-ind]");

  /* ---------- kode pesanan acak (hanya tampil, tidak disimpan) ---------- */
  function makeCode() {
    var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "MS-";
    var buf = new Uint8Array(5);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < 5; i++) out += abc[buf[i] % abc.length];
    return out;
  }

  /*
    Kode unik 0..uniqueMax yang berputar kembali ke 0 setelah mencapai batas.
    Dihitung dari jam perangkat, jadi tidak perlu server atau penyimpanan apa pun.
    Dua pesanan bertabrakan hanya jika dibuat pada detik yang sama atau terpaut kelipatan satu putaran penuh.
  */
  function uniqueCode() {
    var max = S.uniqueMax || 200;
    var step = (S.uniqueStepSeconds || 20) * 1000;
    return Math.floor(Date.now() / step) % (max + 1);
  }

  function tgl(v) {
    if (!v) return "";
    return new Date(v + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  function pkgById(id) {
    for (var i = 0; i < S.packages.length; i++) if (S.packages[i].id === id) return S.packages[i];
    return null;
  }

  /* ---------- pilihan paket ---------- */
  var box = $("paketChoices");
  S.packages.forEach(function (p) {
    var label = document.createElement("label");
    label.className = "choice";
    var price = p.price === null ? "Tanya dulu lewat WhatsApp" : MS.rupiah(p.price);
    label.innerHTML = '<input type="radio" name="paket" value="' + p.id + '"><span>' + p.name + "<small>" + price + "</small></span>";
    box.appendChild(label);
  });

  var pre = new URLSearchParams(location.search).get("paket");
  if (pre && pkgById(pre)) {
    var r = document.querySelector('input[name="paket"][value="' + pre + '"]');
    if (r) { r.checked = true; state.pkg = pkgById(pre); }
  }

  /* deadline tidak boleh kemarin */
  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $("deadline").min = today.toISOString().slice(0, 10);

  /* ---------- ringkasan live ---------- */
  function renderSummary() {
    var p = state.pkg;
    $("sumPaket").textContent = p ? p.name : "Belum dipilih";
    var shown = p && p.price !== null && state.step >= 2 && state.total ? state.total : (p ? p.price : 0);
    $("sumTotal").textContent = p ? (p.price === null ? "Disepakati" : MS.rupiah(shown)) : "Rp0";
    var d = $("deadline").value;
    $("sumDeadline").textContent = d ? tgl(d) : "Belum diisi";
    $("btnLanjut").textContent = p && p.price === null ? "Tanya dulu lewat WhatsApp" : "Lanjut ke pembayaran";
  }
  box.addEventListener("change", function (e) {
    if (e.target.name === "paket") { state.pkg = pkgById(e.target.value); renderSummary(); }
  });
  $("deadline").addEventListener("change", renderSummary);
  renderSummary();

  /* ---------- pindah langkah ---------- */
  function go(n) {
    state.step = n;
    panels.forEach(function (p) { p.hidden = p.getAttribute("data-step") !== String(n); });
    inds.forEach(function (li) {
      var i = Number(li.getAttribute("data-step-ind"));
      li.classList.toggle("is-on", i === n);
      li.classList.toggle("is-past", i < n);
    });
    var h = document.querySelector('[data-step="' + n + '"] h2');
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- validasi langkah 1 ---------- */
  function show(name, bad) { document.querySelector('[data-err="' + name + '"]').hidden = !bad; }

  function detailMessage() {
    var p = state.pkg;
    var lines = [
      "Nama: " + state.nama,
      "Paket: " + p.name + (p.price === null ? "" : " (" + MS.rupiah(p.price) + ")"),
      "Mata kuliah/topik: " + state.topik,
      "Deadline: " + tgl(state.deadline)
    ];
    if (state.catatan) lines.push("Catatan: " + state.catatan);
    return lines;
  }

  $("formDetail").addEventListener("submit", function (e) {
    e.preventDefault();
    var nama = $("nama").value.trim(), topik = $("topik").value.trim(), dl = $("deadline").value;
    show("nama", !nama);
    show("paket", !state.pkg);
    show("topik", !topik);
    show("deadline", !dl);
    if (!nama || !state.pkg || !topik || !dl) {
      var first = document.querySelector(".err:not([hidden])");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    state.nama = nama; state.topik = topik; state.deadline = dl;
    state.catatan = $("catatan").value.trim();

    if (state.pkg.price === null) {
      // tugas kompleks: harga disepakati dulu, belum perlu bayar
      var msg = "Saya ingin memesan tugas yang kompleks atau tugas lain.\n\n" +
        detailMessage().join("\n") +
        "\n\nMohon info estimasi harga dan waktu pengerjaannya. Terima kasih.";
      window.open(MS.waLink(msg), "_blank", "noopener");
      return;
    }

    state.code = makeCode();
    state.unique = uniqueCode();
    state.total = state.pkg.price + state.unique;
    $("qrisImg").src = S.qris;
    $("merchant").textContent = S.merchantName;
    $("nominal").textContent = MS.rupiah(state.total);
    $("nominalAngka").textContent = String(state.total);
    $("nominalRinci").textContent = MS.rupiah(state.pkg.price) + " + kode unik " + MS.rupiah(state.unique);
    state.step = 2;
    renderSummary();
    go(2);
  });

  /* ---------- langkah 2 ---------- */
  $("btnKembali").addEventListener("click", function () { state.step = 1; renderSummary(); go(1); });

  $("chkBayar").addEventListener("change", function () {
    $("btnSudah").disabled = !this.checked;
  });

  $("btnSalin").addEventListener("click", function () {
    var btn = this, txt = String(state.total);
    function ok() { btn.textContent = "Tersalin"; setTimeout(function () { btn.textContent = "Salin nominal"; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok, ok);
    } else {
      var t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(t); ok();
    }
  });

  $("btnSudah").addEventListener("click", function () {
    var now = new Date().toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
    var rc = $("receipt");
    rc.textContent = "";
    function row(k, v, html) {
      var d = document.createElement("div"); d.className = "row";
      var a = document.createElement("span"); a.textContent = k;
      var b = document.createElement("b");
      if (html) b.appendChild(v); else b.textContent = v;
      d.appendChild(a); d.appendChild(b); rc.appendChild(d);
    }
    var badge = document.createElement("span");
    badge.className = "badge-wait"; badge.textContent = "Menunggu verifikasi";
    row("Kode pesanan", state.code);
    row("Nama", state.nama);
    row("Paket", state.pkg.name);
    row("Mata kuliah/topik", state.topik);
    row("Deadline", tgl(state.deadline));
    row("Harga paket", MS.rupiah(state.pkg.price));
    row("Kode unik", MS.rupiah(state.unique));
    row("Total dibayar", MS.rupiah(state.total));
    row("Dibuat", now);
    row("Status", badge, true);

    var msg = "Saya sudah memesan dan membayar lewat QRIS di Malik Store.\n\n" +
      "Kode pesanan: " + state.code + "\n" +
      detailMessage().join("\n") + "\n" +
      "Nominal dibayar: " + MS.rupiah(state.total) + " (" + MS.rupiah(state.pkg.price) + " + kode unik " + MS.rupiah(state.unique) + ")\n" +
      "Waktu pesan: " + now +
      "\n\nBukti pembayaran saya lampirkan di chat ini. Mohon dicek ya. Terima kasih.";
    $("btnWa").href = MS.waLink(msg);

    window.addEventListener("beforeunload", warn);
    go(3);
  });

  function warn(e) { e.preventDefault(); e.returnValue = ""; }

  /* ---------- langkah 3 ---------- */
  $("btnCetak").addEventListener("click", function () {
    window.removeEventListener("beforeunload", warn);
    window.print();
    window.addEventListener("beforeunload", warn);
  });
})();
