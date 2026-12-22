// Dirige los dibujos: qué pasa en cada frase y en qué palabra. SPEC.escenas = [{escena, ini, fin, etiqueta, clave, palabras:[{w,a,b}]}]
import * as D from "./piezas.js";
const { T, C, lim, mez, suave, tramo, muelle, onda, azar, g, mv, p, c, e, r, sombra, txt, pastilla, mano, gallina, bola, estrella, rayos, chispas, confeti, dado, moneda, persona, decimo, bolsa, bocaBolsa, ancho } = D;
const S = window.SPEC, svg = document.getElementById("s");
const limpio = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const todas = S.escenas.flatMap((x) => x.palabras);
const habla = (t) => { const w = todas.find((q) => t >= q.a && t <= q.b); return w ? 0.25 + 0.75 * Math.abs(Math.sin((t - w.a) * 15 + 0.6)) : 0; };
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
      D6 += sombra(X + 10, Y + 122, 120 * k) + dado(mez(540, X, k), mez(1450, Y, k) - Math.sin(k * Math.PI) * 420 - reb + fin, 190, (1 - k) * -640, k < 1 ? 1 + Math.floor(t * 20 + i) % 6 : 6, pl) + (k >= 1 ? chispas(X, Y, t, a, 8, 170) : ""); });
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

const FONDO = { gancho: C.cielo, bolsa: C.crema, sacar: C.menta, gordo: C.noche, pollo: C.rosa, gente: C.cielo, dados: C.crema, moneda: C.lila, tranquilo: C.menta, enviar: C.cielo };
const fondoDe = (n) => FONDO[n] || C.crema;
let S0 = 0; // segundo en que empieza la escena que se está pintando

// ---------- frase grande de abajo: palabra a palabra, con lo importante en una pastilla
const TAM = 80, ANCHO = 900, trozos = [];
function prepara() {
  for (const s of S.escenas) {
    let act = [], largo = 0; const cierra = () => { if (act.length) trozos.push({ s, pal: act }); act = []; largo = 0; };
    s.palabras.forEach((q, i) => { act.push(q); largo += q.w.length + 1; const resto = s.palabras.length - i - 1; if (/[?!:.]$/.test(q.w) || (/,$/.test(q.w) && largo > 12) || (largo > 26 && resto > 2)) cierra(); }); cierra();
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
    li.forEach((q) => { const k = muelle(t, q.a - 0.06, 0.32); if (k > 0) o += g(mv(x + q.an / 2, y, mez(0.6, 1, k)), q.k ? `<rect x="${-q.an / 2}" y="-74" width="${q.an}" height="98" rx="26" fill="${oscuro ? C.sol : T}"/>` : "", (q.k ? "" : `<g stroke="${oscuro ? C.noche : "#fff"}" stroke-width="16" stroke-linejoin="round">${txt(q.w, 0, 0, TAM)}</g>`) + txt(q.w, 0, 0, TAM, q.k ? (oscuro ? T : "#fff") : oscuro ? "#fff" : T)); x += q.an + esp; });
  });
  return o;
}
function pinta(s, t) {
  S0 = s.ini; const l = t - s.ini, osc = s.escena === "gordo", f = fondoDe(s.escena); let m = "";
  for (let i = 0; i < 15; i++) { const x = azar(i + 31) * 1080 + onda(t, 0.12, i) * 40, y = (azar(i + 77) * 1920 + t * 16) % 2000 - 40; m += `<circle cx="${x}" cy="${y}" r="${14 + azar(i) * 46}" fill="#fff" opacity="${osc ? 0.05 : 0.3}"/>`; }
  return `<rect width="1080" height="1920" fill="${f}"/>` + m + E[s.escena](l, cuando(s), s.fin - s.ini) + (s.etiqueta ? pastilla(s.etiqueta, 540, 270, muelle(l, 0.15, 0.5), osc ? "#fff" : T, osc ? T : "#fff", 44) : "");
}
const PORTADA = { // portadas: gesto grande de la gallina + dos líneas
  gallina: () => gallina({ x: 540, y: 1330, s: 1.42, t: 0.6, habla: 0.9, ojos: "sorpresa", izq: 150, der: 150, ceja: 1 }),
  decimo: () => decimo(430, 760, 1.35, -10, 0) + g(mv(430, 760, 1, -10), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 78), p("M-150 -150 L150 150 M150 -150 L-150 150", "none", 54, C.coral)) + gallina({ x: 740, y: 1360, s: 0.92, t: 0.6, habla: 0.5, izq: 120, der: 30, mira: [-0.8, -0.5] }),
  bolsa: () => bolsa(540, 1000, 1.3, 0, 1) + rayos(540, 480, 330, 0, C.sol, 0.8) + bola(540, 480, 120, C.sol, 8, "★") + bocaBolsa(540, 1000, 1.3, 0),
};
function portada(q) {
  let o = `<rect width="1080" height="1920" fill="${C[q.fondo] || C.cielo}"/>` + rayos(540, 850, 1500, 0, "#fff", 0.45) + PORTADA[q.dibujo || "gallina"](); const L = q.texto.split("|");
  L.forEach((s, i) => { const tam = Math.min(170, 170 * 940 / ancho(s, 170)), w = ancho(s, tam); o += g(mv(540, 1520 + i * 190, 1, -2), i === L.length - 1 ? r(-w / 2 - 36, -tam * 0.86, w + 72, tam * 1.18, 40, C.coral) : "", `<g stroke="${i === L.length - 1 ? "none" : "#fff"}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${txt(s, 0, 0, tam, i === L.length - 1 ? "#fff" : T)}</g>`); });
  return o;
}
window.frame = (t) => {
  if (S.portada) { svg.innerHTML = portada(S.portada); return; }
  const i = Math.max(0, S.escenas.findLastIndex((q) => t >= q.ini)), s = S.escenas[i], TR = 0.36, k = i ? suave((t - s.ini) / TR) : 1; let h;
  if (k < 1) { // la escena nueva se abre como un círculo sobre la anterior
    const R = 1250 * k; h = pinta(S.escenas[i - 1], t) + `<clipPath id="tr"><circle cx="540" cy="820" r="${R}"/></clipPath><g clip-path="url(#tr)">${pinta(s, t)}</g>` + c(540, 820, R, "none", 16);
  } else h = pinta(s, t);
  svg.innerHTML = h + frase(t, s.escena === "gordo" && k > 0.6);
};
await Promise.all(["700 80px Fredoka", "600 80px Fredoka"].map((f) => document.fonts.load(f, "Aá¿¡1")));
prepara(); window.LISTO = true;
