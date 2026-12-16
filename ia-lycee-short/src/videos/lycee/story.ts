// "Le livre qui n'existait pas": 65 s, shots timed to the voice lines (words.json).
import W from "./words.json";
export const FPS = 30;
export const TOTAL = 1950;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const LINES = W.lines as { i: number; s: number; e: number; text: string }[];
/** start / end (s) of voice line i */
export const LS = (i: number) => LINES[i].s;
export const LE = (i: number) => LINES[i].e;
export type SetName = "class" | "room" | "cdi";
export const ORIGIN: Record<SetName, number> = { class: 0, room: 100, cdi: 200 };
export type Cam = { p0: V3; l0: V3; p1: V3; l1: V3; fov: number; roll: number };
export type Shot = { id: number; a: number; b: number; set: SetName; cam: Cam; dof: number };
const cam = (p0: V3, l0: V3, p1: V3, l1: V3, fov = 40, roll = 0): Cam => ({ p0, l0, p1, l1, fov, roll });
// starts: each shot starts 2 frames before its word
const st = (t: number) => Math.round(t * FPS) - 2;
const defs: { t: number; set: SetName; cam: Cam; dof: number }[] = [
  { t: 0, set: "class", dof: 11, cam: cam([-1.2, 1.7, -0.1], [-1.2, 1.05, -2.6], [-1.2, 1.4, -0.9], [-1.2, 0.95, -2.5], 38, 0.04) },
  { t: LS(1), set: "room", dof: 0, cam: cam([100.1, 1.5, 1.7], [100.1, 1.0, -2.2], [100.1, 1.45, 1.3], [100.1, 1.0, -2.2], 46) },
  { t: LS(2), set: "room", dof: 9, cam: cam([100.4, 1.1, 0.1], [100.4, 1.0, -2.18], [100.4, 1.06, -0.2], [100.4, 1.0, -2.18], 44, -0.04) },
  { t: LS(3), set: "room", dof: 9, cam: cam([100.4, 1.08, 0.0], [100.4, 1.0, -2.18], [100.4, 1.05, -0.3], [100.4, 1.0, -2.18], 44) },
  { t: LS(4), set: "room", dof: 9, cam: cam([100.4, 1.05, 0.05], [100.4, 1.0, -2.18], [100.4, 1.02, -0.3], [100.4, 0.98, -2.18], 44, 0.04) },
  { t: LS(5), set: "room", dof: 8, cam: cam([101.7, 1.3, 0.0], [101.25, 0.92, -2.1], [101.5, 1.25, -0.5], [101.25, 0.9, -2.1], 44) },
  { t: LS(6), set: "class", dof: 0, cam: cam([1.8, 1.6, 3.0], [-1.2, 1.15, -2.6], [0.4, 1.5, 2.0], [-1.2, 1.15, -2.6], 46, -0.04) },
  { t: LS(7), set: "cdi", dof: 5, cam: cam([197, 1.5, 1.0], [197, 1.35, -2.5], [203, 1.5, 1.0], [203, 1.35, -2.5], 46) },
  { t: LS(7) + 3.2, set: "cdi", dof: 9, cam: cam([203, 1.1, 0.6], [203, 1.05, -1.68], [203, 1.05, 0.2], [203, 1.05, -1.68], 44) },
  { t: LS(8), set: "room", dof: 9, cam: cam([100.4, 1.1, 0.1], [100.4, 1.0, -2.18], [100.4, 1.06, -0.25], [100.4, 1.0, -2.18], 44) },
  { t: LS(9), set: "room", dof: 11, cam: cam([100.4, 1.05, -0.2], [100.4, 1.0, -2.18], [100.4, 1.0, -0.7], [100.4, 0.98, -2.18], 44, 0.05) },
  { t: LS(10), set: "room", dof: 4, cam: cam([100.7, 1.5, 0.4], [100.45, 1.25, -2.1], [100.6, 1.5, -0.1], [100.45, 1.25, -2.1], 46) },
  { t: LS(11), set: "class", dof: 4, cam: cam([-0.55, 1.8, 2.7], [-0.55, 1.8, -3.9], [-0.55, 1.85, 2.2], [-0.55, 1.85, -3.9], 52) },
  { t: LS(12), set: "cdi", dof: 5, cam: cam([200.4, 1.45, 0.6], [200.2, 1.3, -2.5], [200.2, 1.4, 0.0], [200.2, 1.3, -2.5], 46, -0.03) },
  { t: LS(13), set: "class", dof: 10, cam: cam([-1.2, 1.55, -0.9], [-1.2, 0.8, -2.2], [-0.3, 1.45, 1.1], [-0.7, 1.15, -2.3], 36) },
];
export const SHOTS: Shot[] = defs.map((d, i) => ({ id: i + 1, a: i ? st(d.t) : 0, b: i + 1 < defs.length ? st(defs[i + 1].t) : TOTAL, set: d.set, cam: d.cam, dof: d.dof }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const camAt = (s: Shot, f: number) => {
  const u = smooth((f - s.a) / Math.max(1, s.b - s.a - 1)), c = s.cam;
  const m = (a: V3, b: V3) => a.map((v, i) => v + (b[i] - v) * u) as V3;
  return { pos: m(c.p0, c.p1), look: m(c.l0, c.l1), fov: c.fov, roll: c.roll * Math.sin(u * Math.PI) };
};
