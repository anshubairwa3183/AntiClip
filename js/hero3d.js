// Landing hero in three.js: a live stream on a floating screen, its chat reacting, and the moment AntiClip
// cuts out of it, lifting off the screen as a phone playing the finished Short.
// home.js drives it with scroll progress through window.HERO (cut 0..1, fade, scroll).
import * as THREE from "./three.module.js";

const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
camera.position.set(0, 0, 13);
scene.add(new THREE.AmbientLight(0x6b5aa8, 1.1));
const key = new THREE.DirectionalLight(0xC4B5FD, 2.4); key.position.set(3, 4, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0x3B82F6, 1.2); rim.position.set(-6, -3, -2); scene.add(rim);

const lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const P = (t, a, b) => cl((t - a) / (b - a)), eo = x => 1 - Math.pow(1 - x, 4), eio = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
const bump = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rr(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
function shapeFace(w, h, r, tex) { // a rounded plane with 0..1 UVs
  const g = new THREE.ShapeGeometry(rr(w, h, r), 12), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
}
function glowTex() { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(.35, "rgba(255,255,255,.25)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
const FONT = "Geist, system-ui, sans-serif", MONO = "Geist Mono, monospace";

// ---------- the stream picture: gameplay full screen, facecam in a corner (what a typical stream looks like) ----------
const SW = 1280, SH = 720, FC = { x: 36, y: 400, w: 300, h: 284 };   // facecam box in stream pixels
const sc = document.createElement("canvas"); sc.width = SW; sc.height = SH; const g = sc.getContext("2d");
function drawGame(x, w, h) {
  const sky = x.createLinearGradient(0, 0, 0, h * .62); sky.addColorStop(0, "#1a1240"); sky.addColorStop(.55, "#5b3cc4"); sky.addColorStop(1, "#f0a3c8");
  x.fillStyle = sky; x.fillRect(0, 0, w, h);
  const sun = x.createRadialGradient(w * .62, h * .5, 0, w * .62, h * .5, h * .42); sun.addColorStop(0, "rgba(255,226,190,.95)"); sun.addColorStop(.18, "rgba(255,190,200,.55)"); sun.addColorStop(1, "rgba(255,190,200,0)");
  x.fillStyle = sun; x.fillRect(0, 0, w, h);
  const ridge = (base, amp, f, col, seed) => { x.beginPath(); x.moveTo(0, h); for (let px = 0; px <= w; px += 8) x.lineTo(px, base - amp * (Math.sin(px * f + seed) * .5 + Math.sin(px * f * 2.7 + seed * 3) * .25 + .6)); x.lineTo(w, h); x.fillStyle = col; x.fill(); };
  ridge(h * .6, h * .16, .006, "#3b2a7a", 1);
  ridge(h * .7, h * .14, .009, "#22174d", 4);
  ridge(h * .82, h * .1, .013, "#140e2e", 9);
  // a rival on the ridge and the hit marker: the moment
  x.fillStyle = "#0b0818"; x.beginPath(); x.ellipse(w * .53, h * .56, 9, 10, 0, 0, 7); x.fill(); x.fillRect(w * .53 - 10, h * .56 + 9, 20, 34);
  x.strokeStyle = "#fff"; x.lineWidth = 3; const cx = w * .53, cy = h * .6;
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { x.beginPath(); x.moveTo(cx + a * 10, cy + b * 10); x.lineTo(cx + a * 22, cy + b * 22); x.stroke(); });
  // crosshair
  x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w / 2 - 16, h / 2); x.lineTo(w / 2 - 5, h / 2); x.moveTo(w / 2 + 5, h / 2); x.lineTo(w / 2 + 16, h / 2); x.moveTo(w / 2, h / 2 - 16); x.lineTo(w / 2, h / 2 - 5); x.moveTo(w / 2, h / 2 + 5); x.lineTo(w / 2, h / 2 + 16); x.stroke();
}
drawGame(g, SW, SH);
// HUD
g.fillStyle = "rgba(10,8,20,.55)"; g.beginPath(); g.roundRect(SW - 300, 28, 270, 40, 8); g.fill();
g.fillStyle = "#fff"; g.font = `600 20px ${FONT}`; g.fillText("Nova  ✕  Rival", SW - 284, 55);
g.fillStyle = "rgba(10,8,20,.55)"; g.beginPath(); g.roundRect(SW - 220, SH - 76, 190, 48, 10); g.fill();
g.fillStyle = "#fff"; g.font = `600 26px ${MONO}`; g.fillText("24 / 90", SW - 200, SH - 43);
g.fillStyle = "rgba(10,8,20,.55)"; g.beginPath(); g.roundRect(380, SH - 64, 260, 22, 11); g.fill(); g.fillStyle = "#4ade80"; g.beginPath(); g.roundRect(384, SH - 60, 170, 14, 7); g.fill();
// LIVE pill + viewers
g.fillStyle = "#ef4444"; g.beginPath(); g.roundRect(32, 28, 82, 36, 8); g.fill();
g.fillStyle = "#fff"; g.font = `700 20px ${FONT}`; g.fillText("LIVE", 52, 53);
g.fillStyle = "rgba(10,8,20,.6)"; g.beginPath(); g.roundRect(124, 28, 112, 36, 8); g.fill();
g.fillStyle = "#fff"; g.font = `500 19px ${MONO}`; g.fillText("12.4K", 146, 53);
// facecam
function drawCam(x, X, Y, W, H) {
  x.save(); x.beginPath(); x.roundRect(X, Y, W, H, 14); x.clip();
  const bg = x.createLinearGradient(X, Y, X + W, Y + H); bg.addColorStop(0, "#2a1660"); bg.addColorStop(1, "#0f0b24"); x.fillStyle = bg; x.fillRect(X, Y, W, H);
  const led = x.createLinearGradient(X, Y, X + W, Y); led.addColorStop(0, "rgba(139,92,246,.0)"); led.addColorStop(.5, "rgba(139,92,246,.75)"); led.addColorStop(1, "rgba(59,130,246,.0)");
  x.fillStyle = led; x.fillRect(X, Y + H * .16, W, H * .05);
  const cx = X + W / 2, cy = Y + H * .5, s = H / 284;
  x.fillStyle = "#e9c3a6"; x.beginPath(); x.ellipse(cx, cy, 46 * s, 54 * s, 0, 0, 7); x.fill();           // face
  x.fillStyle = "#1b1030"; x.beginPath(); x.ellipse(cx, cy - 32 * s, 50 * s, 30 * s, 0, Math.PI, 0); x.fill(); // hair
  x.fillStyle = "#1b1030"; x.beginPath(); x.ellipse(cx - 17 * s, cy + 2 * s, 6 * s, 7 * s, 0, 0, 7); x.ellipse(cx + 17 * s, cy + 2 * s, 6 * s, 7 * s, 0, 0, 7); x.fill(); // eyes
  x.beginPath(); x.ellipse(cx, cy + 26 * s, 14 * s, 11 * s, 0, 0, Math.PI); x.fill();                      // open mouth: the reaction
  x.strokeStyle = "#111"; x.lineWidth = 9 * s; x.beginPath(); x.arc(cx, cy - 6 * s, 62 * s, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); // headset
  x.fillStyle = "#8B5CF6"; x.beginPath(); x.roundRect(cx - 72 * s, cy - 14 * s, 20 * s, 40 * s, 8 * s); x.roundRect(cx + 52 * s, cy - 14 * s, 20 * s, 40 * s, 8 * s); x.fill();
  x.fillStyle = "#2b2140"; x.beginPath(); x.ellipse(cx, Y + H + 30 * s, 120 * s, 90 * s, 0, 0, 7); x.fill();  // shoulders
  x.restore();
}
drawCam(g, FC.x, FC.y, FC.w, FC.h);
g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2; g.beginPath(); g.roundRect(FC.x, FC.y, FC.w, FC.h, 14); g.stroke();
const streamTex = new THREE.CanvasTexture(sc); streamTex.colorSpace = THREE.SRGBColorSpace; streamTex.anisotropy = 8;

// ---------- the Short: facecam on top, gameplay below, captions (AntiClip's default layout) ----------
const PC = document.createElement("canvas"); PC.width = 540; PC.height = 960; const p2 = PC.getContext("2d");
{
  p2.fillStyle = "#000"; p2.fillRect(0, 0, 540, 960);
  // facecam: 540x330 from the cam box
  p2.save(); p2.beginPath(); p2.rect(0, 0, 540, 330); p2.clip(); drawCam(p2, -20, -30, 580, 420); p2.restore();
  // gameplay: the middle of the stream, 9:16-ish slice
  const gw = SH * (540 / 630), gx = SW * .53 - gw / 2;
  p2.drawImage(sc, gx, 0, gw, SH, 0, 330, 540, 630);
  p2.fillStyle = "#000"; p2.fillRect(0, 328, 540, 4);
  // captions, word by word style
  p2.textAlign = "center"; p2.font = `800 54px ${FONT}`; p2.lineWidth = 12; p2.lineJoin = "round"; p2.strokeStyle = "#000";
  p2.strokeText("NO WAY HE", 270, 560); p2.fillStyle = "#fff"; p2.fillText("NO WAY HE", 270, 560);
  p2.strokeText("HIT THAT", 270, 622); p2.fillStyle = "#FFE600"; p2.fillText("HIT THAT", 270, 622);
  // side actions + progress, generic (no platform branding)
  [0, 1, 2].forEach(i => { p2.fillStyle = "rgba(255,255,255,.16)"; p2.beginPath(); p2.arc(492, 690 + i * 74, 26, 0, 7); p2.fill(); });
  p2.fillStyle = "#fff"; p2.font = `600 24px ${FONT}`; p2.textAlign = "left"; p2.fillText("@nova.clips", 28, 880);
  p2.fillStyle = "rgba(255,255,255,.7)"; p2.font = `400 20px ${FONT}`; p2.fillText("clipped by AntiClip", 28, 910);
  p2.fillStyle = "rgba(255,255,255,.25)"; p2.fillRect(0, 950, 540, 6); p2.fillStyle = "#8B5CF6"; p2.fillRect(0, 950, 210, 6);
}
const shortTex = new THREE.CanvasTexture(PC); shortTex.colorSpace = THREE.SRGBColorSpace; shortTex.anisotropy = 8;

// ---------- the screen ----------
const MW = 7.2, MH = MW * 9 / 16;
const monitor = new THREE.Group(); scene.add(monitor);
const mBody = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(MW + .28, MH + .28, .26), { depth: .16, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 10 }),
  new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: .35, metalness: .55, transparent: true }));
