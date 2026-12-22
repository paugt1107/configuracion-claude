// Piezas de dibujo plano con contorno grueso. Todo es función del tiempo: mismo guion → mismo vídeo.
export const T = "#231B36"; // tinta
export const C = { crema: "#FFF4DC", cielo: "#BFE8FF", menta: "#BFF0DA", rosa: "#FFD3D0", lila: "#DDD3FF", noche: "#2E2560", sol: "#FFC83D", coral: "#FF6B5E",
  verde: "#23B99A", azul: "#4C8DFF", morado: "#8B62F0", piel: "#F7B78C", pielO: "#E99B6C", blanco: "#FFFFFF", naranja: "#FF9A3D", gris: "#C9C6D6" };
export const G = 9; // grosor del contorno

// ---------- tiempo
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
export const tramo = (t, a, d) => suave((t - a) / d); // 0→1 suave desde el segundo a
export const muelle = (t, a, d = 0.55) => { const x = (t - a) / d; return x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9.5 * x); }; // aparece con rebote
export const onda = (t, hz = 1, f = 0) => Math.sin(2 * Math.PI * hz * t + f);
export const azar = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- formas
export const g = (tr, ...h) => `<g transform="${tr}">${h.join("")}</g>`;
export const mv = (x, y, s = 1, r = 0, sy = s) => `translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})`;
export const p = (d, f = "none", w = G, st = T, x = "") => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
export const c = (x, y, r, f, w = G, st = T) => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
export const e = (x, y, rx, ry, f, w = G, st = T) => `<ellipse cx="${x}" cy="${y}" rx="${Math.max(0, rx)}" ry="${Math.max(0, ry)}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
export const r = (x, y, w, h, rr, f, gw = G, st = T) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${f}" stroke="${st}" stroke-width="${gw}"/>`;
export const sombra = (x, y, rx, o = 0.16) => `<ellipse cx="${x}" cy="${y}" rx="${Math.max(0, rx)}" ry="${Math.max(0, rx * 0.11)}" fill="${T}" opacity="${o}"/>`;
export const txt = (s, x, y, tam, f = T, peso = 700, anc = "middle") => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="${peso}" font-size="${tam}" fill="${f}" text-anchor="${anc}">${s}</text>`;
const lienzo = document.createElement("canvas").getContext("2d");
export const ancho = (s, tam) => { lienzo.font = `700 ${tam}px Fredoka`; return lienzo.measureText(s).width; };
export function pastilla(s, x, y, k = 1, f = T, col = "#fff", tam = 46) {
  if (k <= 0.01) return "";
  const w = ancho(s, tam) + 72;
  return g(mv(x, y, k), r(-w / 2, -tam * 0.85, w, tam * 1.7, tam * 0.85, f, f === T ? 0 : 7), txt(s, 0, tam * 0.35, tam, col));
}
// miembro: línea gorda redondeada con contorno (dedos, brazos, patas)
const lin = (pts) => "M" + pts.map((q) => q.join(" ")).join(" L");
const cur = (pts) => pts.length < 3 ? lin(pts) : `M${pts[0].join(" ")} Q${pts[1].join(" ")} ${pts[2].join(" ")}`;
export const miembros = (L) => L.map(([pt, w]) => p(cur(pt), "none", w + G * 2)).join("") + L.map(([pt, w, f]) => p(cur(pt), "none", w, f)).join("");

// ---------- mano humana con manga (mira a la derecha; el brazo sale por la izquierda)
const POSES = { // dedos: [base, codo, punta] · el último es el pulgar
  abierta: [[[40, -48], [100, -62], [158, -72]], [[52, -16], [124, -20], [180, -22]], [[50, 18], [116, 22], [168, 26]], [[38, 48], [92, 62], [134, 72]], [[-10, -50], [22, -112], [70, -132]]],
  punta: [[[40, -44], [120, -48], [200, -48]], [[52, -8], [118, -6], [74, 6]], [[50, 22], [108, 26], [70, 36]], [[38, 48], [88, 56], [54, 62]], [[-6, -44], [40, -20], [86, -12]]],
  pinza: [[[40, -40], [118, -60], [142, -8]], [[52, -8], [122, -22], [138, 18]], [[50, 22], [112, 24], [118, 46]], [[38, 48], [92, 58], [92, 72]], [[-6, -44], [50, -78], [120, -46]]],
  puno: [[[40, -44], [112, -48], [80, -34]], [[52, -12], [120, -14], [82, -4]], [[50, 20], [114, 22], [78, 28]], [[38, 48], [98, 54], [64, 56]], [[-6, -46], [44, -66], [96, -60]]],
};
export function mano({ x, y, giro = 0, s = 1, esp = false, pose = "abierta", a = null, k = 0, manga = C.coral, largo = 900 }) {
  const P = POSES[pose].map((d, i) => a ? d.map((q, j) => q.map((v, m) => mez(v, POSES[a][i][j][m], k))) : d);
  const dedos = P.slice(0, 4), pul = P[4];
  return g(`translate(${x} ${y}) rotate(${giro}) scale(${s} ${esp ? -s : s})`,
    miembros([[[[-150, 0], [-60, 0]], 92, C.piel], ...dedos.map((d) => [d, 40, C.piel]), [[[-14, -8], [22, 2]], 104, C.piel]]),
    ...dedos.slice(0, 3).map((d, i) => p(`M${mez(d[0][0], d[1][0], 0.15)} ${d[0][1] + 17 + i} L${mez(d[0][0], d[1][0], 0.75)} ${mez(d[0][1], d[1][1], 0.75) + 19}`, "none", 5, C.pielO)),
    miembros([[pul, 42, C.piel]]), p(`M${pul[2][0] - 6} ${pul[2][1] - 9} q14 -4 18 6`, "none", 6, "#FFE0C8"),
    r(-largo - 150, -74, largo, 148, 20, manga), `<rect x="${-largo - 150}" y="28" width="${largo - 6}" height="40" fill="${T}" opacity=".13"/>`,
    r(-186, -82, 62, 164, 18, "#fff"), c(-155, 44, 9, T, 0));
}

// ---------- la gallina: la presentadora
export function gallina({ x, y, s = 1, t, habla = 0, mira = [0, 0], izq = 20, der = 20, ojos = "normal", gafas = 0, giro = 0, est = 1, ceja = 0, anda = 0 }) {
  const resp = onda(t, 0.8) * 0.012, by = onda(t, 1.6) * 5 * anda;
  const parp = ojos === "normal" && (t % 2.7) < 0.12 ? 0.08 : 1;
  const ala = (lado, ang) => g(`translate(${lado * 168} -372) rotate(${lado * -ang}) scale(${lado} 1)`,
    p("M-22 -34 C52 -58 104 -14 128 60 C146 112 150 146 128 168 C114 182 98 172 96 156 C94 184 66 194 54 166 C46 188 18 184 16 152 C-10 110 -34 30 -22 -34Z", "#FFF9EE"),
    p("M-10 26 C2 84 14 120 22 150 C30 172 46 168 52 150 C58 178 84 176 92 146", "none", 0, T), p("M52 96 q6 28 2 54 M92 88 q8 30 4 60", "none", 6, "#D9CDBE"));
  const ojo = (ox) => {
    if (ojos === "cerrados") return p(`M${ox - 30} -520 q30 26 60 0`, "none", 11);
    if (ojos === "feliz") return p(`M${ox - 32} -508 q32 -44 64 0`, "none", 12);
    const R = ojos === "sorpresa" ? 54 : 44;
    return g(`translate(${ox} -520) scale(1 ${parp})`, e(0, 0, R * 0.92, R, "#fff"), c(mira[0] * 17, mira[1] * 17, ojos === "sorpresa" ? 17 : 23, T, 0), c(mira[0] * 17 + 8, mira[1] * 17 - 9, 8, "#fff", 0));
  };
  const b = habla * 34; // apertura del pico
  const cr = onda(t, 1.1) * 4 + by;
  return sombra(x, y + 6, 190 * s) + g(`translate(${x} ${y + by}) rotate(${giro}) scale(${s * (1 - resp + (1 - est) * 0.5)} ${s * (est + resp)})`,
    // patas
    ...[-1, 1].map((l) => g(`translate(${l * 66} ${-(l * onda(t, 1.6) > 0 ? 14 : 0) * anda})`, p("M0 -110 V-14 M0 -14 L-44 4 M0 -14 L4 8 M0 -14 L46 4", "none", 32), p("M0 -110 V-14 M0 -14 L-44 4 M0 -14 L4 8 M0 -14 L46 4", "none", 15, C.naranja))),
    // cola
    ...[[-52, "#fff"], [-30, "#FFF9EE"], [-8, "#fff"]].map(([a, f], i) => g(`translate(-150 -190) rotate(${a + onda(t, 0.9, i) * 4})`, p("M0 30 C-90 26 -170 -10 -176 -58 C-120 -84 -40 -60 10 -20Z", f))),
    // cresta
    g(`translate(0 -640) rotate(${cr})`, p("M-74 40 C-108 -30 -58 -66 -34 -24 C-34 -98 38 -98 36 -26 C62 -66 108 -26 74 40Z", C.coral), p("M-46 10 C-58 -18 -40 -28 -30 -6", "none", 7, "#FF9C90")),
    // cuerpo
    p("M0 -668 C108 -668 148 -588 150 -500 C152 -430 206 -372 214 -264 C222 -140 136 -88 0 -88 C-136 -88 -222 -140 -214 -264 C-206 -372 -152 -430 -150 -500 C-148 -588 -108 -668 0 -668Z", "#FFFFFF"),
    p("M206 -300 C222 -140 136 -92 0 -92 C-100 -92 -172 -120 -200 -190 C-120 -130 60 -120 130 -200 C168 -244 176 -330 158 -416 C184 -380 202 -350 206 -300Z", "#EFE3D3", 0),
    p("M-60 -258 q20 26 40 0 M10 -232 q20 26 40 0 M-40 -196 q20 26 40 0 M70 -276 q18 24 36 0", "none", 7, "#D9CDBE"),
    // cara
    e(-104, -452, 26, 17, "#FFB9AE", 0), e(104, -452, 26, 17, "#FFB9AE", 0), ojo(-58), ojo(58),
    p(`M-98 ${-588 - ceja * 14} q34 ${-18 - ceja * 10} 62 ${ceja * 6} M98 ${-588 - ceja * 14} q-34 ${-18 - ceja * 10} -62 ${ceja * 6}`, "none", 11),
    // barba y pico
    p(`M-20 ${-420 + b} C-46 ${-372 + b} -34 ${-332 + b} -8 ${-338 + b} C-4 ${-346 + b} 4 ${-346 + b} 8 ${-338 + b} C34 ${-332 + b} 46 ${-372 + b} 20 ${-420 + b}Z`, C.coral),
    b > 2 ? p(`M-44 -452 Q0 ${-400 + b * 1.7} 44 -452Z`, "#7A1F33") + p(`M-36 ${-440 + b * 0.5} Q0 ${-398 + b * 1.9} 36 ${-440 + b * 0.5} Q0 ${-418 + b} -36 ${-440 + b * 0.5}Z`, "#F08A2A") : "",
    p("M-54 -456 C-34 -500 34 -500 54 -456 C30 -424 -30 -424 -54 -456Z", C.sol), p("M-24 -470 q16 -12 34 -10", "none", 7, "#FFE79A"),
    gafas > 0.01 ? g(`translate(0 ${mez(-260, 0, gafas)})`, ...[-60, 60].map((o) => c(o, -518, 66, "rgba(160,220,255,.28)", 12)), p("M-8 -530 q8 -8 16 0", "none", 12)) : "",
    ala(-1, izq), ala(1, der));
}

// ---------- objetos
export function bola(x, y, R, f, giro = 0, num = "") {
  return g(`translate(${x} ${y}) rotate(${giro})`, c(0, 0, R, f, G * lim(R / 60, 0.45, 1)), num !== "" ? c(0, 0, R * 0.56, "#fff", 0) + txt(num, 0, R * 0.25, R * 0.68) : "",
    p(`M${-R * 0.62} ${-R * 0.3} A${R * 0.7} ${R * 0.7} 0 0 1 ${-R * 0.12} ${-R * 0.68}`, "none", R * 0.13, "#fff", 'opacity=".75"'));
}
export function estrella(x, y, R, f = C.sol, giro = 0, w = G) {
  const q = [...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, m = i % 2 ? R * 0.48 : R; return [Math.cos(a) * m, Math.sin(a) * m].map((v) => v.toFixed(1)).join(" "); });
  return g(mv(x, y, 1, giro), p("M" + q.join("L") + "Z", f, w));
}
export function rayos(x, y, R, t, f, o = 0.5, n = 12) {
  return `<g transform="translate(${x} ${y}) rotate(${t * 18})" opacity="${o}">` + [...Array(n)].map((_, i) => `<path transform="rotate(${i * 360 / n})" d="M0 0 L${-R * 0.13} ${-R} L${R * 0.13} ${-R}Z" fill="${f}"/>`).join("") + "</g>";
}
export function chispas(x, y, t, a, n = 10, R = 210, col = [C.sol, C.coral, C.verde, C.azul]) { // estallido en el segundo a
  const k = (t - a) / 0.7; if (k <= 0 || k >= 1) return "";
  return [...Array(n)].map((_, i) => { const an = i * 2 * Math.PI / n + 0.3, d = R * (1 - (1 - k) ** 3), q = R * 0.22 * (1 - k); return p(`M${x + Math.cos(an) * d} ${y + Math.sin(an) * d} l${Math.cos(an) * q} ${Math.sin(an) * q}`, "none", 15 * (1 - k) + 3, col[i % col.length]); }).join("");
}
export function confeti(t, a, n = 46) {
  const k = t - a; if (k < 0) return "";
  return [...Array(n)].map((_, i) => { const x = 80 + azar(i) * 920 + onda(k, 0.7, i) * 34, y = -60 - azar(i + 50) * 700 + k * (520 + azar(i + 9) * 380); return y > 1300 ? "" : g(mv(x, y, 1, k * 260 * (azar(i + 3) - 0.5) + i * 40), r(-13, -8, 26, 16 * Math.abs(onda(k, 1.2, i)) + 3, 4, [C.sol, C.coral, C.verde, C.azul, C.morado][i % 5], 0)); }).join("");
}
export function dado(x, y, L, giro, n = 6, aplasta = 1) {
  const q = L * 0.27, P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] }[n];
  const h = L / 2, z = L * 0.2;
  return g(`translate(${x} ${y}) scale(${2 - aplasta} ${aplasta}) rotate(${giro})`,
    p(`M${-h + 14} ${-h} L${-h + z + 14} ${-h - z} H${h + z - 14} Q${h + z} ${-h - z} ${h + z} ${-h - z + 14} V${h - z - 14} L${h} ${h - 14}Z`, "#FF9C90"), p(`M${h} ${-h + 6} L${h + z - 4} ${-h - z + 6}`, "none", 7),
    p(`M${h + 4} ${-h + 10} L${h + z - 5} ${-h - z + 18} V${h - z - 14} L${h + 4} ${h - 18}Z`, "#D94A45", 0), r(-h, -h, L, L, L * 0.2, C.coral), p(`M${-h + L * 0.14} ${-h + L * 0.3} Q${-h + L * 0.14} ${-h + L * 0.14} ${-h + L * 0.3} ${-h + L * 0.14}`, "none", 8, "#FFB4AA"),
    ...P.map(([a, b]) => c(a * q, b * q, L * 0.092, "#fff", 0)));
}
export function moneda(x, y, R, vuelta, cara = true) { // vuelta en giros: se ve de canto al rotar
  const k = Math.cos(vuelta * 2 * Math.PI), a = Math.max(0.05, Math.abs(k)), ver = k >= 0 ? cara : !cara;
  return g(`translate(${x} ${y})`, g(`translate(0 14) scale(1 ${a})`, c(0, 0, R, "#D9901A")), g(`scale(1 ${a})`, c(0, 0, R, C.sol), c(0, 0, R * 0.76, "#FFD968", 7, "#E0A01F"),
    a > 0.2 ? (ver ? c(-R * 0.22, -R * 0.12, R * 0.08, T, 0) + c(R * 0.22, -R * 0.12, R * 0.08, T, 0) + p(`M${-R * 0.3} ${R * 0.14} Q0 ${R * 0.5} ${R * 0.3} ${R * 0.14}`, "none", R * 0.08) : p(`M0 ${-R * 0.42} V${R * 0.42} M${-R * 0.42} 0 H${R * 0.42}`, "none", R * 0.16)) : ""));
}
const PELO = ["#5B3A29", "#2C2230", "#E9A23B", "#B4532A", "#8A8794", "#7A4A2B"], ROPA = [C.azul, C.verde, C.morado, C.sol, "#FF8FB1", "#5FC4E8"], PIEL = [C.piel, "#FFD3B0", "#C98558", "#8F5B3A", "#F2C29B"];
export function persona(x, y, s, i, t, { cresta = 0, boca = "sonrisa", brazo = 0, mira = 0, ropa = null } = {}) {
  const pe = PELO[Math.floor(azar(i) * 6)], ro = ropa || ROPA[Math.floor(azar(i + 7) * 6)], pi = PIEL[Math.floor(azar(i + 13) * 5)], tipo = Math.floor(azar(i + 21) * 3), b = onda(t, 0.7 + azar(i) * 0.5, i) * 7;
  return g(`translate(${x} ${y + b}) scale(${s}) rotate(${onda(t, 0.5, i * 2) * 2})`,
    tipo === 1 ? p("M-84 -190 C-120 -60 -96 0 -70 10 H70 C96 0 120 -60 84 -190Z", pe) : "",
    brazo > 0.01 ? miembros([[[[96, 90], [mez(130, 190, brazo), mez(140, 20, brazo)], [mez(110, 176, brazo) + onda(t, 2.4) * 16 * brazo, mez(190, -96, brazo)]], 48, ro]]) + c(mez(110, 176, brazo) + onda(t, 2.4) * 16 * brazo, mez(190, -110, brazo), 32, pi) : "",
    p("M-130 210 V110 C-130 44 -80 26 0 26 C80 26 130 44 130 110 V210Z", ro), p("M-32 0 V38 Q0 66 32 38 V0Z", pi), e(0, -92, 82, 96, pi),
    tipo === 0 ? p("M-86 -96 C-96 -210 96 -214 86 -96 C62 -132 30 -146 -10 -142 C-46 -140 -70 -124 -86 -96Z", pe) : tipo === 1 ? p("M-86 -80 C-100 -214 100 -214 86 -80 C70 -140 10 -150 -20 -152 C-30 -120 -66 -110 -86 -80Z", pe) : p("M-84 -110 C-78 -196 78 -196 84 -110 C40 -134 -40 -134 -84 -110Z", pe),
    c(-28 + mira * 8, -84, 9, T, 0), c(28 + mira * 8, -84, 9, T, 0),
    boca === "sonrisa" ? p("M-24 -46 Q0 -22 24 -46", "none", 8) : boca === "triste" ? p("M-24 -34 Q0 -58 24 -34", "none", 8) : p("M-30 -54 H30 Q24 -10 0 -10 Q-24 -10 -30 -54Z", "#7A1F33", 8),
    cresta > 0.01 ? g(`translate(0 -178) scale(${cresta})`, p("M-60 22 C-88 -36 -44 -62 -26 -22 C-26 -84 30 -84 30 -22 C48 -62 88 -34 60 22Z", C.coral)) : "");
}
export function decimo(x, y, s, giro, t) { // décimo inventado: sin logos oficiales
  return g(mv(x, y, s, giro), r(-270, -165, 540, 330, 26, "#FFE9A8"), `<path d="M-265 -139 a26 26 0 0 1 26 -21 h92 v320 h-92 a26 26 0 0 1 -26 -21Z" fill="${C.verde}"/>`, p("M-147 -160 V160", "none", 6, T, 'stroke-dasharray="4 20"'),
    estrella(-206, -64, 40, C.sol, onda(t, 0.4) * 14, 7), c(-206, 62, 34, "#fff", 7), txt("20€", -206, 76, 36), txt("LOTERÍA", 62, -84, 62), r(-108, -58, 340, 112, 20, "#fff", 7), txt("05433", 62, 30, 100, C.coral), p("M-96 92 H216 M-96 122 H130", "none", 10, "#D9B45E"));
}
export const BOLAS = [C.coral, C.azul, C.verde, C.morado, "#FF8FB1", "#5FC4E8", C.naranja];
export function bolsa(x, y, s, t, lleno = 1, agita = 0) { // bolsa transparente con cordón, llena de bolas
  const id = `b${Math.round(x)}`, w = onda(t, 6) * 7 * agita, F = "M-150 -250 C-190 -190 -330 -120 -340 60 C-350 230 -230 280 0 280 C230 280 350 230 340 60 C330 -120 190 -190 150 -250Z";
  let B = "";
  for (let f = 0; f < 8; f++) for (let i = 0; i < 11; i++) {
    const n = f * 11 + i, by = 250 - f * 64; if (f / 8 > lleno) continue;
    B += bola(-330 + i * 68 + (f % 2) * 34 + onda(t, 5, n) * 7 * agita, by + azar(n) * 12 + onda(t, 6, n * 2) * 9 * agita, 37, BOLAS[Math.floor(azar(n + 5) * 7)], azar(n) * 90 - 45);
  }
  return sombra(x, y + 288 * s, 330 * s) + g(`translate(${x} ${y}) rotate(${w * 0.35}) scale(${s})`, `<clipPath id="${id}"><path d="${F}"/></clipPath>`, p(F, "#E8FBF5"), `<g clip-path="url(#${id})">${B}</g>`,
    p(F, "rgba(35,185,154,.07)"), p("M-270 -20 C-290 60 -280 130 -250 170", "none", 20, "#fff", 'opacity=".7"'));
}
export function bocaBolsa(x, y, s, t, agita = 0) { // borde de la bolsa: se pinta DELANTE de la mano que entra
  return g(`translate(${x} ${y}) rotate(${onda(t, 6) * 2.4 * agita}) scale(${s})`, p("M-172 -262 C-120 -222 120 -222 172 -262 C190 -236 176 -204 150 -196 C80 -172 -80 -172 -150 -196 C-176 -204 -190 -236 -172 -262Z", C.verde), p("M-120 -206 C-60 -192 60 -192 120 -206", "none", 7, "#7FE0CB"),
    p(`M120 -200 q50 40 ${40 + onda(t, 1) * 10} 96`, "none", 22), p(`M120 -200 q50 40 ${40 + onda(t, 1) * 10} 96`, "none", 9, C.sol));
}
