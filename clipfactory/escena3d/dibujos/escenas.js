// Dirige los dibujos: qué pasa en cada frase y en qué palabra. SPEC.escenas = [{escena, ini, fin, etiqueta, clave, palabras:[{w,a,b}]}]
import * as D from "./piezas.js";
const { T, C, lim, mez, suave, tramo, muelle, onda, azar, g, mv, p, c, e, r, sombra, txt, miembros, pastilla, mano, gallina, bola, estrella, rayos: rayosD, chispas, confeti, dado, moneda, persona, decimo, bolsa, bocaBolsa, ancho } = D;
import { DECORADOS } from "./decorados.js";
import { nuevas } from "./chica.js";
import { nacho, movilTai, ASPECTOS } from "./nacho.js";
let conDecorado = false; // con escenario detrás sobran los rayos
const rayos = (...a) => conDecorado ? "" : rayosD(...a);
const S = window.SPEC, svg = document.getElementById("s");
// decorados 3D realistas (cine.js): solo se cargan si el guion los pide
const CINE = (S.portada && S.portada.cine) || (S.escenas || []).some((e) => (e.planos || []).some((q) => q.cine)) ? await import("./cine.js") : null;
const limpio = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const todas = S.escenas.flatMap((x) => x.palabras);
const habla = (t) => { const w = todas.find((q) => t >= q.a && t <= q.b); return w ? 0.25 + 0.75 * Math.abs(Math.sin((t - w.a) * 15 + 0.6)) : 0; };
// boca según la letra que suena: a/e abren, o/u redondean, m/b/p cierran (con transición entre letras)
const BOCA = { a: [1, 1.05], e: [0.62, 1.15], i: [0.34, 1.3], y: [0.34, 1.3], o: [0.78, 0.66], u: [0.42, 0.46], m: [0, 1], b: [0, 1], p: [0, 1], v: [0.12, 1], f: [0.12, 1] };
const visema = (t) => { const w = todas.find((q) => t >= q.a - 0.03 && t <= q.b + 0.05); if (!w) return { ab: 0, an: 1 }; const L = limpio(w.w).replace(/h|(?<=q)u/g, "") || "a", u = lim((t - w.a) / Math.max(0.05, w.b - w.a)) * L.length - 0.5, i = Math.floor(u), f = (k) => k < 0 || k >= L.length ? [0.08, 1] : BOCA[L[k]] || [0.26, 1], A = f(i), Z = f(i + 1), k = suave(u - i); return { ab: mez(A[0], Z[0], k), an: mez(A[1], Z[1], k) }; };
const EN_MANO = { uva: [1, 96, 0.62], racimo: [1, 150, 0.62], copa: [1, 118, 0.85], duro: [1, 104, 0.9], periodico: [1, 20, 0.8], cafe: [1, 40, 1] };
const NACHO = (q, t, l) => { const n = q.nacho, en = n.entra ? muelle(l, 0, 0.42) : 1, fx = n.entra === "lado" ? 700 : 0, fy = n.entra && n.entra !== "lado" ? 560 : 0, golpe = 1 + 0.05 * Math.exp(-l * 12), h = EN_MANO[n.coge]; return g(mv((n.x ?? 540) + fx * (1 - en), (n.y ?? 1330) + fy * (1 - en), (n.s ?? 1.2) * golpe * (1 + 0.012 * l), n.giro || 0), nacho(t, { ...n, voz: n.calla ? null : visema(t), busto: !!n.busto, ...(h ? { mano: PIEZA[n.coge](t, {}), mup: h[1], ms: h[2] } : {}) })); };
// segundo (dentro de la escena) en que se dice una palabra; si no está, la fracción de respaldo
const cuando = (s) => (pal, resp = 0.5, vez = 1) => { let n = 0; for (const q of s.palabras) if ((limpio(q.w).startsWith(pal) || (pal === "cien" && limpio(q.w) === "100000")) && ++n === vez) return q.a - s.ini; return resp * (s.fin - s.ini); };

const E = {
  // ¿Sabes por qué nunca te toca la lotería? Te lo explica esta gallina.
  gancho(t, w, d) {
    const nun = w("nunca", 0.2), lot = w("loteria", 0.4), ex = w("explica", 0.65), ga = w("gallina", 0.85), cae = tramo(t, lot + 0.45, 0.5), en = muelle(t, lot + 0.4, 0.7);
    const temb = t > nun && t < nun + 0.5 ? onda(t, 14) * 9 : 0;
    return rayos(540, 800, 1300, t, "#fff", 0.45) +
      (cae < 1 ? g(`translate(${temb} ${cae * -1300}) rotate(${cae * -22} 540 800)`,
        mano({ x: 810, y: 960 + onda(t, 0.8) * 10, giro: 205 + onda(t, 0.7) * 3, s: 1.25, esp: true, pose: "abierta", manga: C.azul }), decimo(520, 790 + onda(t, 0.8) * 12, 1.32 * muelle(t + 0.2, 0, 0.5), -7 + onda(t, 0.6) * 4, t),
        g(mv(520, 790, muelle(t, nun, 0.4), -12), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 78), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 54, C.coral)),
        mano({ x: 0, y: 0, s: 0.01, largo: 10 })) : "") +
      (en > 0 ? gallina({ x: 540, y: mez(2050, 1240, en), s: 1.22, t, habla: habla(t + S0), gafas: tramo(t, ex, 0.35), izq: mez(18, 52 + onda(t, 1.6) * 10, tramo(t, ex, 0.3)), der: mez(20, 142 + onda(t, 2) * 9, tramo(t, ga - 0.1, 0.3)), ceja: tramo(t, ga, 0.2), giro: onda(t, 0.9) * 2, ojos: t > ga + 0.35 ? "feliz" : "normal" }) : "") +
      chispas(540, 760, t, ga, 14, 480);
  },
  // Imagina una bolsa gigante con cien mil bolas, y solo una es la tuya.
  bolsa(t, w, d) {
    const cien = w("cien", 0.4), una = w("una", 0.7, 2), tu = w("tuya", 0.88), k = muelle(t, 0.05, 0.7), ll = lim((t - 0.45) / Math.max(0.4, cien + 0.7 - 0.45));
    let ca = ""; for (let i = 0; i < 26; i++) { const q = (t - 0.35 - i * 0.075) / 0.42; if (q > 0 && q < 1) ca += bola(540 + (azar(i) - 0.5) * 210, mez(300, 760, q * q), 38, D.BOLAS[i % 7], q * 300); }
    const b = tramo(t, una - 0.1, 0.35), hun = tramo(t, tu + 0.25, 0.5), by = mez(180, 560, D.muelle(t, una - 0.1, 0.6)) + hun * 380;
    return ca + bolsa(540, 960, 1.12 * k, t, ll, t < cien + 0.9 ? 1 : 0.25) +
      (b > 0 && hun < 1 ? rayos(540, by, 330 * b * (1 - hun), t * 3, C.sol, 0.55) + bola(540, by, 82 * (1 - hun * 0.5), C.sol, onda(t, 1) * 12, "★") : "") + bocaBolsa(540, 960, 1.12 * k, t, 0.6) +
      pastilla("100.000 BOLAS", 540, 1290, muelle(t, cien, 0.45), C.coral) + (hun < 0.5 ? pastilla("LA TUYA", 800, by - 10, muelle(t, tu, 0.4), C.sol, T) : "") + chispas(540, 560, t, una + 0.1, 12, 260);
  },
  // Cierras los ojos, metes la mano, y tienes que sacar justo esa.
  sacar(t, w, d) {
    const me = w("metes", 0.3), sa = w("sacar", 0.7), ju = w("justo", 0.8), baja = tramo(t, me - 0.1, 0.5), sube = tramo(t, sa - 0.05, 0.5), rev = baja * (1 - sube), y = mez(290, 850, baja) - sube * 440, x = 540 + onda(t, 2.6) * 34 * rev;
    const no = muelle(t, ju + 0.35, 0.4), neg = t > ju + 0.35 ? onda(t, 3.2) * 9 : 0;
    return g(`translate(0 ${mez(500, 0, muelle(t, 0, 0.6))})`, gallina({ x: 205, y: 1235, s: 0.72, t, habla: habla(t + S0), ojos: t < sa + 0.25 ? "cerrados" : "sorpresa", mira: [0.9, -0.6], der: mez(18, 60, sube), izq: 26 + onda(t, 1.4) * 10, giro: 3 + neg * 0.7 })) +
      bolsa(655, 985, 1.02, t, 1, rev) + g(`rotate(${neg} ${x} ${y})`, mano({ x: x + 115, y: y - 60, giro: 90, s: 1.2, pose: "abierta", a: "puno", k: sube > 0 || rev > 0.7 ? 1 : 0.2 }), sube > 0.02 ? bola(x + 112, y + 92, 74, C.azul, 0, "?") : "",
        ) + bocaBolsa(655, 985, 1.02, t, rev) + (no > 0 ? pastilla("¡ESA NO ERA!", 640, 640 + 90, no, C.coral, "#fff", 58) : "") + chispas(655, 640, t, sa + 0.35, 10, 240);
  },
  // Pues así de difícil es que te toque el Gordo.
  gordo(t, w, d) {
    const di = w("dificil", 0.35), go = w("gordo", 0.85), k = muelle(t, go - 0.12, 0.6), gir = t * 60;
    let ch = ""; for (let i = 0; i < 40; i++) { const a = i * 2.4, R = 170 + i * 15; ch += bola(540 + Math.cos(a + t * 0.5) * R * 0.95, 770 + Math.sin(a + t * 0.5) * R * 0.72, 30 + (i % 3) * 8, D.BOLAS[i % 7], gir + i * 30); }
    return `<g opacity=".95">${ch}</g>` + (k > 0 ? rayos(540, 770, 620 * k, t * 2.4, C.sol, 0.5) : "") + bola(540, 770, mez(70, 235, k) + onda(t, 1.4) * 5, C.sol, onda(t, 0.8) * 9, "") + (k > 0.05 ? g(mv(540, 770, k, onda(t, 0.8) * 6), r(-205, -72, 410, 144, 40, "#fff"), txt("EL GORDO", 0, 26, 78, C.coral)) : txt("?", 540, 800, 90)) +
      pastilla("1 ENTRE 100.000", 540, 1225, muelle(t, di, 0.5), C.sol, T, 66) + (t > go ? confeti(t, go) : "");
  },
  // ¿Y qué pinta aquí una gallina? Que es igual de difícil apellidarte Pollo,
  pollo(t, w, d) {
    const pi = w("pinta", 0.12), ig = w("igual", 0.5), ap = w("apellidarte", 0.75), po = w("pollo", 0.9), lado = tramo(t, ig - 0.1, 0.45), k = muelle(t, ap - 0.35, 0.65), esc = tramo(t, po - 0.05, 0.4);
    return gallina({ x: mez(540, 280, lado), y: 1240, s: mez(1.2, 0.86, lado), t, habla: habla(t + S0), ojos: t < ig ? "sorpresa" : "normal", mira: [lado * 0.9, lado * -0.3], izq: t < ig ? mez(20, -18 + onda(t, 2.6) * 8, tramo(t, pi, 0.25)) : 24 + onda(t, 1.2) * 8, der: t < ig ? mez(20, -18 - onda(t, 2.6) * 8, tramo(t, pi, 0.25)) : 96 + onda(t, 1.7) * 9, ceja: 1 - lado, giro: onda(t, 1.1) * 2.5 }) +
      (t < ig ? pastilla("¿YO?", 850, 470, muelle(t, pi + 0.15, 0.4), C.coral, "#fff", 78) : "") +
      (k > 0 ? g(mv(735, 760, k * 1.05, 5 + onda(t, 0.7) * 3), r(-275, -190, 550, 380, 36, "#fff"), `<path d="M-270 -154 a32 32 0 0 1 32 -32 h476 a32 32 0 0 1 32 32 v62 h-540Z" fill="${C.azul}"/>`, txt("HOLA, ME LLAMO", 0, -116, 52, "#fff"), txt("ANA", 0, 12, 100), p("M-190 140 H190", "none", 6, C.gris),
        `<svg x="-240" y="30" width="${480 * esc}" height="130" overflow="hidden">${txt("POLLO", 240, 98, 116, C.coral)}</svg>`) + (esc > 0.01 && esc < 1 ? g(mv(735 - 230 + 460 * esc, 890 + onda(t, 9) * 12, 1.2, -45), r(-16, -190, 32, 170, 8, C.sol), p("M-16 -20 H16 L0 14Z", "#FFE0C8")) : "") : "") + chispas(735, 830, t, po + 0.35, 12, 330);
  },
  // porque en España, de cada cien mil personas, más o menos solo una se apellida así.
  gente(t, w, d) {
    const ci = w("cien", 0.35), so = w("solo", 0.7), un = w("una", 0.75), al = tramo(t, 0.15, Math.max(0.6, ci + 0.5)), z = mez(2.1, 1, al), foco = tramo(t, so - 0.1, 0.4); let H = "", yo = "";
    for (let f = 0; f < 9; f++) { const s = 0.4 + f * 0.04, n = 9 - Math.floor(f / 4), paso = 1130 / (n - 0.4); for (let i = 0; i < n; i++) { const k = f * 11 + i, x = 540 + (i - (n - 1) / 2) * paso + (f % 2 ? paso / 4 : -paso / 4), y = 520 + f * 92; if (f === 5 && i === 3) { yo = [x, y, s, k]; continue; } H += persona(x, y, s, k + 2, t, { mira: foco > 0.5 ? Math.sign((yo ? yo[0] : 480) - x) : onda(t, 0.3, k) }); } if (f === 5) H += "@@"; }
    const sal = muelle(t, un - 0.05, 0.5), P = persona(yo[0], yo[1] - sal * 60, yo[2] * (1 + sal * 0.75), 3, t, { cresta: sal, brazo: sal, boca: sal > 0.3 ? "abierta" : "sonrisa", ropa: C.sol });
    return `<g transform="translate(540 850) scale(${z}) translate(-540 -850)"><g>${H.replace("@@", "")}</g><rect x="-600" y="-900" width="2400" height="3400" fill="${T}" opacity="${foco * 0.62}"/>${foco > 0 ? `<g opacity="${foco}">` + rayos(yo[0], yo[1] - 70, 300, t * 3, C.sol, 0.75) + "</g>" : ""}${P}</g>` +
      `<rect x="0" y="1290" width="1080" height="640" fill="${fondoDe("gente")}"/>` + p("M-20 1290 H1100", "none", 10) + pastilla("¡YO SOY POLLO!", lim(yo[0] + 90, 330, 750), yo[1] - 420, muelle(t, un + 0.25, 0.45), C.coral, "#fff", 60) + pastilla("100.000 PERSONAS", 540, 1290, muelle(t, ci, 0.45) * (1 - tramo(t, so, 0.3)), C.azul, "#fff", 54);
  },
  // ¿Tienes un dado en casa? Pues tendrías que sacar un seis, y otro, y otro, hasta seis seguidos,
  dados(t, w, d) {
    const s1 = w("seis", 0.45), o1 = w("otro", 0.6), o2 = w("otro", 0.7, 2), ha = w("hasta", 0.78), se = w("seguidos", 0.92), T6 = [s1, o1, o2, ha + 0.12, ha + 0.3, ha + 0.48];
    const ag = tramo(t, 0.05, 0.3), tira = tramo(t, s1 - 0.42, 0.22), fuera = tramo(t, s1 + 0.1, 0.4); let D6 = "", n = 0;
    T6.forEach((a, i) => { const X = 235 + (i % 3) * 300, Y = i < 3 ? 660 : 1010, k = lim((t - (a - 0.38)) / 0.38); if (k <= 0) return; if (k >= 1) n++; const reb = k < 1 ? 0 : Math.abs(Math.sin((t - a) * 13)) * 60 * Math.exp(-(t - a) * 6), pl = k < 1 ? 1 : 1 - 0.18 * Math.exp(-(t - a) * 9) * Math.cos((t - a) * 26), fin = se > 0 && t > se ? -Math.abs(onda(t - se, 1.5, -i * 0.5)) * 34 : 0;
      D6 += sombra(X + 10, Y + 122, 120 * k) + dado(mez(540, X, k), mez(1180, Y, k) - Math.sin(k * Math.PI) * 420 - reb + fin, 190, (1 - k) * -640, k < 1 ? 1 + Math.floor(t * 20 + i) % 6 : 6, pl) + (k >= 1 ? chispas(X, Y, t, a, 8, 170) : ""); });
    const mx = 560 + onda(t, 5) * 26 * (1 - tira), my = 930 + onda(t, 5, 1.3) * 34 * (1 - tira);
    return (fuera < 1 ? g(`translate(${-fuera * 900} ${-tira * 60 + fuera * 200})`, (tira < 0.5 ? dado(mx + 95, my - 118 - Math.abs(onda(t, 5)) * 70, 210, onda(t, 2.5) * 46, 1 + Math.floor(t * 9) % 6) : ""), mano({ x: mx, y: my + 60, giro: -14 - tira * 12, s: 1.75 * ag, pose: "abierta", manga: C.verde })) : "") + D6 +
      (n ? pastilla(n < 6 ? `${n} ${n === 1 ? "SEIS" : "SEISES"}` : "¡6 SEISES SEGUIDOS!", 540, 1235, 1 + 0.16 * Math.exp(-(t - T6[n - 1]) * 8), n < 6 ? T : C.coral, "#fff", 58) : "") + (t > se ? confeti(t, se, 30) : "");
  },
  // y después, además, acertar cara o cruz con una moneda.
  moneda(t, w, d) {
    const ca = w("cara", 0.5), cr = w("cruz", 0.65), sa = 0.35, cae = Math.max(cr + 0.35, d * 0.8), k = lim((t - sa) / (cae - sa)), alt = Math.sin(k * Math.PI) ** 0.8, y = 930 - alt * 430 , golpe = t < sa ? tramo(t, 0, sa) : 1 - tramo(t, sa, 0.2);
    return rayos(540, 640, 720 * alt, t * 2, "#fff", 0.4) + mano({ x: 330, y: 1105 - golpe * 34 + tramo(t, sa, 0.12) * (1 - tramo(t, sa + 0.12, 0.3)) * -70, giro: -8, s: 1.7, pose: "pinza", a: "abierta", k: tramo(t, sa, 0.2), manga: C.morado }) +
      sombra(540, 1010, 110 * (1 - alt * 0.6), 0.12) + moneda(540, y, 150, k < 1 ? k * 7 : 0, true) + pastilla("CARA", 215, 560, muelle(t, ca, 0.45) * (t > cae ? 1.25 + onda(t, 2) * 0.05 : 1), C.verde, "#fff", 66) + pastilla("CRUZ", 865, 560, muelle(t, cr, 0.45) * (1 - tramo(t, cae, 0.25) * 0.35), C.azul, "#fff", 66) + chispas(540, 880, t, cae, 12, 300);
  },
  // Así que tranquilo: si nunca te toca, no es mala suerte, es que es casi imposible.
  tranquilo(t, w, d) {
    const tr = w("tranquilo", 0.12), ma = w("mala", 0.5), im = w("imposible", 0.88), sol = tramo(t, ma + 0.1, 0.6), nx = 300 + sol * 900; let ll = "";
    for (let i = 0; i < 12; i++) { const q = (t * 1.7 + azar(i)) % 1; ll += p(`M${nx - 130 + i * 24} ${590 + q * 170} l-8 34`, "none", 11, C.azul, `opacity="${1 - sol}"`); }
    return (sol > 0 ? rayos(300, 520, 330 * sol, t * 2.5, C.sol, 0.7) + c(300, 520, 112 * muelle(t, ma + 0.1, 0.7), C.sol) + (sol > 0.6 ? c(265, 505, 10, T, 0) + c(335, 505, 10, T, 0) + p("M262 540 Q300 576 338 540", "none", 9) : "") : "") + ll +
      p(`M${nx - 150} 590 C${nx - 230} 590 ${nx - 230} 480 ${nx - 140} 480 C${nx - 130} 390 ${nx} 370 ${nx + 40} 440 C${nx + 120} 410 ${nx + 190} 470 ${nx + 160} 530 C${nx + 190} 580 ${nx + 150} 592 ${nx + 120} 590Z`, "#A9A6BC") + sombra(300, 1240, 190) + persona(300, 1010, 1.1, 34, t, { boca: sol > 0.5 ? "sonrisa" : "triste", mira: sol > 0.5 ? 1 : 0, brazo: tramo(t, im, 0.3) }) +
      gallina({ x: 745, y: 1240, s: 1.0, t, habla: habla(t + S0), mira: [-0.9, 0], izq: mez(20, 78 + onda(t, 2.2) * 12, tramo(t, tr - 0.1, 0.3) * (1 - tramo(t, ma, 0.3))) + tramo(t, im - 0.1, 0.3) * 60, der: mez(22 + onda(t, 1.2) * 8, 132 + onda(t, 1.8) * 9, tramo(t, im - 0.1, 0.3)), ojos: t > im ? "feliz" : "normal", giro: onda(t, 0.9) * 2.5 }) + pastilla("CASI IMPOSIBLE", 610, 420, muelle(t, im - 0.05, 0.5), C.coral, "#fff", 66);
  },
  // Y si conoces a algún Pollo, mándale este vídeo: es tan raro como un Gordo.
  enviar(t, w, d) {
    const ma = w("mandale", 0.4), ra = w("raro", 0.72), go = w("gordo", 0.88), k = muelle(t, 0.05, 0.6), pulsa = tramo(t, ma - 0.25, 0.2) * (1 - tramo(t, ma + 0.05, 0.25)), v = tramo(t, ma + 0.1, 1.0), ax = mez(330, 960, v), ay = 830 - Math.sin(v * Math.PI * 0.85) * 420;
    return gallina({ x: 760, y: 1240, s: 0.98, t, habla: habla(t + S0), mira: [v > 0 && v < 1 ? (ax - 760) / 260 : -0.8, v > 0 && v < 1 ? -0.8 : 0], izq: mez(82 + onda(t, 1.5) * 10, 138 + onda(t, 2) * 10, tramo(t, go - 0.1, 0.3)), der: mez(24, 142 + onda(t, 2.4) * 14, tramo(t, ra - 0.1, 0.3)), ojos: t > go ? "feliz" : "normal", giro: onda(t, 1) * 3, anda: t > go ? 1 : 0 }) +
      g(mv(300, 850, k, -6 + onda(t, 0.7) * 2.5), r(-190, -360, 380, 720, 56, T, 0), r(-166, -322, 332, 644, 34, C.lila, 0), g(mv(0, 118, 0.36), gallina({ x: 0, y: 0, s: 1, t: t + 1, habla: habla(t + S0), izq: 40, der: 110 })), r(-130, 180, 260, 96, 48, pulsa > 0.3 ? "#16907A" : C.verde, 8), txt("ENVIAR", 0, 246, 54, "#fff")) +
      (v < 0.35 ? mano({ x: 130 - (1 - tramo(t, 0.4, 0.4)) * 500 - v * 1400 + pulsa * 18, y: 1150 - pulsa * 10, giro: -14, s: 0.95, pose: "punta", manga: C.coral }) : "") +
      (v > 0 && v < 1 ? g(mv(ax, ay, 1.15, -28 + v * 50), p("M-90 -10 L100 -70 L30 80 L0 26Z", "#fff"), p("M0 26 L100 -70 L-26 8", "none"), p("M0 26 L-14 74 L30 44", C.gris)) + p(`M330 830 Q${mez(330, 600, v)} ${ay - 60} ${ax - 90} ${ay + 20}`, "none", 8, T, 'stroke-dasharray="4 24" opacity=".5"') : "") + (t > go - 0.1 ? confeti(t, go - 0.1, 60) : "");
  },
};

Object.assign(E, {
  // cabeza que explota: «la última…»
  cabeza(t, w, d) {
    const k = muelle(t, 0, 0.4), ex = tramo(t, 0.35, 0.25);
    return rayos(540, 760, 1400, t * 4, "#fff", 0.5) + gallina({ x: 540 + onda(t, 11) * 7 * (1 - ex), y: 1240 + (1 - k) * 700, s: 1.24, t, habla: habla(t + S0), ojos: "sorpresa", izq: 140 + onda(t, 3) * 10, der: 140 - onda(t, 3) * 10, ceja: 1 }) +
      (ex > 0 ? g(mv(540, 400, ex * (1 + onda(t, 3) * 0.05)), p("M-190 40 C-280 20 -260 -110 -160 -100 C-150 -200 -10 -220 30 -140 C110 -210 230 -130 190 -50 C270 -20 240 70 160 60 C80 90 -100 90 -190 40Z", C.naranja), p("M-100 10 C-140 -40 -60 -90 -20 -50 C20 -110 110 -70 90 -10 C70 40 -60 40 -100 10Z", C.sol, 0)) : "") + chispas(540, 420, t, 0.4, 16, 520) + chispas(540, 420, t, 0.75, 12, 420);
  },
  // tarjeta con el nombre
  nombre(t, w, d) {
    const po = w("pollo", 0.5), k = muelle(t, 0, 0.45), z = muelle(t, po - 0.06, 0.4);
    return rayos(540, 800, 1300, t * 3, "#fff", 0.45) + g(mv(540, 800, k * 1.55, -4 + onda(t, 0.9) * 3), r(-275, -190, 550, 380, 36, "#fff"), `<path d="M-270 -154 a32 32 0 0 1 32 -32 h476 a32 32 0 0 1 32 32 v62 h-540Z" fill="${C.azul}"/>`, txt("HOLA, ME LLAMO", 0, -116, 52, "#fff"), txt("ANA", 0, 0, 92), z > 0 ? g(mv(0, 105, z * (1 + 0.5 * Math.exp(-(t - po) * 9)), -3), txt("POLLO", 0, 42, 132, C.coral)) : "") + chispas(540, 940, t, po, 16, 560);
  },
  // seis seises a toda pastilla
  seises(t, w, d) {
    const fin = Math.max(0.7, Math.min(d - 0.35, w("seguidos", 0.6) + 0.1)); let o = "", n = 0;
    for (let i = 0; i < 6; i++) { const a = 0.12 + i * (fin - 0.12) / 5, k = lim((t - a + 0.22) / 0.22), X = 235 + (i % 3) * 300, Y = i < 3 ? 690 : 1010; if (k <= 0) continue; if (k >= 1) n = i + 1; const q = Math.max(0, t - a), pl = k < 1 ? 1 : 1 - 0.22 * Math.exp(-q * 9) * Math.cos(q * 28);
      o += sombra(X + 10, Y + 122, 120 * k) + dado(X, mez(-150, Y, k * k) - (k >= 1 ? Math.abs(Math.sin(q * 12)) * 46 * Math.exp(-q * 6) : 0), 200, (1 - k) * 200, k < 1 ? 1 + Math.floor(t * 24 + i) % 6 : 6, pl) + (k >= 1 ? chispas(X, Y, t, a, 9, 190) : ""); }
    return o + (n ? pastilla(`${n}`, 540, 850, 1 + 0.35 * Math.exp(-(t - 0.12 - (n - 1) * (fin - 0.12) / 5) * 8), n === 6 ? C.coral : T, "#fff", 92) : "");
  },
  // ¡TÚ!: el elegido entre el público
  tu(t, w, d) {
    const k = muelle(t, 0, 0.5); let H = ""; for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) H += persona(540 + (i - 4) * 150 + (f % 2) * 60 - 30, 640 + f * 125, 0.6, f * 9 + i + 40, t, {});
    return `<g opacity=".95">${H}</g><rect width="1080" height="1920" fill="${T}" opacity=".62"/>` + rayos(540, 850, 900, t * 5, C.sol, 0.85) + p(`M-160 ${-60} L330 -60 L760 1250 L320 1250Z`, "rgba(255,246,200,.0)", 0) + persona(540, 930 - Math.abs(onda(t, 1.8)) * 60, 1.75 * k, 3, t, { boca: "abierta", brazo: 1, ropa: C.coral }) + pastilla("¡TÚ!", 800, 520, muelle(t, 0.12, 0.4) * (1 + onda(t, 2.5) * 0.05), C.coral, "#fff", 110) + confeti(t, 0, 50) + `<rect y="1290" width="1080" height="640" fill="${fondoDe("tu")}"/>` + p("M-20 1290 H1100", "none", 10);
  },
  // 17 caras seguidas
  monedas17(t, w, d) {
    const fin = Math.max(0.8, d - 0.45); let o = "", n = 0, ult = 0;
    for (let i = 0; i < 17; i++) { const a = 0.05 + (i / 16) ** 0.85 * (fin - 0.05), k = lim((t - a + 0.2) / 0.2), f = i < 5 ? 0 : i < 9 ? 1 : i < 14 ? 2 : 3, base = [0, 5, 9, 14][f], nn = [5, 4, 5, 3][f], X = 540 + (i - base - (nn - 1) / 2) * 200, Y = 520 + f * 190; if (k <= 0) continue; if (k >= 1) { n = i + 1; ult = a; }
      o += moneda(X, mez(Y - 420, Y, k * k), 84 * (1 + (k >= 1 ? 0.25 * Math.exp(-(t - a) * 9) : 0)), (1 - k) * 1.5, true); }
    return o + (n ? pastilla(`${n} ${n === 1 ? "CARA" : "CARAS"}`, 540, 1255, 1 + 0.22 * Math.exp(-(t - ult) * 9), n === 17 ? C.coral : T, "#fff", 72) : "") + (n === 17 ? confeti(t, ult, 36) : "");
  },
  // tres personas, la misma fecha
  cumple(t, w, d) {
    const mi = w("mismo", 0.4), tu = w("tu", 0.85), hoja = (x, y, s, a, meses) => { const gira = t < a, q = Math.max(0, t - a), m = gira ? meses[Math.floor(t * 16) % meses.length] : "14 MAR"; return g(mv(x, y, s * (gira ? 1 : 1 + 0.3 * Math.exp(-q * 8)), onda(t, 0.8, x) * 3), r(-120, -100, 240, 210, 26, "#fff"), `<path d="M-116 -70 a26 26 0 0 1 26 -26 h180 a26 26 0 0 1 26 26 v36 h-232Z" fill="${C.coral}"/>`, txt(m.split(" ")[1], 0, -44, 46, "#fff"), txt(m.split(" ")[0], 0, 78, 112)) + (gira ? "" : chispas(x, y, t, a, 10, 210)); };
    const M = ["3 ENE", "21 JUL", "9 OCT", "30 ABR", "12 AGO", "27 NOV"], sal = (i) => -Math.abs(onda(t, 1.5, i)) * 24;
    return rayos(540, 800, 1300, t * 3, "#fff", 0.45) + persona(215, 1060 + sal(0), 0.95, 11, t, { boca: "abierta" }) + persona(865, 1060 + sal(1), 0.95, 25, t, { boca: "abierta" }) + persona(540, 1110 + sal(2), 1.15, 3, t, { boca: "abierta", ropa: C.coral, brazo: tramo(t, tu - 0.2, 0.2) }) + hoja(215, 640, 1, mi, M) + hoja(865, 640, 1, mi + 0.22, M.slice(2)) + hoja(540, 590, 1.12, mi + 0.44, M.slice(1)) + pastilla("TÚ", 540, 1265, muelle(t, tu - 0.05, 0.35), C.sol, T, 60) + (t > mi + 0.6 ? confeti(t, mi + 0.6, 40) : "");
  },
  // cierre: la gallina pregunta y señala los comentarios
  vota(t, w, d) {
    const co = w("comentarios", 0.75), I = [["1", C.coral], ["2", C.azul], ["3", C.verde], ["4", C.morado], ["5", C.naranja]]; let o = "";
    I.forEach(([n, f], i) => { const k = muelle(t, 0.08 + i * 0.13, 0.4); o += g(mv(180 + i * 180, 480 + onda(t, 1.4, i * 0.8) * 26, k), c(0, 0, 76, f), txt(n, 0, 34, 98, "#fff")); });
    const b = muelle(t, co - 0.15, 0.4);
    return o + gallina({ x: 470, y: 1250, s: 0.98, t, habla: habla(t + S0), mira: [b > 0 ? 0.7 : 0, b > 0 ? 0.4 : -0.9], izq: mez(30 + onda(t, 1.6) * 12, 130, 1 - tramo(t, 0.7, 0.3)), der: mez(130 + onda(t, 2) * 12, 92 + onda(t, 2.4) * 10, tramo(t, co - 0.3, 0.3)), ceja: 1, giro: onda(t, 1) * 3 }) + (b > 0 ? g(mv(850, 900, b, onda(t, 1.4) * 5), p("M-130 -100 H130 Q160 -100 160 -70 V50 Q160 80 130 80 H20 L-60 150 L-50 80 H-130 Q-160 80 -160 50 V-70 Q-160 -100 -130 -100Z", C.verde), ...[-70, 0, 70].map((x, i) => c(x, -10 + Math.min(0, onda(t, 1.6, -i)) * 22, 20, "#fff", 0))) : "");
  },
});

