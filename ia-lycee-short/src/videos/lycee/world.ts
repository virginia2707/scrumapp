// Three small sets (classroom, bedroom, CDI) 100 m apart in one scene; flat characters as lit billboards.
import * as THREE from "three";
import { twoTone, TONE, CHAR, untone } from "./shade";
import { cardShade, blobMaterial } from "./cardshade";
import { NOINK } from "./ink";
import { LIGHTS } from "./lights";
import { Pen, bodyFront, Outfit, Expr, FrontOpts, SKINS, fxContact, INK, mix } from "./toon";
import { drawLaptop, drawPaper, drawCatalog, drawBoard, drawClock } from "./screens";
import { Shot, SetName, ORIGIN, FPS, LS, LE, clamp01, smooth, camAt, V3 } from "./story";

// ---------- materials ----------
const mats = new Map<string, THREE.MeshLambertMaterial>();
const mat = (c: string) => { let m = mats.get(c); if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: c })); mats.set(c, m); } return m; };
const box = (parent: THREE.Object3D, c: string, x: number, y: number, z: number, w: number, h: number, d: number, cast = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y + h / 2, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
};
const screenMat = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, toneMapped: true });
const canvasTex = (w: number, h: number) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, g: cv.getContext("2d")!, tex };
};
const plane = (parent: THREE.Object3D, map: THREE.Texture, x: number, y: number, z: number, w: number, h: number, rx = 0, ry = 0, basic = true) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? screenMat(map) : mat("#ffffff"));
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); parent.add(m); return m;
};

