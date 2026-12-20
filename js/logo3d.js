// Final call to action: the AntiClip mark extruded in 3D. Assembles when it scrolls into view, then follows the cursor.
import * as THREE from "./three.module.js";
import { SVGLoader } from "./SVGLoader.js";

const cv = document.getElementById("logo3d");
if (cv) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 0, 9);
  scene.add(new THREE.AmbientLight(0x8a7ad0, 1.1));
  const k = new THREE.DirectionalLight(0xffffff, 2.6); k.position.set(3, 4, 5); scene.add(k);
  const b = new THREE.DirectionalLight(0x3B82F6, 2); b.position.set(-4, -2, 2); scene.add(b);
  const grp = new THREE.Group(); scene.add(grp);
  const GR = [[[420, 180], [860, 350], "#CFADFB", "#996EFA"], [[1040, 500], [760, 740], "#9B73FA", "#6539F8"], [[170, 910], [530, 590], "#8E64FB", "#6A45F2"]];
  const parts = [];
  fetch("img/mark3d.svg").then(x => x.text()).then(txt => {
    const data = new SVGLoader().parse(txt), box = new THREE.Box2();
    const sh = data.paths.slice(0, 3).map(p => SVGLoader.createShapes(p));
    sh.flat().forEach(s => s.getPoints(8).forEach(p => box.expandByPoint(p)));
    const c = new THREE.Vector2(), sz = new THREE.Vector2(); box.getCenter(c); box.getSize(sz); const S = 3.4 / Math.max(sz.x, sz.y);
    sh.forEach((shapes, i) => {
      const g = new THREE.ExtrudeGeometry(shapes, { depth: 80, bevelEnabled: true, bevelThickness: 16, bevelSize: 10, bevelSegments: 6, curveSegments: 32 });
      const pos = g.attributes.position, col = new Float32Array(pos.count * 3), [[x1, y1], [x2, y2], ca, cb] = GR[i], A = new THREE.Color(ca), B = new THREE.Color(cb), t = new THREE.Color();
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      for (let j = 0; j < pos.count; j++) { const u = Math.max(0, Math.min(1, ((pos.getX(j) - x1) * dx + (pos.getY(j) - y1) * dy) / L2)); t.copy(A).lerp(B, u); col.set([t.r, t.g, t.b], j * 3); }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.translate(-c.x, -c.y, -40); g.scale(S, -S, S); g.computeVertexNormals(); g.computeBoundingBox();
      const pc = new THREE.Vector3(); g.boundingBox.getCenter(pc); g.translate(-pc.x, -pc.y, -pc.z);
      const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .22, metalness: .2, clearcoat: 1, clearcoatRoughness: .1, emissive: 0x2a1270, emissiveIntensity: .3, side: THREE.DoubleSide, transparent: true }));
      m.userData.home = pc; grp.add(m); parts.push(m);
    });
  });
  const fly = [[-3, 2.4, 2], [3.4, .3, 1.6], [-2.6, -2.8, 2.6]];
  let prog = 0, mx = 0, my = 0, cx = 0, cy = 0;
  window.LOGO3D = { set: p => prog = p };
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(cv); fit();
  const eo = x => 1 - Math.pow(1 - x, 4), clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime(); cx += (mx - cx) * .06; cy += (my - cy) * .06;
    parts.forEach((m, i) => { const k = eo(Math.max(0, Math.min(1, prog * 1.6 - i * .18))), h = m.userData.home;
      m.position.set(h.x + fly[i][0] * (1 - k), h.y + fly[i][1] * (1 - k), h.z + fly[i][2] * (1 - k)); m.rotation.set((1 - k) * 1.3 * (i - 1), (1 - k) * 2.2, (1 - k) * .7); m.material.opacity = k; });
    grp.rotation.set(-cy * .5 + Math.sin(t * .5) * .06, cx * .9 + Math.sin(t * .4) * .18, 0);
    grp.position.y = Math.sin(t * .9) * .08;
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
}
