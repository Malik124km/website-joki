/*
  Verifikasi status pembayaran tanpa server.
  Link dari admin berbentuk: status.html#<payload>.<tanda-tangan>
  - payload  = "KODE|NOMINAL|PAKET|TANGGAL" (base64url)
  - tanda tangan dibuat admin dengan kunci privat (tersimpan hanya di perangkat admin)
  - halaman ini memeriksanya dengan kunci publik di config.js (SITE.publicKey)
  Bagian setelah # tidak pernah dikirim ke server hosting.
*/
(function () {
  var S = window.SITE, MS = window.MS;
  var box = document.getElementById("statusBox");
  if (!box) return;

  function b64uToBytes(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function tgl(v) {
    var d = new Date(v + "T00:00:00");
    return isNaN(d) ? v : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  function paketNama(id) {
    for (var i = 0; i < S.packages.length; i++) if (S.packages[i].id === id) return S.packages[i].name;
    return id;
  }

  function notice(title, text, tone) {
    box.textContent = "";
    var top = el("div", "done-top");
    var mark = el("div", "check");
    mark.setAttribute("aria-hidden", "true");
    if (tone) mark.style.background = tone;
    mark.innerHTML = tone
      ? '<svg viewBox="0 0 24 24" style="stroke-dashoffset:0"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : "";
    var txt = el("div");
    var h = el("h2", "", title); h.setAttribute("tabindex", "-1");
    var p = el("p", "sub", text); p.style.margin = "0";
    txt.appendChild(h); txt.appendChild(p);
    top.appendChild(mark); top.appendChild(txt);
    box.appendChild(top);
  }

  function ok(f) {
    box.textContent = "";
    var top = el("div", "done-top");
    var mark = el("div", "check");
    mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var txt = el("div");
    var h = el("h2", "", "pembayaran terverifikasi."); h.setAttribute("tabindex", "-1");
    var p = el("p", "sub", "Tanda tangan digital Malik Store valid. Pengerjaan pesananmu dapat dimulai."); p.style.margin = "0";
    txt.appendChild(h); txt.appendChild(p);
    top.appendChild(mark); top.appendChild(txt);
    box.appendChild(top);

    var rc = el("div", "receipt");
    function row(k, v, node) {
      var d = el("div", "row"), a = el("span", "", k), b = el("b");
      if (node) b.appendChild(node); else b.textContent = v;
      d.appendChild(a); d.appendChild(b); rc.appendChild(d);
    }
    var badge = el("span", "badge-wait", "Terverifikasi");
    badge.style.background = "#9fe0b0";
    row("Kode pesanan", f.kode);
    row("Paket", paketNama(f.paket));
    row("Total dibayar", MS.rupiah(f.nominal));
    row("Diverifikasi pada", tgl(f.tanggal));
    row("Status", "", badge);
    box.appendChild(rc);

    var small = el("p", "mono", "Diterbitkan oleh " + S.brand + ". Keaslian status ini diperiksa dari tanda tangan digital, bukan dari tampilan halaman.");
    small.style.cssText = "color:var(--muted);margin-bottom:1.2rem";
    box.appendChild(small);

    var actions = el("div", "actions");
    var print = el("button", "btn btn-jam", "cetak atau simpan pdf");
    print.type = "button";
    print.addEventListener("click", function () { window.print(); });
    var wa = el("a", "btn btn-line", "kirim kabar ke whatsapp");
    wa.href = MS.waLink("Saya sudah membuka link status pembayaran untuk pesanan " + f.kode + ". Terima kasih.");
    wa.target = "_blank"; wa.rel = "noopener";
    actions.appendChild(print); actions.appendChild(wa);
    box.appendChild(actions);
  }

  async function verify() {
    var token = "";
    try { token = decodeURIComponent(location.hash.slice(1)); } catch (e) { token = ""; }
    if (!token) {
      notice("belum ada link status.",
        "Halaman ini dibuka lewat link yang dikirim admin di WhatsApp setelah pembayaranmu dicek. Belum menerimanya? Kirim bukti pembayaranmu dulu.");
      return;
    }
    if (!S.publicKey) {
      notice("verifikasi belum aktif.", "Kunci verifikasi belum dipasang di website ini. Hubungi admin lewat WhatsApp.", "#e98a1b");
      return;
    }
    if (!(window.crypto && window.crypto.subtle)) {
      notice("browser tidak didukung.", "Buka link ini lewat browser terbaru dan alamat https, atau tanyakan statusnya lewat WhatsApp.", "#e98a1b");
      return;
    }
    var parts = token.split(".");
    if (parts.length !== 2) {
      notice("link tidak lengkap.", "Link statusnya terpotong atau salah salin. Minta admin mengirim ulang.", "#c8032f");
      return;
    }
    var payloadBytes, sig;
    try { payloadBytes = b64uToBytes(parts[0]); sig = b64uToBytes(parts[1]); }
    catch (e) { notice("link tidak lengkap.", "Link statusnya terpotong atau salah salin. Minta admin mengirim ulang.", "#c8032f"); return; }

    try {
      var key = await window.crypto.subtle.importKey("jwk", S.publicKey, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      var valid = await window.crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, sig, payloadBytes);
      if (!valid) {
        notice("status tidak valid.", "Tanda tangan digitalnya tidak cocok. Jangan percaya link ini dan hubungi admin lewat WhatsApp.", "#c8032f");
        return;
      }
      var f = new TextDecoder().decode(payloadBytes).split("|");
      if (f.length !== 4 || !/^MS-[A-Z2-9]{5}$/.test(f[0]) || !/^\d+$/.test(f[1])) {
        notice("data tidak dikenali.", "Isi link tidak sesuai format. Hubungi admin lewat WhatsApp.", "#c8032f");
        return;
      }
      ok({ kode: f[0], nominal: parseInt(f[1], 10), paket: f[2], tanggal: f[3] });
    } catch (e) {
      notice("status tidak valid.", "Link tidak bisa diperiksa. Hubungi admin lewat WhatsApp.", "#c8032f");
    }
  }

  window.addEventListener("hashchange", verify);
  verify();
})();