mBody.position.z = -.2; monitor.add(mBody);
const mFace = shapeFace(MW, MH, .14, streamTex); mFace.position.z = .0; monitor.add(mFace);
const dim = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ color: 0x09090B, transparent: true, opacity: 0 })); dim.position.z = .01; monitor.add(dim);
// "screen light" spilling behind the monitor
const spill = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x7C3AED, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
spill.scale.set(MW * 1.9, MH * 2.1, 1); spill.position.z = -.6; monitor.add(spill);

// crop frame (9:16) that searches the gameplay and the facecam outline it pairs with
const CH = MH * .96, CW = CH * 9 / 16;
const ring = s => { const sh = rr(s[0] + .1, s[1] + .1, .12); sh.holes.push(rr(s[0], s[1], .08)); return new THREE.ShapeGeometry(sh, 10); };
const crop = new THREE.Mesh(ring([CW, CH]), new THREE.MeshBasicMaterial({ color: 0xA78BFA, transparent: true, toneMapped: false })); crop.position.z = .03; monitor.add(crop);
const cropTint = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ color: 0x8B5CF6, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false })); cropTint.position.z = .02; monitor.add(cropTint);
const fcw = FC.w / SW * MW, fch = FC.h / SH * MH, fcx = (FC.x + FC.w / 2) / SW * MW - MW / 2, fcy = MH / 2 - (FC.y + FC.h / 2) / SH * MH;
const camRing = new THREE.Mesh(ring([fcw + .04, fch + .04]), new THREE.MeshBasicMaterial({ color: 0xA78BFA, transparent: true, opacity: 0, toneMapped: false })); camRing.position.set(fcx, fcy, .03); monitor.add(camRing);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x8B5CF6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
halo.scale.set(CW * 3, CH * 1.8, 1); halo.position.z = .05; monitor.add(halo);
const CROP_END = (SW * .53 / SW - .5) * MW;   // the crop settles on the hit

