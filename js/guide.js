/* Guide page: contents with scroll tracking, search, setup progress, copy buttons, screenshot zoom. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const secs = $$("#doc section");
  const KEY = "anticlip.guide.done";
  let done = {}; try { done = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}

  // contents, grouped
  const groups = {}; secs.forEach(s => (groups[s.dataset.group] ||= []).push(s));
  $("#tocnav").innerHTML = Object.entries(groups).map(([g, list]) => `<h5>${g}</h5>` + list.map(s => {
    const t = s.querySelector("h2").childNodes[0].textContent.trim();
    return `<a href="#${s.id}" data-id="${s.id}">${t}${s.hasAttribute("data-setup") ? '<span class="ok"></span>' : ""}</a>`;
  }).join("")).join("");
  const links = $$("#tocnav a");

  // setup progress (remembered in this browser only)
  const setup = secs.filter(s => s.hasAttribute("data-setup"));
  $("#ptotal").textContent = setup.length;
  const paint = () => {
    const n = setup.filter(s => done[s.id]).length;
    $("#pdone").textContent = n; $("#pbar").style.width = (n / setup.length * 100) + "%";
    links.forEach(a => a.classList.toggle("done", !!done[a.dataset.id]));
    $$("[data-done]").forEach(c => c.checked = !!done[c.dataset.done]);
  };
  $$("[data-done]").forEach(c => c.addEventListener("change", () => { done[c.dataset.done] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (_) {} paint(); }));
  paint();

  // which section is on screen
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.dataset.id === e.target.id)); }), { rootMargin: "-30% 0px -60% 0px" });
  secs.forEach(s => spy.observe(s));

  // search: hides sections that don't match and highlights the words that do
  const orig = new Map(secs.map(s => [s, s.innerHTML]));
  const q = $("#q");
  const run = () => {
    const v = q.value.trim().toLowerCase();
    let shown = 0;
    secs.forEach(s => {
      s.innerHTML = orig.get(s);
      const hit = !v || s.textContent.toLowerCase().includes(v);
      s.classList.toggle("hide", !hit); links.find(a => a.dataset.id === s.id)?.classList.toggle("hide", !hit);
      if (hit) shown++;
      if (hit && v.length > 1) {
        const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
        nodes.forEach(n => { const i = n.textContent.toLowerCase().indexOf(v); if (i < 0 || n.parentElement.closest("button,kbd")) return;
          const m = document.createElement("mark"), r = n.splitText(i); r.splitText(v.length); m.textContent = r.textContent; r.replaceWith(m); });
      }
    });
    $("#noresult").style.display = shown ? "none" : "block";
    bind(); paint();
  };
  let tmr; q.addEventListener("input", () => { clearTimeout(tmr); tmr = setTimeout(run, 120); });
  addEventListener("keydown", e => { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } if (e.key === "Escape" && document.activeElement === q) { q.value = ""; run(); q.blur(); } });

  // copy buttons + screenshot zoom (rebound after a search redraws sections)
  const zoom = $("#zoom"), zimg = $("#zoomimg");
  function bind() {
    $$("[data-copy]").forEach(b => b.onclick = async () => { const t = b.previousElementSibling.textContent.trim();
      try { await navigator.clipboard.writeText(t); b.textContent = "Copied"; b.classList.add("ok"); } catch (_) { b.textContent = "Select and copy"; const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); }
      setTimeout(() => { b.textContent = "Copy"; b.classList.remove("ok"); }, 1800); });
    $$("[data-zoom]").forEach(b => b.onclick = () => { const i = b.querySelector("img"); zimg.src = i.src; zimg.alt = i.alt; zoom.classList.add("open"); });
    $$("[data-done]").forEach(c => c.onchange = () => { done[c.dataset.done] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (_) {} paint(); });
  }
  bind();
  zoom.onclick = () => zoom.classList.remove("open");
  addEventListener("keydown", e => { if (e.key === "Escape") zoom.classList.remove("open"); });

  // sections ease in as you reach them
  if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    secs.forEach(s => gsap.from(s.querySelectorAll("h2, .intro, ol.steps > li, figure, .call, .path, .fixes details, ul.plain li, table"), { y: 26, opacity: 0, duration: .9, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: s, start: "top 82%" } }));
  }
  addEventListener("load", () => window.ScrollTrigger && ScrollTrigger.refresh());
})();