Object.assign(E, {
  // la gallina rompe a llorar (de broma) con el décimo tachado
  llora(t, w, d) {
    let o = ""; for (let i = 0; i < 14; i++) { const l = i % 2 ? 1 : -1, q = (t * 1.5 + azar(i)) % 1; o += p(`M${540 + l * (90 + q * 260)} ${620 + q * q * 520 - q * 160} q-16 28 0 40 q16 -12 0 -40Z`, C.azul, 6); }
    return rayos(540, 800, 1300, t * 2, "#fff", 0.45) + gallina({ x: 540 + onda(t, 9) * 5, y: 1240, s: 1.2, t, habla: habla(t + S0), ojos: "cerrados", izq: 60 + onda(t, 4) * 12, der: 60 - onda(t, 4) * 12, ceja: -1 }) + o + g(mv(540, 1040, 0.62 * muelle(t, 0, 0.4), -6), decimo(0, 0, 1, 0, t), p("M-150 -120 L150 120 M150 -120 L-150 120", "none", 60), p("M-150 -120 L150 120 M150 -120 L-150 120", "none", 40, C.coral));
  },
  // contador de años a toda velocidad
  anios(t, w, d) {
    const k = lim(t / Math.max(0.5, d - 0.5)) ** 2.2, n = Math.round(mez(1, 100000, k)), fin = k >= 1; let o = "";
    for (let i = 0; i < 9; i++) { const q = (t * 2.6 + i / 9) % 1; o += g(`translate(${540 + Math.sin(i * 2.1) * 330 * q} ${mez(980, 330, q)}) rotate(${q * 120 * (i % 2 ? 1 : -1)}) scale(${0.35 + q * 0.4})`, `<g opacity="${1 - q}">` + r(-100, -90, 200, 190, 22, "#fff") + `<path d="M-96 -62 a22 22 0 0 1 22 -24 h148 a22 22 0 0 1 22 24 v26 h-192Z" fill="${C.coral}"/>` + txt("22", 0, 62, 100) + "</g>"); }
    return (fin ? "" : o) + (fin ? rayos(540, 800, 900, t * 5, C.sol, 0.8) : "") + g(mv(540, 820, fin ? 1 + 0.4 * Math.exp(-(t - (d - 0.5)) * 8) : 1 + onda(t, 9) * 0.02, fin ? -3 : 0), r(-440, -150, 880, 300, 60, fin ? C.coral : "#fff", 14), txt(String(n).replace(/\B(?=(\d{3})+$)/g, "."), 0, 40, 210, fin ? "#fff" : T), txt("AÑOS", 0, 122, 74, fin ? "#fff" : T)) + (fin ? chispas(540, 820, t, d - 0.5, 18, 620) : "");
  },
  // un neandertal con su décimo
  neandertal(t, w, d) {
    const k = muelle(t, 0, 0.5), b = Math.abs(onda(t, 1.6)) * 26, pi = "#E3A574", pe = "#6B4226", f = onda(t, 5) * 10;
    return `<rect y="1120" width="1080" height="900" fill="#C98A4B"/>` + p("M-20 1120 C200 1090 380 1140 560 1110 S900 1130 1100 1100", "none", 10) + p("M40 1115 L230 640 L330 760 L470 520 L720 1115Z", "#B9A7D9") + p("M640 1112 L860 700 L1110 1105Z", "#A493CC") + p("M430 590 L470 520 L540 690 L490 660 L460 700Z", "#fff", 7) +
      p(`M${100} 1240 L300 1190 M120 1190 L300 1245`, "none", 40) + p(`M100 1240 L300 1190 M120 1190 L300 1245`, "none", 22, "#8A5A33") + p(`M200 ${1010 + f} C260 1090 290 1130 262 1186 Q200 1220 138 1186 C110 1130 170 1100 200 ${1010 + f}Z`, C.naranja) + p(`M202 ${1100 + f / 2} C236 1140 240 1160 226 1184 Q200 1196 176 1184 C164 1160 190 1140 202 ${1100 + f / 2}Z`, C.sol, 0) + sombra(520, 1262, 230) +
      g(`translate(520 ${1000 - b}) scale(${1.45 * k}) rotate(${onda(t, 0.9) * 3})`, miembros([[[[-110, -10], [-190, -80], [-170, -190]], 58, pi], [[[110, -10], [190, -30], [215, -140]], 58, pi], [[[-50, 100], [-54, 165]], 56, pi], [[[50, 100], [54, 165]], 56, pi]]),
        p("M-124 120 C-150 20 -120 -60 0 -60 C120 -60 150 20 124 120 L92 96 L62 128 L30 98 L0 130 L-32 98 L-64 128 L-94 96Z", C.naranja), ...[[-60, 10], [40, -10], [70, 50], [-20, 60], [-90, 60]].map(([x, y]) => e(x, y, 15, 11, "#8A4B1F", 0)),
        p("M-120 -120 C-160 -300 -60 -340 0 -320 C60 -345 165 -290 120 -110 C100 -60 60 -40 0 -40 C-60 -40 -100 -60 -120 -120Z", pe), e(0, -165, 88, 84, pi), p("M-86 -192 Q-44 -226 0 -198 Q44 -226 86 -192 L80 -174 Q40 -196 0 -178 Q-40 -196 -80 -174Z", pe), c(-32, -160, 10, T, 0), c(32, -160, 10, T, 0), e(0, -134, 24, 17, "#D08E5C", 7), p("M-86 -128 C-80 -40 80 -40 86 -128 C50 -104 -50 -104 -86 -128Z", pe), p("M-30 -100 H30 Q24 -68 0 -68 Q-24 -68 -30 -100Z", "#7A1F33", 7), p("M-12 -98 H4 V-86 H-12Z", "#fff", 0),
        g(mv(225, -190, 0.44, 10 + onda(t, 1.8) * 6), decimo(0, 0, 1, 0, t)), p("M-196 -170 L-150 -330 Q-128 -372 -100 -340 Q-86 -310 -112 -286 L-160 -158Z", "#8A5A33"), c(-172, -192, 32, pi));
  },
  // comprar TODOS los números: la montaña
  todos(t, w, d) {
    let o = ""; for (let i = 0; i < 34; i++) { const f = i < 11 ? 0 : i < 20 ? 1 : i < 27 ? 2 : i < 32 ? 3 : 4, b0 = [0, 11, 20, 27, 32][f], n = [11, 9, 7, 5, 2][f], a = i * Math.min(0.045, (d * 0.55) / 34), k = lim((t - a) / 0.22); if (k <= 0) continue; const X = 540 + (i - b0 - (n - 1) / 2) * 96 + azar(i) * 20, Y = 1190 - f * 128 - azar(i + 3) * 22; o += decimo(X, mez(-200, Y, k * k), 0.52, (azar(i + 8) - 0.5) * 50 + (1 - k) * 200, t); }
    return rayos(540, 900, 1300, t * 2, "#fff", 0.45) + sombra(540, 1262, 480) + o + (t > d * 0.55 ? g(mv(870, 560, 1), "") : "") + pastilla("2.000.000 €", 540, 520, muelle(t, d * 0.5, 0.45) * (1 + onda(t, 2) * 0.03), C.coral, "#fff", 120);
  },
  // pagas / recuperas
  cuentas(t, w, d) {
    const re = 0.1, k1 = muelle(t, 0, 0.4), h = tramo(t, re, Math.max(0.5, d * 0.45)), pi = w("pierdes", 0.6), z = muelle(t, pi, 0.4);
    const col = (x, H, f, a, b, k) => sombra(x, 1262, 170) + r(x - 145, 1250 - H, 290, Math.max(1, H), 26, f) + [...Array(Math.max(0, Math.floor(H / 62)))].map((_, i) => p(`M${x - 120} ${1230 - i * 62} H${x + 120}`, "none", 5, T, 'opacity=".25"')).join("") + pastilla(a, x, 1250 - H - 60, k, "#fff", T, 62) + txt(b, x, 1205, 58, "#fff");
    return col(290, 640 * k1, C.coral, "2.000.000 €", "PAGAS", k1) + col(790, 448 * h, C.verde, "1.400.000 €", "VUELVE", tramo(t, re, 0.2)) + (z > 0 ? g(mv(790, 560, z * (1 + onda(t, 2.2) * 0.04), 5), r(-240, -84, 480, 168, 50, T, 0), txt("−600.000 €", 0, 28, 84, "#FF9C90")) + chispas(790, 560, t, pi, 14, 360) : "");
  },
  // 100 décimos y 15 con algo
  quince(t, w, d) {
    let o = "", n = 0; const on = [...Array(100).keys()].sort((a, b) => azar(a + 2) - azar(b + 2)).slice(0, 15), fin = Math.max(0.6, d * 0.6);
    for (let i = 0; i < 100; i++) { const X = 135 + (i % 10) * 90, Y = 455 + Math.floor(i / 10) * 76, q = on.indexOf(i), a = 0.1 + q * fin / 15, hit = q >= 0 && t > a; if (hit) n++; o += g(mv(X, Y, hit ? 1 + 0.7 * Math.exp(-(t - a) * 8) : 1, hit ? onda(t, 1.2, i) * 8 : 0), r(-37, -25, 74, 50, 9, hit ? C.sol : "#fff", 6), hit ? estrella(0, 0, 17, C.coral, 0, 0) : p("M-16 -4 H16 M-16 9 H6", "none", 5, C.gris)); }
    return o + pastilla(`${n} DE CADA 100`, 540, 1245, 1 + (n === 15 ? 0.3 * Math.exp(-(t - 0.1 - fin) * 7) : 0), n === 15 ? C.verde : T, "#fff", 72) + (n === 15 ? confeti(t, 0.1 + fin, 34) : "");
  },
  // la gallina espera tu comentario
  comenta(t, w, d) {
    const b = muelle(t, 0.1, 0.4);
    return rayos(540, 800, 1300, t * 2, "#fff", 0.45) + gallina({ x: 400, y: 1245, s: 1.08, t, habla: habla(t + S0), mira: [0.7, 0.3], izq: 34 + onda(t, 1.6) * 14, der: 100 + onda(t, 2.6) * 12, giro: onda(t, 1.1) * 4, ceja: 1 }) + g(mv(790, 640, b * 1.35, onda(t, 1.4) * 5), p("M-130 -100 H130 Q160 -100 160 -70 V50 Q160 80 130 80 H-20 L-90 150 L-70 80 H-130 Q-160 80 -160 50 V-70 Q-160 -100 -130 -100Z", C.verde), ...[-70, 0, 70].map((x, i) => c(x, -10 + Math.min(0, onda(t, 1.6, -i)) * 22, 20, "#fff", 0)));
  },
  // pizarra: no es mala suerte, son matemáticas
  pizarra(t, w, d) {
    const k = tramo(t, 0, Math.max(0.4, d * 0.5)), pu = muelle(t, 0, 0.45);
    return g(mv(560, 560, pu, onda(t, 0.6) * 1), r(-420, -250, 840, 480, 24, "#1F6F5C", 16, "#8A5A33"), r(-420, -250, 840, 480, 24, "none", 6), `<svg x="-400" y="-230" width="${800 * k}" height="440" overflow="hidden">${txt("GORDO =", 400, 130, 108, "#fff")}<path d="M150 230 H650" stroke="#fff" stroke-width="10" stroke-linecap="round"/>${txt("1", 400, 212, 92, C.sol)}${txt("100.000", 400, 340, 110, C.sol)}</svg>`) + gallina({ x: 300, y: 1250, s: 0.66, t, habla: habla(t + S0), gafas: 1, der: 118 + onda(t, 2) * 10, izq: 28 + onda(t, 1.4) * 10, mira: [0.6, -0.7], giro: onda(t, 1) * 3, ceja: 1 });
  },
});

// ---------- fútbol: escudos (media/escudos), balón y gorro de Navidad
const EQ = { hull: ["#F59A1F", "HULL"], liverpool: ["#D3182C", "LIVERPOOL"], newcastle: ["#2B2B33", "NEWCASTLE"], city: ["#6CB4EE", "MAN. CITY"], coventry: ["#59B5E8", "COVENTRY"], chelsea: ["#1846B8", "CHELSEA"], united: ["#D81E2A", "MAN. UNITED"], forest: ["#C8102E", "FOREST"], palace: ["#2458C5", "C. PALACE"], arsenal: ["#E3202F", "ARSENAL"], everton: ["#1D4FB4", "EVERTON"], villa: ["#7A1F45", "ASTON VILLA"], espanyol: ["#2F7FD0", "ESPANYOL"], barca: ["#A3123F", "BARÇA"], madrid: ["#F2F2F7", "REAL MADRID"], getafe: ["#2059B0", "GETAFE"] };
const otro = (a, b) => EQ[a][0] === EQ[b][0] || ["#D3182C", "#C8102E", "#D81E2A", "#E3202F"].filter((x) => x === EQ[a][0] || x === EQ[b][0]).length > 1 || (EQ[a][0].slice(5) > "9" && EQ[b][0].slice(5) > "9" && EQ[a][0][1] < "4" && EQ[b][0][1] < "4") ? "#F7C948" : EQ[b][0];
const escudo = (k, x, y, s = 1, gi = 0) => s <= 0.01 ? "" : g(mv(x, y, s, gi), c(0, 12, 190, T, 0), c(0, 0, 190, "#fff", 13), `<use href="#esc-${k}"/>`);
const nombre = (k, x, y, s) => pastilla(EQ[k][1], x, y, s, T, "#fff", 50);
const balon = (x, y, R, gi = 0) => g(mv(x, y, R / 100, gi), c(0, 0, 100, "#fff", 11), p("M0 -38 L36 -12 L22 31 L-22 31 L-36 -12Z", T, 4), ...[0, 72, 144, 216, 288].map((a) => g(`rotate(${a})`, p("M0 -38 V-68", "none", 8), p("M-24 -93 L0 -68 L24 -93 Q0 -101 -24 -93Z", T, 3))));
const gorro = (x, y, s, gi = 0, t = 0) => g(mv(x, y, s, gi), p(`M-130 0 C-110 -150 -10 -210 90 -170 C150 -150 ${190 + onda(t, 1.5) * 10} -90 180 -30 C140 -90 110 -90 130 0Z`, C.coral), c(182 + onda(t, 1.5) * 10, -14, 36, "#fff"), r(-156, -34, 312, 68, 34, "#fff"));
const nieve = (t, n = 26) => { let o = ""; for (let i = 0; i < n; i++) o += `<circle cx="${azar(i) * 1080 + onda(t, 0.5, i) * 30}" cy="${(azar(i + 9) * 1920 + t * (170 + azar(i + 4) * 160)) % 1960 - 20}" r="${8 + azar(i + 2) * 12}" fill="#fff"/>`; return o; };
const cesped = (y) => `<rect y="${y}" width="1080" height="${1920 - y}" fill="#4FBF6B"/>` + [0, 2, 4].map((i) => `<path d="M${i * 216 - 90} 1920 L${330 + i * 90 - 20} ${y} h70 L${i * 216 + 170} 1920Z" fill="#45B061"/>`).join("") + p(`M-10 ${y} H1090`, "none", 10);
const hora = (h, x, y, k, t, tam = 120) => k <= 0.01 ? "" : g(mv(x, y, k * (1 + onda(t, 2.2) * 0.03), -3), r(-tam * 1.75, -tam * 0.72, tam * 3.5, tam * 1.44, 46, C.sol, 12), txt(h, 0, tam * 0.37, tam * 1.05));
Object.assign(E, {
  // sin fútbol en Navidad: la gallina con gorro y el balón pinchado
  sinfutbol(t, w, d) {
    const a = 1 - 0.18 * Math.abs(onda(t, 0.7));
    return nieve(t) + sombra(540, 1262, 360) + gallina({ x: 540, y: 1250, s: 1.15, t, habla: habla(t + S0), ojos: t % 1.6 > 1.45 ? "cerrados" : "normal", mira: [0.1, 0.9], izq: 14 + onda(t, 0.8) * 5, der: 14 - onda(t, 0.8) * 5, giro: onda(t, 0.5) * 4, ceja: -1 }) + gorro(540 + onda(t, 0.5) * 48, 545, 1.05, -6 + onda(t, 0.5) * 4, t) +
      g(`translate(850 1200) scale(${1.06 + (1 - a) * 0.4} ${a * 0.6})`, balon(0, 0, 130, 14)) + pastilla("PFFF…", 900, 1010 - ((t * 60) % 60), 0.9, "#fff", T, 54) + pastilla("¿SIN FÚTBOL?", 540, 330, muelle(t, 0.25, 0.4), C.coral, "#fff", 96);
  },
  // ¡MENTIRA!: balonazo contra la pantalla
  mentira(t, w, d) {
    const k = lim(t / 0.24), R = mez(20, 330, k * k), gol = t > 0.24 ? Math.exp(-(t - 0.24) * 7) : 0; let gr = "";
    if (t > 0.24) for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, L = 560 + azar(i) * 420; gr += p(`M${540 + Math.cos(a) * 300} ${760 + Math.sin(a) * 300} L${540 + Math.cos(a + 0.09) * L * 0.75} ${760 + Math.sin(a + 0.09) * L * 0.75} L${540 + Math.cos(a) * L} ${760 + Math.sin(a) * L}`, "none", 9); }
    return rayos(540, 760, 1500, t * 6, C.sol, 0.9) + gr + g(`translate(${onda(t, 23) * 34 * gol} ${onda(t, 19) * 26 * gol})`, balon(540, 760, R * (1 + gol * 0.12), t * 200)) + (t > 0.24 ? g(mv(540, 780, 1 + gol * 1.2, -7), r(-470, -135, 940, 270, 46, C.coral, 16), txt("¡MENTIRA!", 0, 66, 184, "#fff")) : "") + chispas(540, 760, t, 0.24, 20, 640);
  },
  // calendario donde van cayendo los escudos
  agenda(t, w, d) {
    const L = [[26, "liverpool"], [27, "chelsea"], [28, ""], [29, "city"], [30, "villa"], [31, ""], [1, ""], [2, "barca"], [3, "madrid"]], ke = muelle(t, 0, 0.4); let o = "", n = 0;
    L.forEach(([dia, k], i) => { const x = -280 + (i % 3) * 280, y = -150 + Math.floor(i / 3) * 270, a = 0.12 + n * Math.min(0.13, (d * 0.6) / 6); if (k) n++; o += r(x - 126, y - 120, 252, 240, 24, k ? "#FFF1C9" : "#F3F1F8", 7) + (k && t > a ? escudo(k, x, y + 8, 0.52 * muelle(t, a, 0.35) * (1 + 0.8 * Math.exp(-(t - a) * 12)), onda(t, 1, i) * 6) + g(`translate(${x - 88} ${y - 82})`, c(0, 0, 40, C.coral, 7), txt(dia, 0, 17, 48, "#fff")) : txt(dia, x, y + 34, 100, k ? T : "#C9C4D8")); });
    return rayos(540, 780, 1400, t * 3, "#fff", 0.45) + g(mv(540, 700, ke, onda(t, 0.7) * 1.4), r(-450, -430, 900, 970, 50, "#fff", 13), `<path d="M-443 -385 a42 42 0 0 1 42 -38 h802 a42 42 0 0 1 42 38 v92 h-886Z" fill="${C.coral}"/>`, txt("FÚTBOL EN NAVIDAD", 0, -330, 78, "#fff"), o);
  },
  // choque de escudos. q = {local, visita, h, forma, di}: h entra con la palabra «di»
  partido(t, w, d, q) {
    const A = q.local, B = q.visita, ca = EQ[A][0], cb = otro(A, B), kh = muelle(t, q.di ? w(q.di, 0.6) - 0.05 : 0.45, 0.4), z = 0.2, im = t > z ? Math.exp(-(t - z) * 8) : 0, sac = `translate(${onda(t, 21) * 20 * im} ${onda(t, 17) * 16 * im})`;
    if (q.forma === "campo") { // los escudos con piernas se pasan el balón
      const f = (t * 1.25) % 1, ida = Math.floor(t * 1.25) % 2 === 0, bx = mez(ida ? 330 : 750, ida ? 750 : 330, f), by = 1120 - Math.sin(f * Math.PI) * 330;
      const jug = (k, x, dir, col) => { const chut = (ida === (dir > 0)) ? Math.exp(-f * 6) : 0, b = Math.abs(onda(t, 2.5, x)) * 22 * (1 - chut), K = muelle(t, dir > 0 ? 0 : 0.1, 0.4), X = x - dir * 500 * (1 - K); return sombra(X, 1216, 150) + miembros([[[[X - 60, 960 - b], [X - 64, 1080], [X - 60, 1190]], 46, col], [[[X + 60, 960 - b], [X + 64 + dir * 70 * chut, 1080 - 30 * chut], [X + 60 + dir * 150 * chut, 1190 - 90 * chut]], 46, col], [[[X - 170, 770 - b], [X - 230, 790 - b], [X - 235, 700 - b + onda(t, 3) * 22]], 40, C.piel], [[[X + 170, 770 - b], [X + 230, 790 - b], [X + 235, 700 - b - onda(t, 3) * 22]], 40, C.piel]]) + e(X - 48, 1196, 46, 25, T, 0) + e(X + 72 + dir * 150 * chut, 1196 - 90 * chut, 46, 25, T, 0) + escudo(k, X, 770 - b, 0.98, dir * chut * -9); };
      return `<rect width="1080" height="1920" fill="#9ADCF7"/>` + `<g opacity=".9">${[...Array(16)].map((_, i) => c(i * 74, 1010 - Math.abs(onda(t, 1.6, i * 2)) * 24, 40, [ca, cb, "#fff"][i % 3], 6)).join("")}</g>` + cesped(1040) + jug(A, 285, 1, ca) + jug(B, 795, -1, cb) + balon(bx, by, 62, t * 420) + nombre(A, 285, 530, muelle(t, 0.15, 0.35)) + nombre(B, 795, 530, muelle(t, 0.25, 0.35)) + hora(q.h, 540, 1232, kh, t, 92);
    }
    if (q.forma === "vertical") { // uno cae de arriba y otro sube de abajo
      const k = suave(t / z), pul = 1 + 0.05 * Math.abs(onda(t, 1.4));
      return `<rect width="1080" height="1920" fill="${ca}"/>` + p("M-20 960 L420 800 L380 900 L1100 640 V1940 H-20Z", cb, 16, "#fff") + `<g opacity=".5">${rayos(540, 820, 1500, t * 5, "#fff", 0.35)}</g>` + g(sac, escudo(A, mez(-300, 315, k), 630, 1.18 * pul, -8 + onda(t, 1.2) * 4), escudo(B, mez(1380, 765, k), 1030, 1.18 * pul, 8 - onda(t, 1.2) * 4)) + nombre(A, 755, 560, muelle(t, 0.22, 0.35)) + nombre(B, 300, 1130, muelle(t, 0.32, 0.35)) + hora(q.h, 540, 830, kh, t, 118) + chispas(540, 830, t, z, 18, 620);
    }
    const k = suave(t / z), ch = 1 + im * 0.18; // choque
    return `<rect width="1080" height="1920" fill="${ca}"/>` + p("M620 -20 L460 1940 H1100 V-20Z", cb, 16, "#fff") + `<g opacity=".5">${rayos(540, 740, 1500, t * 5, "#fff", 0.35)}</g>` +
      persona(200, 1130 - Math.abs(onda(t, 1.9)) * 46, 0.82, 4, t, { brazo: 1, boca: "abierta", ropa: ca === "#F2F2F7" ? "#fff" : ca }) + persona(880, 1130 - Math.abs(onda(t, 1.9, 1.4)) * 46, 0.82, 9, t, { brazo: 1, boca: "abierta", ropa: cb }) +
      g(sac, escudo(A, mez(-260, 272, k), 690, 1.2 * ch, -6 + onda(t, 1.1) * 4), escudo(B, mez(1340, 808, k), 690, 1.2 * ch, 6 - onda(t, 1.1) * 4)) + (t > z ? balon(540, 690 - Math.abs(onda(t, 1.3)) * 60, 74 * muelle(t, z, 0.35), t * 260) : "") + nombre(A, 272, 960, muelle(t, 0.25, 0.35)) + nombre(B, 808, 960, muelle(t, 0.32, 0.35)) + hora(q.h, 540, 1165, kh, t, 104) + chispas(540, 690, t, z, 18, 560);
  },
  // día 28: la cena familiar, con el partido en el móvil por debajo de la mesa
  cena(t, w, d) {
    const k = muelle(t, 0, 0.4), v = w("familia", 0.7);
    return nieve(t, 14) + persona(180, 830, 1.05, 3, t, { boca: Math.abs(onda(t, 2.4)) > 0.5 ? "abierta" : "sonrisa", mira: 1 }) + persona(900, 830, 1.05, 5, t, { boca: Math.abs(onda(t, 2, 1)) > 0.5 ? "abierta" : "sonrisa", mira: -1 }) + g(mv(0, 0, 1), gallina({ x: 540, y: 1190, s: 0.98 * k, t, habla: 0, mira: [0, 1], izq: 20, der: 20, ceja: 0.5, ojos: t > v ? "feliz" : "normal" })) + gorro(540, 590, 0.9 * k, -5, t) +
      p("M-20 1010 H1100 V1960 H-20Z", "#fff") + p("M-20 1010 H1100 V1060 Q1010 1100 920 1060 T740 1060 T560 1060 T380 1060 T200 1060 T20 1060 L-20 1060Z", C.coral) + e(190, 1005, 130, 30, "#E9E5F2") + p("M90 990 C90 900 290 900 290 990Z", "#D98B45") + p("M280 950 L330 915", "none", 24, "#fff") + e(890, 1005, 120, 28, "#E9E5F2") + p("M820 990 C830 930 950 930 960 990Z", "#8A4B1F") + p("M826 968 C850 920 930 920 954 968 Q930 990 910 968 Q890 992 870 968 Q850 988 826 968Z", "#fff", 7) +
      g(mv(540, 1185, 0.98 * muelle(t, 0.15, 0.4), onda(t, 1.1) * 3), r(-190, -110, 380, 220, 30, T), r(-166, -92, 332, 184, 12, "#4FBF6B", 0), p("M0 -92 V92", "none", 6, "#fff"), c(0, 0, 40, "none", 6, "#fff"), balon(onda(t, 0.8) * 130, onda(t, 1.3) * 50, 22, t * 400)) + pastilla("¿ME ESCUCHAS?", 292, 470, muelle(t, 0.35, 0.35), "#fff", T, 62) + pastilla("SÍ, SÍ…", 860, 500, muelle(t, Math.max(0.6, v), 0.35), C.sol, T, 66);
  },
  // tres horas que caen seguidas, cada una con su balón
  triple(t, w, d) {
    const H = [["15:00", C.coral], ["17:30", C.verde], ["20:00", C.morado]];
    return rayos(540, 800, 1500, t * 6, "#fff", 0.45) + H.map(([h, f], i) => { const a = 0.05 + i * Math.min(0.32, d * 0.2), k = lim((t - a) / 0.16), go = t > a + 0.16 ? Math.exp(-(t - a - 0.16) * 9) : 0, y = 580 + i * 250; return k <= 0 ? "" : g(mv(mez(i % 2 ? 1700 : -700, 540, k), y, 1 + go * 0.25, (i % 2 ? 3 : -3) + onda(t, 1, i) * 1.5), r(-400, -100, 800, 200, 100, f, 13), balon(-300, 0, 84, t * 240), txt(h, 90, 62, 176, "#fff")); }).join("") + chispas(540, 1080, t, 0.05 + 2 * Math.min(0.32, d * 0.2) + 0.16, 18, 600);
  },
  // la Liga vuelve: arranca la hoja del calendario
  vuelve(t, w, d) {
    const a = Math.min(0.45, d * 0.35), k = tramo(t, a, 0.4), hoja = (m, n, f) => r(-300, -330, 600, 660, 44, "#fff", 13) + `<path d="M-293 -290 a36 36 0 0 1 36 -33 h514 a36 36 0 0 1 36 33 v112 h-586Z" fill="${f}"/>` + txt(m, 0, -212, 112, "#fff") + txt(n, 0, 210, 400);
    return rayos(540, 780, 1400, t * 4, "#fff", 0.5) + g(mv(540, 760, 1 + 0.12 * Math.exp(-Math.max(0, t - a) * 5) * (t > a ? 1 : 0), onda(t, 0.8) * 2), hoja("ENERO", "2", C.verde)) + (k < 1 ? g(`translate(${540 - k * 900} ${760 - k * 700}) rotate(${-k * 70})`, hoja("DIC", "31", C.coral)) : "") + (t > a ? balon(880, 1010 - Math.abs(onda(t, 1.2)) * 190, 96, t * 200) + pastilla("¡VUELVE LA LIGA!", 540, 1200, muelle(t, a + 0.1, 0.4), C.coral, "#fff", 88) + confeti(t, a, 40) : "");
  },
  // pelea por el mando
  mando(t, w, d) {
    const x = 540 + onda(t, 1.6) * 70, gi = onda(t, 1.6) * 7;
    return rayos(540, 760, 1400, t * 2, "#fff", 0.45) + g(`rotate(${gi} ${x} 760)`, mano({ x: x - 245, y: 780, giro: 0, s: 1.15, pose: "puno", manga: C.azul }), g(mv(x, 760, 1.1), r(-270, -86, 540, 172, 60, T), c(-190, 0, 44, C.coral, 0), ...[-80, 0, 80, 160].flatMap((u) => [c(u, -34, 24, "#fff", 0), c(u, 34, 24, C.sol, 0)])), g(`translate(${x + 245} 0) scale(-1 1)`, mano({ x: 0, y: 780, giro: 0, s: 1.15, pose: "puno", manga: C.verde }))) + pastilla("¡ES MÍO!", 270, 470, muelle(t, 0.15, 0.35) * (1 + onda(t, 3) * 0.04), C.coral, "#fff", 84) + pastilla("¡HAY FÚTBOL!", 770, 1110, muelle(t, 0.4, 0.35) * (1 + onda(t, 3, 1) * 0.04), C.verde, "#fff", 76);
  },
});