// chat speed meter under the screen
const NB = 36, bars = [], barGeo = new THREE.BoxGeometry(MW / NB * .62, 1, .05); barGeo.translate(0, .5, 0);
for (let i = 0; i < NB; i++) { const b = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: 0x8B5CF6, transparent: true, toneMapped: false })); b.position.set(-MW / 2 + (i + .5) * MW / NB, -MH / 2 - 1.05, 0); monitor.add(b); bars.push(b); }
function label(text, w, h, font, color, bg) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h / 2); x.fill(); }
  x.font = font; x.fillStyle = color; x.textBaseline = "middle"; x.textAlign = bg ? "center" : "left"; x.fillText(text, bg ? w / 2 : 0, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const meterLbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: label("CHAT SPEED", 360, 48, `500 30px ${MONO}`, "#A1A1AA"), transparent: true, depthWrite: false }));
meterLbl.scale.set(1.6, .21, 1); meterLbl.center.set(0, .5); meterLbl.position.set(-MW / 2, -MH / 2 - .82, 0); monitor.add(meterLbl);
const spikeLbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: label("8.4× normal", 300, 64, `600 32px ${FONT}`, "#fff", "#7C3AED"), transparent: true, depthWrite: false, opacity: 0 }));
spikeLbl.scale.set(1.3, .28, 1); monitor.add(spikeLbl);

