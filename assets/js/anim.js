/*
  Animasi Malik Store (GSAP + ScrollTrigger, file ada di assets/js/vendor).
  - Otomatis mati kalau pengunjung mengaktifkan "reduce motion".
  - Kalau GSAP gagal dimuat, semua konten tetap tampil normal.
*/
(function () {
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !root.classList.contains("js-anim")) {
    root.classList.remove("js-anim");
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- pemecah teks ---------- */
  function splitWords(el) {
    var inners = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var i = document.createElement("span"); i.className = "wi"; i.textContent = part;
            w.appendChild(i); frag.appendChild(w); inners.push(i);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
    return inners;
  }

  /* ---------- bar progres scroll ---------- */
  var bar = document.createElement("div");
  bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

  /* ---------- intro (hero beranda atau kepala halaman dalam) ---------- */
  var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  var h1 = $(".hero h1") || $(".page-head h1");
  if (h1) {
    var words = splitWords(h1);
    gsap.set(h1, { visibility: "visible" });
    tl.from(words, { yPercent: 115, rotation: 5, duration: 0.85, stagger: 0.07 }, 0.1);
  }
  var sub = $(".hero .sub") || $(".page-head p");
  if (sub) {
    gsap.set(sub, { visibility: "visible" });
    tl.from(sub, { opacity: 0, y: 18, duration: 0.7 }, 0.55);
  }

  var wm = $(".wordmark");
  var wmInner = null;
  if (wm) {
    var txt = wm.textContent;
    wm.textContent = "";
    wmInner = document.createElement("span"); wmInner.className = "wm-inner";
    wm.appendChild(wmInner);
    var chars = txt.split("").map(function (ch) {
      var s = document.createElement("span"); s.className = "ch";
      s.textContent = ch === " " ? "\u00a0" : ch; wmInner.appendChild(s); return s;
    });
    gsap.set(wm, { visibility: "visible" });
    tl.from(chars, { yPercent: 130, duration: 1, stagger: 0.05, ease: "back.out(1.5)" }, 0.35);
  }

  $$(".sticker").forEach(function (s, i) {
    gsap.set(s, { visibility: "visible" });
    tl.from(s, { scale: 0, rotation: i ? -140 : 140, duration: 0.9, ease: "back.out(1.8)", clearProps: "transform" }, 1 + i * 0.18);
    var inner = s.firstElementChild;
    if (inner) gsap.to(inner, { y: -8, duration: 1.7 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
  });

  var heroBtn = $(".ground .btn");
  if (heroBtn) {
    gsap.set(heroBtn, { visibility: "visible" });
    tl.from(heroBtn, { scale: 0.3, opacity: 0, duration: 0.9, ease: "elastic.out(1,.55)", clearProps: "transform,opacity" }, 1.3);
  }

  /* parallax ringan setelah intro selesai */
  tl.eventCallback("onComplete", function () {
    if (!$(".hero")) return;
    var trig = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".hero h1, .hero .sub", { y: -70, opacity: 0.2, ease: "none", scrollTrigger: trig });
    if (wmInner) gsap.to(wmInner, { yPercent: 16, ease: "none", scrollTrigger: trig });
  });

  /* ---------- judul seksi: kata naik satu per satu ---------- */
  $$(".section-head h2, .closing h2, .doc h2, .faq-group h2, .panel h2").forEach(function (h) {
    if (h.closest(".panel")) return;
    var ws = splitWords(h);
    gsap.from(ws, { yPercent: 115, rotation: 4, duration: 0.8, stagger: 0.06, ease: "power3.out",
      scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });

  /* ---------- reveal berkelompok ---------- */
  function batch(sel, y, rot) {
    var els = $$(sel);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: y, rotation: rot || 0 });
    ST.batch(els, {
      start: "top 92%", once: true,
      onEnter: function (b) {
        gsap.to(b, { opacity: 1, y: 0, rotation: 0, duration: 0.75, stagger: 0.1, ease: "power3.out",
          overwrite: true, clearProps: "transform,opacity" });
      }
    });
  }
  batch(".tile", 70, 2.5);
  batch(".pack", 60, 0);
  batch(".steps li", 50, 0);
  batch(".card", 60, 0);
  batch(".card .chip", 20, 0);
  batch(".services li", 30, 0);
  batch("details", 24, 0);
  batch(".closing .btn, .closing .sub, .closing .small", 24, 0);

  /* ---------- harga menghitung naik ---------- */
  $$(".pack-price").forEach(function (el) {
    var target = parseInt(el.textContent.replace(/\D/g, ""), 10);
    if (!target || !window.MS) return;
    var label = el.textContent;
    el.setAttribute("aria-label", label);
    el.textContent = window.MS.rupiah(0);
    var o = { v: 0 };
    ST.create({ trigger: el, start: "top 92%", once: true, onEnter: function () {
      gsap.to(o, { v: target, duration: 1.3, ease: "power2.out",
        onUpdate: function () { el.textContent = window.MS.rupiah(Math.round(o.v)); },
        onComplete: function () { el.textContent = label; } });
    } });
  });

  /* ---------- pita berjalan: makin kencang saat scroll cepat ---------- */
  var rib = $$(".ribbon-track");
  if (rib.length && rib[0].getAnimations) {
    var rate = 1, target = 1;
    ST.create({ onUpdate: function (self) {
      target = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 9);
    } });
    gsap.ticker.add(function () {
      target += (1 - target) * 0.05;
      rate += (target - rate) * 0.1;
      rib.forEach(function (t) {
        t.getAnimations().forEach(function (a) { a.playbackRate = rate; });
      });
    });
  }

  /* ---------- tilt petak mengikuti kursor (hanya mouse) ---------- */
  if (fine) {
    $$(".tile, .pack").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (px * 9).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-py * 9).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg");
      });
    });

    /* tombol besar sedikit tertarik ke kursor */
    $$(".btn-big").forEach(function (b) {
      var qx = gsap.quickTo(b, "x", { duration: 0.45, ease: "power3" });
      var qy = gsap.quickTo(b, "y", { duration: 0.45, ease: "power3" });
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        qx((e.clientX - r.left - r.width / 2) * 0.25);
        qy((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener("pointerleave", function () { qx(0); qy(0); });
    });
  }

  /* ---------- maskot penutup: muncul memantul lalu melambai ---------- */
  var jars = $$(".jars img");
  if (jars.length) {
    gsap.from(jars, { y: 90, opacity: 0, scale: 0.6, duration: 0.8, stagger: 0.09, ease: "back.out(2.2)",
      scrollTrigger: { trigger: ".jars", start: "top 95%", once: true },
      onComplete: function () {
        jars.forEach(function (j, i) {
          gsap.to(j, { y: -11, rotation: i % 2 ? 6 : -6, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.12 });
        });
      } });
  }

  /* ---------- halaman pesan: panel meluncur masuk + konfeti di akhir ---------- */
  function confetti() {
    var anchor = $(".check") || document.body;
    var r = anchor.getBoundingClientRect();
    var colors = ["#c8032f", "#e98a1b", "#278a3d", "#2561ae", "#fba9c6", "#561f6b"];
    var wrap = document.createElement("div");
    wrap.className = "confetti"; wrap.setAttribute("aria-hidden", "true");
    document.body.appendChild(wrap);
    for (var i = 0; i < 40; i++) {
      var d = document.createElement("i");
      d.style.left = (r.left + r.width / 2) + "px";
      d.style.top = (r.top + r.height / 2) + "px";
      d.style.background = colors[i % colors.length];
      d.style.borderRadius = i % 2 ? "50%" : "2px";
      wrap.appendChild(d);
      var a = Math.random() * Math.PI * 2, dist = 110 + Math.random() * 240;
      gsap.to(d, { x: Math.cos(a) * dist, y: Math.sin(a) * dist + 150, rotation: Math.random() * 600,
        opacity: 0, duration: 1.3 + Math.random() * 0.8, ease: "power2.out" });
    }
    setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 2500);
  }
  $$("[data-step]").forEach(function (p) {
    new MutationObserver(function () {
      if (p.hidden) return;
      gsap.fromTo(p, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity" });
      if (p.getAttribute("data-step") === "3") setTimeout(confetti, 650);
    }).observe(p, { attributes: true, attributeFilter: ["hidden"] });
  });

  /* pastikan posisi trigger benar setelah font dan gambar selesai dimuat */
  window.addEventListener("load", function () { ST.refresh(); });
})();