// ---------- vaqueros: el bolsillo pequeño
const DEN = "#4A7FC4", DENO = "#34609C", HILO = "#FFC06A", ORO = "#F2B63C";
const cose = (d, w = 7) => `<path d="${d}" fill="none" stroke="${HILO}" stroke-width="${w}" stroke-dasharray="24 14" stroke-linecap="round"/>`;
const remache = (x, y) => c(x, y, 19, "#D98A4A", 7) + c(x, y, 7, "#A85F2B", 0);
// cadera de unos vaqueros vista de cerca; «dentro» asoma por el bolsillo pequeño (centro 415, boca en y=660)
const vaquero = (dentro = "", sin = 0) => p("M60 470 H1020 L1060 1980 H20Z", DEN) + p("M96 530 H770 C750 780 470 930 84 940Z", DENO) + (sin ? "" : p("M270 660 H560 V990 H270Z", "#1F3D68")) +
  (sin ? "" : p("M262 672 Q415 700 568 672 V1010 H262Z", DEN) + cose("M280 712 Q415 738 550 712") + cose("M284 740 V1000 M546 740 V1000", 6) + remache(278, 684) + remache(552, 684)) +
  p("M84 940 C470 930 750 780 770 530 H1020 L1060 1980 H20Z", DEN) + cose("M88 972 C490 960 784 800 802 545") + cose("M88 1000 C510 986 812 812 830 545") + r(40, 400, 1000, 136, 22, DEN) + cose("M60 424 H1020 M60 512 H1020") + r(150, 380, 66, 176, 12, DENO) + r(700, 380, 66, 176, 12, DENO) + c(930, 468, 42, ORO) + c(930, 468, 22, "#D9901A", 0) + remache(778, 560) + remache(92, 930) +
  (dentro ? `<clipPath id="boca"><rect x="-200" y="-800" width="1500" height="1484"/></clipPath><g clip-path="url(#boca)">${dentro}</g>` : ""); // lo de dentro sale por delante del cinturón
const relojB = (x, y, s, gi, t, roto = 0) => g(mv(x, y, s, gi), r(-22, -186, 44, 50, 12, ORO), `<circle cx="0" cy="-206" r="30" fill="none" stroke="${T}" stroke-width="30"/><circle cx="0" cy="-206" r="30" fill="none" stroke="${ORO}" stroke-width="13"/>`, c(0, 0, 146, ORO, 11), c(0, 0, 116, "#FFFDF4", 7), ...[...Array(12)].map((_, i) => g(`rotate(${i * 30})`, `<rect x="-5" y="-102" width="10" height="${i % 3 ? 14 : 26}" rx="5" fill="${T}"/>`)), g(`rotate(${t * 200})`, p("M0 10 V-80", "none", 9)), g(`rotate(${t * 34 + 60})`, p("M0 10 V-54", "none", 13)), c(0, 0, 11, C.coral, 0), roto ? p("M-80 -84 L-20 -20 L-60 24 L10 40 L-10 104 M-20 -20 L66 -50 M10 40 L90 60", "none", 8) : "");
const cadena = (a, b, cae) => { let o = ""; for (let i = 0; i <= 13; i++) { const k = i / 13, x = mez(a[0], b[0], k), y = mez(a[1], b[1], k) + Math.sin(k * Math.PI) * cae; o += `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${T}" stroke-width="16"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${ORO}" stroke-width="7"/>`; } return o; };
const musica = (x, y, s, gi = 0, luz = 0) => g(mv(x, y, s, gi), r(-86, -190, 172, 380, 24, "#fff", 10), r(-64, -166, 128, 116, 10, luz ? "#8FE0FF" : "#CFE8F5", 7), txt("♪", 0, -78, 84), c(0, 78, 62, "#E4E2EC", 7), c(0, 78, 22, "#fff", 6));
const nota = (x, y, s, f, gi) => g(mv(x, y, s, gi), p("M-26 40 V-60 L44 -78 V20", "none", 13), e(-44, 42, 25, 19, f, 8), e(26, 22, 25, 19, f, 8));
// presentador de jersey negro, gafas redondas y vaqueros
const ponente = (x, y, s, t, { dedo = 0, hab = 0 } = {}) => g(mv(x, y, s), miembros([[[[-52, 130], [-60, 300], [-62, 440]], 84, DEN], [[[52, 130], [60, 300], [62, 440]], 84, DEN]]), e(-74, 452, 62, 28, "#fff"), e(74, 452, 62, 28, "#fff"),
  miembros([[[[-116, -110], [-190, 20], [mez(-170, -100, 1 - dedo), mez(40, 120, 1)]], 58, "#26242E"], [[[116, -110], [mez(200, 215, dedo), mez(20, -10, dedo)], [mez(170, 82, dedo), mez(130, 118, dedo)]], 58, "#26242E"]]), p("M-124 150 V-90 C-124 -150 -70 -170 0 -170 C70 -170 124 -150 124 -90 V150Z", "#26242E"), r(-122, 138, 244, 34, 8, DENO), r(42, 180, 46, 50, 6, DENO, 6), c(mez(170, 78, dedo), mez(140, 150, dedo), 32, "#F2C29B"), c(-100, 130, 32, "#F2C29B"),
  r(-52, -206, 104, 60, 20, "#26242E"), e(0, -296, 94, 108, "#F2C29B"), p("M-94 -310 C-104 -420 -40 -428 0 -424 C40 -428 104 -420 94 -310 C84 -366 60 -392 0 -392 C-60 -392 -84 -366 -94 -310Z", "#6B6570"), p("M-84 -262 C-74 -170 74 -170 84 -262 C60 -226 40 -232 0 -232 C-40 -232 -60 -226 -84 -262Z", "#8A8490", 6), c(-36, -300, 29, "#EAF6FF", 7), c(36, -300, 29, "#EAF6FF", 7), p("M-7 -302 H7", "none", 7), c(-34, -299, 9, T, 0), c(38, -299, 9, T, 0), e(0, -222, 24, 5 + 17 * hab, "#7A1F33", 6));
Object.assign(E, {
  // este bolsillo enano: dedo, aro y interrogación
  enano(t, w, d) {
    const k = muelle(t, 0.1, 0.4), z = 1 + 0.12 * tramo(t, 0, d);
    return g(`translate(415 780) scale(${z}) translate(-415 -780)`, vaquero(), `<circle cx="415" cy="800" r="${235 * k * (1 + onda(t, 2) * 0.03)}" fill="none" stroke="${T}" stroke-width="34"/><circle cx="415" cy="800" r="${235 * k * (1 + onda(t, 2) * 0.03)}" fill="none" stroke="${C.sol}" stroke-width="19"/>`) + mano({ x: 800 + Math.abs(onda(t, 1.6)) * 38, y: 1010 + Math.abs(onda(t, 1.6)) * 26, giro: 212, s: 1.15, esp: true, pose: "punta", manga: C.coral }) + g(mv(800, 300, muelle(t, 0.25, 0.4), onda(t, 1.3) * 12), c(0, 0, 118, C.coral, 12), txt("?", 0, 64, 190, "#fff"));
  },
  // ¿y tú qué llevas ahí?: asoma la gallina
  sorpresa(t, w, d) {
    const k = muelle(t, 0.15, 0.6), y = mez(1080, 830, k);
    return vaquero(gallina({ x: 415, y, s: 0.62, t, habla: habla(t + S0), mira: [0.6, -0.2], izq: 120 + onda(t, 2.6) * 14, der: 120 - onda(t, 2.6) * 14, ceja: 1, ojos: t < 0.5 ? "sorpresa" : "normal" })) + pastilla("¡OCUPADO!", 800, 350, muelle(t, 0.55, 0.4) * (1 + onda(t, 2) * 0.03), C.coral, "#fff", 84) + chispas(415, 640, t, 0.2, 14, 360);
  },
  // no es para monedas ni para el mechero: salen despedidos
  nomonedas(t, w, d) {
    const m = w("monedas", 0.4) + 0.12, me = w("mechero", 0.7) + 0.12, f = (a) => Math.max(0, t - a); let o = "";
    for (let i = 0; i < 6; i++) { const q = f(m + i * 0.03), vx = (azar(i) - 0.35) * 900; o += q > 0 ? moneda(415 + vx * q, 640 - 1500 * q + 900 * q * q, 66, q * 3 + i, true) : moneda(360 + i * 22, 640 - (i % 3) * 26 + onda(t, 5, i) * 4, 60, 0.03 * i, true); }
    const q = f(me), mech = g(mv(415 + q * 700, 650 - 1700 * q + 900 * q * q - (t > m + 0.2 ? 0 : -300), 1, q * 500), r(-46, -130, 92, 220, 18, C.verde), r(-46, -166, 92, 44, 8, "#D5D2DE"), t > m + 0.25 && q <= 0 ? p("M0 -172 C-50 -220 0 -250 0 -300 C40 -250 46 -210 0 -172Z", C.naranja) : "");
    return vaquero((t > m + 0.2 ? mech : "") + o) + (t > m ? g(mv(790, 330, muelle(t, m, 0.35), 8), p("M-90 -90 L90 90 M90 -90 L-90 90", "none", 74), p("M-90 -90 L90 90 M90 -90 L-90 90", "none", 48, C.coral)) : "");
  },
  // el reloj de bolsillo entra en su sitio
  relojdentro(t, w, d) {
    const a = Math.min(0.5, d * 0.3), k = tramo(t, a, 0.45), y = mez(330, 700, k), x = mez(610, 415, k), gi = mez(onda(t, 0.9) * 22, 0, k);
    return vaquero(cadena([x, y - 230], [735, 470], 150) + relojB(x, y, 0.92, gi, t)) + (k >= 1 ? chispas(415, 660, t, a + 0.45, 14, 330) + pastilla("¡ENCAJA!", 415, 330, muelle(t, a + 0.45, 0.35), C.verde, "#fff", 86) : "");
  },
  // reloj colgando de la cadena, delante de los ojos
  cadena(t, w, d) {
    const a = onda(t, 0.8) * 26, x = 540 + Math.sin(a * Math.PI / 180) * 620, y = 180 + Math.cos(a * Math.PI / 180) * 620;
    return rayos(540, 800, 1400, t * 2, "#fff", 0.45) + cadena([540, 130], [x - Math.sin(a * Math.PI / 180) * 320, y - Math.cos(a * Math.PI / 180) * 320], 0) + relojB(x, y, 1.45, -a, t) + mano({ x: 700, y: 90, giro: 170, s: 1.15, esp: true, pose: "pinza", manga: "#7A4A2B" });
  },
  // reloj suelto: se cae y se rompe
  crac(t, w, d) {
    const a = Math.min(0.4, d * 0.4), q = lim(t / a), go = t > a ? Math.exp(-(t - a) * 8) : 0;
    return `<rect y="1180" width="1080" height="800" fill="#D9A066"/>` + p("M-10 1180 H1090", "none", 10) + g(`translate(${onda(t, 22) * 26 * go} ${onda(t, 18) * 22 * go})`, sombra(540, 1210, 250 * q), relojB(540, mez(60, 1000, q * q), 1.35 * (1 + go * 0.12), mez(-60, 14, q), t < a ? t : a, t >= a)) + (t > a ? g(mv(560, 560, muelle(t, a, 0.35), -8), p("M-330 -40 L-250 -120 L-160 -90 L-60 -160 L40 -100 L170 -150 L230 -70 L340 -40 L270 40 L300 120 L170 110 L60 170 L-40 110 L-170 150 L-220 70 L-340 60Z", C.sol, 12), txt("¡CRAC!", 0, 52, 150, C.coral)) : "") + chispas(540, 1080, t, a, 20, 560);
  },
  // aguja cosiendo el bolsillo
  aguja(t, w, d) {
    const k = lim(t / Math.max(0.6, d * 0.75)), P = [[270, 672], [270, 1000], [560, 940], [560, 672]], seg = k * 3, i = Math.min(2, Math.floor(seg)), f = seg - i, x = mez(P[i][0], P[i + 1][0], f), y = mez(P[i][1], P[i + 1][1], f) + onda(t, 7) * 16;
    return vaquero("", k < 0.98) + (k < 0.98 ? g("", p("M262 672 Q415 700 568 672 V880 Q420 940 262 950Z", DEN, 9, T, `opacity="${0.35 + 0.65 * k}"`)) + p(`M${P.slice(0, i + 1).map((q) => q.join(" ")).join(" L")} L${x} ${y}`, "none", 12, HILO) + p(`M${x} ${y} Q${x + 200} ${y - 60} 900 ${y - 330}`, "none", 7, HILO) + g(mv(x, y, 1, 38), p("M0 0 L-13 -46 V-230 Q0 -262 13 -230 V-46Z", "#E4E2EC", 8), e(0, -218, 4, 14, T, 0)) : chispas(415, 800, t, Math.max(0.6, d * 0.75), 16, 360)) + mano({ x: x + 215, y: y - 235, giro: 160, s: 1.05, esp: true, pose: "pinza", manga: C.verde });
  },
  // más viejo que uno de los bolsillos de atrás
  atras(t, w, d) {
    const a = Math.min(w("viejo", 0.3) + 0.1, d * 0.45), k = lim((t - a) / 0.22), go = k >= 1 ? Math.exp(-(t - a - 0.22) * 8) : 0, bol = (x, y, s, gi) => g(mv(x, y, s, gi), p("M-165 -190 H165 V110 L0 200 L-165 110Z", DEN, 11), cose("M-145 -160 H145"), cose("M-145 -120 V98 L0 176 L145 98 V-120", 6), p("M-140 -20 Q-60 60 0 0 Q60 60 140 -20", "none", 8, HILO), remache(-146, -174), remache(146, -174));
    return p("M120 470 H960 L1000 1980 H560 L540 1500 L520 1980 H80Z", DEN) + r(100, 400, 880, 130, 22, DEN) + cose("M120 424 H960 M120 508 H960") + p("M540 530 V1500", "none", 8) + cose("M556 540 V1480", 6) + r(507, 380, 66, 172, 12, DENO) + bol(765, 850, 1, 0) + (k > 0 ? bol(315, mez(-300, 850, k * k), 1 + go * 0.12, (1 - k) * 60) : `<path d="M150 660 H480 V960 L315 1050 L150 960Z" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="26 20" opacity=".8"/>`) + pastilla("1901", 315, 1180, muelle(t, a + 0.25, 0.35), C.coral, "#fff", 92) + chispas(315, 850, t, a + 0.22, 14, 340);
  },
  // llega el reloj de pulsera y el bolsillo se queda en paro
  paro(t, w, d) {
    const a = Math.min(w("bolsillo", 0.55), d * 0.7), k = muelle(t, a - 0.05, 0.4);
    return vaquero() + e(355, 800, 25, 30, "#fff", 7) + e(475, 800, 25, 30, "#fff", 7) + c(355, 810, 11, T, 0) + c(475, 810, 11, T, 0) + p("M368 892 Q415 856 462 892", "none", 11) + p(`M345 ${846 + ((t * 90) % 70)} q-13 24 0 34 q13 -10 0 -34Z`, C.azul, 5) + g(mv(415, 610, k, -5 + onda(t, 1) * 3), r(-200, -62, 400, 124, 18, "#E9C48E", 10), txt("EN PARO", 0, 28, 84)) + g(`translate(0 ${mez(-420, 0, muelle(t, 0, 0.5))})`, miembros([[[[1120, 250], [760, 270]], 150, C.piel]]), mano({ x: 640, y: 270, giro: 180, s: 1.15, esp: true, pose: "puno", manga: C.piel, largo: 10 }), r(790, 176, 96, 190, 20, "#7A4A2B"), c(838, 270, 92, "#E4E2EC", 11), c(838, 270, 66, "#fff", 6), p(`M838 270 V222 M838 270 L${838 + 38 * Math.cos(t * 4)} ${270 + 38 * Math.sin(t * 4)}`, "none", 9));
  },
  // el escenario: señala el bolsillo
  escenario(t, w, d) {
    const de = tramo(t, w("senala", 0.45) - 0.15, 0.3), q = muelle(t, w("para", 0.7) - 0.05, 0.4);
    return `<path d="M400 0 L120 1240 H960 L680 0Z" fill="#fff" opacity=".16"/><rect y="1200" width="1080" height="760" fill="#1D1740"/>` + p("M-10 1200 H1090", "none", 10) + e(540, 1214, 330, 46, "#6D5FC0", 0) + (d > 3 ? pastilla("2005", 800, 420, muelle(t, 0.15, 0.4) * (1 - tramo(t, w("senala", 0.45) - 0.2, 0.15)), C.coral, "#fff", 120) : "") + ponente(mez(d > 3 ? -200 : 500, 500, tramo(t, 0, 0.7)), 780 - (t < 0.7 && d > 3 ? Math.abs(onda(t, 3)) * 26 : 0), 1.02, t, { dedo: de, hab: habla(t + S0) }) + (de > 0.5 ? `<circle cx="566" cy="988" r="${74 * (1 + onda(t, 2.4) * 0.07)}" fill="none" stroke="${T}" stroke-width="26"/><circle cx="566" cy="988" r="${74 * (1 + onda(t, 2.4) * 0.07)}" fill="none" stroke="${C.sol}" stroke-width="14"/>` : "") + (q > 0 ? g(mv(815, 560, q, 4 + onda(t, 1.2) * 3), p("M-200 -130 H200 Q230 -130 230 -100 V70 Q230 100 200 100 H-90 L-190 190 L-160 100 H-200 Q-230 100 -230 70 V-100 Q-230 -130 -200 -130Z", "#fff"), txt("¿PARA QUÉ", 0, -30, 76), txt("SIRVE ESTO?", 0, 54, 72, C.coral)) : "") + [...Array(9)].map((_, i) => c(60 + i * 120, 1350 + Math.abs(onda(t, 1, i)) * -14, 74, "#120E2A", 0)).join("");
  },
  // dos dedos sacan el reproductor
  saca(t, w, d) {
    const a = w("saca", 0.45) - 0.1, k = muelle(t, a, 0.6), y = mez(850, 480, Math.min(1, k)), mil = muelle(t, w("mil", 0.7) - 0.05, 0.4); let o = "";
    if (t > a + 0.2) for (let i = 0; i < 9; i++) { const q = ((t - a) * 0.7 + i / 9) % 1, an = -2.7 + i * 0.29; o += g("", nota(415 + Math.cos(an) * q * 620, 480 + Math.sin(an) * q * 560, 0.9 * Math.sin(q * Math.PI), [C.coral, C.verde, C.sol, C.morado][i % 4], onda(t, 1, i) * 20)); }
    return (t > a ? rayos(415, 480, 900 * Math.min(1, k), t * 5, C.sol, 0.7) : "") + vaquero(musica(415, y, 1, onda(t, 1.2) * 4 * k, 1)) + o + mano({ x: 645 - k * 6, y: y - 175, giro: 148, s: 1.05, esp: true, pose: "pinza", manga: "#26242E" }) + pastilla("1.000 CANCIONES", 540, 1210, mil, C.coral, "#fff", 98);
  },
  // un millón vendidos: llueven reproductores
  millon(t, w, d) {
    const k = lim(t / Math.max(0.5, d * 0.5)), n = Math.round(1000000 * k ** 1.6); let o = "";
    for (let i = 0; i < 20; i++) { const q = (t * (0.5 + azar(i) * 0.4) + azar(i + 5)) % 1; o += musica(azar(i + 9) * 1080, -200 + q * 1700, 0.42 + azar(i + 2) * 0.2, q * 260 * (i % 2 ? 1 : -1), 1); }
    return rayos(540, 780, 1500, t * 4, "#fff", 0.45) + o + g(mv(540, 780, 1 + (k >= 1 ? 0.35 * Math.exp(-(t - Math.max(0.5, d * 0.5)) * 8) : 0), -4), r(-450, -145, 900, 290, 56, k >= 1 ? C.verde : "#fff", 14), txt(String(n).replace(/\B(?=(\d{3})+$)/g, "."), 0, 62, 176, k >= 1 ? "#fff" : T)) + chispas(540, 780, t, Math.max(0.5, d * 0.5), 20, 640);
  },
});

