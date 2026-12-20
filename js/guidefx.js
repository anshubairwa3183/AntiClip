// Guide header: a quiet field of violet particles and a few slowly turning 9:16 frames.
import * as THREE from "./three.module.js";
const cv = document.getElementById("gfx");
if (cv && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 60); cam.position.z = 12;
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const N = 700, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) p.set([(rnd(i) - .5) * 34, (rnd(i + 3) - .5) * 14, -14 + rnd(i + 6) * 16], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const dots = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xA78BFA, size: .05, transparent: true, opacity: .8, depthWrite: false })); scene.add(dots);
  const frames = [];
  for (let i = 0; i < 7; i++) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.1, 1.96, .02)), new THREE.LineBasicMaterial({ color: i % 2 ? 0x8B5CF6 : 0x3B82F6, transparent: true, opacity: .45 }));
    e.position.set(2 + rnd(i + 20) * 9, (rnd(i + 30) - .5) * 6, -2 - rnd(i + 40) * 8); e.userData = rnd(i + 50) * 6; scene.add(e); frames.push(e);
  }
  let mx = 0, my = 0; addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(cv); fit();
  const clock = new THREE.Clock(); let cx = 0, cy = 0, vis = true;
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(cv);
  (function loop() { requestAnimationFrame(loop); if (!vis) return; const t = clock.getElapsedTime(); cx += (mx - cx) * .04; cy += (my - cy) * .04;
    cam.position.set(cx * 1.6, -cy * .9, 12); cam.lookAt(0, 0, -4); dots.rotation.y = t * .02;
    frames.forEach((f, i) => { f.rotation.set(Math.sin(t * .3 + f.userData) * .4, t * .2 + f.userData, Math.sin(t * .25 + i) * .15); f.position.y += Math.sin(t * .6 + f.userData) * .002; });
    r.render(scene, cam); })();
}