// chat messages flying off the screen's right edge
const MSGS = ["CLIP IT", "NO WAY", "LMAOOO", "HOW??", "W", "insane", "clip that", "he's cracked", "+1 clip", "WHAT", "no shot", "GG"];
const msgTex = MSGS.map((m, i) => label(m, 40 + m.length * 22, 60, `600 30px ${FONT}`, "#FAFAFA", i % 3 ? "rgba(39,39,42,.92)" : "rgba(124,58,237,.92)"));
const pool = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })); s.userData.life = 1; s.visible = false; monitor.add(s); return s; });
let spawnAcc = 0, msgI = 0;

// ---------- the phone ----------
const PH = CH, PW = CW;   // starts exactly the size of the crop, then scales up
const phone = new THREE.Group(); scene.add(phone);
const pBody = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(PW + .1, PH + .1, .16), { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 12 }),
  new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: .25, metalness: .8, transparent: true }));
pBody.position.z = -.1; phone.add(pBody);
const pFace = shapeFace(PW, PH, .12, shortTex); pFace.position.z = .04; phone.add(pFace);
const pGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x8B5CF6, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
pGlow.scale.set(PW * 3, PH * 1.9, 1); pGlow.position.z = -.3; phone.add(pGlow);
const pLbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: label("35 s  ·  1080×1920  ·  captions on", 620, 64, `500 28px ${MONO}`, "#FAFAFA", "rgba(24,24,27,.92)"), transparent: true, depthWrite: false, opacity: 0 }));
pLbl.scale.set(2.3, .24, 1); pLbl.position.set(0, -PH / 2 - .32, .1); phone.add(pLbl);

// ---------- ambient ----------
const mobileQ = () => innerWidth < 760;
const NP = mobileQ() ? 400 : 1000, pp = new Float32Array(NP * 3);
for (let i = 0; i < NP; i++) pp.set([(rnd(i) - .5) * 46, (rnd(i + 7) - .5) * 26, -26 + rnd(i + 13) * 30], i * 3);
const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
const dots = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xA78BFA, size: .045, transparent: true, opacity: .6, depthWrite: false })); scene.add(dots);