// ---------- el amigo que siempre llega tarde
const corazon = (x, y, k, f = C.coral) => g(mv(x, y, k), p("M0 22 C-46 -10 -26 -44 0 -20 C26 -44 46 -10 0 22Z", f, 0));
// figura de cuerpo entero (origen en el pecho: cabeza en -296, pies en 452)
const figura = (x, y, s, t, { ropa = "#fff", pant = null, pelo = "#7A4A2B", md = [120, 120], mi = [-120, 120], cd = [190, 10], ci = [-190, 10], boca = "sonrisa", ojos = "normal", hab = 0, anda = 0, cara = "#F7B78C", melon = 0, giro = 0, mira = 0, melena = 0, calvo = 0 } = {}) => {
  const a = onda(t, 1.5) * 46 * anda, pi = "#F7B78C", col = pant || pi, parp = ojos === "normal" && t % 2.6 < 0.12 ? 0.1 : 1;
  return g(mv(x, y + Math.abs(onda(t, 1.5)) * -10 * anda, s, giro), melena ? p("M-112 -300 C-124 -450 124 -450 112 -300 C122 -210 128 -150 104 -110 H-104 C-128 -150 -122 -210 -112 -300Z", pelo) : "", miembros([[[[-52, 130], [-60 + a * 0.4, 300], [-62 + a, 440]], 78, col], [[[52, 130], [60 - a * 0.4, 300], [62 - a, 440]], 78, col]]), e(-74 + a, 452, 62, 28, pant ? "#fff" : pi), e(74 - a, 452, 62, 28, pant ? "#fff" : pi),
    miembros([[[[-110, -106], ci, mi], 54, ropa === "#fff" ? pi : ropa], [[[110, -106], cd, md], 54, ropa === "#fff" ? pi : ropa]]), p("M-120 150 V-90 C-120 -150 -70 -170 0 -170 C70 -170 120 -150 120 -90 V150Z", ropa),
    pant ? r(-120, 126, 240, 56, 10, pant) : p("M-122 120 H122 L134 232 H12 L0 186 L-12 232 H-134Z", "#8FD0FF") + corazon(-76, 180, 0.8) + corazon(74, 184, 0.8) + corazon(0, 150, 0.7), c(mi[0], mi[1], 33, pi), c(md[0], md[1], 33, pi), r(-34, -210, 68, 60, 18, pi),
    melon > 0.5 ? e(0, -300, 128, 136, "#8FCB5A", 11) + [-70, -28, 28, 70].map((q) => p(`M${q * 0.3} -434 Q${q * 1.9} -300 ${q * 0.3} -166`, "none", 9, "#5E9A35")).join("") + p("M0 -434 q4 -40 34 -46", "none", 18, "#6B4A25") : e(0, -296, 94, 108, cara) + (melena ? p("M-96 -300 C-104 -424 104 -424 96 -300 C74 -352 30 -376 -14 -380 C-34 -344 -70 -324 -96 -300Z", pelo) : calvo ? p("M-50 -372 q18 -14 40 -16","none",9,"#fff") : p("M-98 -306 C-130 -400 -88 -424 -78 -452 L-44 -424 L-18 -470 L8 -426 L46 -462 L58 -418 L100 -420 C118 -380 106 -340 96 -306 C70 -352 40 -366 0 -364 C-46 -362 -80 -346 -98 -306Z", pelo)),
    ojos === "chulo" ? p("M-84 -322 H84 L74 -272 Q38 -254 12 -290 H-12 Q-38 -254 -74 -272Z", T, 6) + p("M-62 -308 l18 0 M28 -308 l18 0", "none", 7, "#fff") : ojos === "cerrados" ? p("M-56 -296 Q-36 -280 -16 -296 M16 -296 Q36 -280 56 -296", "none", 8) : g(`translate(0 -298) scale(1 ${parp})`, e(-36, 0, 25, 27, "#fff", 7), e(36, 0, 25, 27, "#fff", 7), c(-36 + mira * 10, 2, 10, T, 0), c(36 + mira * 10, 2, 10, T, 0)) + (ojos === "enfado" ? p("M-70 -346 L-14 -322 M70 -346 L14 -322", "none", 13) : p("M-58 -340 Q-36 -352 -16 -340 M16 -340 Q36 -352 58 -340", "none", 9)),
    hab > 0.05 ? e(0, -230, 28, 6 + 20 * hab, "#7A1F33", 7) : boca === "triste" ? p("M-30 -222 Q0 -248 30 -222", "none", 9) : p("M-30 -240 Q0 -212 30 -240", "none", 9));
};
const movilito = (x, y, s, gi = 0) => g(mv(x, y, s, gi), r(-44, -78, 88, 156, 16, T, 0), r(-34, -64, 68, 128, 8, "#8FE0FF", 0));
const bocadillo = (x, y, k, L, { f = "#fff", col = T, tam = 66, lado = -1 } = {}) => { if (k <= 0.01) return ""; const an = Math.max(...L.map((q) => D.ancho(q, tam))) / 2 + 48, al = L.length * tam * 0.56 + 34; return g(mv(x, y, k), p(`M${-an + 30} ${-al} H${an - 30} Q${an} ${-al} ${an} ${-al + 30} V${al - 30} Q${an} ${al} ${an - 30} ${al} H${lado < 0 ? -an * 0.1 : an * 0.55} L${lado * an * 0.62} ${al + 84} L${lado < 0 ? -an * 0.55 : an * 0.1} ${al} H${-an + 30} Q${-an} ${al} ${-an} ${al - 30} V${-al + 30} Q${-an} ${-al} ${-an + 30} ${-al}Z`, f), ...L.map((q, i) => txt(q, 0, (i - (L.length - 1) / 2) * tam * 1.1 + tam * 0.35, tam, col))); };
const calle = (y = 1180, dx = 0) => [0, 1, 2, 3, 4].map((i) => { const x = i * 290 - 60 - (dx % 290), h = 460 + azar(i + 3) * 300; return r(x, y - h, 250, h + 20, 12, ["#F7C9B0", "#BFD8F2", "#F5DE9A", "#CDE8C8", "#D9CBF2"][i], 7) + [0, 1, 2].map((q) => r(x + 40, y - h + 50 + q * 120, 60, 72, 8, "#fff", 6) + r(x + 150, y - h + 50 + q * 120, 60, 72, 8, "#fff", 6)).join(""); }).join("") + `<rect y="${y}" width="1080" height="800" fill="#B9B5C8"/>` + p(`M-10 ${y} H1090`, "none", 10);
const relojP = (x, y, R, h) => c(x, y, R, "#fff", 13) + [...Array(12)].map((_, i) => g(`translate(${x} ${y}) rotate(${i * 30})`, `<rect x="-5" y="${-R + 16}" width="10" height="${i % 3 ? 14 : 28}" rx="5" fill="${T}"/>`)).join("") + g(`translate(${x} ${y}) rotate(${(h % 12) * 30})`, p(`M0 12 V${-R * 0.5}`, "none", 17)) + g(`translate(${x} ${y}) rotate(${(h % 1) * 360})`, p(`M0 14 V${-R * 0.74}`, "none", 11, C.coral)) + c(x, y, 14, T, 0);
const telarana = (x, y, s, gi) => s <= 0.02 ? "" : g(mv(x, y, s, gi), p("M0 0 L230 20 M0 0 L170 160 M0 0 L20 230 M90 8 Q92 60 66 62 Q60 94 8 92 M160 14 Q160 100 118 112 Q104 160 14 162", "none", 7, "#fff"));
const nubes = (x, y, t, f = "#fff") => [0, 1, 2].map((i) => { const q = (t * 0.9 + i / 3) % 1; return g("", c(x + (i % 2 ? 1 : -1) * (30 + q * 70), y - q * 170, 20 + q * 34, f, 7)); }).join("");
const YO = { ropa: C.verde, pant: "#4A4668", pelo: "#2B2333" };
Object.assign(E, {
  // tú, esperando en la calle mientras el reloj vuela
  esperando(t, w, d) {
    const h = 20 + lim(t / d) * 1;
    return calle() + r(800, 560, 26, 640, 8, "#5B5672") + relojP(813, 480, 128, h) + sombra(420, 1212, 190) + figura(420, 745, 0.98, t, { ...YO, md: [40, -40], cd: [190, 60], mi: [-90, 100], ojos: "enfado", boca: "triste", mira: 0.8 }) + r(438, 676, 48, 44, 8, C.sol, 7) + telarana(120, 240, tramo(t, d * 0.35, d * 0.5), 0) + pastilla(h < 20.5 ? "20:00" : "21:00", 813, 710, 1 + 0.2 * Math.exp(-Math.abs(h - 20.5) * 20), h < 20.5 ? "#fff" : C.coral, h < 20.5 ? T : "#fff", 74);
  },
  // él, en la cama, diciendo que llega
  encama(t, w, d) {
    const k = muelle(t, 0.05, 0.4), re = onda(t, 0.6) * 10;
    return relojP(160, 330, 96, 20 + t * 0.02) + r(90, 520, 900, 420, 60, "#A9693B") + e(540, 700, 270, 120, "#fff") + `<clipPath id="cama"><rect width="1080" height="1200"/></clipPath><g clip-path="url(#cama)">` + g(`translate(540 ${1010 + re * 0.4}) scale(${k})`, figura(0, 0, 1.02, t, { hab: habla(t + S0), ojos: t % 1.8 < 0.9 ? "cerrados" : "normal" })) + "</g>" + p(`M60 ${860 + re} Q540 ${800 + re} 1020 ${860 + re} L1050 1260 H30Z`, "#6E8FF0") + p(`M60 ${860 + re} Q540 ${800 + re} 1020 ${860 + re} L1024 ${950 + re} Q540 ${890 + re} 56 ${950 + re}Z`, "#fff") + [0, 1, 2, 3, 4].map((i) => estrella(180 + i * 180, 1100 + (i % 2) * 60, 34, "#FFE08A", i * 20, 6)).join("") + miembros([[[[660, 930], [800, 860], [770, 750]], 54, C.piel]]) + movilito(780, 690, 1.05, 10) + c(772, 752, 33, C.piel) + bocadillo(700, 390, muelle(t, 0.2, 0.4) * (1 + onda(t, 2) * 0.02), ["¡ESTOY", "LLEGANDO!"], { f: C.verde, col: "#fff", tam: 84 });
  },
  // conversación de móvil: q = {hora, yo, el}; al decir «mentira» cae el sello
  chat(t, w, d, q) {
    const a = muelle(t, 0.05, 0.35), b = muelle(t, Math.min(0.75, d * 0.35), 0.35), me = w("mentira", 9), se = me < d ? muelle(t, me - 0.05, 0.3) : 0, puntos = b <= 0.01 && t > 0.35, L = q.el.split("|"), an = Math.max(...L.map((x) => D.ancho(x, 74))) + 90;
    return g(mv(540, 760 + (1 - muelle(t, 0, 0.4)) * 500, 1, onda(t, 0.7) * 1.2), r(-370, -520, 740, 1010, 70, T), r(-336, -484, 672, 940, 44, "#EAF3EC", 0), `<rect x="-336" y="-484" width="672" height="150" rx="44" fill="${C.verde}"/>`, c(-250, -408, 48, "#F7B78C", 6), p("M-296 -420 L-280 -470 L-256 -444 L-236 -474 L-206 -424Z", "#7A4A2B", 6), txt("El Tardón", -180, -388, 62, "#fff", 700, "start"),
      pastilla(q.hora, 0, -270, muelle(t, 0, 0.3), T, "#fff", 62), g(mv(300, -90, a), r(-D.ancho(q.yo, 66) - 70, -66, D.ancho(q.yo, 66) + 70, 132, 40, "#C9F2B0"), txt(q.yo, -35, 24, 66, T, 700, "end")),
      puntos ? g(mv(-300, 110), r(0, -50, 200, 100, 40, "#fff"), ...[0, 1, 2].map((i) => c(50 + i * 50, onda(t, 2.4, -i) * 10, 13, C.gris, 0))) : "", b > 0.01 ? g(mv(-300, 70 + L.length * 44, b), r(0, -50 - L.length * 40, an, L.length * 82 + 64, 40, "#fff"), ...L.map((x, i) => txt(x, 45, 6 + (i - (L.length - 1) / 2) * 86 + 6, 74, T, 700, "start"))) : "") +
      (se > 0 ? g(mv(560, 930, 2.2 - 1.2 * Math.min(1, se), -14), r(-360, -96, 720, 192, 26, "#fff", 16, C.coral), txt("MENTIRA", 0, 52, 150, C.coral)) + chispas(560, 930, t, me, 16, 440) : "");
  },
  // en calzoncillos, buscando el otro calcetín
  calcetin(t, w, d) {
    const v = onda(t, 1.2); let o = "";
    for (let i = 0; i < 9; i++) { const q = (t * 0.8 + i / 9) % 1; o += g(mv(840 + (azar(i) - 0.7) * 700 * q, 1080 - Math.sin(q * Math.PI) * (330 + azar(i + 3) * 250), 0.9, q * 400), i % 3 ? p("M-60 -40 L-26 -60 H26 L60 -40 L44 -6 L30 -14 V60 H-30 V-14 L-44 -6Z", [C.coral, C.azul, C.sol, C.morado][i % 4], 7) : p("M-24 -60 H24 V10 L60 40 Q50 70 10 62 L-24 30Z", [C.verde, C.naranja][i % 2], 7)); }
    return p("M640 1200 C660 1060 760 1090 800 1010 C880 1020 900 1080 980 1090 C1040 1120 1060 1170 1070 1200Z", "#B7A4F0") + p("M700 1200 C740 1120 840 1140 900 1080 C960 1120 1000 1150 1010 1200Z", C.coral) + o + sombra(400, 1218, 200) + figura(400, 745, 1, t, { md: [230, -170 + v * 26], cd: [240, 0], mi: [-60, -390], ci: [-250, -190], hab: habla(t + S0) * 0.7, mira: v }) + g(mv(632, 560 + v * 26, 1.15, v * 12), p("M-30 -70 H30 V14 L72 48 Q60 84 12 74 L-30 36Z", C.verde), p("M-30 -46 H30", "none", 12, "#fff")) + g(mv(810, 260, muelle(t, 0.15, 0.4), onda(t, 1.1) * 10), txt("¿?", 0, 60, 210, C.coral));
  },
  // cantando en la ducha
  ducha(t, w, d) {
    const h = Math.max(0.3, Math.abs(onda(t, 1.9))); let ag = "", no = "", es = "";
    for (let i = 0; i < 26; i++) { const q = (t * 1.5 + azar(i)) % 1, x = mez(500, 340 + azar(i + 5) * 400, q); ag += p(`M${x} ${330 + q * 860} v46`, "none", 9, "#5FB4F5"); }
    for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; no += nota(730 + q * 260, 620 - q * 330 + onda(t, 1, i) * 30, 1.1 * Math.sin(q * Math.PI), [C.coral, C.sol, C.morado][i % 3], onda(t, 1, i) * 20); }
    for (let i = 0; i < 9; i++) es += c(470 + Math.cos(i * 0.75) * 105, 420 + Math.sin(i * 0.75) * 46, 50, "#fff", 7);
    return [...Array(8)].map((_, i) => p(`M${i * 160} 0 V1230`, "none", 5, "#fff")).join("") + [...Array(8)].map((_, i) => p(`M0 ${i * 160} H1080`, "none", 5, "#fff")).join("") + p("M900 -20 V230 H520", "none", 40) + p("M900 -20 V230 H520", "none", 22, C.gris) + p("M430 300 Q500 210 590 300Z", C.gris) + ag + figura(500, 760, 1, t, { pelo: "#5B3520", ropa: "#F7B78C", md: [100, -200], cd: [240, -20], mi: [-230, -300 + onda(t, 1.9) * 40], ci: [-250, -80], ojos: "cerrados", hab: h, giro: onda(t, 0.95) * 5 }) + es + g(mv(612, 555, 1, 30 + onda(t, 0.95) * 5), r(-26, -10, 52, 120, 22, C.coral), c(0, -30, 40, "#FFE08A")) + p("M120 900 Q540 940 960 900 L920 1275 H160Z", "#fff") + [...Array(12)].map((_, i) => c(170 + i * 68, 896 + onda(t, 0.8, i) * 10, 46, "#F4FBFF", 6)).join("") + no;
  },
  // de tanto esperar, un esqueleto
  esqueleto(t, w, d) {
    const n = Math.round(5 + lim(t / d) ** 1.5 * 85), q = onda(t, 0.7) * 4;
    return calle() + r(190, 930, 700, 60, 16, "#A9693B") + r(190, 800, 700, 54, 16, "#A9693B") + r(250, 990, 44, 210, 8, "#7A4A2B") + r(786, 990, 44, 210, 8, "#7A4A2B") + g(mv(540, 700, 1, q * 0.5), miembros([[[[-40, 210], [-60, 260], [-70, 460]], 34, "#fff"], [[[40, 210], [60, 260], [70, 460]], 34, "#fff"], [[[-90, -40], [-150, 80], [-60, 170]], 30, "#fff"], [[[90, -40], [170, 60], [110, -60]], 30, "#fff"]]), r(-16, -90, 32, 290, 14, "#fff"), ...[0, 1, 2, 3].map((i) => p(`M${-86 + i * 10} ${-40 + i * 46} Q0 ${-70 + i * 46} ${86 - i * 10} ${-40 + i * 46}`, "none", 40) + p(`M${-86 + i * 10} ${-40 + i * 46} Q0 ${-70 + i * 46} ${86 - i * 10} ${-40 + i * 46}`, "none", 22, "#fff")), e(0, 210, 80, 34, "#fff"), g(`translate(0 -190) rotate(${q})`, p("M-110 -40 C-116 -170 116 -170 110 -40 C110 10 70 20 62 50 V84 H-62 V50 C-70 20 -110 10 -110 -40Z", "#fff"), c(-44, -30, 30, T, 0), c(44, -30, 30, T, 0), p("M0 0 l-14 26 h28Z", T, 0), p("M-34 56 V82 M0 56 V82 M34 56 V82", "none", 7), g("translate(0 -124) scale(.8)", p("M-150 10 C-140 -110 140 -110 150 10Z", C.verde), p("M130 0 H240", "none", 26, C.verde)))) + movilito(655, 620, 1, 12) + telarana(560, 500, tramo(t, 0.2, 0.5) * 1.1, 0) + telarana(196, 1000, tramo(t, 0.4, 0.5) * 1.2, 0) + pastilla(`+${n} MIN`, 540, 215, 1 + onda(t, 3) * 0.03, C.coral, "#fff", 118);
  },
  // la tortuga lo adelanta marcha atrás
  tortuga(t, w, d) {
    const k = tramo(t, 0.1, d * 0.85), x = mez(-160, 860, k), pa = onda(t, 3) * 22;
    return calle(1180, t * 14) + sombra(470, 1210, 180) + figura(470, 700, 0.92, t, { ...AMIGO, md: [70, -130], cd: [200, 0], anda: 0.45, ojos: "chulo" }) + movilito(536, 566, 0.9, 10) + g(mv(x, 1165, 1.15 - 0, onda(t, 3) * 2), miembros([[[[-90, 0], [-90 - pa, 40], [-96 - pa, 70]], 50, "#8FCB5A"], [[[90, 0], [90 + pa, 40], [96 + pa, 70]], 50, "#8FCB5A"], [[[-140, -30], [-190, -40], [-215, -110]], 56, "#8FCB5A"]]), p("M-170 10 C-170 -190 170 -190 170 10Z", "#4F9A4A", 11), ...[-80, 0, 80].map((q) => p(`M${q - 34} -40 L${q - 18} -84 H${q + 18} L${q + 34} -40 L${q + 18} -8 H${q - 18}Z`, "#7CC468", 7)), r(-182, -8, 364, 34, 17, "#E8D58A"), c(-222, -130, 58, "#8FCB5A"), e(-240, -140, 15, 18, "#fff", 6), c(-236, -138, 7, T, 0), p("M-262 -108 Q-240 -92 -216 -104", "none", 8), g("translate(-222 -178)", p("M-62 8 C-60 -58 60 -58 62 8Z", C.coral))) + pastilla("PI… PI… PI…", lim(x, 260, 820), 930, muelle(t, 0.3, 0.3) * (t % 0.5 < 0.32 ? 1 : 0.9), C.sol, T, 66) + pastilla("MARCHA ATRÁS", 540, 205, muelle(t, w("marcha", 0.6) - 0.05, 0.35), C.coral, "#fff", 104);
  },
  // tarde hasta para nacer
  nacer(t, w, d) {
    const b = onda(t, 1.2) * 4, k = muelle(t, w("nacimiento", 0.6) - 0.1, 0.4);
    return persona(190, 900, 1.35, 2, t, { boca: "triste", ropa: "#7FD6C2", mira: 1 }) + persona(900, 900, 1.35, 9, t, { boca: "triste", ropa: "#fff", mira: -1 }) + g(mv(540, 1010, 1.25, b), p("M-170 -110 C-230 60 -120 190 0 190 C120 190 230 60 170 -110Z", "#fff"), p("M-190 30 Q0 110 190 20", "none", 9, C.azul), c(0, -130, 120, "#F7B78C"), p("M-20 -246 q20 -50 50 -14 q-20 -10 -26 16", "none", 13, "#7A4A2B"), p("M-88 -166 H88 L78 -118 Q40 -100 12 -136 H-12 Q-40 -100 -78 -118Z", T, 6), p("M-26 -72 Q0 -50 26 -72", "none", 9), miembros([[[[110, 20], [170, -20], [150, -70]], 44, "#F7B78C"]])) + movilito(745, 880, 0.9, 12) + bocadillo(560, 440, muelle(t, 0.15, 0.4), ["5 MINUTOS", "Y SALGO"], { tam: 86 }) + pastilla("2 SEMANAS TARDE", 540, 1215, k, C.coral, "#fff", 78);
  },
  // aparece tan tranquilo con su café
  aparece(t, w, d) {
    const k = tramo(t, 0, Math.min(1.1, d * 0.35)), tr = muelle(t, w("aparece", 0.5), 0.35);
    return calle() + nubes(280, 380, t) + sombra(280, 1212, 180) + figura(280 + onda(t, 11) * 5, 745, 0.95, t, { ...YO, cara: "#FF8A7A", ojos: "enfado", boca: "triste", mira: 1, md: [100, 60], cd: [180, 60], mi: [-100, 60], ci: [-180, 60] }) + sombra(mez(1300, 790, k), 1212, 180) + figura(mez(1300, 790, k), 745, 0.95, t, { ...AMIGO, anda: k < 1 ? 1 : 0, ojos: "chulo", md: [150, 100], mi: [-140, -40], ci: [-200, 60], hab: habla(t + S0) * (k >= 1) }) + g(mv(mez(1300, 790, k) - 133, 660, 1), p("M-34 -60 H34 L24 50 H-24Z", "#fff"), r(-42, -76, 84, 24, 10, "#7A4A2B"), r(-32, -26, 62, 36, 4, C.naranja, 6)) + bocadillo(700, 215, tr, ["¡YA ESTOY!"], { tam: 92, lado: 1 });
  },
  // cartas de excusas: cada una se da la vuelta con su palabra (nada que parezca un juego de azar: TikTok)
  excusas(t, w, d) {
    const X = [250, 540, 830], pal = [w("trafico", 0.35), w("perro", 0.55), w("alarma", 0.85)], nom = ["TRÁFICO", "PERRO", "ALARMA"];
    const D1 = [
      () => p("M-92 30 V-10 Q-88 -30 -62 -32 L-42 -76 H42 L62 -32 Q88 -30 92 -10 V30Z", C.coral) + p("M-34 -60 H34 L46 -32 H-46Z", "#CFF0FF", 6) + c(-52, 34, 25, T, 0) + c(52, 34, 25, T, 0) + c(-52, 34, 10, "#fff", 0) + c(52, 34, 10, "#fff", 0),
      () => p("M-66 -50 C-110 -60 -106 30 -76 36 M66 -50 C110 -60 106 30 76 36", "none", 40) + p("M-66 -50 C-110 -60 -106 30 -76 36 M66 -50 C110 -60 106 30 76 36", "none", 24, "#7A4A2B") + e(0, 0, 74, 80, "#D9A066") + c(-28, -16, 11, T, 0) + c(28, -16, 11, T, 0) + e(0, 20, 18, 13, T, 0) + p("M0 32 V44 M-24 46 Q0 62 24 46", "none", 8) + p("M-4 56 H20 V78 Q8 92 -4 78Z", "#FF8FB1", 6),
      () => p("M-50 62 L-68 88 M50 62 L68 88", "none", 14) + c(-52, -62, 28, C.sol) + c(52, -62, 28, C.sol) + c(0, 4, 76, C.verde) + c(0, 4, 54, "#fff", 6) + p("M0 6 V-28 M0 6 L24 18", "none", 9)];
    const F = [C.cielo, C.sol, C.menta], gi = [-7, 0, 7];
    return rayos(540, 700, 1500, t * 5, "#fff", 0.35) + pastilla("SUS EXCUSAS", 540, 270, muelle(t, 0, 0.35), C.coral, "#fff", 118) + X.map((x, i) => {
      const u = lim((t - pal[i] + 0.12) / 0.24), v = u > 0.5, go = v ? Math.exp(-(t - pal[i]) * 8) : 0, y = 700 + (i === 1 ? -30 : 20) + onda(t, 0.9, i) * 8;
      return g(mv(x + (i - 1) * 25, y, Math.max(0.03, Math.abs(1 - 2 * u)) * (1 + go * 0.15) * muelle(t, i * 0.07, 0.35), gi[i], (1 + go * 0.15) * muelle(t, i * 0.07, 0.35)), r(-145, -220, 290, 440, 34, v ? F[i] : "#fff", 12), v ? g(mv(0, -40, 1.12), D1[i]()) : txt("?", 0, 90, 260, C.morado), v ? txt(nom[i], 0, 165, 58) : "") + (v ? chispas(x + (i - 1) * 25, y, t, pal[i], 12, 270) : "");
    }).join("") + pastilla("¡QUÉ CARADURA!", 540, 1090, muelle(t, pal[2] + 0.15, 0.3) * (t > pal[2] ? 1 : 0), C.sol, T, 100);
  },
  // vive a dos calles… melón
  melon(t, w, d) {
    const a = w("melon", 0.75) - 0.05;
    if (t < a) { const q = (t * 0.7) % 1; return p("M-20 700 H1100 M-20 1010 H1100 M330 180 V1300 M760 180 V1300", "none", 96, "#fff") + [[60, 250], [470, 250], [890, 250], [60, 800], [470, 800], [890, 800], [60, 1100], [470, 1100], [890, 1100]].map(([x, y], i) => r(x, y, 150, i > 2 && i < 6 ? 130 : 120, 18, ["#F7C9B0", "#CDE8C8", "#F5DE9A"][i % 3], 7)).join("") + `<path d="M330 700 H760" stroke="${C.coral}" stroke-width="26" stroke-dasharray="4 46" stroke-linecap="round" stroke-dashoffset="${-t * 120}"/>` + [[330, "SU CASA", C.azul], [760, "EL BAR", C.coral]].map(([x, n, f], i) => { const k = muelle(t, 0.05 + i * 0.15, 0.4); return g(mv(x, 690, k), p("M0 0 C-30 -70 -90 -100 -90 -170 A90 90 0 0 1 90 -170 C90 -100 30 -70 0 0Z", f, 11), c(0, -170, 38, "#fff", 0)) + pastilla(n, x, 790, k, T, "#fff", 62); }).join("") + pastilla("2 CALLES", 545, 300, muelle(t, w("calles", 0.5) - 0.25, 0.35), C.sol, T, 120); }
    const u = t - a, go = Math.exp(-u * 7);
    return rayos(540, 700, 1500, t * 8, C.coral, 0.6) + sombra(540, 1222, 210) + figura(540 + onda(t, 16) * 20 * go, 785, 1.0 * (1 + go * 0.15), t, { ...AMIGO, melon: 1, boca: "triste", md: [230, 40], mi: [-230, 40], cd: [200, -60], ci: [-200, -60], mira: onda(t, 1.4) }) + pastilla("¡MELÓN!", 540, 180, muelle(t, a, 0.3), C.coral, "#fff", 136) + chispas(540, 450, t, a, 18, 440);
  },
  // el truco: el reloj vuelve de las ocho a las siete
  truco(t, w, d) {
    const a = w("siete", 0.75) - 0.35, k = tramo(t, a, 0.4), v = k >= 1 ? 1 : 0;
    return rayos(540, 640, 1400, t * 3, "#fff", 0.45) + relojP(400, 620, 270, 20 - k) + g(mv(400, 620, 1), c(-94, -30, 0, T, 0)) + gallina({ x: 800, y: 1245, s: 0.82, t, habla: habla(t + S0), mira: [-0.7, -0.2], izq: 128 + onda(t, 1.8) * 10, der: 24, ceja: 1, ojos: v ? "feliz" : "normal", gafas: 1 }) + pastilla(v ? "DILE A LAS 7" : "HABÉIS QUEDADO A LAS 8", 540, 1000 - 0, v ? muelle(t, a + 0.4, 0.3) : muelle(t, 0.1, 0.35), v ? C.verde : "#fff", v ? "#fff" : T, v ? 112 : 70) + chispas(400, 620, t, a + 0.4, 16, 400);
  },
  // etiqueta al tardón; lo verá mañana
  etiqueta(t, w, d) {
    const nom = "@el_tardón", n = Math.floor(lim((t - 0.2) / 0.8) * nom.length), a = w("tranquilo", 0.55) - 0.05, m = w("manana", 0.85) - 0.1, da = tramo(t, 0.9, 0.3) - tramo(t, 1.4, 0.3);
    return g(mv(540, 620, muelle(t, 0, 0.4), onda(t, 0.6)), r(-450, -210, 900, 420, 60, "#fff", 12), c(-350, -100, 62, C.sol), p("M-376 -106 l16 0 M-340 -106 l16 0 M-372 -80 Q-350 -62 -328 -80", "none", 9), txt("Comentarios", -260, -78, 70, T, 700, "start"), r(-410, 10, 820, 150, 44, "#EFECF7", 8), txt(nom.slice(0, n) + (t % 0.6 < 0.35 ? "|" : ""), -370, 112, 84, C.azul, 700, "start"), g(mv(330, 85, 1 + da * 0.1), c(0, 0, 58, C.verde, 8), p("M-22 -24 L30 0 L-22 24 L-12 0Z", "#fff", 5))) + (t < a ? mano({ x: 1010 - da * 20, y: 1010 - da * 90, giro: 232, s: 1, esp: true, pose: "punta", manga: C.coral }) : g(mv(540, 1010, muelle(t, a, 0.35)), r(-400, -110, 800, 220, 110, "#D9D5E6", 10), figuraZ(-290, 0, t), txt(t > m ? "Visto mañana" : "Durmiendo…", 70, 28, 78, t > m ? C.coral : T)));
  },
});
const figuraZ = (x, y, t) => c(x, y, 76, "#F7B78C") + p(`M${x - 40} ${y} q16 14 32 0 M${x + 8} ${y} q16 14 32 0`, "none", 8) + e(x, y + 36, 12 + onda(t, 0.8) * 4, 12 + onda(t, 0.8) * 4, "#7A1F33", 6) + p(`M${x - 78} ${y - 14} L${x - 56} ${y - 84} L${x - 24} ${y - 56} L${x} ${y - 98} L${x + 26} ${y - 56} L${x + 58} ${y - 84} L${x + 78} ${y - 14} Q${x} ${y - 66} ${x - 78} ${y - 14}Z`, "#7A4A2B", 8) + [0, 1, 2].map((i) => { const q = (t * 0.6 + i / 3) % 1; return txt("Z", x + 60 + q * 60, y - 80 - q * 110, 40 + q * 40, C.azul); }).join("");
const AMIGO = { ropa: C.naranja, pant: "#4A7FC4" };