// ---------- characters ----------
const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const PARROT_GEO = (() => { const g = new THREE.PlaneGeometry(0.52, 0.65); g.translate(0, 0.325, 0); return g; })();
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const texCache = new Map<string, THREE.CanvasTexture>();
const drawTex = (key: string, w: number, h: number, k: number, draw: (p: Pen) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); draw(new Pen(g));
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t);
  }
  return t;
};
class Card {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; blobM: THREE.Mesh; blobMat: THREE.MeshBasicMaterial;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh.receiveShadow = true; this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK); this.mesh.visible = false;
    this.blobMat = blobMaterial(drawTex("blob", 128, 128, 1, (p) => fxContact(p, "#8e87a8")));
    this.blobM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.blobMat);
    this.blobM.rotation.x = -Math.PI / 2; this.blobM.layers.set(NOINK); this.blobM.renderOrder = 0.5; this.blobM.visible = false;
    parent.add(this.mesh, this.blobM);
  }
  show(tex: THREE.Texture, x: number, y: number, z: number, scale: number, yaw: number, blob = true) {
    this.mat.map = tex; (this.mesh.customDepthMaterial as THREE.MeshDepthMaterial).map = tex;
    this.mesh.position.set(x, y, z); this.mesh.scale.setScalar(scale); this.mesh.rotation.y = yaw; this.mesh.visible = true;
    this.blobM.visible = blob; this.blobM.position.set(x, y + 0.02, z); this.blobM.scale.set(0.8 * scale, 0.5 * scale, 1);
  }
  hide() { this.mesh.visible = false; this.blobM.visible = false; }
}
const LUCAS: Outfit = { jacket: "#e07a3a", pants: "#3b4a7a", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22", skin: SKINS[1] };
const DURAND: Outfit = { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#6f6272", skin: SKINS[0] };
const q = (v: number, n = 12) => Math.round(v * n) / n;
const blinkAt = (t: number, seed: number) => {
  const f = Math.round(t * FPS), period = 60 + ((seed * 37) % 40), k = ((f + seed * 13) % period);
  return k === 0 ? 0.5 : k === 1 || k === 2 ? 1 : k === 3 ? 0.5 : 0;
};
const charTex = (o: Outfit, okey: string, opts: FrontOpts, tier: number) => {
  const [w, h, k] = tier === 0 ? [1200, 2000, 2.0] : tier === 1 ? [720, 1200, 1.2] : [420, 700, 0.7];
  const key = `${okey}|${tier}|${JSON.stringify(opts)}`;
  return drawTex(key, w, h, k, (p) => bodyFront(p, o, opts));
};
const parrotTex = (wing: number) => drawTex("parrot" + wing, 400, 500, 1, (p) => {
  p.ell(200, 330, 90, 120, "#3cae5a", 9);
  p.ell(200, 380, 55, 70, "#8be08f", 0);
  p.stroke([[180, 430], [150, 500], [175, 500], [195, 440]], 22, "#e2453c");
  p.stroke([[220, 430], [250, 500], [225, 500], [205, 440]], 22, "#f2c13e");
  p.ell(150 - wing * 6, 330, 36, 80, "#2e8f49", 7, 0, 360, 0.25);
  p.ell(200, 200, 70, 66, "#4cc46b", 9);
  p.poly([[250, 190], [310, 215], [262, 252], [248, 232]], "#f2c13e", 6);
  p.ell(222, 185, 16, 16, "#ffffff", 5); p.dot(226, 187, 7);
  p.stroke([[170, 140], [190, 100], [205, 140]], 12, "#e2453c");
});

// ---------- light presets per set ----------
type C3 = [number, number, number];
const SETLIGHT: Record<SetName, { lit: C3; shade: C3; lift: C3; sun: V3; bg: string }> = {
  class: { lit: [1.55, 1.48, 1.3], shade: [0.46, 0.45, 0.54], lift: [0.05, 0.06, 0.1], sun: [-0.5, 0.9, 0.45], bg: "#d8cfb8" },
  room: { lit: [1.5, 1.14, 0.74], shade: [0.26, 0.28, 0.48], lift: [0.04, 0.05, 0.12], sun: [-0.6, 0.7, 0.55], bg: "#241f3d" },
  cdi: { lit: [1.5, 1.42, 1.22], shade: [0.4, 0.4, 0.5], lift: [0.05, 0.06, 0.1], sun: [0.4, 0.9, 0.5], bg: "#cdbfa0" },
};

export class World {
  root = new THREE.Group();
  private sun: THREE.DirectionalLight;
  private laptop = canvasTex(800, 500); private paper = canvasTex(512, 724); private catalog = canvasTex(800, 500); private board = canvasTex(1500, 1000);
  private paperPrint = canvasTex(512, 724);
  private printSheet: THREE.Mesh; private paperMesh: THREE.Mesh; private parrot: Card;
  private lucas: Card; private durand: Card;
  private screens: Record<SetName, THREE.Object3D[]> = { class: [], room: [], cdi: [] };
  private sets: Record<SetName, THREE.Group>;

  constructor() {
    const R = this.root;
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.near = 1; sc.far = 40;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    R.add(this.sun, this.sun.target);
    const mk = (n: SetName) => { const g = new THREE.Group(); g.position.set(ORIGIN[n], 0, 0); R.add(g); return g; };
    const C = mk("class"), B = mk("room"), D = mk("cdi");
    this.sets = { class: C, room: B, cdi: D };
    // ----- classroom: x -5..5, z -4..4 -----
    box(C, "#b98f5d", 0, -0.1, 0, 10, 0.1, 8, false);
    box(C, "#efe3b8", 0, 0, -4.05, 10.2, 3.4, 0.1, false); box(C, "#efe3b8", -5.05, 0, 0, 0.1, 3.4, 8, false); box(C, "#efe3b8", 5.05, 0, 0, 0.1, 3.4, 8, false);
    box(C, "#c8b27a", 0, 0, -3.98, 10, 0.1, 0.06, false);
    plane(C, this.board.tex, -0.6, 1.95, -3.93, 2.7, 1.8);
    box(C, "#7a5230", -0.6, 1.02, -3.93, 2.8, 0.06, 0.1, false);
    box(C, "#c9a074", -1.2, 0, -2.2, 1.7, 0.75, 0.8); // teacher desk
    this.paperMesh = plane(C, this.paper.tex, -1.2, 0.755, -2.2, 0.42, 0.59, -Math.PI / 2, 0);
    for (const [x, z] of [[-3.5, 0.0], [-1.5, 0.0], [3.0, 0.0], [-3.5, -1.2]]) { box(C, "#c9a46a", x, 0, z, 1.1, 0.7, 0.6); }
    for (const x of [-3.5, 3.5]) box(C, "#7fb0d8", x, 1.2, -3.95, 1.4, 1.3, 0.04, false); // windows on the back wall (flat blue)
    // ----- bedroom: x 97.5..102.5, z -3..3 -----
    box(B, "#c9a07a", 0, -0.1, 0, 5, 0.1, 6, false);
    box(B, "#8f9ed0", 0, 0, -3.05, 5.2, 3.0, 0.1, false); box(B, "#8f9ed0", -2.55, 0, 0, 0.1, 3.0, 6, false); box(B, "#8f9ed0", 2.55, 0, 0, 0.1, 3.0, 6, false);
    box(B, "#d9b48a", 0.3, 0, -2.0, 2.4, 0.75, 0.8); // desk
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.87, 0.56), screenMat(this.laptop.tex)); lp.position.set(0.4, 1.06, -2.2); B.add(lp);
    box(B, "#2b2f3a", 0.4, 0.75, -2.1, 0.7, 0.03, 0.5); box(B, "#2b2f3a", 0.4, 0.78, -2.22, 0.93, 0.62, 0.03);
    lp.position.z = -2.195;
    box(B, "#dcdcdc", 1.3, 0.75, -2.1, 0.45, 0.22, 0.35); // printer
    this.printSheet = plane(B, this.paperPrint.tex, 1.3, 0.8, -1.7, 0.2, 0.28, -Math.PI / 2, 0);
    box(B, "#e7ecf5", -1.8, 0, -1.4, 1.0, 0.5, 2.0); // bed
    box(B, "#ffd36a", -1.5, 0.75, -2.4, 0.18, 0.5, 0.18, false); // lamp
    const clock = canvasTex(200, 200); drawClock(clock.g); clock.tex.needsUpdate = true;
    plane(B, clock.tex, -1.2, 2.2, -2.97, 0.5, 0.5);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ color: untone("#1d2a66") })); sky.position.set(-2.48, 1.6, -0.6); sky.rotation.y = Math.PI / 2; B.add(sky);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: untone("#fff2c4") })); moon.position.set(-2.47, 1.9, -0.9); moon.rotation.y = Math.PI / 2; B.add(moon);
    // ----- CDI: x -5..5, z -3.2..3 -----
    box(D, "#a98a63", 0, -0.1, 0, 10, 0.1, 6.4, false);
    box(D, "#e8dcc0", 0, 0, -3.25, 10.2, 3.2, 0.1, false); box(D, "#e8dcc0", -5.05, 0, 0, 0.1, 3.2, 6.4, false); box(D, "#e8dcc0", 5.05, 0, 0, 0.1, 3.2, 6.4, false);
    const books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat("#ffffff"), 900); let n = 0;
    const palette = ["#c0392b", "#2c6fb5", "#d4a017", "#2e8b57", "#7b4fa3", "#e07a3a", "#3a3a4a", "#d8c9a0"].map((c) => new THREE.Color(c));
    const m4 = new THREE.Matrix4();
    for (let row = 0; row < 5; row++) for (const wall of [0, 1]) {
      let x = -4.8, k = 0;
      while (x < 4.6 && n < 900) {
        const w = 0.05 + ((k * 7 + row * 3) % 5) * 0.012, h = 0.26 + ((k * 5 + row) % 4) * 0.035; k++;
        m4.makeScale(w, h, 0.22); m4.setPosition(wall ? 0 : 0, 0, 0);
        m4.compose(new THREE.Vector3(x + w / 2, 0.45 + row * 0.5 + h / 2, wall ? -3.05 : -3.05), new THREE.Quaternion(), new THREE.Vector3(w, h, 0.22));
        books.setMatrixAt(n, m4); books.setColorAt(n, palette[(k * 3 + row * 5) % 8]); n++; x += w + 0.004;
      }
      void wall;
      break;
    }
    books.count = n; books.castShadow = true; books.receiveShadow = true; D.add(books);
    for (let row = 0; row < 5; row++) box(D, "#7a5230", 0, 0.4 + row * 0.5, -3.05, 10, 0.05, 0.3, false);
    box(D, "#7a5230", 0, 0, -3.1, 10, 2.9, 0.05, false);
    for (let row = 0; row < 5; row++) box(D, "#7a5230", 0, 0.4 + row * 0.5, -3.05, 10, 0.05, 0.3, false);
    box(D, "#d9b48a", 3.0, 0, -1.7, 1.6, 0.75, 0.8);
    const cs = new THREE.Mesh(new THREE.PlaneGeometry(0.97, 0.6), screenMat(this.catalog.tex)); cs.position.set(3.0, 1.1, -1.7); D.add(cs);
    box(D, "#2b2f3a", 3.0, 0.75, -1.7, 0.5, 0.04, 0.3); box(D, "#2b2f3a", 3.0, 0.78, -1.72, 1.03, 0.66, 0.04);
    cs.position.set(3.0, 1.1, -1.69);
    box(D, "#d9b48a", -2.0, 0, -0.3, 2.2, 0.75, 1.0);
    this.lucas = new Card(R); this.durand = new Card(R); this.parrot = new Card(R, PARROT_GEO);
  }

  update(shot: Shot, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, set = shot.set, o = ORIGIN[set];
    const c = camAt(shot, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 80; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    for (const k of ["class", "room", "cdi"] as SetName[]) this.sets[k].visible = k === set;
    const L = SETLIGHT[set], P = LIGHTS.day;
    scene.background = untone(L.bg); scene.fog = null;
    this.sun.position.set(o + L.sun[0] * 12, L.sun[1] * 12, L.sun[2] * 12); this.sun.target.position.set(o, 0, -1.5);
    this.sun.target.updateMatrixWorld();
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = 0.3; TONE.uSideK.value = 0.9; TONE.uTerm.value = 0.25; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.08;
    CHAR.uCharTint.value.set(...(set === "room" ? ([1, 0.86, 0.7] as C3) : P.charTint)); CHAR.uCharShade.value = 0.88; CHAR.uGrad.value = P.charGrad;
    CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
    // ---- screens ----
    if (set === "room") { drawLaptop(this.laptop.g, t); this.laptop.tex.needsUpdate = true; }
    if (set === "cdi") { drawCatalog(this.catalog.g, t); this.catalog.tex.needsUpdate = true; }
    if (set === "class") {
      drawPaper(this.paper.g, t, shot.id === 15 ? 1 : 0); this.paper.tex.needsUpdate = true;
      drawBoard(this.board.g, t); this.board.tex.needsUpdate = true;
    }
    // printed sheet slides out of the printer during line 5
    drawPaper(this.paperPrint.g, 0, 0); this.paperPrint.tex.needsUpdate = true;
    const pu = smooth((t - LS(5) - 0.4) / 1.6);
    this.printSheet.visible = set === "room" && t >= LS(5) - 0.2 && t < LS(8) - 1;
    this.printSheet.position.set(1.3, 0.82, -2.0 + 0.55 * pu);
    // ---- cast ----
    const yawTo = (x: number, z: number) => Math.atan2(cam.position.x - (o + x), cam.position.z - z);
    const tierOf = (x: number, z: number) => { const d = cam.position.distanceTo(new THREE.Vector3(o + x, 1.2, z)); return d < 2.5 ? 0 : d < 5.5 ? 1 : 2; };
    this.lucas.hide(); this.durand.hide(); this.parrot.hide();
    const show = (card: Card, who: "lucas" | "durand", x: number, z: number, scale: number, expr: Expr, extra: Partial<FrontOpts> = {}) => {
      const out = who === "lucas" ? LUCAS : DURAND;
      const opts: FrontOpts = { mode: "stand", expr, blink: blinkAt(t, who === "lucas" ? 3 : 7), light: -2.1, seed: who === "lucas" ? 2 : 5, ...extra };
      if (opts.phase !== undefined) opts.phase = q(opts.phase);
      const tex = charTex(out, who, opts, tierOf(x, z));
      card.show(tex, o + x, 0, z, scale, yawTo(x, z));
    };
    const id = shot.id;
    if (set === "class") {
      if (id === 1 || id === 7) show(this.durand, "durand", -1.2, -3.55, 0.88, id === 1 ? "stern" : (t > LS(6) + 2.5 ? "pained" : "stern"), { look: id === 7 ? -0.6 : 0 });
      if (id === 13) show(this.durand, "durand", 0.95, -3.3, 0.9, t > LS(11) + 4 ? "smile" : "neutral");
      if (id === 15) {
        show(this.durand, "durand", -1.2, -3.55, 0.88, t > LS(13) + 1.6 ? "smile_closed" : "neutral");
        show(this.lucas, "lucas", -0.15, -0.9, 0.8, t > LS(13) + 1.6 ? "relief" : "nervous");
      }
    }
    if (set === "room") {
      const ex: Record<number, Expr> = { 2: "nervous", 3: "neutral", 4: "grin", 5: "smile", 6: "smile", 10: "grin", 11: t > LS(9) + 1 ? "shock" : "grin", 12: "neutral" };
      show(this.lucas, "lucas", -0.5, -2.7, 0.74, ex[id] ?? "neutral", { look: id === 2 ? 0 : 0.8, mode: "stand" });
      if (id === 12) {
        const bob = Math.sin(t * 7) * 0.012, wing = Math.sin(t * 9) > 0 ? 1 : 0;
        this.parrot.show(parrotTex(wing), o + 0.75, 1.4 + bob, -2.2, 1, yawTo(0.75, -2.2), false);
      }
    }
    if (set === "cdi") {
      if (id === 8) {
        const u = clamp01((t - LS(7)) / 3.2), x = camAt(shot, f).look[0] - 200;
        show(this.durand, "durand", x, -2.5, 0.88, u > 0.7 ? "nervous" : "stern", { mode: "stroll", phase: t * 1.0, look: 0.6 });
      }
      if (id === 9) show(this.durand, "durand", 3.65, -2.55, 0.9, t > LS(7) + 5 ? "shock" : "stern");
      if (id === 14) {
        const u = clamp01((t - LS(12)) / 3.0), x = 1.0 - 1.0 * u;
        show(this.lucas, "lucas", x, -2.45, 0.82, u > 0.9 ? "relief" : "smile", { mode: "stroll", phase: t * 1.0 });
      }
    }
    void LE; void box;
  }
}
