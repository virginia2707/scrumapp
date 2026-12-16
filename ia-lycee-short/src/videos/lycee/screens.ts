// Every on-screen text is French. Canvas drawings redrawn per frame from the voice timeline.
import { LS, LE, clamp01 } from "./story";
type G = CanvasRenderingContext2D;
const SANS = "'Helvetica Neue', Arial, 'Liberation Sans', sans-serif";
const typed = (s: string, t: number, t0: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
const rr = (g: G, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
};
const wrap = (g: G, text: string, x: number, y: number, maxW: number, lh: number) => {
  let line = "", yy = y;
  for (const w of text.split(" ")) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t;
  }
  if (line) g.fillText(line, x, yy);
  return yy + lh;
};

/** laptop screen 800x500 */
export const drawLaptop = (g: G, t: number) => {
  g.fillStyle = "#f4f6fb"; g.fillRect(0, 0, 800, 500);
  g.fillStyle = "#2b2f4a"; g.fillRect(0, 0, 800, 54);
  g.fillStyle = "#fff"; g.font = `bold 26px ${SANS}`; g.textBaseline = "middle"; g.fillText("ChatIA  •  Assistant", 20, 28);
  g.textBaseline = "alphabetic";
  const t2 = LS(2), t3 = LS(3), t4 = LS(4);
  if (t < t2 - 0.3) { // empty essay, blinking cursor
    g.fillStyle = "#222"; g.font = `bold 34px ${SANS}`; g.fillText("Dissertation de philo", 30, 120);
    g.font = `26px ${SANS}`; g.fillStyle = "#666"; g.fillText("Peut-on tout savoir ?", 30, 165);
    g.fillStyle = "#999"; g.fillText("Rendu : demain, 8 h", 30, 205);
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#222"; g.fillRect(30, 240, 3, 34); }
    return;
  }
  if (t >= t4 - 0.2 && t < LS(8) - 0.3) { // the generated essay, the invented references highlighted
    g.fillStyle = "#fff"; g.fillRect(0, 54, 800, 446);
    g.fillStyle = "#222"; g.font = `bold 30px ${SANS}`; g.fillText("Peut-on tout savoir ?", 30, 110);
    g.fillStyle = "#c9ccd6";
    for (let i = 0; i < 5; i++) g.fillRect(30, 135 + i * 26, i % 2 ? 640 : 730, 12);
    const u = clamp01((t - t4) / 1.4);
    if (u > 0) {
      g.fillStyle = "#fff2a8"; g.fillRect(24, 282, 752 * Math.min(1, u * 1.6), 70);
      g.fillStyle = "#222"; g.font = `italic 27px ${SANS}`;
      g.fillText(typed("« Penser, c'est tricher avec soi-même. »", t, t4 + 0.2, 36), 34, 312);
      g.font = `bold 24px ${SANS}`; g.fillText(typed("— Emmanuel Kant", t, t4 + 1.6, 30), 34, 342);
    }
    const u2 = clamp01((t - t4 - 2.2) / 1.2);
    if (u2 > 0) {
      g.fillStyle = "#fff2a8"; g.fillRect(24, 372, 752 * Math.min(1, u2 * 1.6), 76);
      g.fillStyle = "#222"; g.font = `24px ${SANS}`;
      g.fillText(typed("Réf. : J. Kantor, « Le Grand Livre de la Raison »,", t, t4 + 2.4, 34), 34, 402);
      g.fillText(typed("éditions de l'Aurore, 1789", t, t4 + 3.8, 34), 34, 434);
    }
    return;
  }
  // chat
  const msgs: { t: number; me: boolean; text: string }[] = [
    { t: t2 + 2.4, me: true, text: "Écris-moi tout." },
    { t: t2 + 3.6, me: false, text: "Bien sûr ! Voici ta dissertation complète." },
    { t: t3 + 1.0, me: false, text: "Terminé en 3 secondes ✓" },
    { t: t3 + 2.4, me: true, text: "Encore un peu plus ?" },
    { t: t3 + 3.4, me: false, text: "Avec citations et références !" },
    { t: LS(8) + 0.2, me: false, text: "Mes sources sont fiables à 100 % !" },
  ];
  let y = 78;
  for (const m of msgs) {
    if (m.t > t) continue;
    if (t >= LS(8) - 0.3 && m.t < LS(8)) continue;
    if (t < LS(8) - 0.3 && m.t >= LS(8)) continue;
    const txt = typed(m.text, t, m.t, m.me ? 14 : 26);
    g.font = `26px ${SANS}`;
    const w = Math.min(560, g.measureText(m.text).width + 40), x = m.me ? 780 - w : 20;
    rr(g, x, y, w, 70, 18, m.me ? "#3a6df0" : "#e8eaf2");
    g.fillStyle = m.me ? "#fff" : "#1a1d2e";
    g.fillText(txt, x + 20, y + 44);
    y += 84;
  }
  if (t >= LS(8) - 0.3 && t < LE(8) + 0.5) { g.fillStyle = "#2a9d4b"; g.font = `bold 64px ${SANS}`; g.fillText("✓", 700, 440); }
  if (t >= LS(9) - 0.1) { // "Malheureusement": the stamp lands
    const u = clamp01((t - LS(9) - 0.9) / 0.25);
    if (u > 0) {
      g.save(); g.translate(400, 330); g.rotate(-0.16); g.scale(1.6 - 0.6 * u, 1.6 - 0.6 * u); g.globalAlpha = u;
      g.strokeStyle = "#d62828"; g.fillStyle = "#d62828"; g.lineWidth = 8;
      g.strokeRect(-290, -48, 580, 96); g.font = `bold 54px ${SANS}`; g.textAlign = "center"; g.fillText("SOURCE INTROUVABLE", 0, 19);
      g.restore(); g.textAlign = "left"; g.globalAlpha = 1;
    }
  }
};