// ---------- el Congreso, explicado para todos (neutral: sin logos ni caras reales)
const BAJA = (h) => g("translate(540 1235) scale(.85) translate(-540 -1235)", h); // deja sitio arriba a la chapa con el número de paso
const quesito = (x, y, k, gi = 0) => g(mv(x, y, k, gi), p("M-100 50 L70 -70 Q112 -20 100 50Z", "#FFE27A", 10), p("M-100 50 H100 V98 H-100Z", C.sol, 10), c(30, 0, 17, "#F2B63C", 6), c(-20, 28, 10, "#F2B63C", 5), c(66, -28, 9, "#F2B63C", 5), c(-40, 75, 9, "#F2B63C", 5), c(44, 74, 12, "#F2B63C", 5));
const PPA = "#2F8FE0", VXV = "#5DB83B", PIED = "#EFE3C8";
const ESC = (() => { const L = []; [150, 200, 250, 300, 350, 400, 450].forEach((R, f) => { const n = [25, 34, 42, 50, 58, 67, 74][f]; for (let i = 0; i < n; i++) { const an = Math.PI * (1 - i / (n - 1)); L.push([Math.cos(an) * R, -Math.sin(an) * R, an]); } }); return L.sort((a, b) => a[2] - b[2]); })(); // 350 escaños de derecha a izquierda
const hemi = (x, y, s, n, col) => g(mv(x, y, s), ...ESC.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="10.5" fill="${i < n ? col(i) : "#fff"}" stroke="${T}" stroke-width="3"/>`));
const colPV = (i) => i < 52 ? VXV : i < 185 ? PPA : C.gris;
const fachada = (x, y, s, ab = 0) => g(mv(x, y, s), r(-440, -380, 880, 400, 6, PIED, 11), p("M-480 -380 L0 -590 L480 -380Z", PIED, 11), p("M-390 -400 L0 -556 L390 -400Z", "#E0CFA6", 6), estrella(0, -450, 44, C.sol, 0, 7), ...[-370, -250, 250, 370].map((q) => r(q - 32, -350, 64, 350, 8, "#fff", 8) + r(q - 44, -366, 88, 30, 6, "#fff", 8)), r(-150, -300, 300, 320, 10, C.sol, 9), g(`translate(-150 0) scale(${1 - ab * 0.85} 1)`, r(0, -300, 150, 320, 6, "#A9693B", 9), c(122, -140, 11, C.sol, 5)), g(`translate(150 0) scale(${-(1 - ab * 0.85)} 1)`, r(0, -300, 150, 320, 6, "#A9693B", 9), c(122, -140, 11, C.sol, 5)), r(-500, 0, 1000, 44, 8, "#fff", 10), r(-540, 40, 1080, 50, 8, "#fff", 10));
const hojita = (mes, dia, x, y, k, f = C.coral, gi = 0) => k <= 0.01 ? "" : g(mv(x, y, k, gi), r(-170, -190, 340, 380, 34, "#fff", 12), p("M-170 -90 V-156 Q-170 -190 -136 -190 H136 Q170 -190 170 -156 V-90Z", f, 12), txt(mes, 0, -116, 66, "#fff"), txt(dia, 0, 108, 190));
Object.assign(E, {
  // alfombra roja con lluvia de quesitos y una caja que se abre en porciones
  quesitos(t, w, d) {
    const a = w("quesitos", 0.45) - 0.12, k = muelle(t, a, 0.35); let o = "";
    if (t > a) for (let i = 0; i < 22; i++) { const q = (t - a) * (0.55 + azar(i) * 0.4) - azar(i + 30) * 0.9; if (q > 0) o += quesito(40 + azar(i + 4) * 1000, -120 + (q % 1.25) * 1650, 0.55 + azar(i + 11) * 0.35, i * 40 + t * 120 * (i % 2 ? 1 : -1)); }
    return o + E.guapas(t, (x, r, v) => x === "guapas" ? 99 : x === "cayetana" || x === "pepa" ? 99 : w(x, r, v), 999) + pastilla("¡QUESITOS!", 540, 235, k * (1 + onda(t, 2.2) * 0.03), C.sol, T, 134) + chispas(540, 235, t, a, 18, 480);
  },
  // alfombra roja: las dos, con flashes
  guapas(t, w, d) {
    const a = Math.min(w("cayetana", 0.4) - 0.15, d * 0.6), b = Math.min(w("pepa", 0.6) - 0.15, d * 0.8), e1 = muelle(t, 0.05, 0.45), e2 = muelle(t, 0.2, 0.45); let f = "";
    for (let i = 0; i < 9; i++) { const q = (t * 1.3 + azar(i)) % 1, k = q < 0.22 ? Math.sin(q / 0.22 * Math.PI) : 0; f += estrella(70 + azar(i + 3) * 940, 330 + azar(i + 8) * 560, 74 * k, "#fff", q * 90, 6); }
    return rayos(540, 760, 1500, t * 5, "#fff", 0.4) + p("M330 1090 H750 L1010 1960 H70Z", C.coral, 11) + p("M360 1090 L130 1960 M720 1090 L950 1960", "none", 7, C.sol) + f + sombra(320, 1222, 170) + sombra(760, 1222, 170) +
      figura(320, mez(1500, 800, e1), 0.93, t, { ropa: "#5B5F8F", pant: "#3B3E63", pelo: "#E8C77A", melena: 1, ojos: "chulo", md: [130, 100], cd: [220, 20], mi: [-190 + onda(t, 2.2) * 16, -230], ci: [-220, -40], giro: onda(t, 1) * 2.5 }) + figura(760, mez(1500, 800, e2), 0.93, t, { ropa: C.verde, pant: "#3E3A55", pelo: "#4A2E22", melena: 1, ojos: "chulo", mi: [-130, 100], ci: [-220, 20], md: [190 + onda(t, 2.2, 1) * 16, -230], cd: [220, -40], giro: -onda(t, 1, 1) * 2.5 }) +
      pastilla("CAYETANA", 290, 1080, muelle(t, a, 0.35), "#5B5F8F", "#fff", 74) + pastilla("PEPA MILLÁN", 785, 1080, muelle(t, b, 0.35), C.verde, "#fff", 68) + pastilla("¡GUAPAS!", 540, 250, muelle(t, w("guapas", 0.25) - 0.05, 0.35), C.sol, T, 104) + chispas(540, 600, t, 0.25, 18, 520);
  },
  // Pepa Millán en la mesa del Congreso
  pepa(t, w, d) {
    const k = muelle(t, w("vicepresidenta", 0.5) - 0.1, 0.35);
    return rayos(540, 640, 1400, t * 3, "#fff", 0.4) + figura(540, 800, 1.02, t, { ropa: C.verde, pant: "#3E3A55", pelo: "#4A2E22", melena: 1, md: [210 + onda(t, 2.4) * 34, -250], cd: [240, -40], mi: [-150, 90], hab: habla(t + S0) * 0.5, giro: onda(t, 0.9) * 3 }) + r(130, 960, 820, 310, 22, "#A9693B", 12) + r(100, 930, 880, 60, 16, "#C98A52", 11) + txt("VICEPRESIDENTA", 540, 1085, 86, "#fff") + txt("DEL CONGRESO", 540, 1175, 78, C.sol) + pastilla("¡HOLA!", 260, 330, muelle(t, 0.2, 0.35), "#fff", T, 92) + (k > 0 ? chispas(540, 1080, t, w("vicepresidenta", 0.5), 14, 480) : "");
  },
  // las dos con birrete y su título
  formacion(t, w, d) {
    const a = w("inteligentes", 0.2) - 0.1, b = w("formacion", 0.35) - 0.15, o = w("oxford", 0.65) - 0.2, de = w("derecho", 0.88) - 0.2;
    const birrete = (x, k) => g(mv(x, mez(120, 460, k), 0.93, onda(t, 1.2, x) * 3), p("M-80 -10 V36 Q0 70 80 36 V-10Z", T, 8), p("M-150 -26 L0 -84 L150 -26 L0 32Z", "#3A3154", 10), p("M0 -26 L112 4 V62", "none", 9, C.sol), c(112, 70, 14, C.sol, 6));
    const titulo = (x, k, l1, l2, f) => g(mv(x, 1010, k, onda(t, 1, x) * 2), r(-225, -105, 450, 210, 18, "#FFF6DC", 11), r(-203, -83, 406, 166, 10, "none", 5), txt(l1, 0, -8, 62, T), txt(l2, 0, 54, 50, f), c(176, 78, 30, C.coral, 8));
    return rayos(540, 700, 1500, t * 4, "#fff", 0.4) + sombra(285, 1222, 170) + sombra(795, 1222, 170) + figura(285, 800, 0.93, t, { ropa: "#5B5F8F", pant: "#3B3E63", pelo: "#E8C77A", melena: 1, mi: [-130, 100], md: [130, 100] }) + figura(795, 800, 0.93, t, { ropa: C.verde, pant: "#3E3A55", pelo: "#4A2E22", melena: 1, mi: [-130, 100], md: [130, 100] }) + (t > b ? birrete(285, muelle(t, b, 0.35)) + birrete(795, muelle(t, b + 0.12, 0.35)) : "") + pastilla("INTELIGENTES", 540, 215, muelle(t, a, 0.35), C.sol, T, 112) + titulo(285, muelle(t, o, 0.35), "DOCTORA", "por Oxford", "#5B5F8F") + titulo(795, muelle(t, de, 0.35), "GRADUADA", "en Derecho", "#1B8F74") + chispas(540, 460, t, b, 16, 500);
  },
  // peluquería: pelucas descartadas y frasco de colonia
  pelucas(t, w, d) {
    const m = w("morado", 0.15) - 0.1, f = w("flequillo", 0.35) - 0.1, z = w("sobacos", 0.6) - 0.55, o = w("oliendo", 0.7) - 0.15, X = [285, 795]; let n = "";
    const busto = (x, col, fl) => g(mv(x, 640, 1.25), p("M-46 90 H46 L70 200 H-70Z", "#E9DCC8", 10), e(0, 10, 94, 112, "#F3E8D6"), fl ? p("M-116 90 C-150 -150 150 -150 116 90 L84 80 V-12 H-84 V80Z", col, 11) + p("M-50 -14 V-60 M-16 -14 V-68 M18 -14 V-68 M52 -14 V-60", "none", 6) : p("M-126 60 C-190 -30 -130 -90 -112 -100 C-120 -180 -20 -190 0 -150 C30 -196 124 -170 112 -100 C160 -80 176 0 126 60 C100 20 104 -30 60 -46 C10 -30 -50 -40 -70 -40 C-100 0 -104 30 -126 60Z", col, 11));
    const equis = (x, k) => k > 0 ? g(mv(x, 640, k), p("M-140 -140 L140 140 M140 -140 L-140 140", "none", 62), p("M-140 -140 L140 140 M140 -140 L-140 140", "none", 38, C.coral)) : "";
    if (t >= z && t < o) { // un cactus de peluche y la cuchilla que lo deja liso
      const u = lim((t - z - 0.35) / 0.45), y = mez(420, 1000, u), pin = [];
      for (let i = 0; i < 26; i++) { const px = 400 + azar(i) * 280, py = 440 + azar(i + 40) * 560; if (py > y) pin.push(p(`M${px} ${py} l${(azar(i + 7) - 0.5) * 50} -34`, "none", 9)); else if (u < 1) pin.push(p(`M${px + (azar(i + 9) - 0.5) * 300 * u} ${py + 260 * u} l20 -30`, "none", 7)); }
      return rayos(540, 720, 1500, t * 5, "#fff", 0.4) + sombra(540, 1222, 230) + miembros([[[[420, 800], [270, 800], [270, 640]], 96, C.verde], [[[660, 720], [810, 720], [810, 560]], 96, C.verde]]) + r(390, 400, 300, 690, 150, C.verde, 13) + pin.join("") + c(480, 620, 27, "#fff", 7) + c(600, 620, 27, "#fff", 7) + c(480, 622, 11, T, 0) + c(600, 622, 11, T, 0) + p(u < 1 ? "M500 720 q40 -34 80 0" : "M490 706 q50 56 100 0", "none", 11) + p("M380 1040 H700 L664 1220 H416Z", "#C9774B", 13) + r(356, 1000, 368, 72, 16, "#DB8A5C", 12) + (u < 1 ? g(mv(540, y - 30, 1), r(-190, -34, 380, 68, 18, "#fff", 11), p("M-160 6 H160", "none", 9, C.azul), p("M0 -34 C0 -120 130 -130 210 -230", "none", 54), p("M0 -34 C0 -120 130 -130 210 -230", "none", 32, C.coral)) : estrella(330, 470, 60, "#fff", t * 60, 8) + estrella(770, 900, 48, "#fff", -t * 60, 8)) + pastilla("SOBACOS: 0 PELOS", 540, 235, muelle(t, z + 0.3, 0.35), C.sol, T, 100);
    }
    if (t < o) return r(60, 885, 960, 60, 16, "#C98A52", 12) + r(110, 945, 860, 260, 18, "#A9693B", 12) + busto(285, C.morado, 0) + busto(795, "#4FC3A1", 1) + equis(285, muelle(t, m + 0.15, 0.3)) + equis(795, muelle(t, f + 0.15, 0.3)) + pastilla("PELO MORADO", 285, 1070, muelle(t, m, 0.35), C.morado, "#fff", 62) + pastilla("FLEQUILLO", 795, 1070, muelle(t, f, 0.35), C.verde, "#fff", 70);
    for (let i = 0; i < 12; i++) { const q = ((t - o) * 0.9 + azar(i)) % 1; n += g(mv(470 - q * 420, 560 - q * 200 + (azar(i + 5) - 0.5) * 480 * q, 0.5 + q * 0.8, q * 90), i % 2 ? corazon(0, 0, 1.4) : c(0, 0, 26, "#D9C9FF", 6)); }
    return rayos(660, 760, 1500, t * 5, "#fff", 0.45) + n + sombra(680, 1222, 230) + g(mv(680, 860, muelle(t, o, 0.35), onda(t, 2) * 2), r(-52, -330, 104, 110, 18, C.sol, 11), c(-62, -276, 15, T, 0), r(-76, -230, 152, 56, 12, "#fff", 10), r(-210, -180, 420, 530, 60, "#F7B6CF", 13), r(-150, -40, 300, 210, 20, "#fff", 9), txt("EAU DE", 0, 40, 58, T), txt("CONGRESO", 0, 112, 52, C.coral)) + pastilla("¡QUÉ BIEN HUELE!", 540, 230, muelle(t, o + 0.1, 0.35), C.sol, T, 100);
  },
  // los diputados, de repente, repeinados y con colonia
  puntuales(t, w, d) {
    const a = w("peinados", 0.55) - 0.1, co = w("colonia", 0.85) - 0.2, X = [210, 540, 870]; let n = "";
    for (let i = 0; i < 15; i++) { const q = (t * 0.9 + azar(i)) % 1; if (t > co) n += c(X[i % 3] + 60 + q * 90, 560 - q * 160 + azar(i) * 70, 12 + q * 24, "#D9C9FF", 5); }
    return hora("08:59", 540, 270, muelle(t, 0.05, 0.35), t, 96) + X.map((x, i) => { const pe = t > a + i * 0.1; return sombra(x, 1222, 130) + figura(x, mez(1400, 820, muelle(t, i * 0.12, 0.45)), 0.84, t, { ropa: ["#4C5F9E", "#7A5AA8", "#3F7F86"][i], pant: "#34314D", pelo: ["#5B3520", "#2B2333", "#8A8490"][i], melena: 0, ojos: "normal", mira: onda(t, 0.8, i), md: [70, -400 + onda(t, 3, i) * 18], cd: [210, -240] }) + (pe ? g(mv(x, 820 - 372 * 0.84, 0.84), p("M-100 60 C-116 -50 -50 -92 30 -84 C100 -76 116 0 100 60 C70 14 30 -8 -50 -14 C-70 10 -84 30 -100 60Z", ["#5B3520", "#2B2333", "#8A8490"][i]), p("M-40 -58 Q30 -64 74 -16", "none", 7, "#fff")) : "") + g(mv(x + 62, 470 + onda(t, 3, i) * 15, 0.9, -20), r(-60, -16, 120, 24, 8, C.coral, 7), ...[-44, -22, 0, 22, 44].map((q) => p(`M${q} 8 V30`, "none", 8))) + g(mv(x, 678, 0.75), p("M-60 -30 L0 0 L-60 30Z M60 -30 L0 0 L60 30Z", C.coral, 8), c(0, 0, 13, C.sol, 6)); }).join("") + n;
  },
  // el de la siesta ya no parpadea
  siesta(t, w, d) {
    const a = w("ya", 0.7) - 0.05, k = muelle(t, a, 0.3), z = t < a;
    return r(210, 560, 660, 700, 80, C.coral, 13) + r(260, 610, 560, 420, 50, "#E2503F", 9) + `<clipPath id="mesa"><rect width="1080" height="1200"/></clipPath><g clip-path="url(#mesa)">` + figura(540, 860, 1.12, t, { ropa: "#4C5F9E", pant: "#34314D", pelo: "#8A8490", ojos: z ? "cerrados" : "normal", hab: z ? 0.3 + 0.3 * Math.max(0, onda(t, 0.8)) : 0.8, giro: z ? 6 + onda(t, 0.8) * 3 : onda(t, 18) * 1.2 }) + "</g>" + (z ? [0, 1, 2].map((i) => { const q = (t * 0.6 + i / 3) % 1; return txt("Z", 700 + q * 160, 460 - q * 200, 70 + q * 90, C.azul); }).join("") : [-1, 1].map((l) => g(mv(540 + l * 52, 520, k), c(0, 0, 74 + onda(t, 5) * 3, "#fff", 11), c(0, 4, 24, T, 0))).join("") + chispas(540, 520, t, a, 18, 430) + pastilla("NI PARPADEA", 540, 205, k, C.sol, T, 112)) + r(130, 1160, 820, 115, 18, "#A9693B", 12) + r(100, 1100, 880, 64, 16, "#C98A52", 11);
  },
  // el padre, con la tele del Congreso
  padre(t, w, d) {
    const a = w("canal", 0.6) - 0.15, k = muelle(t, a, 0.35);
    return r(0, 1140, 1080, 800, 0, "#C99B73", 0) + p("M-10 1140 H1090", "none", 10) + r(560, 300, 460, 330, 26, T) + r(588, 326, 404, 270, 14, t > a ? C.lila : "#6E8FF0", 0) + (t > a ? hemi(790, 560, 0.4, 350, (i) => [C.coral, C.sol, C.verde, C.azul][Math.floor(i / 88)]) + c(626, 360, 13, C.coral, 0) + txt("EN DIRECTO", 650, 374, 38, T, 700, "start") : balon(790 + onda(t, 1.2) * 110, 470, 50, t * 300)) + r(80, 690, 640, 430, 60, C.morado, 13) + figura(400, 850, 0.86, t, { ropa: "#E9C46A", pant: "#5B5672", pelo: "#B9B5C8", hab: habla(t + S0), mira: 1, md: [230, -90], cd: [200, 60], mi: [-170, 60] }) + g(mv(610, 770, 1, 24), r(-22, -70, 44, 130, 12, T), c(0, -42, 9, C.coral, 0), c(0, -14, 7, "#fff", 0), c(0, 10, 7, "#fff", 0)) + r(60, 860, 100, 290, 44, C.morado, 12) + r(640, 860, 100, 290, 44, C.morado, 12) + g(mv(890, 900, 1), p("M-90 0 L-70 190 H70 L90 0Z", "#fff", 11, C.coral), ...[-60, -20, 25, 62].map((x, i) => c(x, -16 - (i % 2) * 22, 36, "#FFE9A8", 7)), p("M-34 14 L-26 176 M34 14 L26 176", "none", 16, C.coral)) + pastilla("CANAL CONGRESO", 540, 215, k, C.coral, "#fff", 88);
  },
  // la madre cambia la contraseña de la tele
  clave(t, w, d) {
    const a = Math.min(w("contrasena", 0.6) - 0.1, d - 0.7), k = muelle(t, a, 0.35), n = Math.min(6, Math.floor(t * 7));
    return r(130, 300, 820, 520, 40, T) + r(170, 340, 740, 440, 22, "#EFECF7", 0) + g(mv(540, 470, 1 + (t > a ? 0.12 * Math.exp(-(t - a) * 6) : 0)), p(`M-46 0 V-46 A46 46 0 0 1 46 -46 V${t > a ? 0 : -14}`, "none", 34), p(`M-46 0 V-46 A46 46 0 0 1 46 -46 V${t > a ? 0 : -14}`, "none", 16, C.gris), r(-76, -10, 152, 116, 20, t > a ? C.coral : C.verde, 10), c(0, 40, 16, T, 0)) + r(250, 630, 580, 100, 30, "#fff", 8) + [...Array(n)].map((_, i) => c(320 + i * 88, 680, 22, T, 0)).join("") + sombra(540, 1222, 180) + figura(540, 990, 0.62, t, { ropa: C.coral, pant: "#4A4668", pelo: "#A34E2B", melena: 1, ojos: "enfado", mi: [-130, 70], ci: [-230, 0], md: [200, -130 + onda(t, 5) * 14], cd: [220, 0] }) + g(mv(664, 895, 0.75, 14), r(-22, -90, 44, 130, 12, T), c(0, -60, 9, C.coral, 0)) + (k > 0 ? g(mv(540, 590, k, -5), r(-400, -86, 800, 172, 26, "#fff", 14, C.coral), txt("BLOQUEADO", 0, 46, 130, C.coral)) : "");
  },
  // ¿de quién eres? marcador de los dos equipos
  equipos(t, w, d) {
    const a = w("cayetana", 0.3) - 0.1, b = w("pepa", 0.55) - 0.1, v = w("vota", 0.75) - 0.1, m = onda(t, 1.1) * 60;
    return p(`M-20 -20 H${580 + m} L${500 + m} 1960 H-20Z`, "#C9CCF2", 0) + p(`M${580 + m} -20 H1100 V1960 H${500 + m}Z`, "#A9EBD6", 0) + p(`M${580 + m} -20 L${500 + m} 1960`, "none", 16, "#fff") + figura(275, 800, 0.9 + 0.05 * Math.max(0, onda(t, 1.1)), t, { ropa: "#5B5F8F", pant: "#3B3E63", pelo: "#E8C77A", melena: 1, ojos: "chulo", mi: [-130, 100], md: [120, 100] }) + figura(805, 800, 0.9 + 0.05 * Math.max(0, -onda(t, 1.1)), t, { ropa: C.verde, pant: "#3E3A55", pelo: "#4A2E22", melena: 1, ojos: "chulo", mi: [-120, 100], md: [130, 100] }) + pastilla("CAYETANA", 270, 330, muelle(t, a, 0.35), "#5B5F8F", "#fff", 74) + pastilla("PEPA", 810, 330, muelle(t, b, 0.35), C.verde, "#fff", 84) + g(mv(540, 700, muelle(t, 0.05, 0.35), onda(t, 1.4) * 8), c(0, 0, 92, C.sol, 12), txt("VS", 0, 34, 98)) + pastilla("VOTA EN COMENTARIOS", 540, 1090, muelle(t, v, 0.35), C.coral, "#fff", 76);
  },
  // paso 3: el Rey le nombra y elige ministros
  ministros(t, w, d) {
    const a = w("ministros", 0.7) - 0.3, X = [150, 345, 735, 930];
    return BAJA(rayos(540, 700, 1400, t * 3, "#fff", 0.4) + X.map((x, i) => g(mv(x, 890, muelle(t, a + i * 0.12, 0.4) * 0.8), persona(0, 0, 0.95, i * 3 + 1, t, { brazo: 0, ropa: ["#7A5AA8", C.coral, "#3F7F86", C.naranja][i] }), r(-92, 210, 184, 120, 18, "#7A4A2B", 9), c(0, 264, 14, C.sol, 6), p("M-30 210 V186 H30 V210", "none", 13))).join("") + sombra(540, 1222, 190) + figura(540, 770, 0.98, t, { ropa: "#3F4C7A", pant: "#2E375C", pelo: "#8A8490", hab: habla(t + S0) * 0.6, md: [200, -40 + onda(t, 1.8) * 20], cd: [220, 60], mi: [-200, -40 - onda(t, 1.8) * 20], ci: [-220, 60] }) + pastilla("PRESIDENTE", 540, 240, muelle(t, w("nombra", 0.35) - 0.05, 0.35), C.sol, T, 104));
  },
  // PP y Vox aporrean la puerta del Gobierno: tres candados, sirenas y todo temblando
  asalto(t, w, d) {
    const tr = w("tres", 0.7) - 0.1, B = 3.2, go = (f) => Math.pow(Math.max(0, onda(t, B / 2, f)), 6), gA = go(0), gB = go(3.14), im = gA + gB, sx = im * onda(t, 17) * 16, sy = im * onda(t, 21) * 11, luz = onda(t, 2.4) > 0;
    const candado = (y, i) => { const k = t > tr ? 1 + 0.5 * Math.exp(-Math.max(0, t - tr - i * 0.14) * 7) * (t > tr + i * 0.14 ? 1 : 0) : 1; return g(mv(540, y, k * 1.12, im * onda(t, 11, i) * 9), p("M-54 -20 V-58 A54 54 0 0 1 54 -58 V-20", "none", 46), p("M-54 -20 V-58 A54 54 0 0 1 54 -58 V-20", "none", 24, "#D9D3EA"), r(-86, -28, 172, 138, 26, C.sol, 13), txt(i + 1, 0, 78, 112, T)); };
    const cadena = (y) => { let o = ""; for (let i = 0; i < 9; i++) o += e(270 + i * 67, y + onda(t, 3, i) * im * 12, 42, i % 2 ? 13 : 23, "none", 26) + e(270 + i * 67, y + onda(t, 3, i) * im * 12, 42, i % 2 ? 13 : 23, "none", 11, "#D9D3EA"); return o; };
    const polvo = [...Array(14)].map((_, i) => { const q = (t * 1.6 + azar(i)) % 1; return `<g opacity="${(1 - q) * 0.9}">${c(300 + azar(i + 4) * 480 + (azar(i + 8) - 0.5) * 260 * q, 1190 - q * 170, 18 + q * 40, "#fff", 6)}</g>`; }).join("");
    const sirena = (x, on) => (on ? `<path d="M${x} 270 L${x - 330} -60 H${x + 330}Z" fill="${C.sol}" opacity=".55"/>` : "") + r(x - 70, 262, 140, 36, 10, T, 0) + p(`M${x - 54} 262 V214 A54 54 0 0 1 ${x + 54} 214 V262Z`, on ? "#FF3B3B" : "#8E2A3A", 11);
    const uno = (x, l, ropa, pelo, gg, fase) => figura(x - l * gg * 46, 800, 0.98, t, { ropa, pant: "#34314D", pelo, ojos: "enfado", hab: 0.4 + 0.6 * gg, giro: -l * (gg * 13 - 5), md: l < 0 ? [170 + gg * 70, -170 + onda(t, 2, fase) * 20] : [130, -230 - gg * 40], mi: l < 0 ? [-130, -230 - gg * 40] : [-170 - gg * 70, -170 + onda(t, 2, fase) * 20], cd: [230, -40], ci: [-230, -40] });
    return `<rect y="1190" width="1080" height="800" fill="#6E1230"/>` + rayos(540, 720, 1600, t * 14, "#fff", 0.16) + sirena(180, luz) + sirena(900, !luz) + g(`translate(${sx} ${sy})`, r(205, 300, 670, 910, 30, "#EFE3C8", 15), r(250, 420, 580, 790, 16, "#7A4A2B", 13), p("M540 420 V1210", "none", 12), ...[[285, 465], [575, 465], [285, 850], [575, 850]].map(([x, y]) => r(x, y, 220, 320, 14, "#8F5A35", 9)), txt("GOBIERNO", 540, 394, 98, T), cadena(570), cadena(790), cadena(1010), candado(560, 0), candado(780, 1), candado(1000, 2)) + polvo + uno(150, -1, PPA, "#5B3520", gA, 0) + uno(930, 1, VXV, "#2B2333", gB, 2) + pastilla("PP", 150, 1125, 1, "#fff", PPA, 92) + pastilla("VOX", 925, 1125, 1, "#fff", VXV, 92) + (gA > 0.5 ? g(mv(340, 640, gA * 1.3), p("M0 -80 L20 -28 L76 -40 L38 4 L70 52 L14 36 L-14 84 L-26 32 L-80 28 L-40 -8 L-66 -56 L-16 -36Z", C.sol, 10)) : "") + (gB > 0.5 ? g(mv(740, 640, gB * 1.3, 40), p("M0 -80 L20 -28 L76 -40 L38 4 L70 52 L14 36 L-14 84 L-26 32 L-80 28 L-40 -8 L-66 -56 L-16 -36Z", C.sol, 10)) : "");
  },
  // ¿cuándo empiezan? el sillón vacío
  sillon(t, w, d) {
    const q = muelle(t, 0.1, 0.4), n = muelle(t, w("aun", 0.55) - 0.05, 0.35);
    return rayos(540, 760, 1400, t * 3, "#fff", 0.4) + sombra(540, 1210, 300) + g(mv(540, 1180, q), r(-24, -170, 48, 130, 8, "#5B5672"), p("M-150 0 L0 -60 L150 0", "none", 40), p("M-150 0 L0 -60 L150 0", "none", 22, "#5B5672"), r(-220, -660, 440, 470, 90, C.coral, 12), ...[-90, 0, 90].flatMap((a) => [-560, -460].map((b) => c(a, b, 13, C.sol, 6))), r(-260, -330, 520, 150, 50, "#E2503F", 12), r(-300, -420, 90, 220, 42, "#7A4A2B", 10), r(210, -420, 90, 220, 42, "#7A4A2B", 10)) + txt("?", 540, 800 + onda(t, 1.2) * 10, 260, "#fff") + pastilla("PP", 250, 330 + onda(t, 1) * 10, muelle(t, w("pp", 0.4) - 0.05, 0.35), PPA, "#fff", 120) + pastilla("VOX", 810, 330 - onda(t, 1) * 10, muelle(t, w("vox", 0.5) - 0.05, 0.35), VXV, "#fff", 120) + (n > 0 ? g(mv(540, 700, n, -8), r(-330, -90, 660, 180, 26, "#fff", 14, C.coral), txt("AÚN NO", 0, 48, 136, C.coral)) : "");
  },
  // se abren las puertas del nuevo Congreso
  estreno(t, w, d) {
    const ab = tramo(t, 0.25, 0.7), z = 1 + 0.08 * tramo(t, 0, d);
    return g(`translate(540 900) scale(${z}) translate(-540 -900)`, `<rect y="1110" width="1080" height="820" fill="#C9C2D6"/>`, fachada(540, 1030, 0.92, ab)) + (ab > 0.4 ? [0, 1, 2, 3].map((i) => persona(540 + (i - 1.5) * 190, 1000 + 40 * onda(t, 1.6, i) * 0.2, 0.72 * muelle(t, 0.5 + i * 0.1, 0.4), i + 4, t, { brazo: 1, boca: "abierta" })).join("") : "") + hojita("DIC", "23", 200, 260, muelle(t, 0.1, 0.4) * 0.72, C.coral, -6) + confeti(t, 0.4, 40);
  },
  // la presidenta del Congreso, con sus votos
  presidenta(t, w, d, q) {
    const a = w("ciento", 0.6) - 0.1, n = Math.round(186 * lim((t - a) / 0.6)), m = Math.max(0, onda(t, 1.5));
    return rayos(540, 640, 1400, t * 3, "#fff", 0.35) + figura(540, 800, 1.02, t, { ropa: "#5B5F8F", pant: "#3B3E63", pelo: "#E8C77A", melena: 1, hab: habla(t + S0) * 0.6, md: [250, -60 - m * 90], cd: [220, 60], mi: [-150, 90] }) + g(mv(540 + 250 * 1.02, 800 + (-60 - m * 90) * 1.02, 1, -50 + m * 60), r(-14, -160, 28, 180, 10, "#A9693B", 8), r(-70, -230, 140, 86, 16, "#7A4A2B", 9)) + r(130, 960, 820, 310, 22, "#A9693B", 12) + r(100, 930, 880, 60, 16, "#C98A52", 11) + txt("PRESIDENTA", 540, 1085, 92, "#fff") + txt("DEL CONGRESO", 540, 1175, 78, C.sol) + (q && q.wifi ? ((k) => pastilla("¡SILENCIO!", 340, 215, muelle(t, w("silencio", 0.5) - 0.1, 0.35), "#fff", T, 96) + (k > 0 ? g(mv(850, 300, k, onda(t, 1.2) * 5), p("M-120 -40 Q0 -140 120 -40 M-78 8 Q0 -56 78 8 M-38 52 Q0 22 38 52", "none", 44), p("M-120 -40 Q0 -140 120 -40 M-78 8 Q0 -56 78 8 M-38 52 Q0 22 38 52", "none", 24, C.azul), c(0, 96, 24, C.azul), p("M-110 110 L110 -110", "none", 46), p("M-110 110 L110 -110", "none", 26, C.coral)) : ""))(muelle(t, w("wifi", 0.85) - 0.15, 0.35)) : pastilla(`${n} VOTOS`, 540, 200, muelle(t, a, 0.35), C.verde, "#fff", 120));
  },
  // vicepresidenta… ¿de qué? dos puertas
  puertas(t, w, d) {
    const a = w("congreso", 0.55) - 0.15, b = w("gobierno", 0.85) - 0.15, P = (x, n, f, ok) => g(mv(x, 700, 1), r(-200, -330, 400, 620, 22, f, 12), r(-160, -200, 320, 460, 12, "#fff", 8), txt(n, 0, -236, 66, "#fff"), c(120, 40, 18, C.sol, 7)) + (ok > 0.01 ? g(mv(x + (x < 540 ? -50 : 50), 690, ok), c(0, 0, 105, x < 540 ? C.verde : C.coral, 12), x < 540 ? p("M-56 4 L-14 48 L62 -44", "none", 28, "#fff") : p("M-46 -46 L46 46 M46 -46 L-46 46", "none", 28, "#fff")) : "");
    return P(280, "CONGRESO", C.verde, muelle(t, a, 0.35)) + P(800, "GOBIERNO", C.morado, muelle(t, b, 0.35)) + sombra(540, 1222, 190) + figura(540, 850, 0.82, t, { ropa: C.verde, pant: "#3E3A55", pelo: "#4A2E22", melena: 1, mira: t > b ? 1 : t > a ? -1 : onda(t, 1.2), md: [150, -150 + onda(t, 2) * 16], cd: [210, -20] }) + pastilla("VICEPRESIDENTA", 540, 250, muelle(t, w("vicepresidenta", 0.4) - 0.05, 0.35), C.sol, T, 100);
  },
  // el Rey habla con los partidos
  rey(t, w, d) {
    const h = habla(t + S0), b = Math.floor(t / 0.55) % 4, N = [["PP", PPA], ["PSOE", "#E0483E"], ["VOX", VXV], ["…", C.gris]], ORO = "#F2B63C", pel = "#9A958F", piel = "#F5BE98", parp = t % 2.8 < 0.12 ? 0.12 : 1, cab = onda(t, 0.8) * 2.2, a = w("veintiocho", 0.75) - 0.1;
    const trono = p("M300 1190 V470 Q300 300 540 262 Q780 300 780 470 V1190Z", ORO, 13) + p("M340 1190 V484 Q340 342 540 308 Q740 342 740 484 V1190Z", "#B3202F", 9) + [[440, 470], [640, 470], [390, 610], [690, 610], [390, 760], [690, 760]].map(([x, y]) => c(x, y, 10, ORO, 5)).join("") + c(540, 250, 30, C.azul, 10) + c(300, 440, 26, ORO, 9) + c(780, 440, 26, ORO, 9);
    const manto = p("M392 742 C300 800 246 960 236 1196 H844 C834 960 780 800 688 742Z", "#C62A3B", 13) + p("M236 1196 C246 960 300 800 392 742 L428 770 C350 850 316 1010 308 1196Z M844 1196 C834 960 780 800 688 742 L652 770 C730 850 764 1010 772 1196Z", "#FFF8EC", 9) + [[300, 960], [280, 1060], [272, 1150], [334, 870], [780, 960], [800, 1060], [808, 1150], [746, 870]].map(([x, y]) => p(`M${x} ${y - 14} q9 14 0 28 q-9 -14 0 -28`, T, 4)).join("");
    const traje = p("M428 1196 V830 Q440 752 540 748 Q640 752 652 830 V1196Z", "#27365F", 12) + p("M494 752 L540 850 L586 752Z", "#fff", 8) + p("M528 776 H552 L560 860 L540 890 L520 860Z", C.azul, 7) + p("M446 800 L486 770 L648 1010 V1082Z", "#6FB6F2", 8) + g(mv(474, 930, 1, 0), estrella(0, 0, 38, ORO, t * 8, 7), c(0, 0, 11, C.coral, 4)) + [0, 1, 2].map((i) => c(540, 940 + i * 62, 9, ORO, 5)).join("");
    const cuello = p("M408 760 Q540 700 672 760 Q664 822 600 826 Q540 780 480 826 Q416 822 408 760Z", "#FFF8EC", 11) + [[440, 776], [474, 800], [500, 762], [580, 762], [606, 800], [640, 776]].map(([x, y]) => p(`M${x} ${y - 12} q8 12 0 24 q-8 -12 0 -24`, T, 4)).join("");
    const corona = g("translate(0 -152)", p("M-86 6 C-120 -80 -50 -130 0 -128 C50 -130 120 -80 86 6Z", "#C62A3B", 9), p("M-96 14 L-112 -66 L-58 -30 L0 -112 L58 -30 L112 -66 L96 14Z", ORO, 11), r(-100, 0, 200, 40, 14, "#FFD766", 10), ...[[-60, C.coral], [0, C.azul], [60, C.verde]].map(([x, f]) => c(x, 20, 11, f, 5)), c(-112, -74, 14, "#fff", 6), c(112, -74, 14, "#fff", 6), p("M0 -160 V-116 M-18 -142 H18", "none", 13, ORO));
    const cabezaR = g(`translate(540 590) rotate(${cab})`, r(-42, 80, 84, 96, 24, piel, 10), e(-108, 4, 20, 30, piel, 9), e(108, 4, 20, 30, piel, 9), p("M-106 -40 C-110 -150 110 -150 106 -40 V34 C104 120 54 152 0 152 C-54 152 -104 120 -106 34Z", piel, 12), p("M-107 -6 C-96 30 -78 44 -50 36 Q0 18 50 36 C78 44 96 30 107 -6 C112 104 62 164 0 164 C-62 164 -112 104 -107 -6Z", pel, 9), e(0, 84, 34, 9 + h * 24, "#7A1F33", 7), h > 0.4 ? r(-20, 70, 40, 10, 4, "#fff", 0) : "", p("M-60 52 Q-28 30 0 46 Q28 30 60 52", "none", 13, pel), p("M-10 4 Q-16 30 2 32 Q14 32 12 24", "none", 7), g(`translate(0 -20) scale(1 ${parp})`, e(-44, 0, 21, 23, "#fff", 7), e(44, 0, 21, 23, "#fff", 7), c(-40 + onda(t, 0.7) * 7, 2, 11, "#3D7FC1", 5), c(48 + onda(t, 0.7) * 7, 2, 11, "#3D7FC1", 5)), p(`M-70 ${-58 - h * 8} Q-44 ${-74 - h * 8} -20 ${-60 - h * 8} M20 ${-60 - h * 8} Q44 ${-74 - h * 8} 70 ${-58 - h * 8}`, "none", 12, pel), p("M-108 -30 C-116 -90 -90 -122 -60 -128 H60 C92 -122 116 -90 108 -30 C94 -56 88 -76 78 -92 H-78 C-88 -76 -94 -56 -108 -30Z", pel, 9), corona);
    const brazoI = miembros([[[[420, 850], [330, 990], [398, 1060]], 74, "#C62A3B"]]) + g(mv(372, 960, 1, -7 + onda(t, 1.2) * 3), r(-11, -190, 22, 420, 11, ORO, 8), c(0, -214, 36, C.azul, 10), p("M0 -276 V-240 M-16 -262 H16", "none", 11, ORO)) + c(392, 1058, 34, piel);
    const brazoD = miembros([[[[660, 850], [800, 880], [690, 690]], 74, "#C62A3B"]]) + g(mv(672, 636, 1, 14 + onda(t, 6) * h * 3), p("M-22 -84 Q34 0 -22 84", "none", 48), p("M-22 -84 Q34 0 -22 84", "none", 27, "#FFD766"), e(-34, -84, 26, 20, "#FFD766", 9), e(-34, 84, 26, 20, "#FFD766", 9)) + c(694, 668, 34, piel);
    return BAJA(sombra(540, 1212, 330) + trono + manto + traje + cuello + cabezaR + brazoI + brazoD + [[130, 470], [955, 470], [130, 730], [955, 730]].map(([x, y], i) => bocadillo(x, y, muelle(t, 0.1 + i * 0.12, 0.35) * (b === i ? 1.12 : 0.92), [N[i][0]], { f: N[i][1], col: "#fff", tam: 74, lado: x < 540 ? 1 : -1 })).join("") + hojita("DIC", "28", 130, 1050, muelle(t, a, 0.35) * 0.8, C.verde, -5) + hojita("DIC", "29", 950, 1050, muelle(t, a + 0.35, 0.35) * 0.8, C.verde, 5));
  },
  // 176: se llenan los escaños
  escanos(t, w, d) {
    const a = Math.min(w("pp", 0.6), d - 1.3), n = Math.round(185 * lim((t - a) / 0.6));
    return BAJA(r(10, 390, 1060, 815, 60, "#FFF8EC", 13) + hemi(540, 960, 1.02, n, colPV) + p(`M540 470 V800`, "none", 10, C.coral, 'stroke-dasharray="22 20"') + g(mv(540, 905, 1 + 0.1 * Math.exp(-Math.max(0, t - a - 0.6) * 7)), txt(n > 0 ? n : 176, 0, 40, 150, n >= 176 ? C.verde : C.coral)) + pastilla("HACEN FALTA 176", 540, 290, muelle(t, 0.1, 0.35), C.coral, "#fff", 104) + pastilla("PP 133", 300, 1110, muelle(t, a, 0.35), PPA, "#fff", 84) + pastilla("VOX 52", 770, 1110, muelle(t, a + 0.15, 0.35), VXV, "#fff", 84) + chispas(540, 860, t, a + 0.6, 16, 460));
  },
  // enero lleno de interrogaciones
  enero(t, w, d) {
    const j = Math.floor(t * 7) % 28, no = muelle(t, w("oficial", 0.75) - 0.15, 0.35);
    return BAJA(g(mv(540, 730, muelle(t, 0, 0.4), onda(t, 0.7)), r(-430, -440, 860, 880, 54, "#fff", 13), p("M-430 -270 V-386 Q-430 -440 -376 -440 H376 Q430 -440 430 -386 V-270Z", C.azul, 13), txt("ENERO", 0, -318, 120, "#fff"), ...[...Array(28)].map((_, i) => { const x = -354 + (i % 7) * 118, y = -180 + Math.floor(i / 7) * 160; return r(x - 48, y - 60, 96, 120, 18, i === j ? C.sol : "#F1EEF8", 6) + txt(i === j ? "?" : i + 1, x, y + 20, 58); })) + (no > 0 ? g(mv(540, 760, no, -9), r(-440, -100, 880, 200, 28, "#fff", 15, C.coral), txt("SIN FECHA OFICIAL", 0, 32, 90, C.coral)) : ""));
  },
  // ¿entrará Vox?: la puerta entreabierta
  entrara(t, w, d) {
    const ab = 0.35 + 0.18 * onda(t, 0.8), si = muelle(t, w("votara", 0.45) - 0.1, 0.35), q = muelle(t, w("decidido", 0.85) - 0.3, 0.35);
    return BAJA(r(300, 330, 480, 800, 20, "#FFE9A8", 13) + txt("?", 560, 830, 330, C.morado) + g(`translate(300 0) scale(${1 - ab * 0.7} 1)`, r(0, 330, 480, 800, 16, C.morado, 13), r(60, 400, 360, 270, 14, "#7A52E0", 8), r(60, 740, 360, 320, 14, "#7A52E0", 8), c(420, 720, 22, C.sol, 8)) + `<rect x="-200" y="1130" width="1500" height="1200" fill="#D9CDEB"/>` + p("M-200 1130 H1300", "none", 10) + pastilla("GOBIERNO", 540, 240, muelle(t, 0.05, 0.35), T, "#fff", 96) + g(mv(190, 640, si, -7), r(-140, -170, 280, 330, 24, "#fff", 11), txt("SÍ", 0, 10, 150, C.verde), txt("a Feijóo", 0, 100, 58)) + pastilla("VOX", 190, 900, muelle(t, 0.15, 0.35), VXV, "#fff", 96) + pastilla("SIN DECIDIR", 700, 1020, q, C.coral, "#fff", 92));
  },
  // mientras tanto: Gobierno en funciones
  funciones(t, w, d) {
    const k = muelle(t, w("funciones", 0.6) - 0.15, 0.35);
    return `<rect y="1120" width="1080" height="800" fill="#8CCB7A"/>` + p("M-10 1120 H1090", "none", 10) + r(140, 640, 800, 480, 12, "#fff", 12) + p("M100 640 L190 500 H890 L980 640Z", "#7C86A8", 12) + [0, 1, 2, 3, 4].map((i) => i === 2 ? "" : r(195 + i * 150, 720, 90, 130, 10, "#8FE0FF", 8) + r(195 + i * 150, 910, 90, 130, 10, "#8FE0FF", 8)).join("") + r(470, 880, 140, 240, 10, "#A9693B", 9) + p("M540 500 V330", "none", 14) + p(`M546 336 Q600 ${316 + onda(t, 1.4) * 10} 650 336 T750 336 V430 Q700 ${450 + onda(t, 1.4) * 10} 650 430 T546 430Z`, C.coral, 9) + p(`M546 366 Q600 ${346 + onda(t, 1.4) * 10} 650 366 T750 366 V402 Q700 ${420 + onda(t, 1.4) * 10} 650 402 T546 402Z`, C.sol, 0) + g(mv(540, 760, k, -4 + onda(t, 1.1) * 2), r(-380, -92, 760, 184, 26, C.sol, 13), txt("EN FUNCIONES", 0, 36, 98));
  },
});

// ---------- caja de piezas: escenas montadas desde el guion con «dibujo: libre» y una lista de «piezas»
// pieza = {p: tipo, x, y, s, gi, a: palabra o segundo en que entra, z: palabra en que se va, de: izq|der|arriba|abajo, mov: bota|flota|tiembla|gira|balancea, …}
const cruz = (k) => k <= 0 ? "" : g(`scale(${k})`, p("M-120 -120 L120 120 M120 -120 L-120 120", "none", 62), p("M-120 -120 L120 120 M120 -120 L-120 120", "none", 40, C.coral));
const uva1 = (x, y, R = 46, f = "#A6D65B") => c(x, y, R, f, 8) + e(x - R * 0.35, y - R * 0.35, R * 0.22, R * 0.3, "#E6F7BF", 0);
const coronaP = p("M-90 40 L-110 -60 L-50 -10 L0 -90 L50 -10 L110 -60 L90 40Z", "#F2B63C", 11) + c(-110, -68, 14, "#fff", 6) + c(0, -98, 16, C.coral, 6) + c(110, -68, 14, "#fff", 6) + r(-92, 26, 184, 32, 10, "#FFD766", 8);
const PIEZA = {
  ballena: (t, o) => { const q = (t * 0.7) % 1, sube = lim(q / 0.45), a = onda(t, 0.8) * 8; return g(`rotate(${a * 0.5})`,
    q < 0.8 ? [-1, 0, 1].map((k) => p(`M-60 -170 Q${-60 + k * 40} ${-230 - sube * 90} ${-60 + k * 95} ${-190 - sube * 110 + Math.abs(k) * 60}`, "none", 20, "#8FD0FF")).join("") : "",
    p(`M250 10 Q330 -20 350 -130 Q290 -170 230 -150 Q300 -120 300 -90 M350 -130 Q420 -190 470 -150 Q450 -90 350 -100`, "#3E7FD0", 14),
    p("M-330 20 C-330 -130 -190 -180 -60 -176 C110 -172 200 -60 290 -40 L350 -110 L372 -80 C350 60 230 170 0 176 C-220 180 -330 120 -330 20Z", "#4C8DFF", 15),
    p("M-322 56 C-240 96 -90 96 40 60 C20 130 -40 172 -60 174 C-220 172 -310 120 -322 56Z", "#EAF6FF", 11), p("M-250 92 v44 M-190 104 v52 M-130 106 v56", "none", 8, "#9DB9DD"),
    c(-200, -10, 24, T, 0), c(-192, -18, 8, "#fff", 0), e(-140, 30, 28, 16, "#FF9DB0", 0), p(`M-30 80 Q${20 + a} 190 110 ${170 + a * 2} Q90 110 60 60Z`, "#3E7FD0", 12)); },
  mandarina: (t, o) => c(0, 0, 130, "#FF9A2B", 14) + e(-46, -50, 34, 22, "#FFC27A", 0) + p("M0 -124 Q60 -210 130 -170 Q90 -110 0 -124Z", "#4FB06A", 11) + r(-9, -152, 18, 36, 6, "#7A5A34", 7) + (o.cara ? c(-42, 0, 15, T, 0) + c(42, 0, 15, T, 0) + p("M-34 38 Q0 72 34 38", "none", 10) : ""),
  portatil: (t, o) => r(-250, -210, 500, 330, 24, "#34303F", 14) + r(-222, -182, 444, 274, 10, "#1E2A5E", 6) + (o.txt || "").split("|").map((q, i) => txt(q.slice(0, Math.max(0, Math.round((t - (o.t0 || 0) - i * 0.4) * 22))), 0, -100 + i * 72, 44, ["#8FE0B0", "#FFC83D", "#8FD0FF"][i % 3])).join("") + p("M-320 120 H320 L286 178 H-286Z", "#C9C6D6", 13),
  corazon: (t, o) => g(`scale(${1 + Math.max(0, onda(t, 1.6)) * 0.12})`, p("M0 150 C-260 -10 -190 -190 -80 -170 C-30 -160 0 -110 0 -90 C0 -110 30 -160 80 -170 C190 -190 260 -10 0 150Z", o.f || C.coral, 14), e(-86, -100, 26, 18, "#ffffffaa", 0)),
  abeto: (t) => r(-34, 230, 68, 90, 8, "#8A5A34", 12) + [[250, 240, 90], [205, 90, -60], [150, -50, -200]].map(([w, y, q]) => p(`M-${w} ${y} L0 ${q} L${w} ${y}Z`, "#2FA36B", 14)).join("") + [[-120, 200], [40, 180], [140, 210], [-60, 60], [80, 50], [0, -80]].map(([x, y], i) => c(x, y, 22, Math.sin(t * 5 + i * 2) > 0 ? C.sol : [C.coral, C.azul, "#fff"][i % 3], 8)).join("") + g("translate(0 -230) scale(.5)", PIEZA.estrellaB ? PIEZA.estrellaB(t, {}) : ""),
  balon: (t) => g(`rotate(${t * 120})`, c(0, 0, 92, "#fff", 13), p("M0 -34 L32 -10 L20 28 H-20 L-32 -10Z", T, 0), [0, 1, 2, 3, 4].map((i) => g(`rotate(${i * 72})`, p("M0 -34 V-62", "none", 7), p("M-24 -84 L0 -60 L24 -84Z", T, 0))).join("")),
  asiento: () => r(-250, 20, 500, 120, 30, "#A892FF", 13) + r(-390, -60, 150, 230, 50, "#9378FF", 14) + r(240, -60, 150, 230, 50, "#9378FF", 14),
  cole: (t, o) => r(-400, -130, 800, 400, 14, "#FFE1B0", 15) + p("M-150 -130 L0 -290 L150 -130Z", C.coral, 14) + r(-420, -150, 840, 40, 12, C.coral, 12) + c(0, -190, 44, "#fff", 10) + p(`M0 -190 V-218 M0 -190 L${20 + onda(t, 0.3) * 4} -178`, "none", 8) + [-310, -190, 190, 310].map((x) => r(x - 44, -60, 88, 100, 10, "#8FD0FF", 10) + r(x - 44, 90, 88, 90, 10, "#8FD0FF", 10)).join("") + r(-90, 80, 180, 190, 14, C.azul, 13) + p("M0 80 V270", "none", 9) + r(-250, -96, 500, 76, 18, "#fff", 11) + txt(o.txt || "COLEGIO", 0, -38, 56, T),
  sofa: () => r(-330, -170, 660, 240, 60, "#7C5CFF", 14) + r(-390, -60, 150, 230, 50, "#9378FF", 14) + r(240, -60, 150, 230, 50, "#9378FF", 14) + r(-250, 20, 500, 120, 30, "#A892FF", 13) + p("M-300 172 v40 M300 172 v40", "none", 28, "#7A5A34"),
  pila: (t, o) => { const n = Math.max(1, Math.round((o.e / 125) * lim((t - (o.t0 || 0)) / 0.8 + 0.12))); return Array.from({ length: n }, (_, i) => r(-105 + (i % 2) * 8, -27 - i * 27, 202, 25, 6, o.f ? C[o.f] || o.f : "#8FE0B0", 6)).join("") + pastilla(o.txt, -4, -66 - n * 27, 1, "#fff", T, 62) + (o.pie ? o.pie.split("|").map((q, i) => txt(q, -4, 52 + i * 46, 44, "#fff", 14)).join("") : ""); },
  caja: (t) => r(-230, -40, 460, 240, 18, C.verde, 14) + r(-190, -190, 250, 160, 16, "#34303F", 13) + r(-168, -168, 206, 92, 8, "#BDF5D2", 7) + txt("6,5 %", -65, -100, 62, T) + [0, 1, 2].map((i) => c(-160 + i * 46, -52, 13, "#fff", 5)).join("") + r(-260, 190, 520, 44, 10, "#5B5F8F", 12) + r(100, 20 + onda(t, 1.5) * 5, 96, 110, 10, "#fff", 9),
  carro: () => p("M-230 -170 H-160 L-110 90 H190 L240 -110 H-146", "none", 20, "#8A8FB5") + p("M-120 -40 H222 M-128 30 H206 M-40 -110 V90 M50 -110 V90 M140 -110 V90", "none", 9, "#8A8FB5") + c(-80, 150, 34, "#34303F", 11) + c(160, 150, 34, "#34303F", 11) + e(-40, -140, 60, 44, C.coral, 10) + r(40, -230, 80, 120, 12, C.sol, 10),
  ambulancia: (t) => r(-330, -190, 440, 310, 26, "#fff", 15) + p("M110 -110 H230 L330 10 V120 H110Z", "#fff", 15) + p("M140 -80 H216 L280 6 H140Z", "#8FD0FF", 10) + r(-330, 30, 660, 40, 0, C.coral, 0) + p("M-110 -150 v130 M-175 -85 h130", "none", 44, C.coral) + r(-60, -240, 120, 54, 18, Math.sin(t * 16) > 0 ? C.azul : C.coral, 11) + [-200, 210].map((x) => c(x, 130, 66, "#34303F", 13) + c(x, 130, 26, "#C9C6D6", 8)).join(""),
  fuego: (t) => p(`M-150 160 C-220 20 -120 -40 -${110 + onda(t, 5) * 16} -160 C-40 -110 -30 -70 -20 -20 C10 -90 ${20 + onda(t, 6) * 18} -190 0 -270 C120 -190 210 -20 150 160Z`, "#FF7A2B", 14) + p(`M-80 160 C-110 70 -40 30 ${onda(t, 7) * 14} -60 C60 20 110 80 80 160Z`, C.sol, 10),
  hospital: () => r(-260, -300, 520, 560, 14, "#EAF6FF", 15) + r(-90, -400, 180, 150, 14, "#fff", 13) + p("M0 -372 v94 M-47 -325 h94", "none", 32, C.coral) + [-170, 0, 170].map((x) => [-190, -70].map((y) => r(x - 46, y, 92, 80, 10, "#8FD0FF", 9)).join("")).join("") + r(-70, 90, 140, 170, 10, C.azul, 12),
  boli: (t, o) => r(-420, -52, 640, 104, 20, "#EAF6FF", 12) + r(-400, -12, 600, 24, 10, C[o.f] || o.f || C.azul, 0) + p("M220 -52 L310 -22 V22 L220 52Z", "#F2B63C", 11) + p("M310 -14 L350 0 L310 14Z", "#8A8FB5", 8) + r(-450, -56, 44, 112, 14, C[o.f] || o.f || C.azul, 11),
  tapon: (t, o) => p("M-90 210 V-150 Q-90 -230 0 -230 Q90 -230 90 -150 V210Z", C[o.f] || o.f || C.azul, 14) + p("M90 -150 h44 q16 0 16 20 V120 q0 26 -26 26 q-18 0 -18 -26 V-90 H90Z", C[o.f] || o.f || C.azul, 12) + p("M-52 -130 V160", "none", 16, "#ffffff88") + e(0, -206, 40, 18, T, "#fff", 6),
  aire: (t) => [-60, 0, 60].map((x, i) => g(`translate(${x} ${-((t * 260 + i * 90) % 280)})`, p("M0 60 q-26 -30 0 -60 q26 -30 0 -60", "none", 15, "#8FD0FF"))).join(""),
  manota: (t, o) => p("M-150 330 V60 Q-250 -10 -262 -90 Q-262 -140 -214 -130 Q-180 -110 -140 -50 L-150 -270 Q-146 -320 -104 -318 Q-64 -314 -62 -270 L-54 -90 L-46 -330 Q-40 -380 2 -380 Q44 -378 46 -330 L44 -90 L66 -300 Q74 -346 114 -340 Q152 -332 148 -288 L128 -70 L166 -210 Q182 -250 216 -238 Q250 -222 240 -180 L190 60 Q180 130 150 170 V330Z", o.f || "#F7B78C", 15) + (o.lisa ? "" : [[-104, -280], [0, -340], [112, -300], [212, -196], [-220, -96]].map(([x, y]) => [0, 24, 48].map((d) => p(`M${x - 24} ${y + d} q12 -13 24 0 t24 0`, "none", 7, "#B9713F")).join("")).join("")) + (o.f ? "" : r(-176, 300, 352, 120, 22, C[o.manga] || C.azul, 13)),
  cerebro: () => p("M-20 170 C-150 190 -230 110 -200 20 C-250 -60 -180 -150 -100 -140 C-60 -210 60 -210 100 -145 C190 -150 240 -60 200 20 C230 110 140 180 40 165Z", "#FF9DB0", 14) + p("M0 -180 C-30 -100 30 -40 0 40 C-16 90 10 130 0 160 M-150 -60 q50 -10 60 40 M-160 70 q50 -40 90 0 M150 -60 q-50 -10 -60 40 M160 70 q-50 -40 -90 0", "none", 11, "#C85A78"),
  rueda: (t) => g(`rotate(${t * 60})`, c(0, 0, 200, "#34303F", 14), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => g(`rotate(${i * 30})`, r(-13, -196, 26, 50, 6, "#6A6580", 0))), c(0, 0, 110, "#C9C6D6", 12), c(0, 0, 34, T, 0)),
  banera: (t) => [0, 1, 2, 3, 4].map((i) => c(-190 + i * 95, -112 - Math.abs(onda(t, 0.8, i)) * 26, 62, "#fff", 9)).join("") + p("M-330 -90 H330 L290 130 Q270 180 210 180 H-210 Q-270 180 -290 130Z", "#EAF6FF", 14) + r(-356, -120, 712, 56, 26, "#fff", 13) + p("M-210 180 v46 M210 180 v46", "none", 30, "#C98A2B"),
  perro: (t, o) => { const a = o.boca ? 1 : 0.15; return p("M-150 60 C-230 40 -240 -170 -160 -190 L-90 -120Z M150 60 C230 40 240 -170 160 -190 L90 -120Z", "#8A5A34", 13) + e(0, 0, 190, 200, "#D9A066", 14) + [-72, 72].map((x) => o.boca ? p(`M${x - 34} -60 q34 26 68 0`, "none", 12) : c(x, -60, 25, T, 0) + c(x + 8, -69, 8, "#fff", 0)).join("") + e(0, 90, 112, 82 + a * 30, "#F6E2C4", 11) + e(0, 118, 26 + a * 34, 8 + a * 62, "#7A1F33", 9) + (o.boca ? e(0, 156, 34, 24, C.coral, 6) : "") + e(0, 24, 40, 27, T, 0); },
  mono: (t) => e(0, 330, 190, 220, "#26242E", 13) + p("M170 440 q150 -40 110 -230", "none", 40, T) + p("M170 440 q150 -40 110 -230", "none", 20, "#3B3848") + [-1, 1].map((l) => c(l * 200, 0, 52, "#26242E", 12) + c(l * 200, 0, 24, "#6A5F6E", 0)).join("") + c(0, 0, 205, "#26242E", 14) + e(0, 20, 146, 142, "#5B5263", 9) + [-62, 62].map((x) => c(x, -30, 42, "#fff", 9) + c(x + onda(t, 0.7) * 12, -28, 19, T, 0)).join("") + e(0, 78, 108, 62, "#FF8A2B", 11) + p("M-66 78 Q0 118 66 78", "none", 11) + c(-18, 36, 8, T, 0) + c(18, 36, 8, T, 0),
  nave: (t) => p(`M-60 150 Q0 ${300 + onda(t, 7) * 40} 60 150Z`, "#FFB03A", 10) + r(-110, 20, 220, 140, 16, "#C9C6D6", 13) + p("M-150 30 L-90 -150 Q0 -210 90 -150 L150 30Z", "#fff", 14) + [-44, 44].map((x) => c(x, -66, 27, "#8FD0FF", 9)).join("") + r(-370, 60, 230, 74, 8, C.azul, 11) + r(140, 60, 230, 74, 8, C.azul, 11) + p("M-300 60 v74 M-220 60 v74 M220 60 v74 M300 60 v74", "none", 7),
  luna: () => c(0, 0, 250, "#D9D6E3", 15) + [[-90, -90, 52], [80, -50, 36], [-30, 90, 62], [120, 100, 32], [-160, 50, 26]].map(([x, y, q]) => c(x, y, q, "#B7B3C6", 8)).join(""),
  roca: (t, o) => p("M-430 330 L-400 -230 L-250 -390 L60 -420 L330 -340 L430 -90 L400 330Z", "#A77A55", 16) + p("M-330 -120 l90 40 M210 -300 l70 90 M260 190 l90 -50 M-360 200 l80 30", "none", 10, "#7D5638") + g("translate(0 -20) scale(.86)", p("M-150 330 V60 Q-250 -10 -262 -90 Q-262 -140 -214 -130 Q-180 -110 -140 -50 L-150 -270 Q-146 -320 -104 -318 Q-64 -314 -62 -270 L-54 -90 L-46 -330 Q-40 -380 2 -380 Q44 -378 46 -330 L44 -90 L66 -300 Q74 -346 114 -340 Q152 -332 148 -288 L128 -70 L166 -210 Q182 -250 216 -238 Q250 -222 240 -180 L190 60 Q180 130 150 170 V330Z", "#D9553F", 0)),
  tele: (t, o) => p("M-90 -250 L-170 -390 M90 -250 L170 -390", "none", 16) + r(-380, -260, 760, 520, 46, "#5B5F8F", 16) + r(-320, -205, 640, 410, 26, C[o.f] || o.f || C.azul, 11) + (o.txt ? txt(o.txt, 0, 45, Math.min(150, 150 * 560 / ancho(o.txt, 150)), "#fff") : "") + p("M-200 260 v60 M200 260 v60", "none", 28),
  mando: () => g("rotate(18)", r(-90, -250, 180, 500, 44, "#34303F", 14), c(0, -180, 30, C.coral, 8), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => c(-48 + (i % 3) * 48, -90 + Math.floor(i / 3) * 62, 17, "#C9C6D6", 5))),
  zeta: (t, o) => [0, 1, 2].map((i) => { const q = (t * 0.5 + i / 3) % 1; return `<g opacity="${1 - q}">${txt("Z", q * 130 + i * 20, -q * 300, 90 + q * 90, "#fff")}</g>`; }).join(""),
  persona: (t, o) => { const q = { pant: "#3B3E63", ...o.o }; if (o.habla) q.hab = habla(t + S0) * 0.7; if (o.saluda) q.md = [240, -150 + onda(t, 1.8) * 50], q.cd = [210, 0]; return sombra(0, 462, 170) + figura(0, 0, 1, t + (o.x || 0), q) + (o.con || []).map((n) => EXTRA[n](t)).join(""); },
  gallina: (t, o) => gallina({ x: 0, y: 0, s: 1, t, habla: habla(t + S0), izq: 40 + onda(t, 1.6) * 16, der: 90 + onda(t, 2.4) * 14, ceja: 1, ...o.o }),
  globo: (t, o) => bocadillo(0, 0, 1, o.txt.split("|"), { f: C[o.f] || o.f || "#fff", col: o.col || T, tam: o.tam || 76, lado: o.lado || -1 }),
  chapa: (t, o) => pastilla(o.txt, 0, 0, 1, C[o.f] || o.f || C.sol, o.col || (o.f && o.f !== "sol" ? "#fff" : T), Math.min(o.tam || 100, (o.tam || 100) * 900 / ancho(o.txt, o.tam || 100))),
  hoja: (t, o) => hojita(o.mes, o.dia, 0, 0, 1, C[o.f] || C.coral),
  sello: (t, o) => { const w = ancho(o.txt, 140) / 2 + 50; return r(-w, -96, w * 2, 192, 26, "#fff", 16, C[o.f] || C.coral) + txt(o.txt, 0, 50, 140, C[o.f] || C.coral); },
  letra: (t, o) => `<g stroke="#fff" stroke-width="30" stroke-linejoin="round" paint-order="stroke">${txt(o.txt, 0, 0, o.tam || 300, C[o.f] || C.coral)}</g>`,
  rayo: (t, o) => rayosD(0, 0, 700, t * 2, C[o.f] || C.sol, 0.75),
  cruz: () => cruz(1),
  corona: () => coronaP,
  uva: (t) => uva1(0, 0, 90),
  racimo: () => p("M0 -190 q10 -60 50 -80", "none", 20, "#7A5A34") + p("M10 -190 C60 -270 150 -240 160 -180 C110 -150 50 -150 10 -190Z", "#5DB074", 9) + [[-100, -130], [0, -150], [100, -130], [-60, -60], [50, -66], [-104, -20], [0, 14], [104, -10], [-50, 80], [56, 76], [0, 150]].map(([x, y]) => uva1(x, y, 58)).join(""),
  copa: (t) => p("M-60 -170 H60 L46 10 Q0 60 -46 10Z", "#EAF6FF", 10) + p("M-54 -100 H54 L45 8 Q0 54 -45 8Z", "#FFD766", 0) + [0, 1, 2, 3].map((i) => { const q = (t * 0.7 + i / 4) % 1; return c(-26 + i * 17, 20 - q * 110, 7, "#fff", 0); }).join("") + p("M0 40 V150 M-56 154 H56", "none", 13),
  torre: (t, o) => r(-170, -120, 340, 760, 10, "#E9A57F", 12) + r(-200, -160, 400, 50, 8, "#fff", 10) + r(-130, -440, 260, 290, 10, "#fff", 12) + relojP(0, -300, 104, o.h == null ? 11.93 : o.h) + p("M-150 -440 L0 -580 L150 -440Z", "#8A8FB5", 11) + c(0, -610, 30, o.bola || C.sol, 9) + [[-90, 0], [90, 0], [-90, 220], [90, 220]].map(([x, y]) => r(x - 44, y - 40, 88, 150, 44, "#8FD0FF", 9)).join(""),
  duro: () => c(0, 0, 96, "#D9DCE6", 13) + c(0, 0, 74, "#C3C7D4", 7) + txt("5", -4, 22, 92, T) + txt("PTAS", 0, 54, 26, T),
  periodico: (t) => g(`rotate(-4)`, r(-190, -240, 380, 300, 8, "#F6F1E3", 12), txt("DIARIO", 0, -170, 64, T), p("M-166 -150 H166", "none", 7), txt("¡UVAS!", 0, -78, 74, C.coral), ...[0, 1, 2, 3].map((i) => r(-164, -48 + i * 24, i === 3 ? 90 : 150, 9, 4, "#B9B2A0", 0) + r(14, -48 + i * 24, i === 3 ? 110 : 150, 9, 4, "#B9B2A0", 0))),
  campana: (t) => g(`rotate(${onda(t, 1.4) * 16})`, c(0, -170, 26, "none", 14), p("M-130 100 C-90 60 -110 -140 0 -150 C110 -140 90 60 130 100Z", "#F2B63C", 13), c(0, 126, 30, "#C98A2B", 10), p("M-60 -60 q-10 60 -20 110", "none", 12, "#FFE49A")),
  plato: (t, o) => e(0, 60, 250, 62, "#fff", 12) + e(0, 50, 180, 38, "#E8EEF8", 6) + [...Array(o.n || 12)].map((_, i) => uva1(-130 + (i % 6) * 52, 30 - Math.floor(i / 6) * 50 + (i % 2) * 8, 32)).join(""),
  libro: (t, o) => r(-190, -240, 380, 480, 16, C[o.f] || o.f || C.azul, 13) + r(-190, -240, 46, 480, 12, "#00000022", 0) + r(-120, -170, 270, 130, 12, "#FFF4DC", 8) + txt(o.txt || "", 15, -82, Math.min(80, 80 * 230 / ancho(o.txt || "a", 80))) + (o.sub ? txt(o.sub, 15, 60, Math.min(60, 60 * 250 / ancho(o.sub, 60)), "#fff") : ""),
  pasaporte: (t, o) => r(-150, -200, 300, 400, 24, o.f, 12) + c(0, -20, 74, "none", 10, "#FFD766") + p("M-74 -20 H74 M0 -94 V54 M-52 -66 Q0 -40 52 -66 M-52 26 Q0 0 52 26", "none", 7, "#FFD766") + txt(o.txt, 0, 136, Math.min(52, 52 * 250 / ancho(o.txt, 52)), "#FFD766") + txt("PASAPORTE", 0, -140, 40, "#FFD766"),
  avion: () => p("M-230 10 C-230 -50 130 -70 220 -20 C260 10 220 50 130 54 H-170 C-214 54 -230 40 -230 10Z", "#fff", 12) + p("M-230 0 L-270 -120 H-200 L-140 -34Z", C.coral, 11) + p("M-20 30 L-120 170 H-50 L90 40Z", C.azul, 11) + [-90, -30, 30, 90].map((x) => c(x, -12, 15, "#8FD0FF", 6)).join("") + p("M150 -30 L196 -20 L200 2 H150Z", "#8FD0FF", 6),
  mundo: (t) => c(0, 0, 230, "#5CC4F0", 14) + p("M-150 -110 C-90 -190 10 -170 20 -110 C-10 -70 -70 -80 -60 -20 C-30 40 -40 120 -80 150 C-130 90 -190 -10 -150 -110Z", "#7CC47A", 8) + p("M70 -150 C140 -140 200 -70 190 0 C150 20 120 -20 90 0 C60 -20 50 -110 70 -150Z M80 60 C130 50 150 90 110 150 C80 150 60 100 80 60Z", "#7CC47A", 8),
  big: () => r(-80, -330, 160, 640, 8, "#F2D29A", 12) + relojP(0, -210, 66, 4.2) + p("M-96 -330 L0 -520 L96 -330Z", "#8A8FB5", 12) + r(-100, 280, 200, 60, 8, "#D9B26E", 11) + [-30, 30].map((x) => r(x - 14, -90, 28, 330, 10, "#D9B26E", 7)).join(""),
  obelisco: () => p("M-60 340 L-44 -330 L0 -420 L44 -330 L60 340Z", "#fff", 13) + r(-110, 310, 220, 50, 8, "#D8DCE8", 11) + r(-14, -290, 28, 40, 4, "#8FD0FF", 6),
  periodico: (t, o) => r(-230, -170, 460, 360, 12, "#fff", 12) + txt(o.txt || "NOTICIAS", 0, -88, Math.min(92, 92 * 400 / ancho(o.txt || "NOTICIAS", 92))) + r(-200, -50, 180, 140, 8, "#C9D2F0", 7) + p("M10 -40 H200 M10 0 H200 M10 40 H170 M10 80 H200 M-200 130 H200", "none", 12, C.gris),
  maza: () => g("rotate(-35)", r(-20, -40, 40, 330, 14, "#A9693B", 11), r(-130, -140, 260, 120, 22, "#7A4A2B", 12), r(-150, -150, 34, 140, 10, "#F2B63C", 9), r(116, -150, 34, 140, 10, "#F2B63C", 9)),
  escudo: () => p("M-150 -170 H150 V20 C150 120 70 180 0 210 C-70 180 -150 120 -150 20Z", C.azul, 13) + p("M0 -164 V200 M-146 10 H146", "none", 9) + g("translate(0 -230) scale(1.1)", coronaP) + estrella(-76, -80, 44, C.sol, 0, 7) + estrella(76, 96, 38, C.sol, 0, 7),
  raqueta: () => p("M0 90 V300", "none", 58) + p("M0 100 V296", "none", 34, C.coral) + e(0, -90, 150, 190, "#ffffff66", 34) + e(0, -90, 150, 190, "none", 16, C.sol) + p("M-80 -230 V50 M-27 -266 V86 M27 -266 V86 M80 -230 V50 M-130 -160 H130 M-140 -90 H140 M-130 -20 H130", "none", 5, "#8A8FB5"),
  pelota: () => c(0, 0, 60, "#D9EE4B", 10) + p("M-50 -30 Q0 0 -46 38 M50 -30 Q0 0 46 38", "none", 8, "#fff"),
  trofeo: (t, o = {}) => p("M-110 -120 C-220 -120 -190 40 -70 40 M110 -120 C220 -120 190 40 70 40", "none", 44) + p("M-110 -120 C-220 -120 -190 40 -70 40 M110 -120 C220 -120 190 40 70 40", "none", 24, "#F2B63C") + p("M-120 -170 H120 C120 0 80 70 0 90 C-80 70 -120 0 -120 -170Z", "#FFD766", 13) + r(-24, 84, 48, 70, 6, "#F2B63C", 10) + r(-100, 150, 200, 60, 12, "#7A4A2B", 11) + (o.txt ? txt(o.txt, 0, 0, 170, C.coral) : estrella(0, -60, 50, "#fff", 0, 7)),
  dragon: (t) => p("M-60 330 L-100 420 M60 330 L100 420", "none", 30) + r(-150, 80, 300, 270, 30, "#3E3A55", 13) + p("M40 90 C40 -60 -40 -80 -120 -90", "none", 96) + p("M40 90 C40 -60 -40 -80 -120 -90", "none", 74, "#4FA68A") + p("M-90 -170 L-250 -130 V-20 L-90 -20 C-40 -40 -40 -150 -90 -170Z", "#4FA68A", 13) + e(-250, -76, 24, 54, "#231B36", 8) + c(-110, -126, 26, "#fff", 8) + c(-116, -124, 11, C.coral, 0) + p("M-150 -170 L-100 -148", "none", 13) + p("M-40 -150 l40 -50 l10 60 l50 -30 l-10 66", C.sol, 10) + [-60, 0, 60].map((x) => c(x, 210, 28, "#D9EE4B", 8)).join("") + nubes(-280, -100, t),
  tiros: (t) => [...Array(7)].map((_, i) => { const q = (t * 1.5 + i / 7) % 1; return g(mv(-q * 760, Math.sin(q * Math.PI) * -190 + q * 240 + (i % 3) * 36, 0.7 + q * 0.7), PIEZA.pelota()); }).join(""),
  peluquin: (t) => p("M-170 60 C-210 -140 -80 -210 0 -190 C90 -210 210 -130 172 70 C200 130 170 190 130 200 C140 130 120 60 80 10 C40 -30 -40 -30 -80 10 C-120 60 -140 130 -130 200 C-170 190 -200 130 -170 60Z", "#E8C77A", 13) + p("M-110 -60 C-90 -120 -50 -140 -10 -140 M50 -140 C100 -130 130 -90 136 -40", "none", 9, "#B98F3E") + r(-150, -36, 300, 50, 18, C.coral, 10),
  horquilla: () => p("M-24 90 V-60 Q-24 -100 0 -100 Q24 -100 24 -60 V20 L34 40 L24 60 V90", "none", 26) + p("M-24 90 V-60 Q-24 -100 0 -100 Q24 -100 24 -60 V20 L34 40 L24 60 V90", "none", 12, "#C9D2F0"),
  estrellaB: (t) => rayosD(0, 0, 330, t, "#FFF3C4", 0.5, 8) + estrella(0, 0, 110, C.sol, onda(t, 0.4) * 8, 11) + p("M90 40 Q300 110 420 40 Q300 170 60 90Z", "#FFE49A", 9),
  satelite: (t) => g(`rotate(${onda(t, 0.4) * 6 - 14})`, r(-330, -62, 220, 124, 10, "#3F7BE0", 12) + r(110, -62, 220, 124, 10, "#3F7BE0", 12) + p("M-276 -62 V62 M-220 -62 V62 M-164 -62 V62 M164 -62 V62 M220 -62 V62 M276 -62 V62 M-330 0 H-110 M110 0 H330", "none", 6, "#BFD8FF") + r(-84, -96, 168, 192, 24, "#E9E6F2", 13) + c(0, -10, 38, C.sol, 9) + p("M0 96 V140", "none", 13) + p("M-60 140 Q0 210 60 140Z", "#C9C6D6", 11)) + [0, 1, 2].map((i) => { const k = (t * 0.9 + i / 3) % 1; return `<path d="M${-60 - k * 120} ${210 + k * 150} Q0 ${270 + k * 200} ${60 + k * 120} ${210 + k * 150}" fill="none" stroke="#FFD766" stroke-width="13" stroke-linecap="round" opacity="${1 - k}"/>`; }).join(""),
  antena: (t) => p("M0 -200 L-120 300 M0 -200 L120 300 M-34 -60 H34 M-62 60 H62 M-90 180 H90 M-34 -60 L62 60 M34 -60 L-62 60 M-62 60 L90 180 M62 60 L-90 180", "none", 16, "#5B5F8F") + c(0, -214, 28, C.coral, 11) + [0, 1].map((i) => { const k = (t * 0.9 + i / 2) % 1, q = 60 + k * 130; return `<path d="M${-q} ${-214 - q * 0.6} Q${-q * 1.5} -214 ${-q} ${-214 + q * 0.6} M${q} ${-214 - q * 0.6} Q${q * 1.5} -214 ${q} ${-214 + q * 0.6}" fill="none" stroke="#FF6B5E" stroke-width="14" stroke-linecap="round" opacity="${1 - k}"/>`; }).join(""),
  bolsa: (t, o) => { const k = lim((t - (o.t0 || 0)) / 0.9), P = [[-330, -150], [-200, -90], [-120, -170], [0, -40], [90, -80], [190, 110], [310, 200]], n = Math.max(1, k * 6), v = P.filter((_, i) => i <= n); return r(-400, -270, 800, 560, 36, "#fff", 14) + p("M-350 -100 H350 M-350 30 H350 M-350 160 H350", "none", 5, "#D9D6E3") + p("M" + v.map((q) => q.join(" ")).join(" L"), "none", 26, C.coral) + (k > 0.95 ? p("M330 240 L232 216 L304 130Z", C.coral, 8) : ""); },
  pan: () => g("rotate(-24)", e(0, 0, 330, 84, "#E2A653", 14) + p("M-190 -40 q40 40 20 84 M-70 -58 q40 50 20 110 M60 -58 q40 50 20 110 M180 -40 q36 40 16 76", "none", 13, "#F8DDA4")),
  paquete: (t, o) => r(-150, -110, 300, 240, 12, "#D9A05B", 13) + r(-34, -110, 68, 240, 0, "#F0C98C", 0) + r(-150, -110, 300, 240, 12, "none", 13) + p("M-150 -50 H150", "none", 8) + r(54, 40, 72, 56, 8, "#fff", 7) + (o.cara ? c(-60, 20, 12, T, 0) + c(20, 20, 12, T, 0) + p("M-50 60 Q-20 90 10 60", "none", 9) : ""),
  smartphone: (t, o) => r(-150, -290, 300, 580, 44, "#26242E", 13) + r(-126, -262, 252, 524, 26, C[o.f] || o.f || "#E8F6FF", 0) + r(-40, -250, 80, 20, 10, "#26242E", 0) + (o.txt || "").split("|").filter(Boolean).map((q, i) => { const k = muelle(t - (o.t0 || 0) - i * 0.4, 0, 0.35), der = i % 2, w = Math.max(90, Math.min(226, ancho(q, 34) + 40)); return g(mv(0, -178 + i * 92, k), r(der ? 116 - w : -116, -34, w, 68, 24, der ? "#BDF5C6" : "#fff", 6), txt(q, der ? 116 - w / 2 : -116 + w / 2, 12, Math.min(34, 34 * 200 / Math.max(1, ancho(q, 34))))); }).join("") + (o.rec ? c(-84, -206, 13 + Math.abs(onda(t, 1.2)) * 5, C.coral, 0) + txt("REC", -20, -192, 38, C.coral) + p("M-40 -50 L70 20 L-40 90Z", "#fff", 10) : ""),
  casa: (t, o) => r(-150, -120, 300, 300, 8, o.f || "#F2D29A", 12) + r(-164, -156, 328, 50, 10, "#D9B26E", 11) + p("M-50 180 V40 Q-50 -10 0 -10 Q50 -10 50 40 V180Z", "#7A4A2B", 10) + c(28, 100, 8, C.sol, 4) + [-96, 96].map((x) => r(x - 26, -70, 52, 60, 8, o.luz ? "#FFD766" : "#4A4F96", 8)).join(""),
  candado: () => p("M-60 -20 V-80 Q-60 -150 0 -150 Q60 -150 60 -80 V-20", "none", 46) + p("M-60 -20 V-80 Q-60 -150 0 -150 Q60 -150 60 -80 V-20", "none", 26, "#C9D2F0") + r(-100, -30, 200, 170, 24, C.sol, 13) + c(0, 40, 20, T, 0) + p("M0 40 V90", "none", 14),
  mapa: (t) => r(-280, -200, 560, 400, 26, "#FBE3AE", 13) + p("M-200 120 C-120 20 -60 160 20 40", "none", 14, C.gris, 'stroke-dasharray="4 30"') + p("M-200 120 C-100 -160 120 -160 210 -90", "none", 18, C.coral, 'stroke-dasharray="36 26"') + p("M-10 10 l60 60 m0 -60 l-60 60", "none", 18, C.coral) + estrella(210, -90, 40, C.sol, 0, 7),
  harina: () => p("M-130 -130 C-190 40 -190 190 -120 210 H120 C190 190 190 40 130 -130Z", "#fff", 13) + p("M-140 -130 H140 L110 -190 H-110Z", "#F1E6D0", 11) + txt("HARINA", 0, 70, 78, C.coral),
  huevo: () => e(0, 0, 56, 72, "#FFF4DC", 10) + e(-18, -26, 12, 18, "#fff", 0),
  nubeharina: (t) => [...Array(9)].map((_, i) => { const q = (t * 0.8 + i / 9) % 1; return c(Math.cos(i * 2.2) * 230 * q, Math.sin(i * 1.7) * 200 * q, 60 + 70 * q, "#fff", 0).replace("/>", ` opacity="${0.85 * (1 - q)}"/>`); }).join(""),
  monigote: () => c(0, -130, 62, "#fff", 10) + p("M-34 -70 H34 L38 -40 L150 -70 V-6 L40 20 V60 L80 190 H24 L0 100 L-24 190 H-80 L-40 60 V20 L-150 -6 V-70 L-38 -40Z", "#fff", 10) + p("M-26 -140 v10 M26 -140 v10 M-26 -112 Q0 -88 26 -112", "none", 9),
  multa: () => r(-150, -200, 300, 400, 12, "#fff", 12) + r(-150, -200, 300, 90, 12, C.coral, 12) + txt("MULTA", 0, -128, 72, "#fff") + p("M-104 -60 H104 M-104 -10 H104 M-104 40 H40", "none", 12, C.gris) + txt("¡Por feo!", 0, 140, 56, C.coral),
  billete: (t, o) => r(-190, -96, 380, 192, 18, o.f || "#8CE0B8", 12) + r(-164, -72, 328, 144, 10, "none", 6) + c(0, 0, 54, "#fff", 9) + txt(o.txt || "€", 0, 28, 80, "#2F9A74"),
  monedas: (t, o) => [...Array(o.n || 5)].map((_, i) => e(0, -i * 34, 96, 34, "#F2B63C", 10) + e(0, -i * 34 - 10, 96, 30, "#FFD766", 8)).join(""),
  hucha: (t) => e(0, 0, 210, 150, "#FF9FB4", 13) + [-110, 100].map((x) => r(x - 30, 110, 60, 80, 16, "#FF9FB4", 11)).join("") + e(-196, 10, 46, 56, "#FF87A0", 10) + c(-210, -4, 7, T, 0) + c(-210, 24, 7, T, 0) + c(-110, -40, 13, T, 0) + p("M-90 -130 L-60 -196 L-10 -146Z", "#FF87A0", 10) + r(10, -150, 110, 20, 10, T, 0) + p("M206 -10 q60 -30 40 40 q-30 30 -40 -10", "none", 13),
  nomina: (t, o) => r(-230, -270, 460, 540, 18, "#fff", 13) + txt(o.tit || "NÓMINA", 0, -178, Math.min(80, 80 * 390 / ancho(o.tit || "NÓMINA", 80))) + p("M-180 -120 H180 M-180 -60 H60 M-180 0 H100", "none", 13, C.gris) + r(-190, 60, 380, 150, 24, C.verde, 10) + txt(o.txt || "", 0, 166, Math.min(110, 110 * 340 / ancho(o.txt || "a", 110)), "#fff"),
  flecha: (t, o) => p("M-60 150 V-20 H-140 L0 -180 L140 -20 H60 V150Z", C[o.f] || C.verde, 13),
  tarta: () => r(-180, -20, 360, 190, 24, "#FFD3D0", 13) + p("M-180 40 Q-150 90 -120 40 T-60 40 T0 40 T60 40 T120 40 T180 40 V0 Q180 -20 156 -20 H-156 Q-180 -20 -180 0Z", "#fff", 10),
  balanza: (t, o) => { const q = onda(t, 0.5) * 7; return r(-16, -170, 32, 380, 10, "#A9693B", 10) + r(-110, 200, 220, 40, 14, "#7A4A2B", 10) + g(`translate(0 -170) rotate(${q})`, r(-250, -14, 500, 28, 12, "#F2B63C", 10)) + [-1, 1].map((l) => g(`translate(${l * 236} ${-170 + l * q * 4})`, p("M0 0 L-80 150 M0 0 L80 150", "none", 7), p("M-100 150 H100 Q80 220 0 220 Q-80 220 -100 150Z", "#FFD766", 10))).join(""); },
  mecedora: (t) => g(`rotate(${onda(t, 0.7) * 6} 0 200)`, p("M-190 200 Q0 280 190 200", "none", 22, "#A9693B"), p("M-120 200 V20 M110 210 V20 M-130 20 H130 M110 20 L160 -260", "none", 26, "#A9693B")),
  noche: () => `<rect x="-1200" y="-1400" width="2400" height="2800" fill="#17133A" opacity=".45"/>`,
};
Object.assign(PIEZA, nuevas(PIEZA.ballena, (t) => habla(t + S0)));
const EXTRA = {
  largo: () => [-1, 1].map((l) => g(`scale(${l} 1)`, p("M84 -330 C120 -300 132 -200 128 -90 C126 -20 112 10 84 22 C64 -10 62 -60 70 -120 C80 -190 84 -240 78 -300Z", "#E3B95C", 11) + p("M104 -250 C110 -170 106 -80 92 -16", "none", 8, "#FBE6A6"))).join(""),
  ovaladas: () => [-1, 1].map((l) => e(l * 40, -298, 34, 22, T, 7) + p(`M${l * 40 - 14} -306 l16 0`, "none", 6, "#ffffffcc")).join("") + p("M-8 -300 H8", "none", 9),
  abrigo: () => p("M-122 -100 C-120 -150 -60 -170 -30 -168 L-14 150 L-40 372 H-150Z M122 -100 C120 -150 60 -170 30 -168 L14 150 L40 372 H150Z", "#232A4D", 13) + p("M-84 -150 L-100 366 M84 -150 L100 366 M-126 -60 H-26 M26 -60 H126 M-130 60 H-22 M22 60 H130 M-138 180 H-22 M22 180 H138 M-146 290 H-34 M34 290 H146", "none", 6, "#C9A27A"),
  navidad: (t) => p(`M-128 -352 C-110 -470 -10 -520 90 -470 Q150 -430 ${166 + onda(t || 0, 1.2) * 8} -350 Q110 -400 124 -352Z`, C.coral, 12) + c(166 + onda(t || 0, 1.2) * 8, -336, 32, "#fff", 10) + r(-142, -384, 284, 54, 27, "#fff", 11),
  esquis: () => p("M-250 372 H170 q44 0 58 -34 M-170 408 H250 q44 0 58 -34", "none", 30) + p("M-250 372 H170 q44 0 58 -34 M-170 408 H250 q44 0 58 -34", "none", 15, C.coral), gafas: () => r(-104, -306, 208, 78, 36, "#8FD0FF", 12) + p("M-70 -284 l40 0", "none", 9, "#fff"),
  baston: () => p("M196 330 V-10 q0 -46 -40 -46 q-32 0 -36 30", "none", 30) + p("M196 330 V-10 q0 -46 -40 -46 q-32 0 -36 30", "none", 15, "#C98A2B"),
  delantal: () => p("M-70 -150 H70 L96 -30 V190 H-96 V-30Z", C.verde, 11) + r(-44, 50, 88, 70, 10, "#ffffff55", 7) + p("M-66 -150 L-40 -214 M66 -150 L40 -214", "none", 14, C.verde),
  cascoB: () => p("M-128 -368 C-124 -500 124 -500 128 -368 Q0 -340 -128 -368Z", C.sol, 12) + r(-146, -384, 292, 30, 14, C.sol, 11) + c(0, -430, 26, C.coral, 8),
  fonendo: () => p("M-58 -196 C-60 -90 -20 -70 0 -70 C20 -70 60 -90 58 -196 M0 -70 V6", "none", 13, "#34303F") + c(0, 26, 24, "#C9C6D6", 9),
  cruzroja: () => r(34, -150, 56, 56, 10, "#fff", 7) + p("M62 -138 v32 M46 -122 h32", "none", 12, C.coral),
  corona: () => g("translate(0 -440)", coronaP), birrete: () => p("M-150 -410 L0 -470 L150 -410 L0 -350Z", "#26242E", 11) + p("M-84 -386 V-340 Q0 -306 84 -340 V-386 L0 -352Z", "#26242E", 10) + p("M100 -400 V-310", "none", 8, C.sol) + c(100, -304, 12, C.sol, 5),
  barba: () => p("M-92 -280 C-90 -120 -50 -70 0 -60 C50 -70 90 -120 92 -280 C70 -236 40 -262 0 -262 C-40 -262 -70 -236 -92 -280Z", "#5A3B28", 9) + e(0, -218, 24, 9, "#7A1F33", 6), blanca: () => p("M-92 -280 C-90 -120 -50 -70 0 -60 C50 -70 90 -120 92 -280 C70 -236 40 -262 0 -262 C-40 -262 -70 -236 -92 -280Z", "#fff", 9) + e(0, -218, 24, 9, "#7A1F33", 6),
  chistera: () => r(-150, -400, 300, 30, 14, "#26242E", 9) + r(-92, -560, 184, 166, 12, "#26242E", 10) + r(-92, -430, 184, 30, 0, C.coral, 6), boina: () => p("M-120 -380 C-130 -460 110 -480 122 -390 Q0 -360 -120 -380Z", "#4A4668", 10) + p("M0 -446 v-20", "none", 12),
  cinta: () => r(-104, -372, 208, 40, 14, C.coral, 9), monigote: () => g("translate(0 0) scale(.75)", PIEZA.monigote()), bigote: () => p("M0 -252 C-30 -276 -66 -262 -78 -232 C-46 -238 -20 -226 0 -240 C20 -226 46 -238 78 -232 C66 -262 30 -276 0 -252Z", "#2B2333", 6),
  harina: () => c(-60, -430, 34, "#fff", 0) + c(0, -450, 44, "#fff", 0) + c(60, -430, 34, "#fff", 0) + c(-50, -40, 40, "#fff", 0) + c(50, 60, 46, "#fff", 0), gorrofiesta: () => p("M-70 -390 L0 -570 L70 -390Z", C.morado, 10) + c(0, -574, 22, C.sol, 8),
  raqueta: () => g("translate(220 -170) rotate(18) scale(.72)", PIEZA.raqueta()), horquillas: () => [-60, -10, 44].map((x, i) => g(mv(x, -420, 0.42, i * 25 - 25), PIEZA.horquilla())).join(""),
};
E.libre = (t, w, d, q) => (q.piezas || []).map((o, i) => {
  const a = typeof o.a === "string" ? w(o.a, 0.4) - 0.1 : o.a == null ? i * 0.07 : o.a; if (t <= a) return "";
  const z = typeof o.z === "string" ? w(o.z, 9) - 0.1 : 99; if (t > z + 0.22) return "";
  const l = t - a, k = muelle(t, a, 0.42) * (1 - tramo(t, z, 0.2)), en = Math.exp(-l * 7), D0 = { izq: [-900, 0], der: [900, 0], arriba: [0, -1100], abajo: [0, 1000] }[o.de];
  let x = o.x ?? 540, y = o.y ?? 760, gi = o.gi || 0, s = o.s ?? 1;
  if (o.mov === "bota") y -= Math.abs(onda(t, 1.3, i)) * 46; if (o.mov === "flota") y += onda(t, 0.6, i) * 18, gi += onda(t, 0.4, i) * 3; if (o.mov === "tiembla") x += onda(t, 13, i) * 7; if (o.mov === "gira") gi += l * 90; if (o.mov === "balancea") gi += onda(t, 0.9, i) * 9;
  if (o.hasta) { const u = lim(l / Math.max(0.4, d - a)); x = mez(x, o.hasta[0], u); y = mez(y, o.hasta[1], u) - Math.sin(u * Math.PI) * (o.arco || 0); }
  if (D0) x += D0[0] * en, y += D0[1] * en; else if (!o.fijo) s *= k; if (D0) s *= 1 - tramo(t, z, 0.2);
  return s <= 0.01 ? "" : g(mv(x, y, s, gi), PIEZA[o.p](t, o)) + (o.chispas ? chispas(x, y, t, a, 16, 420) : "");
}).join("") + (q.confeti ? confeti(t, typeof q.confeti === "string" ? w(q.confeti, 0.4) : 0.2, 50) : "");

