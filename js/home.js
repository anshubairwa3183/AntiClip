/* Landing page: content data, the pinned hero cut, the scroll-played film, the horizontal pipeline and small interactions. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const G = window.gsap, ST = window.ScrollTrigger, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = {
    watch: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    detect: '<path d="M3 17l5-6 4 4 8-10"/><path d="M15 5h5v5"/>',
    cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    cap: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h10"/>',
    up: '<path d="M12 16V4m0 0-5 5m5-5 5 5M4 20h16"/>',
  };
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

  // ---------- pipeline panels ----------
  const PANELS = [
    { k: "Watch", i: ic.watch, h: "Five streams per tab, recorded as they happen.", p: "Paste links or @channels. AntiClip keeps a rolling buffer of each stream and reads its chat live, so a moment is never gone before it’s clipped.",
      li: ["Up to 5 live streams in every tab", "An 8-minute rolling buffer per stream", "Watchlist starts channels when they go live"], img: "img/hd_live.jpg", px: "-24%", py: "-46%" },
    { k: "Detect", i: ic.detect, h: "It knows a moment when chat does.", p: "AntiClip learns how fast each chat normally moves, then watches for spikes: messages per second, different chatters, laughs, “clip it” and emotes.",
      li: ["Sensitivity you set per stream", "Hype words and emojis you can edit", "Cooldowns so one moment makes one clip"], img: "img/set_detect.jpg", px: "-58%", py: "-14%" },
    { k: "Cut", i: ic.cut, h: "Vertical, with the facecam where it belongs.", p: "Every clip is cut around the peak and laid out for 9:16. Blur fit, centre crop, facecam split or your own crop from the layout editor.",
      li: ["Drag boxes over the facecam and game", "Save layouts per streamer", "Clip length from a single slider"], img: "img/cut_frame.jpg", px: "-82%", py: "-8%", w: "175%" },
    { k: "Caption", i: ic.cap, h: "Captions, hooks and the little extras.", p: "Speech becomes word-by-word captions. A hook title opens the clip, the peak gets a zoom punch and the loudness is set for Shorts.",
      li: ["Five caption presets, or your own style", "Real chat messages on screen", "Loudness normalised to -14 LUFS"], img: "img/hd_settings_captions.jpg", px: "-78%", py: "-16%" },
    { k: "Upload", i: ic.up, h: "Straight to Shorts. Or to you first.", p: "Titles, descriptions and tags are written from the clip and the stream. Upload everything, approve each Short, or just keep the files.",
      li: ["Auto-upload, review first, or save only", "Title and description templates", "A daily upload limit you choose"], img: "img/set_upload.jpg", px: "-44%", py: "-12%" },
  ];
  $("#track").innerHTML = PANELS.map(x => `<article class="panel"><div class="txt"><span class="k">${svg(x.i)}${esc(x.k)}</span><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p><ul>${x.li.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>
    <div class="pic" data-cursor="Drag"><img src="${x.img}" alt="AntiClip ${esc(x.k)} screen" loading="lazy" style="--px:${x.px};--py:${x.py}${x.w ? `;width:${x.w}` : ""}"></div></article>`).join("");

  // ---------- FAQ ----------
  const FAQ = [
    ["Do I need a graphics card?", "No. Without an NVIDIA card AntiClip encodes and writes captions on the CPU, so each clip takes a few minutes instead of seconds. With one, it uses the GPU automatically."],
    ["What can it clip?", "YouTube live streams while they’re live, finished YouTube videos and past streams, and video files from your PC."],
    ["Will it post to my channel without asking?", "Only if you want it to. In Settings → Titles & upload choose Auto-upload every clip, Review first, or Don’t upload, just save."],
    ["YouTube says “Sign in to confirm you’re not a bot”.", "Let AntiClip use your browser’s YouTube cookies in Settings → YouTube access. The guide walks through it, including the cookies.txt option."],
    ["Is it free?", "Yes. AntiClip is a free download for Windows."],
    ["Is there an iPhone or Android app?", "Not yet. AntiClip is coming soon to iOS and Android. For now it runs on Windows 10 and 11."],
  ];
  $("#faqlist").innerHTML = FAQ.map(([q, a]) => `<details data-rise><summary>${esc(q)}</summary><p class="a">${esc(a)}</p></details>`).join("");

  // ---------- tabs demo ----------
  const TABS = [
    { n: "Gaming", h: "@nova.clips", c: "#8B5CF6", streams: [["Nova", "Ranked grind · Valorant", 1], ["Kairo", "Horror marathon", 0], ["Mellow", "Speedrun practice", 1]] },
    { n: "Podcasts", h: "@talkshow.cuts", c: "#3B82F6", streams: [["The Late Desk", "Episode 212, live", 0], ["Open Mic", "Call-in hour", 1]] },
    { n: "Clips EN", h: "@clips.en", c: "#A78BFA", streams: [["Rhea", "IRL walk", 0], ["Tomo", "Just chatting", 1], ["Vex", "Tournament day 2", 1], ["Ash", "Variety", 0], ["Juno", "Art stream", 0]] },
  ];
  const spark = (seed, hot) => { let d = ""; for (let i = 0; i <= 40; i++) { const r = Math.sin(i * .7 + seed) * .25 + Math.sin(i * 1.9 + seed * 2) * .15 + (hot && i > 30 ? (i - 30) * .08 : 0); d += (i ? "L" : "M") + (i * 5) + " " + (34 - Math.max(-.5, Math.min(1.4, r)) * 22).toFixed(1); } return `<svg viewBox="0 0 200 44" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${hot ? "#A78BFA" : "#52525B"}" stroke-width="2"/></svg>`; };
  let active = 0;
  const drawTabs = () => {
    $("#tstrip").innerHTML = TABS.map((t, i) => `<button role="tab" aria-selected="${i === active}" data-i="${i}"><i></i>${esc(t.n)}<em>${t.streams.length} live</em></button>`).join("");
    const t = TABS[active];
    $("#tacct").innerHTML = `<span class="av" style="background:${t.c}">${esc(t.h[1].toUpperCase())}</span><div><b>${esc(t.h)}</b><span>Signed in · uploads from this tab go here</span></div><div><b>${t.streams.length} of 5</b><span>stream slots in use</span></div>`;
    $("#tstreams").innerHTML = t.streams.map((s, i) => `<div class="s"><b>${esc(s[0])}</b><span>${esc(s[1])}</span>${spark(i + active * 3, s[2])}</div>`).join("");
    if (G && !reduced) G.from("#tstreams .s, #tacct > *", { y: 14, opacity: 0, duration: .6, ease: "expo.out", stagger: .05 });
  };
  $("#tstrip").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { active = +b.dataset.i; drawTabs(); } });
  $("#tstrip").addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { active = (active + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length; drawTabs(); $(`#tstrip [data-i="${active}"]`).focus(); } });
  drawTabs();

  // ---------- moments graph ----------
  { const N = 220, pts = [];
    for (let i = 0; i < N; i++) { const x = i / (N - 1), pk = Math.exp(-(((x - .2) / .025) ** 2)) * .9 + Math.exp(-(((x - .56) / .02) ** 2)) + Math.exp(-(((x - .84) / .03) ** 2)) * .8;
      const n1 = Math.sin(i * .37) * .06 + Math.sin(i * .11) * .08, n2 = Math.sin(i * .23 + 2) * .07 + Math.sin(i * .07) * .06;
      pts.push([x * 700, .2 + n1 + pk * .68, .18 + n2 + pk * .5 * (x > .5 ? 1 : .65)]); }
    const line = k => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + (270 - (k === 2 ? p[1] * .55 + p[2] * .45 : p[k + 1]) * 230).toFixed(1)).join("");
    const score = line(2), marks = [.2, .56, .84], tcs = ["0:31:12", "1:28:40", "2:16:05"];
    $("#gsvg").innerHTML = `<defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B5CF6" stop-opacity=".35"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" x2="700" y1="270" y2="270" stroke="#27272A"/>
      <path class="gl" d="${line(0)}" fill="none" stroke="#3B82F6" stroke-width="1.6" opacity=".75"/><path class="gl" d="${line(1)}" fill="none" stroke="#71717A" stroke-width="1.6"/>
      <path id="garea" d="${score}L700 270L0 270Z" fill="url(#gf)" opacity="0"/><path class="gl" d="${score}" fill="none" stroke="#8B5CF6" stroke-width="3"/>
      ${marks.map((m, i) => { const p = pts[Math.round(m * (N - 1))], y = 270 - (p[1] * .55 + p[2] * .45) * 230; return `<g class="gm" opacity="0"><line x1="${p[0]}" x2="${p[0]}" y1="${y}" y2="270" stroke="#C4B5FD" stroke-dasharray="3 5"/><circle cx="${p[0]}" cy="${y}" r="6" fill="#C4B5FD"/><rect x="${p[0] - 44}" y="${y - 44}" width="88" height="28" rx="8" fill="#232328" stroke="#3F3F46"/><text x="${p[0]}" y="${y - 25}" fill="#FAFAFA" font-family="Geist Mono, monospace" font-size="13" text-anchor="middle">${tcs[i]}</text></g>`; }).join("")}`;
  }

  if (!G || !ST) return;

  // ---------- hero entrance (after the curtain lifts) ----------
  const hw = window.splitWords($("#h1"));
  if (!reduced) {
    const tl = G.timeline({ delay: .75 });
    tl.from(hw, { yPercent: 115, rotate: 5, duration: 1.3, ease: "expo.out", stagger: .06 })
      .from(["#hlead", "#hctas", "#hmeta"], { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: .1 }, "-=0.95")
      .from(".steps .step", { x: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: .08 }, "-=1");
  }

  // ---------- hero pin: chat spikes, the crop finds the moment, the Short lifts off the screen ----------
  ST.create({ trigger: "#hero", start: "top top", end: "+=210%", pin: true, scrub: reduced ? true : 1.2,
    onUpdate: s => { const p = s.progress; window.HERO && HERO.set("cut", p);
      G.set("#hero .copy", { opacity: 1 - Math.min(1, p / .18), y: -p * 120 });
      G.set(".scrollcue", { opacity: 1 - Math.min(1, p / .05) });
    } });

  // ---------- film: the cut-out Short becomes the screen, scroll plays it ----------
  const vid = $("#vid"), CH = [[0, "Intro"], [3, "Hours of stream, seconds that matter"], [6.5, "Five streams at once"], [10.5, "Chat reacts, AntiClip clips"], [14.5, "Vertical, 1080p, captions done"], [19, "Your look, every clip"], [22, "Videos and past streams"], [26, "One tab per account"], [29, "Uploads itself"], [32.5, "Live. Videos. Shorts."]];
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  let target = 0, dur = 40;
  vid.addEventListener("loadedmetadata", () => { dur = vid.duration || 40; });
  // phones and tablets don't load a video until it plays, so scrubbing shows nothing there: play it muted instead
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const chap = t => { const c = CH.filter(x => x[0] <= t + .01).pop(); $("#chapnow").textContent = c[1]; $("#chapbar").style.width = (Math.min(1, t / dur) * 100) + "%"; $("#chaptc").textContent = `${fmt(t)} / ${fmt(dur)}`; };
  if (touch) {
    vid.loop = true; vid.muted = true; vid.setAttribute("autoplay", "");
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vid.play().catch(() => {}) : vid.pause()), { threshold: .25 }).observe(vid);
    vid.addEventListener("timeupdate", () => chap(vid.currentTime));
  } else {
    const seek = () => { if (!vid.seeking && Math.abs(vid.currentTime - target) > .03) { try { vid.currentTime = target; } catch (_) {} } requestAnimationFrame(seek); };
    requestAnimationFrame(seek);
  }
  G.set("#screen", { scale: .34, borderRadius: 40, opacity: 0, rotateX: 18, transformPerspective: 1600 });
  ST.create({ trigger: "#film", start: "top top", end: "bottom bottom", scrub: reduced ? true : .6,
    onUpdate: s => { const p = s.progress, g = Math.min(1, p / .12), e = 1 - Math.pow(1 - g, 3);
      G.set("#screen", { scale: .34 + .66 * e, opacity: Math.min(1, g * 3), borderRadius: 40 - 22 * e, rotateX: 18 * (1 - e) });
      G.set(".film-intro", { opacity: 1 - Math.min(1, p / .06), y: -p * 300 });
      window.HERO && HERO.set("fade", 1 - Math.min(1, p / .1));
      if (!touch) { const vp = Math.max(0, (p - .1) / .88); target = Math.min(dur - .05, vp * dur); chap(target); }
    } });
  ST.create({ trigger: "#how", start: "top bottom", end: "bottom top", onUpdate: s => window.HERO && HERO.set("scroll", s.progress) });

  // film lightbox with sound
  const lb = $("#lb"), lbv = $("#lbv");
  $("#soundbtn").onclick = () => { lb.classList.add("open"); lbv.currentTime = 0; lbv.play().catch(() => {}); window.AC.lenis && AC.lenis.stop(); };
  const closeLb = () => { lb.classList.remove("open"); lbv.pause(); window.AC.lenis && AC.lenis.start(); };
  $("#lbx").onclick = closeLb; lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

  // ---------- pipeline: vertical scroll drives a horizontal track ----------
  const track = $("#track");
  if (matchMedia("(min-width: 861px) and (min-height: 700px)").matches && !reduced) {
    const dist = () => { const R = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; return track.scrollWidth - innerWidth + Math.max(24 * R, (innerWidth - 1240 * R) / 2); };
    const slide = G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#how .pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    $$(".panel").forEach(p => G.from(p.querySelector(".pic img"), { scale: 1.15, ease: "none", scrollTrigger: { trigger: p, containerAnimation: slide, start: "left right", end: "right left", scrub: true } }));
  }

  // ---------- counters ----------
  $$("[data-count]").forEach(el => { const to = +el.dataset.count; if (!to) return; const o = { v: 0 };
    G.to(o, { v: to, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" }, onUpdate: () => el.textContent = Math.round(o.v) }); });

  // ---------- moments graph draws itself ----------
  $$("#gsvg .gl").forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  const gt = G.timeline({ scrollTrigger: { trigger: "#gsvg", start: "top 75%" } });
  gt.to("#gsvg .gl", { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", stagger: .15 })
    .to("#garea", { opacity: 1, duration: .8 }, "-=.6").to("#gsvg .gm", { opacity: 1, duration: .5, stagger: .18 }, "-=.4");

  // ---------- final CTA logo assembles as it arrives ----------
  ST.create({ trigger: "#cta", start: "top 85%", end: "center center", scrub: 1, onUpdate: s => window.LOGO3D && LOGO3D.set(s.progress) });

  addEventListener("load", () => ST.refresh());
})();
