/* Shared behaviour: smooth scroll, custom cursor, magnetic buttons, nav state, page curtain, word reveals. */
{
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  // ---- smooth scroll (Lenis) wired into GSAP's ticker so ScrollTrigger stays in sync
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    lenis.on("scroll", () => ST && ST.update());
    G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
  }
  window.AC = { lenis, reduced, fine };
  // in-page anchors scroll smoothly
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); lenis ? lenis.scrollTo(el, { offset: -88, duration: 1.4 }) : el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    history.replaceState(null, "", id);
  });

  // ---- nav glass after the first screenful
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---- custom cursor: a dot that sticks, a ring that follows with lag, labels on media
  if (fine && !reduced && G) {
    document.documentElement.classList.add("has-cursor");
    const ring = document.createElement("div"); ring.className = "cur"; ring.innerHTML = "<span></span>";
    const dot = document.createElement("div"); dot.className = "cur-dot";
    document.body.append(ring, dot);
    const rx = G.quickTo(ring, "x", { duration: .55, ease: "power3" }), ry = G.quickTo(ring, "y", { duration: .55, ease: "power3" });
    const dx = G.quickTo(dot, "x", { duration: .08 }), dy = G.quickTo(dot, "y", { duration: .08 });
    addEventListener("pointermove", e => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    addEventListener("pointerdown", () => ring.classList.add("down")); addEventListener("pointerup", () => ring.classList.remove("down"));
    document.addEventListener("pointerover", e => {
      const lab = e.target.closest("[data-cursor]"), hov = e.target.closest("a, button, [data-hover], summary, label, input");
      ring.classList.toggle("label", !!lab); ring.querySelector("span").textContent = lab ? lab.dataset.cursor : "";
      ring.classList.toggle("hover", !lab && !!hov);
    });
    document.addEventListener("pointerleave", () => G.to([ring, dot], { opacity: 0, duration: .2 }));
    document.addEventListener("pointerenter", () => G.to([ring, dot], { opacity: 1, duration: .2 }));
    // magnetic buttons
    document.querySelectorAll(".btn, [data-magnetic]").forEach(b => {
      const mx = G.quickTo(b, "x", { duration: .6, ease: "elastic.out(1,.45)" }), my = G.quickTo(b, "y", { duration: .6, ease: "elastic.out(1,.45)" });
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .28); my((e.clientY - r.top - r.height / 2) * .38); });
      b.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  }

  // ---- word reveals: [data-split] headings rise word by word when they enter
  window.splitWords = el => {
    const words = [];
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return; if (/^\s+$/.test(p)) { frag.append(" "); return; }
          const w = document.createElement("span"); w.className = "rv-w"; const i = document.createElement("span"); i.className = "rv-i"; i.textContent = p; w.append(i); frag.append(w); words.push(i);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el); return words;
  };
  if (G && ST && !reduced) {
    document.querySelectorAll("[data-split]").forEach(el => {
      const w = splitWords(el);
      G.from(w, { yPercent: 110, rotate: 4, duration: 1.1, ease: "expo.out", stagger: .045, scrollTrigger: { trigger: el, start: "top 85%" } });
    });
    document.querySelectorAll("[data-rise]").forEach(el => G.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", delay: +(el.dataset.rise || 0), scrollTrigger: { trigger: el, start: "top 88%" } }));
  }

  // ---- page curtain: lifts on arrival, drops on leaving for another page of the site
  const cur = document.querySelector(".curtain");
  if (cur && G && !reduced) {
    G.to(cur, { "--p": 1, duration: .35, ease: "power2.out" });
    G.to(cur, { yPercent: -100, duration: .9, ease: "expo.inOut", delay: .3, onComplete: () => cur.style.visibility = "hidden" });
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href]"); if (!a) return;
      const href = a.getAttribute("href");
      if (!/^[\w-]+\.html(#.*)?$/.test(href) || e.metaKey || e.ctrlKey || a.target) return;
      e.preventDefault(); cur.style.visibility = "visible";
      G.fromTo(cur, { yPercent: 100, "--p": 0 }, { yPercent: 0, duration: .7, ease: "expo.inOut", onComplete: () => location.href = href });
    });
  } else if (cur) cur.remove();
  addEventListener("pageshow", e => { if (e.persisted && cur) { cur.style.visibility = "hidden"; } });
}