const FONDO = { gancho: C.cielo, bolsa: C.crema, sacar: C.menta, gordo: C.noche, pollo: C.rosa, gente: C.cielo, dados: C.crema, moneda: C.lila, tranquilo: C.menta, enviar: C.cielo,
  cabeza: C.rosa, nombre: C.sol, seises: C.crema, tu: C.cielo, monedas17: C.lila, cumple: C.menta, vota: C.cielo,
  llora: C.lila, anios: C.menta, neandertal: "#FFD9A0", todos: C.cielo, cuentas: C.crema, quince: C.menta, comenta: C.cielo, pizarra: C.crema,
  sinfutbol: "#A9D8F5", mentira: C.sol, agenda: C.menta, partido: C.cielo, cena: "#C9B8F5", vuelve: C.cielo, mando: C.lila, triple: C.sol,
  enano: C.crema, sorpresa: C.menta, nomonedas: C.rosa, relojdentro: C.menta, crac: "#FFD9A0", cadena: C.lila, aguja: C.lila, atras: C.sol, paro: "#CFE0EE", escenario: C.noche, saca: C.menta, millon: C.cielo,
  esperando: C.cielo, encama: "#C9B8F5", chat: C.sol, calcetin: C.rosa, ducha: "#BDE6F7", esqueleto: "#CFC9E6", tortuga: C.cielo, nacer: C.menta, aparece: C.crema, excusas: C.morado, melon: C.menta, truco: C.sol, etiqueta: C.lila,
  pepa: C.menta, puntuales: C.crema, siesta: C.lila, padre: C.crema, clave: C.sol, equipos: C.cielo, ministros: C.lila,
  asalto: "#C9284B", formacion: C.cielo, pelucas: C.rosa, quesitos: C.rosa, guapas: C.rosa, sillon: C.sol, estreno: C.cielo, presidenta: C.lila, puertas: C.crema, rey: C.menta, escanos: C.cielo, enero: C.rosa, entrara: C.crema, funciones: C.cielo };