// ---------- state from the page ----------
const state = { cut: 0, fade: 1, scroll: 0, mx: 0, my: 0 };
addEventListener("pointermove", e => { state.mx = e.clientX / innerWidth - .5; state.my = e.clientY / innerHeight - .5; }, { passive: true });
window.HERO = {
  set(k, v) { state[k] = v; },
  shortRect() { const v = new THREE.Vector3(); phone.getWorldPosition(v); v.project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
};

// screen placement depends on the viewport: upper right on desktop, top centre on phones
const L = { x: 0, y: 0, s: 1, mob: false };
function textRight(el) { if (!el) return 0; const r = document.createRange(); r.selectNodeContents(el); let m = 0; for (const q of r.getClientRects()) m = Math.max(m, q.right); return m; }
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; L.mob = w < 760; camera.fov = L.mob ? 50 : 34; camera.updateProjectionMatrix();
  const halfH = Math.tan(camera.fov * Math.PI / 360) * 14, u = 2 * halfH / h;   // world units per pixel at the screen's depth (z = -1)
  const R = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;   // page scale on big displays
  const top = (L.mob ? 96 : 116) * R, right = L.mob ? w / 2 : w - Math.max(24 * R, (w - 1240 * R) / 2);
  let pw;
  const h1 = document.getElementById("h1"), hy = h1 ? h1.getBoundingClientRect().top + (window.scrollY || 0) * 0 : h * .5;
  if (L.mob) pw = Math.max(220, Math.min(w - 40, (hy - 36 - top - 56) * 16 / 9));
  else {   // as wide as the space beside the headline allows, or above it, whichever is bigger
    const byX = right - Math.max(textRight(h1), textRight(document.getElementById("hlead")), textRight(document.getElementById("hctas")), textRight(document.getElementById("hmeta"))) - 56 * R, byY = (hy - 40 * R - top - 80 * R) * 16 / 9;
    pw = Math.max(h < 560 ? 200 : 360 * R, Math.min(760 * R, w * .46, Math.max(byX, byY)));
  }
  L.s = pw * u / MW / (L.mob ? 1 : .975);
  const cx = L.mob ? w / 2 : right - pw * .56, cy = top + pw * 9 / 32;   // the turned screen reads wider on its near side
  L.x = (cx - w / 2) * u; L.y = (h / 2 - cy) * u;
}
document.fonts && document.fonts.ready.then(() => resize());
addEventListener("resize", resize); resize();