/** printed copy 512x724; v=0 the invented reference (circled in red), v=1 the corrected final copy */
export const drawPaper = (g: G, t: number, v: number) => {
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 512, 724);
  g.fillStyle = "#222"; g.font = `bold 26px ${SANS}`; g.fillText("Dissertation de philosophie", 36, 60);
  g.font = `20px ${SANS}`; g.fillStyle = "#555"; g.fillText("Lucas M. — Terminale", 36, 90);
  g.fillStyle = "#222"; g.font = `bold 22px ${SANS}`; g.fillText("Peut-on tout savoir ?", 36, 140);
  g.fillStyle = "#cfd2da";
  for (let i = 0; i < 12; i++) g.fillRect(36, 170 + i * 26, i % 3 === 2 ? 330 : 440, 10);
  g.fillStyle = "#222"; g.font = `italic 20px ${SANS}`;
  g.fillText(v ? "« Je pense, donc je suis. » — Descartes" : "« Penser, c'est tricher avec soi-même. »", 36, 520);
  g.font = `18px ${SANS}`;
  g.fillText(v ? "Réf. : E. Kant, « Critique de la raison pure »" : "Réf. : J. Kantor, « Le Grand Livre de la Raison »", 36, 570);
  const t0 = v ? LS(13) + 1.6 : 1.8;
  const u = clamp01((t - t0) / 0.7);
  if (!v && u > 0) {
    g.strokeStyle = "#d62828"; g.lineWidth = 5; g.beginPath();
    g.ellipse(250, 565, 238 * Math.min(1, u * 1.2), 28, -0.02, 0, Math.PI * 2 * u); g.stroke();
  }
  if (v) {
    g.fillStyle = "#d62828"; g.font = `italic bold 30px ${SANS}`;
    g.fillText(typed("Enfin, un vrai Kant !", t, t0, 18), 36, 650);
    g.font = `bold 52px ${SANS}`; if (t > t0 + 1.4) g.fillText("12/20", 330, 100);
  }
};

/** CDI catalogue 800x500 */
export const drawCatalog = (g: G, t: number) => {
  const t0 = LS(7) + 3.0;
  g.fillStyle = "#eef3ea"; g.fillRect(0, 0, 800, 500);
  g.fillStyle = "#2f6b45"; g.fillRect(0, 0, 800, 70); g.fillStyle = "#fff"; g.font = `bold 32px ${SANS}`; g.fillText("Catalogue du CDI", 24, 46);
  rr(g, 24, 100, 752, 64, 10, "#fff", "#8aa896"); g.fillStyle = "#222"; g.font = `26px ${SANS}`;
  g.fillText(typed("Le Grand Livre de la Raison", t, t0 + 0.2, 20) + (Math.floor(t * 2) % 2 ? "|" : ""), 40, 142);
  if (t > t0 + 1.9) {
    g.fillStyle = "#d62828"; g.font = `bold 54px ${SANS}`; g.fillText("0 résultat", 24, 260);
    g.fillStyle = "#555"; g.font = `26px ${SANS}`; g.fillText("Aucune notice ne correspond à votre recherche.", 24, 310);
    g.fillText("Auteur « J. Kantor » : inconnu.", 24, 350);
  }
};

/** blackboard 1500x1000 */
export const drawBoard = (g: G, t: number) => {
  g.fillStyle = "#274a3c"; g.fillRect(0, 0, 1500, 1000);
  g.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 6; i++) g.fillRect(0, 60 + i * 160, 1500, 20);
  if (t > LS(12)) return;
  g.font = `bold 118px "Comic Sans MS", ${SANS}`;
  const t0 = LS(11), lines: [string, number, string][] = [
    ["L'IA pour", 0.4, "#f4f1e6"], ["COMPRENDRE", 1.1, "#f4f1e6"], ["jamais pour", 2.6, "#f4f1e6"], ["COPIER", 3.3, "#f4f1e6"],
    ["✓ Je vérifie", 4.6, "#ffd966"], ["chaque source", 5.3, "#ffd966"]];
  lines.forEach(([txt, dt, col], i) => { g.fillStyle = col; g.fillText(typed(txt, t, t0 + dt, 16), 70, 150 + i * 150); });
};

/** wall clock face 200x200, static 21:47 */
export const drawClock = (g: G) => {
  g.fillStyle = "#fff"; g.beginPath(); g.arc(100, 100, 94, 0, 7); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = 8; g.stroke();
  g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + 40 * Math.sin(-0.45), 100 - 40 * Math.cos(-0.45)); g.stroke();
  g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + 66 * Math.sin(4.2), 100 - 66 * Math.cos(4.2)); g.stroke();
};