const OSCUROS = ["gordo", "escenario"]; // piden subtítulos claros
const DECO = { quesitos: "noche", cabeza: "espacio", presidenta: "hemiciclo", pepa: "palacio", formacion: "biblioteca", pelucas: "peluqueria", puntuales: "ciudad", siesta: "hemiciclo", clave: "habitacion",
  estreno: "ciudad", rey: "palacio", escanos: "hemiciclo", enero: "nieve", ministros: "jardin", entrara: "pasillo", funciones: "atardecer", comenta: "plato",
  crear: "habitacion", peorfoto: "playa", ondas: "espacio", fuentes: "plato", recorta: "atardecer", tocar: "noche", actualiza: "jardin", webrara: "pasillo", audiolargo: "ciudad",
  encama: "habitacion", chat: "ciudad", calcetin: "habitacion", tortuga: "jardin", excusas: "plato", truco: "biblioteca", etiqueta: "noche", aparece: "atardecer",
  sinfutbol: "nieve", mentira: "estadio", agenda: "biblioteca", triple: "estadio", mando: "habitacion", sorpresa: "playa" }; // escenario de detrás; en el guion se cambia con «fondo: playa»
const fondoDe = (n) => FONDO[n] || C.crema;
// ---------- stickers con sonido
const tel = (t, f, ...h) => g(mv(540, 745, 1, onda(t, 0.6) * 0.8), r(-340, -510, 680, 1020, 74, T, 0), r(-308, -478, 616, 956, 48, f, 0), ...h);
const caraza = (x, y, s, t, hab = 0, gi = 0) => g(mv(x, y, s, gi), c(0, 0, 205, "#fff", 12), c(0, 14, 132, "#F7B78C", 10), p("M-138 0 C-170 -110 -120 -150 -96 -178 L-60 -146 L-26 -196 L12 -150 L62 -186 L76 -140 L132 -134 C156 -80 146 -30 134 4 C110 -40 60 -70 -10 -66 C-70 -64 -110 -40 -138 0Z", "#7A4A2B", 9), c(-46, 6, 34, "#fff", 7), c(50, -4, 25, "#fff", 7), c(-34, 14, 12, T, 0), c(42, 2, 10, T, 0), e(4, 76, 46, 16 + hab * 34, "#7A1F33", 8), e(8, 88 + hab * 16, 24, 6 + hab * 12, C.coral, 0), p("M-84 -46 L-18 -58 M22 -62 L82 -40", "none", 13));
const altavoz = (x, y, s, t, son = 1, f = C.verde) => g(mv(x, y, s * (1 + 0.05 * son * onda(t, 4))), c(0, 0, 74, f, 10), p("M-42 -16 H-20 L8 -40 V40 L-20 16 H-42Z", "#fff", 7), son ? p("M22 -20 Q38 0 22 20 M36 -34 Q62 0 36 34", "none", 9, "#fff") : p("M24 -16 L52 16 M52 -16 L24 16", "none", 9, "#fff"));
const ondasS = (x, y, t, n = 3, col = C.coral) => [...Array(n)].map((_, i) => { const q = (t * 1.3 + i / n) % 1; return `<g opacity="${1 - q}">${c(x, y, 210 + q * 260, "none", 16, col)}</g>`; }).join("");
const barras = (x, y, an, al, t, n, col, viva = 1) => [...Array(n)].map((_, i) => { const h = al * (0.22 + 0.78 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6 + (viva ? t * 5 : 0)))); return r(x - an / 2 + (i + 0.5) * an / n - 7, y - h / 2, 14, h, 7, col, 0); }).join("");
const dedoS = (x, y, t, a) => { const k = lim((t - a + 0.45) / 0.35), pu = Math.exp(-Math.pow((t - a) * 9, 2)); return k <= 0 ? "" : mano({ x: x + 40 + (1 - suave(k)) * 500, y: y + 60 + (1 - suave(k)) * 380 - pu * 20, giro: 235, s: 0.92, esp: true, pose: "punta", manga: C.coral }) + (t > a ? `<g opacity="${Math.max(0, 1 - (t - a) * 2.4)}">${c(x, y, 50 + (t - a) * 260, "none", 14, C.sol)}</g>` : ""); };
Object.assign(E, {
  // el sticker que te grita
  stickerhabla(t, w, d) {
    const h = habla(t + S0);
    return rayos(540, 760, 1500, t * 8, "#fff", 0.5) + ondasS(540, 800, t, 3) + caraza(540, 800 + onda(t, 5) * 8, 1.5 + 0.05 * h, t, 0.35 + h * 0.65, onda(t, 3) * 5) + bocadillo(540, 310, muelle(t, 0.1, 0.35) * (1 + onda(t, 4) * 0.03), ["¡PÁGAME!"], { f: C.sol, tam: 128 }) + altavoz(845, 1085, 1.25, t);
  },
  // abrir chat → stickers → crear
  crear(t, w, d) {
    const st = w("stickers", 0.45) - 0.1, cr = w("crear", 0.8) - 0.1, k = suave(lim((t - st) / 0.3));
    return tel(t, "#EAF3EC", r(-308, -478, 616, 130, 48, C.verde, 0), c(-236, -412, 38, "#fff", 6), txt("El Grupo", -178, -394, 56, "#fff", 700, "start"), g(mv(-270, -240, muelle(t, 0.05, 0.3)), r(0, -52, 330, 104, 34, "#fff"), txt("¿Quedamos?", 165, 20, 54)), g(mv(270, -100, muelle(t, 0.25, 0.3)), r(-250, -52, 250, 104, 34, "#C9F2B0"), txt("Venga", -125, 20, 54)),
      `<clipPath id="pant"><rect x="-308" y="-478" width="616" height="956" rx="48"/></clipPath><g clip-path="url(#pant)">` + g(`translate(0 ${(1 - k) * 560})`, r(-330, 10, 660, 520, 40, "#fff"), txt("STICKERS", 0, 88, 52, T), g(mv(-180, 220, t > cr ? 1 + 0.2 * Math.exp(-(t - cr) * 6) : 1), r(-92, -88, 184, 176, 34, C.verde, 9), p("M0 -52 V16 M-34 -18 H34", "none", 20, "#fff"), txt("CREAR", 0, 66, 46, "#fff")), ...[[20, 220, C.sol], [210, 220, C.azul], [-180, 400, C.rosa], [20, 400, C.morado], [210, 400, C.naranja]].map(([x, y, f], i) => c(x, y, 72, f, 8) + c(x - 22, y - 10, 9, T, 0) + c(x + 22, y - 10, 9, T, 0) + p(`M${x - 26} ${y + 20} q26 ${i % 2 ? 26 : -20} 52 0`, "none", 8))) + "</g>") + dedoS(360, 965, t, cr);
  },
  // la peor foto de tu amigo
  peorfoto(t, w, d) {
    const a = Math.min(w("peor", 0.5), d - 0.7) - 0.1, k = suave(lim((t - a) / 0.35)); let o = "";
    [C.azul, C.sol, C.rosa, C.verde, "", C.morado, C.naranja, C.cielo, C.lila].forEach((f, i) => { if (i === 4) return; const x = 240 + (i % 3) * 300, y = 460 + Math.floor(i / 3) * 300; o += g(mv(x, y, muelle(t, i * 0.03, 0.35)), r(-135, -135, 270, 270, 26, f, 10), i % 2 ? p("M-120 90 L-40 -20 L20 50 L60 10 L120 90Z", "#fff", 8) + c(66, -66, 28, C.sol, 7) : c(0, -20, 50, "#F7B78C", 8) + p("M-80 120 Q0 10 80 120", "#fff", 8)); });
    return o + `<rect width="1080" height="1920" fill="${T}" opacity="${0.45 * k}"/>` + g(mv(540, 760, mez(0.62, 1.5, k), onda(t, 3) * 4 * k), r(-218, -218, 436, 436, 34, C.sol, 12), caraza(0, 0, 0.98, t, 0.5 + 0.4 * onda(t, 3))) + pastilla("LA PEOR", 540, 270, muelle(t, a, 0.35), C.coral, "#fff", 150) + chispas(540, 760, t, a, 18, 520);
  },
  // el botón de las ondas
  ondas(t, w, d) {
    const a = w("ondas", 0.5) - 0.1;
    return tel(t, T, r(-290, -460, 580, 920, 40, "#3A3154", 0), caraza(0, 90, 1.1, t, t > a ? habla(t + S0) : 0.1), ...[[-210, "Aa"], [-70, "✂"]].map(([x, l]) => c(x, -380, 50, "#5B5178", 7) + (l === "Aa" ? txt(l, x, -362, 50, "#fff") : p(`M${x - 22} -400 L${x + 20} -360 M${x + 20} -400 L${x - 22} -360`, "none", 9, "#fff"))), g(mv(150, -370, 1 + (t > a ? 0.18 + onda(t, 3) * 0.06 : onda(t, 2) * 0.05)), c(0, 0, 80, t > a ? C.sol : C.verde, 12), barras(0, 0, 96, 78, t, 5, t > a ? T : "#fff"))) + (t > a ? ondasS(540, 835, t, 2, C.sol) : "") + dedoS(690, 375, t, a) + pastilla("¡ESTE!", 270, 215, muelle(t, a, 0.35), C.coral, "#fff", 120);
  },
  // voz, audio o efecto
  fuentes(t, w, d) {
    const L = [["TU VOZ", w("voz", 0.3), C.coral], ["UN AUDIO", w("audio", 0.55), C.azul], ["UN EFECTO", w("efecto", 0.85), C.verde]];
    return rayos(540, 740, 1500, t * 4, "#fff", 0.45) + L.map(([l, a, f], i) => { const y = 380 + i * 340, k = muelle(t, a - 0.12, 0.4), ic = [r(-26, -66, 52, 86, 26, "#fff", 8) + p("M-46 -10 Q-46 46 0 46 Q46 46 46 -10 M0 46 V70", "none", 10, "#fff"), barras(0, 0, 116, 96, t, 6, "#fff"), p("M-6 -66 L-44 12 H-8 L-20 68 L44 -14 H8 L24 -66Z", "#fff", 8)][i]; return k <= 0.01 ? "" : g(mv(540 + (1 - k) * (i % 2 ? 600 : -600), y, 1 + onda(t, 1.6, i) * 0.015, (i % 2 ? 1 : -1) * 1.5), r(-430, -135, 860, 270, 60, f, 14), c(-285, 0, 96, "#00000022", 0), g(mv(-285, 0, 1.15), ic), txt(l, 110, 36, 100, "#fff")); }).join("");
  },
  // recortar: tijeras y 10 segundos
  recorta(t, w, d) {
    const a = w("recorta", 0.55) - 0.1, v = w("envia", 0.85) - 0.1, k = suave(lim((t - a) / 0.35)), vu = lim((t - v) / 0.6);
    return rayos(540, 640, 1500, t * 4, "#fff", 0.45) + pastilla("MÁXIMO 10 SEGUNDOS", 540, 250, muelle(t, 0.1, 0.35), C.sol, T, 86) + r(90, 440, 900, 330, 50, "#fff", 13) + barras(540, 605, 800, 230, t, 26, C.gris, 0) + `<clipPath id="rec"><rect x="${mez(110, 330, k)}" y="440" width="${mez(860, 420, k)}" height="330"/></clipPath><g clip-path="url(#rec)">${barras(540, 605, 800, 230, t, 26, C.coral, 0)}</g>` + r(mez(110, 330, k), 420, mez(860, 420, k), 370, 30, "none", 20, C.sol) + g(mv(540, 1010, 1 + (t > v ? 0.25 * Math.exp(-(t - v) * 6) : onda(t, 2) * 0.03)), c(0, 0, 140, C.verde, 14), g(mv(vu * 700, -vu * 760, 1 + vu * 0.4, vu * -20), p("M-62 -58 L78 0 L-62 58 L-44 0Z", "#fff", 10), p("M-44 0 H20", "none", 9))) + chispas(540, 1010, t, v, 16, 420);
  },
  // no suena solo: hay que tocarlo
  tocar(t, w, d) {
    const a = w("tocarlo", 0.6) - 0.1, son = t > a, h = son ? 0.3 + 0.7 * Math.abs(onda(t, 3.2)) : 0;
    return tel(t, "#EAF3EC", r(-308, -478, 616, 130, 48, C.verde, 0), c(-236, -412, 38, "#fff", 6), txt("El Grupo", -178, -394, 56, "#fff", 700, "start")) + (son ? ondasS(540, 760, t, 3) : "") + caraza(540, 760, 1.3, t, h, son ? onda(t, 5) * 5 : 0) + altavoz(785, 1010, 1.05, t, son ? 1 : 0, son ? C.coral : C.gris) + pastilla(son ? "¡PÁGAMEEE!" : "NO SUENA SOLO", 540, 225, muelle(t, son ? a : 0.1, 0.35), son ? C.sol : "#fff", T, 104) + dedoS(560, 860, t, a);
  },
  // actualizar, y paciencia
  actualiza(t, w, d) {
    const a = w("actualiza", 0.4) - 0.1, q = lim((t - a) / Math.max(0.6, d - a)), cx = mez(190, 780, lim(t / d));
    return tel(t, "#fff", altavoz(0, -250, 1.5, t, t > a ? 1 : 0, t > a ? C.verde : C.gris), txt(t > a ? "ACTUALIZANDO" : "¿Y EL BOTÓN?", 0, -50, 74, T), r(-250, 20, 500, 76, 38, "#E4DFF0", 9), r(-250, 20, Math.max(76, 500 * q), 76, 38, C.verde, 9), txt(`${Math.round(q * 100)} %`, 0, 200, 110, C.coral)) + sombra(cx, 1222, 130) + g(mv(cx, 1150, 1.15), p("M-120 62 Q-60 30 60 40 Q90 30 96 -34 Q132 -50 140 -10 Q146 62 90 66 H-110Z", "#F5DE9A", 11), c(-14, -20, 74, C.naranja, 11), p("M-14 -20 q18 -18 26 6 q0 34 -34 26 q-36 -20 -14 -56 q34 -30 66 6", "none", 9), p("M112 -40 L104 -84 M130 -36 L144 -78", "none", 8), c(104, -88, 9, T, 0), c(144, -82, 9, T, 0), p("M104 14 q14 12 26 -2", "none", 7));
  },
  // webs raras: ni falta que hace
  webrara(t, w, d) {
    const a = Math.min(w("raras", 0.5), d - 0.7) - 0.05, k = muelle(t, a, 0.3);
    return r(90, 340, 900, 720, 44, "#fff", 14) + r(90, 340, 900, 110, 44, "#D9D3EA", 12) + [C.coral, C.sol, C.verde].map((f, i) => c(160 + i * 62, 396, 20, f, 6)).join("") + r(370, 366, 570, 60, 30, "#fff", 7) + txt("stickers-gratis-fiable", 655, 410, 42, C.gris) + g(mv(540, 660, 1 + onda(t, 5) * 0.03), r(-340, -130, 680, 190, 40, C.sol, 12), txt("¡DAME TU CUENTA!", 0, -14, 72, C.coral)) + g(mv(540, 890, 1), p("M-190 60 Q-150 -70 0 -76 Q150 -70 190 60Z", "#4B4366", 11), e(-58, 6, 26, 20, "#fff", 6), e(58, 6, 26, 20, "#fff", 6), c(-58 + onda(t, 1.4) * 10, 8, 9, T, 0), c(58 + onda(t, 1.4) * 10, 8, 9, T, 0)) + (k > 0 ? g(mv(540, 700, k, -10), r(-400, -120, 800, 240, 36, "#fff", 20, C.coral), txt("NI SE TE OCURRA", 0, 34, 98, C.coral)) + chispas(540, 700, t, a, 16, 520) : "");
  },
  // el de los audios de cinco minutos
  audiolargo(t, w, d) {
    const a = Math.min(w("cinco", 0.6), d - 0.8) - 0.1, k = muelle(t, a, 0.35);
    return rayos(540, 640, 1500, t * 4, "#fff", 0.45) + g(mv(540, 390, 1, onda(t, 1) * 1.2), r(-450, -130, 900, 260, 70, "#C9F2B0", 13), c(-345, 0, 70, C.verde, 9), p("M-366 -34 L-312 0 L-366 34Z", "#fff", 7), barras(60, 0, 640, 170, t, 22, C.verde)) + pastilla("5:00", 235, 640, k, C.coral, "#fff", 130) + sombra(540, 1222, 200) + figura(540, 850, 0.86, t, { ropa: C.azul, pant: "#4A4668", ojos: t > a ? "cerrados" : "enfado", hab: 0.2, giro: t > a ? onda(t, 0.8) * 5 : 0, mi: [-60, 40], md: [60, 40] }) + (t > a ? [0, 1, 2].map((i) => { const q = (t * 0.6 + i / 3) % 1; return txt("Z", 700 + q * 160, 700 - q * 130, 60 + q * 70, C.morado); }).join("") : "");
  },
});
Object.assign(FONDO, { stickerhabla: C.sol, crear: C.cielo, peorfoto: C.crema, ondas: C.rosa, fuentes: C.lila, recorta: C.menta, tocar: C.rosa, actualiza: C.cielo, webrara: C.lila, audiolargo: C.crema });
let S0 = 0; // segundo en que empieza la escena que se está pintando