const clock = new THREE.Clock(); let cmx = 0, cmy = 0, last = 0;
function frame() {
  const t = clock.getElapsedTime(), dt = Math.min(.05, t - last); last = t; const c = state.cut;
  cmx = lerp(cmx, state.mx, .05); cmy = lerp(cmy, state.my, .05);
  camera.position.set(cmx * 1.2, -cmy * .7 - state.scroll * .6, 13);
  camera.lookAt(cmx * .4, -state.scroll * .4, -3);

  // screen: floats, turns a little toward the centre; steps back and dims once the Short has left
  const back = eio(P(c, .4, .75));
  monitor.scale.setScalar(L.s * (1 - back * .12));
  monitor.position.set(L.x + back * (L.mob ? 0 : .6), L.y + Math.sin(t * .7) * .06 + back * .3, -1 - back * 2.5);
  monitor.rotation.set(.04 + cmy * .05, (L.mob ? 0 : -.22) + cmx * .1, 0);
  const mo = state.fade * (1 - eo(P(c, .7, .92)));
  monitor.visible = mo > .003;   // fully faded parts are not drawn at all: some GPUs leave a line from transparent edges
  mFace.material.opacity = mo; mBody.material.opacity = mo; meterLbl.material.opacity = mo; spill.material.opacity = .45 * mo; dim.material.opacity = back * .55 * mo;

  // chat: calm, then a spike while the crop arrives
  const heat = cl(bump(c, .3, .1) * 1.2 + (c > .2 && c < .4 ? .3 : 0)), rate = (1.2 + heat * 7) * mo;
  spawnAcc += dt * rate;
  while (spawnAcc > 1) { spawnAcc -= 1; const s = pool.find(q => !q.visible); if (!s) break;
    const m = msgI++ % MSGS.length, tx = msgTex[m]; s.material.map = tx; s.material.needsUpdate = true;
    const k = tx.image.width / tx.image.height; s.scale.set(.3 * k, .3, 1);
    s.userData = { life: 0, x: MW / 2 - 1.15 + (rnd(msgI) - .5) * .9, y: -MH / 2 + .35 + rnd(msgI + 3) * .5, vx: (rnd(msgI + 5) - .3) * .25, vy: 1.1 + rnd(msgI + 7) * .5, z: .12 + rnd(msgI + 9) * .3 };
    s.visible = true; }
  pool.forEach(s => { if (!s.visible) return; const u = s.userData; u.life += dt / 2.6;
    if (u.life >= 1) { s.visible = false; return; }
    s.position.set(u.x + u.vx * u.life * 2.4, u.y + u.vy * u.life * 2.4, u.z + u.life * 1.6);
    s.material.opacity = mo * Math.min(1, u.life * 8) * (1 - u.life) ** .6; });

  // meter: recent chat speed, newest bar on the right
  bars.forEach((b, i) => { const age = (NB - 1 - i) / NB, past = cl(c - age * .25);
    const h = .1 + .12 * (.5 + .5 * Math.sin(t * 3 + i * 1.7)) * (.6 + rnd(i) * .6) + (bump(past, .3, .07) * 1.25 + (past > .2 && past < .42 ? .1 : 0)) * (.8 + rnd(i + 4) * .4);
    b.scale.y = lerp(b.scale.y || .1, h, .15); b.material.opacity = mo * (.35 + Math.min(1, h) * .65); });
  spikeLbl.position.set(-MW / 2 + MW * .82, -MH / 2 - .05 + .12 * Math.sin(t * 2), .1);
  spikeLbl.material.opacity = mo * eo(P(c, .22, .3)) * (1 - eo(P(c, .5, .6)));

  // crop: drifts while idle, finds the hit, presses, and the facecam lights up with it
  const ride = eio(P(c, .04, .3)), idle = (1 - ride) * Math.sin(t * .5) * .4;
  const cx = lerp(-MW / 2 + CW / 2 + .5, CROP_END, ride) + idle;
  crop.position.x = cx; cropTint.position.x = cx; halo.position.x = cx;
  const press = eo(P(c, .3, .36)), lifted = c > .38;
  crop.material.opacity = mo * (lifted ? 1 - eo(P(c, .38, .46)) : 1);
  cropTint.material.opacity = press * (lifted ? 0 : .22);
  camRing.material.opacity = mo * press * (1 - eo(P(c, .44, .52)));
  const flash = Math.max(0, 1 - Math.abs(c - .37) / .03);
  halo.material.opacity = mo * (.18 + .2 * Math.sin(t * 2.4) ** 2 + flash * .9) * (lifted ? 1 - eo(P(c, .38, .48)) : 1);

  // phone: born in the crop, lifts toward us, turns, then grows into the film frame below
  monitor.updateMatrixWorld();
  const start = new THREE.Vector3(cx, 0, .06).applyMatrix4(monitor.matrixWorld);
  const up = eio(P(c, .38, .62)), grow = eio(P(c, .58, .9));
  
  const endX = L.mob ? 0 : -.2, endY = L.mob ? -.2 : .2;
  phone.position.set(lerp(start.x, endX, up), lerp(start.y, endY, up) + Math.sin(t * 1.2) * .05 * up, lerp(start.z, 3.4, up) + grow * 3.4);
  phone.rotation.set(Math.sin(up * Math.PI) * .22, lerp(monitor.rotation.y, 0, up) + Math.sin(up * Math.PI) * .7 + cmx * .2 * up, Math.sin(up * Math.PI) * -.08);
  phone.scale.setScalar(lerp(monitor.scale.x, 1.15, up));
  const po = state.fade * (1 - eo(P(c, .86, .98)));
  phone.visible = c > .375 && po > .003;
  pFace.material.opacity = po; pBody.material.opacity = po; pGlow.material.opacity = po * .5 * up; pLbl.material.opacity = po * eo(P(c, .5, .58)) * (1 - eo(P(c, .7, .8)));

  dots.rotation.y = t * .01 + state.scroll * .2; dots.position.y = state.scroll * 3;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
window.dispatchEvent(new Event("hero-ready"));