// ---------- frase grande de abajo: palabra a palabra, con lo importante en una pastilla
const TAM = 80, ANCHO = 900, trozos = [];
function prepara() {
  for (const s of S.escenas) {
    let act = [], largo = 0; const cierra = () => { if (act.length) trozos.push({ s, pal: act }); act = []; largo = 0; };
    const cortes = s.planos ? s.planos.map((q) => typeof q.en === "string" ? s.ini + cuando(s)(q.en, 0.5, q.vez || 1) - 0.01 : -1) : []; // la frase cambia a la vez que la imagen
    s.palabras.forEach((q, i) => { if (act.length && cortes.some((x) => x > act[act.length - 1].a && x <= q.a)) cierra(); act.push(q); largo += q.w.length + 1; const resto = s.palabras.length - i - 1; if (/[?!:.]$/.test(q.w) || (/,$/.test(q.w) && largo > 12) || (largo > 26 && resto > 2 && !/[.,?!:]$/.test(s.palabras[i + 1].w))) cierra(); }); cierra();
  }
  trozos.forEach((z, i) => {
    z.a = z.pal[0].a - 0.05; z.b = i + 1 < trozos.length ? trozos[i + 1].pal[0].a - 0.05 : S.dur;
    const claves = z.s.clave || []; z.lineas = []; let li = [], an = 0; const esp = ancho(" ", TAM) + 4;
    for (const q of z.pal) { q.an = ancho(q.w, TAM); q.k = claves.includes(limpio(q.w)) && !z.s.palabras.slice(z.s.palabras.indexOf(q) + 1).some((o) => limpio(o.w) === limpio(q.w)); if (q.k) q.an += 44; if (li.length && an + q.an > ANCHO) { z.lineas.push(li); li = []; an = 0; } li.push(q); an += q.an + esp; } z.lineas.push(li);
  });
}
function frase(t, oscuro) {
  const z = trozos.find((q) => t >= q.a && t < q.b); if (!z) return ""; const esp = ancho(" ", TAM) + 4, alto = 106; let o = "";
  z.lineas.forEach((li, n) => {
    const tot = li.reduce((s, q) => s + q.an, 0) + esp * (li.length - 1); let x = 540 - tot / 2; const y = 1440 + (n - (z.lineas.length - 1) / 2) * alto;
    li.forEach((q) => { const k = muelle(t, q.a - 0.06, 0.32); if (k > 0) o += g(mv(x + q.an / 2, y, mez(0.6, 1, k)), q.k ? `<rect x="${-q.an / 2}" y="-74" width="${q.an}" height="98" rx="26" fill="${oscuro ? C.sol : T}"/>` : "", (q.k ? "" : `<g stroke="${oscuro ? T : "#fff"}" stroke-width="20" stroke-linejoin="round">${txt(q.w, 0, 0, TAM)}</g>`) + txt(q.w, 0, 0, TAM, q.k ? (oscuro ? T : "#fff") : oscuro ? "#fff" : T)); x += q.an + esp; });
  });
  return o;
}
// ---------- fotos y vídeos reales a pantalla completa, en un lienzo debajo de los dibujos
const lz = document.getElementById("f").getContext("2d"), IMG = {};
async function cargaFotos() {
  await Promise.all(Object.entries(S.fotos || {}).map(async ([k, v]) => { IMG[k] = await Promise.all([].concat(v).map(async (u) => { const m = new Image(); m.src = u; await m.decode(); return m; })); }));
}
function foto(q, l, d) { // l = segundos desde el corte
  const L = IMG[q.foto], m = L[Math.min(L.length - 1, Math.floor(l * 15))], k = lim(l / Math.max(0.5, d)), A = q.de || [0.5, 0.5, 1], B = q.a || [A[0], A[1], A[2] * 1.07];
  const z = mez(A[2], B[2], k) * (1 + 0.07 * Math.exp(-l * 14)), esc = Math.max(1080 / m.width, 1920 / m.height) * z, W = m.width * esc, H = m.height * esc;
  const x = lim(540 - mez(A[0], B[0], k) * W, 1080 - W, 0), y = lim(860 - mez(A[1], B[1], k) * H, 1920 - H, 0);
  lz.save(); if (q.espejo) { lz.translate(1080, 0); lz.scale(-1, 1); } lz.filter = q.natural ? "none" : `saturate(1.25) contrast(1.06) brightness(${q.luz || 1.04})`; lz.drawImage(m, x, y, W, H); lz.restore();
  const gr = lz.createLinearGradient(0, 1150, 0, 1920); gr.addColorStop(0, "rgba(20,14,40,0)"); gr.addColorStop(0.4, "rgba(20,14,40,.5)"); gr.addColorStop(1, "rgba(20,14,40,.8)"); lz.fillStyle = gr; lz.fillRect(0, 1150, 1080, 770);
}
function capa(q, l) { // pegatinas encima de la foto
  let o = "";
  if (q.anillo) { const [x, y, R] = q.anillo, k = muelle(l, 0.08, 0.4); o += `<circle cx="${x}" cy="${y}" r="${R * k * (1 + onda(l, 2.5) * 0.04)}" fill="none" stroke="${T}" stroke-width="30"/><circle cx="${x}" cy="${y}" r="${R * k * (1 + onda(l, 2.5) * 0.04)}" fill="none" stroke="${C.sol}" stroke-width="16"/>`; }
  if (q.moneda) { const [x, y, R] = q.moneda, u = lim(l / 1.6), al = Math.sin(u * Math.PI); o += moneda(x, y - al * 330, R, u * 6, true); }
  for (const b of q.textos || []) o += g(`rotate(${b.r || -4} ${b.x} ${b.y})`, pastilla(b.t, b.x, b.y, muelle(l, b.s || 0.05, 0.32) * (1 + onda(l, 2) * 0.02), C[b.f] || C.coral, b.f === "sol" ? T : "#fff", b.tam || 84));
  if (q.esc) q.esc.forEach((n, i) => { const a = 0.05 + i * 0.16, x = q.esc.length > 1 ? (i ? 790 : 290) : 540; o += escudo(n, x + (i ? 1 : -1) * 600 * (1 - lim((l - a) / 0.16)) * (q.esc.length > 1 ? 1 : 0), q.ey || 760, 1.1 * (1 + 0.5 * Math.exp(-Math.max(0, l - a) * 11)), onda(l, 1.1, i * 2) * 6); });
  return o;
}
const NUM = [C.coral, C.azul, C.verde, C.morado, C.naranja];
function numero(s, t) { // chapa con el puesto y barra de avance: siempre se sabe por dónde va
  if (!s.num) return ""; const pri = S.escenas.find((q) => q.num === s.num), l = t - pri.ini, k = muelle(l, 0, 0.45), n = S.escenas.reduce((a, q) => Math.max(a, q.num || 0), 0), gr = 1 + 0.9 * Math.exp(-Math.max(0, l) * 7); let o = "";
  for (let i = 1; i <= n; i++) o += r(540 + (i - (n + 1) / 2) * 118 - 50, 108, 100, 20, 10, i <= s.num ? NUM[(i - 1) % 5] : "#fff", 6);
  return o + g(mv(540, 232, k * gr, onda(t, 0.9) * 5), c(0, 0, 82, NUM[(s.num - 1) % 5]), txt(s.chapa || s.num, 0, String(s.chapa || "").length > 1 ? 36 : 40, String(s.chapa || "").length > 1 ? 98 : 116, "#fff")) + (s.dato ? pastilla(s.dato, 540, 374, muelle(t - s.ini, s.num === pri.num && s === pri ? 0.35 : 0, 0.4), "#fff", T, 54) : "");
}
function plano(s, t) { // corte vigente de la escena
  const L = s.planos.map((q) => ({ ...q, t: typeof q.en === "string" ? cuando(s)(q.en, 0.5, q.vez || 1) - 0.08 : (q.en || 0) })), l = t - s.ini; let i = 0; L.forEach((q, n) => { if (l >= q.t) i = n; });
  return { q: L[i], i, ini: s.ini + L[i].t, fin: i + 1 < L.length ? s.ini + L[i + 1].t : s.fin };
}
// las 12 uvas de arriba: cae una en cada doceavo del vídeo y la última es la del final (dan ganas de llegar)
function contador(t) {
  const fin = S.escenas[S.escenas.length - 1].fin - 0.9, paso = fin / 12, n = Math.min(12, Math.floor(t / paso)); let o = r(66, 92, 948, 96, 48, "rgba(26,18,52,.62)", 0);
  for (let i = 0; i < 12; i++) { const x = 118 + i * 76.7, d = t - (i + 1) * paso;
    if (d < 0) o += g(mv(x, 140, (i === n ? 0.36 + 0.03 * Math.abs(onda(t, 1.6)) : 0.31)), PIEZA.uva(t, {}));
    else { o += c(x, 140, 13, "#ffffff44", 0); if (d < 0.45) for (let j = 0; j < 7; j++) { const w = j * 0.9 + i, k = d / 0.45; o += c(x + Math.cos(w) * 80 * k, 140 + Math.sin(w) * 80 * k, 13 * (1 - k), "#B8E05A", 0); } } }
  const u = t - n * paso; return o + (n && n < 12 && u < 0.5 ? pastilla(String(n), 118 + (n - 1) * 76.7, 226, muelle(u, 0, 0.3), C.sol, T, 60) : "");
}
const ADEL = 0.75, TITULAR = 1.7; // la primera escena empieza ya colocada; el titular ocupa el sitio de los subtítulos
function titular(t) {
  const L = S.arranque.split("|"), f = 1 + 0.07 * Math.exp(-t * 7), sal = lim((t - TITULAR + 0.14) / 0.14);
  return g(mv(540, 1450 + sal * 60, f * (1 - 0.5 * sal), onda(t, 1.6) * 1.2 - 2), ...L.map((x, i) => { const u = i === L.length - 1, tam = Math.min(158, 158 * 900 / ancho(x, 158)), a = ancho(x, tam), y = (i - (L.length - 1) / 2) * 182 + tam * 0.35; return (u ? r(-a / 2 - 34, y - tam * 0.86, a + 68, tam * 1.18, 38, C.coral, 12) : "") + `<g stroke="${u ? "none" : "#fff"}" stroke-width="28" stroke-linejoin="round">${txt(x, 0, y, tam, u ? "#fff" : T)}</g>` + txt(x, 0, y, tam, u ? "#fff" : T); }));
}
function pinta(s, t) {
  const pl = s.planos ? plano(s, t) : null, nom = pl ? pl.q.dibujo : s.escena, ini = pl ? pl.ini : s.ini, fin = pl ? pl.fin : s.fin, l = t - ini, osc = OSCUROS.includes(nom), f = fondoDe(nom);
  S0 = ini; let m = ""; const deco = DECORADOS[(pl && pl.q.fondo) || DECO[nom]]; conDecorado = !!deco;
  if (pl && pl.q.cine) { CINE.pintaCine(lz, pl.q, l + (s === S.escenas[0] && !pl.i ? 0.4 : 0), fin - ini, cuando({ ...s, ini, fin }), pl.q.foto && IMG[pl.q.foto][0]); m = capa(pl.q, l); }
  else if (pl && pl.q.foto) { foto(pl.q, l, fin - ini); m = capa(pl.q, l) + (pl.q.piezas ? E.libre(l + (s === S.escenas[0] && !pl.i ? ADEL : 0), cuando({ ...s, ini, fin }), fin - ini, pl.q) : ""); }
  else {
    if (!deco) for (let i = 0; i < 15; i++) { const x = azar(i + 31) * 1080 + onda(t, 0.12, i) * 40, y = (azar(i + 77) * 1920 + t * 16) % 2000 - 40; m += `<circle cx="${x}" cy="${y}" r="${14 + azar(i) * 46}" fill="#fff" opacity="${osc ? 0.05 : 0.3}"/>`; }
    const pri = s === S.escenas[0] && (!pl || pl.i === 0) && S.arranque ? ADEL : 0, z = pri ? 1 + 0.1 * Math.exp(-t * 8) : pl ? 1 + 0.06 * Math.exp(-l * 13) : 1, cu = cuando({ ...s, ini, fin });
    m = (deco ? `<g transform="translate(540 960) scale(${1.03 + 0.012 * l}) translate(-540 -960)">${deco(t)}</g>` : `<rect width="1080" height="1920" fill="${f}"/>`) + m + `<g transform="translate(540 850) scale(${z}) translate(-540 -850)">` + E[nom](l + pri, pri ? (...a) => cu(...a) + pri : cu, fin - ini + pri, pl ? pl.q : {}) + "</g>";
  }
  if (pl && pl.q.nacho) m += NACHO(pl.q, t, l + (s === S.escenas[0] && !pl.i ? 0.8 : 0));
  const destello = pl && t > 0.1 ? 0.55 * Math.exp(-l * 22) : 0;
  return m + (s.etiqueta ? pastilla(s.etiqueta, 540, 270, muelle(l, 0.15, 0.5), osc ? "#fff" : T, osc ? T : "#fff", 44) : "") + (destello > 0.02 ? `<rect width="1080" height="1920" fill="#fff" opacity="${destello}"/>` : "") + numero(s, t);
}
const PORTADA = {
nachos: (q) => Object.entries(ASPECTOS).filter(([k]) => k !== "joven").slice(q.de || 0, (q.de || 0) + 5).map(([k, a], i) => { const n = (q.de || 0) + i, x = [270, 810, 270, 810, 540][i], y = [0, 0, 640, 640, 1280][i], f = ["#CFE6FF", "#FFE3B8", "#D6F3E0", "#E6DBFF", "#FFD9D4"][(i + (q.de ? 2 : 0)) % 5], an = i === 4 ? 1080 : 540, po = ["explica", "senala", "encoge", "lado", "pulgar", "jarras", "explica", "pulgar", "encoge", "senala"][n]; return `<clipPath id="q${n}"><rect x="${x - an / 2}" y="${y}" width="${an}" height="640"/></clipPath><g clip-path="url(#q${n})"><rect x="${x - an / 2}" y="${y}" width="${an}" height="640" fill="${f}"/>` + rayosD(x, y + 330, 700, n, "#fff", 0.35) + g(mv(x, y + 440, 0.68), nacho(0.8 + n * 0.31, { aspecto: k, id: "q" + n, pose: po, cara: ["normal", "feliz", "flipa", "picaro", "normal", "harto", "normal", "feliz", "picaro", "flipa"][n], busto: true, voz: n % 2 ? { ab: 0.6, an: 1.05 } : null })) + r(x - an / 2, y + 556, an, 90, 0, T, 0) + txt(a.n.toUpperCase(), x + 34, y + 614, 32, "#fff") + c(x - ancho(a.n.toUpperCase(), 32) / 2 - 14, y + 602, 31, C.coral, 5, "#fff") + txt(n + 1, x - ancho(a.n.toUpperCase(), 32) / 2 - 14, y + 614, 36, "#fff") + "</g>"; }).join(""),
  libre: (q) => (DECORADOS[q.deco] ? DECORADOS[q.deco](1) : "") + E.libre(3, () => 0, 9, q),
  nacho: (q) => (DECORADOS[q.deco] ? DECORADOS[q.deco](1) : "") + E.libre(3, () => 0, 9, q) + g(mv(q.nacho.x, q.nacho.y, q.nacho.s), nacho(1.2, { ...q.nacho, voz: { ab: 0.75, an: 1 }, busto: true, ...(EN_MANO[q.nacho.coge] ? { mano: PIEZA[q.nacho.coge](1, {}), mup: EN_MANO[q.nacho.coge][1], ms: EN_MANO[q.nacho.coge][2] } : {}) })),
  asalto: () => E.asalto(0.22, () => 9, 9),
  stickerhabla: () => E.stickerhabla(1.3, () => 0, 9),
  tocar: () => E.tocar(2.1, () => 0.5, 9),
  quesitos: () => E.quesitos(2, () => 0.2, 9),
  equipos: () => E.equipos(3, (q) => q === "vota" ? 9 : 0.1, 9),
  guapas: () => E.guapas(2.95, () => 0.1, 9),
  sillon: () => E.sillon(2, (q) => q === "aun" ? 9 : 0, 3),
  puertas: () => g("translate(0 60)", E.puertas(3, () => 0.2, 3)),
  escanos: () => E.escanos(3, () => 0.1, 3),
  tardon: () => g("translate(-108 -40) scale(1.2)", E.encama(1.2, () => 0, 2)),
  esqueleto: () => g("translate(-70 -10) scale(1.13)", E.esqueleto(1.99, () => 0, 2)),
  melon: () => g("translate(0 60) scale(1)", E.melon(1, () => 0.4, 3)),
  bolsillo: () => g("translate(-240 -260) scale(1.35)", vaquero(musica(415, 560, 0.95, 5, 1)), `<circle cx="415" cy="800" r="215" fill="none" stroke="${T}" stroke-width="34"/><circle cx="415" cy="800" r="215" fill="none" stroke="${C.sol}" stroke-width="20"/>`) + mano({ x: 860, y: 1130, giro: 205, s: 1.3, esp: true, pose: "punta", manga: C.coral }),
  relojb: () => g("translate(-240 -260) scale(1.35)", vaquero(relojB(415, 610, 1, 6, 0.3))),
  futbol: () => `<rect width="1080" height="1920" fill="#D3182C"/>` + p("M620 -20 L460 1940 H1100 V-20Z", "#1846B8", 18, "#fff") + rayos(540, 760, 1500, 0.3, "#fff", 0.25) + escudo("liverpool", 262, 560, 1.22, -8) + escudo("chelsea", 818, 560, 1.22, 8) + escudo("barca", 262, 1050, 1.22, 7) + escudo("madrid", 818, 1050, 1.22, -7) + balon(540, 805, 150, 20) + gorro(540, 672, 0.8, -8),
  gorro: () => nieve(1, 40) + gallina({ x: 540, y: 1330, s: 1.36, t: 0.6, habla: 0.9, ojos: "sorpresa", izq: 150, der: 150, ceja: 1 }) + gorro(540, 500, 1.25, -8) + balon(870, 1180, 130, 20),
  avatar: () => `<rect width="1080" height="1920" fill="${C.sol}"/>` + rayos(540, 540, 1200, 0, "#fff", 0.35) + gallina({ x: 540, y: 1500, s: 1.9, t: 0.6, habla: 0.9, ojos: "normal", izq: 20, der: 20, ceja: 1 }),
  neandertal: () => `<rect width="1080" height="1920" fill="#FFD9A0"/>` + g("translate(-60 -70) scale(1.1)", E.neandertal(0.8, () => 0, 2)), // portadas: gesto grande de la gallina + dos líneas
  gallina: () => gallina({ x: 540, y: 1330, s: 1.42, t: 0.6, habla: 0.9, ojos: "sorpresa", izq: 150, der: 150, ceja: 1 }),
  decimo: () => decimo(430, 760, 1.35, -10, 0) + g(mv(430, 760, 1, -10), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 78), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 54, C.coral)) + gallina({ x: 740, y: 1360, s: 0.92, t: 0.6, habla: 0.5, izq: 120, der: 30, mira: [-0.8, -0.5] }),
  bolsa: () => bolsa(540, 1000, 1.3, 0, 1) + rayos(540, 480, 330, 0, C.sol, 0.8) + bola(540, 480, 120, C.sol, 8, "★") + bocaBolsa(540, 1000, 1.3, 0),
};
// portada con foto real: «ESTO = EL GORDO». Todo lo importante va en la franja central 3:4 (la cuadrícula de Instagram recorta el resto)
function portadaFoto(q) {
  foto({ foto: q.foto, de: q.de, a: q.de, luz: 1.08 }, 9, 1);
  const linea = (s, y, f, col, giro, max) => { const tam = Math.min(max, max * 900 / ancho(s, max)), w = ancho(s, tam); return g(mv(540, y, 1, giro), r(-w / 2 - 44, -tam * 0.9, w + 88, tam * 1.24, 46, f, 14), txt(s, 0, 0, tam, col)); };
  const [a, b] = q.texto.split("|");
  return linea(a, q.y || 1180, C[q.color] || C.sol, T, -4, 250) + linea(b, (q.y || 1180) + 330, C.coral, "#fff", 3, 250) + (q.igual === false ? "" : g(mv(540, (q.y || 1180) + 82, 1, -3), c(0, 0, 74, "#fff", 12), r(-38, -26, 76, 18, 6, T, 0), r(-38, 10, 76, 18, 6, T, 0)));
}
function portada(q) {
  if (q.foto && !q.cine) return portadaFoto(q);
  let o = ""; if (q.cine) { CINE.pintaCine(lz, q, q.l ?? 1.5, q.d ?? 3, () => q.a ?? 0.3, q.foto && IMG[q.foto][0]); o = capa(q, 3); } else o = `<rect width="1080" height="1920" fill="${C[q.fondo] || C.cielo}"/>` + rayos(540, 850, 1500, 0, "#fff", 0.45) + PORTADA[q.dibujo || "gallina"](q); if (!q.texto) return o; const L = q.texto.split("|");
  L.forEach((s, i) => { const tam = Math.min(170, 170 * 940 / ancho(s, 170)), w = ancho(s, tam); o += g(mv(540, 1520 + i * 190, 1, -2), i === L.length - 1 ? r(-w / 2 - 36, -tam * 0.86, w + 72, tam * 1.18, 40, C.coral) : "", `<g stroke="${i === L.length - 1 ? "none" : "#fff"}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${txt(s, 0, 0, tam, i === L.length - 1 ? "#fff" : T)}</g>`); });
  return o;
}
window.frame = (t) => {
  if (S.portada) { svg.innerHTML = portada(S.portada); return; }
  const i = Math.max(0, S.escenas.findLastIndex((q) => t >= q.ini)), s = S.escenas[i], TR = 0.36, pl = s.planos ? plano(s, t) : null, claro = pl ? !!pl.q.foto || !!pl.q.cine || OSCUROS.includes(pl.q.dibujo) : OSCUROS.includes(s.escena), k = i && !pl ? suave((t - s.ini) / TR) : 1; let h;
  if (k < 1) { // la escena nueva se abre como un círculo sobre la anterior
    const R = 1250 * k; h = pinta(S.escenas[i - 1], t) + `<clipPath id="tr"><circle cx="540" cy="820" r="${R}"/></clipPath><g clip-path="url(#tr)">${pinta(s, t)}</g>` + c(540, 820, R, "none", 16);
  } else h = pinta(s, t);
  svg.innerHTML = h + (S.contador ? contador(t) : "") + (S.arranque && t < TITULAR ? titular(t) : frase(t, claro && k > 0.6));
};
if (CINE) await document.fonts.load("700 80px Kanit", "เกม");
await Promise.all(["700 80px Fredoka", "600 80px Fredoka"].map((f) => document.fonts.load(f, "Aá¿¡1")));
for (const [k, u] of Object.entries(S.escudos || {})) { // viven fuera del svg que se repinta: siempre decodificados
  const m = new Image(); m.src = u; await m.decode();
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0"><image id="esc-${k}" href="${u}" x="-138" y="-138" width="276" height="276"/></svg>`);
}
await cargaFotos(); prepara(); window.LISTO = true;
