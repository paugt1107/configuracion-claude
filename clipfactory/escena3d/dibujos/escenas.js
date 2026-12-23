// Dirige los dibujos: qué pasa en cada frase y en qué palabra. SPEC.escenas = [{escena, ini, fin, etiqueta, clave, palabras:[{w,a,b}]}]
import * as D from "./piezas.js";
const { T, C, lim, mez, suave, tramo, muelle, onda, azar, g, mv, p, c, e, r, sombra, txt, miembros, pastilla, mano, gallina, bola, estrella, rayos, chispas, confeti, dado, moneda, persona, decimo, bolsa, bocaBolsa, ancho } = D;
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

const FONDO = { gancho: C.cielo, bolsa: C.crema, sacar: C.menta, gordo: C.noche, pollo: C.rosa, gente: C.cielo, dados: C.crema, moneda: C.lila, tranquilo: C.menta, enviar: C.cielo,
  cabeza: C.rosa, nombre: C.sol, seises: C.crema, tu: C.cielo, monedas17: C.lila, cumple: C.menta, vota: C.cielo,
  llora: C.lila, anios: C.menta, neandertal: "#FFD9A0", todos: C.cielo, cuentas: C.crema, quince: C.menta, comenta: C.cielo, pizarra: C.crema,
  sinfutbol: "#A9D8F5", mentira: C.sol, agenda: C.menta, partido: C.cielo, cena: "#C9B8F5", vuelve: C.cielo, mando: C.lila, triple: C.sol,
  enano: C.crema, sorpresa: C.menta, nomonedas: C.rosa, relojdentro: C.menta, crac: "#FFD9A0", cadena: C.lila, aguja: C.lila, atras: C.sol, paro: "#CFE0EE", escenario: C.noche, saca: C.menta, millon: C.cielo };
const OSCUROS = ["gordo", "escenario"]; // piden subtítulos claros
const fondoDe = (n) => FONDO[n] || C.crema;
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
  lz.save(); if (q.espejo) { lz.translate(1080, 0); lz.scale(-1, 1); } lz.filter = `saturate(1.25) contrast(1.06) brightness(${q.luz || 1.04})`; lz.drawImage(m, x, y, W, H); lz.restore();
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
function pinta(s, t) {
  const pl = s.planos ? plano(s, t) : null, nom = pl ? pl.q.dibujo : s.escena, ini = pl ? pl.ini : s.ini, fin = pl ? pl.fin : s.fin, l = t - ini, osc = OSCUROS.includes(nom), f = fondoDe(nom);
  S0 = ini; let m = "";
  if (pl && pl.q.foto) { foto(pl.q, l, fin - ini); m = capa(pl.q, l); }
  else {
    for (let i = 0; i < 15; i++) { const x = azar(i + 31) * 1080 + onda(t, 0.12, i) * 40, y = (azar(i + 77) * 1920 + t * 16) % 2000 - 40; m += `<circle cx="${x}" cy="${y}" r="${14 + azar(i) * 46}" fill="#fff" opacity="${osc ? 0.05 : 0.3}"/>`; }
    const z = pl ? 1 + 0.06 * Math.exp(-l * 13) : 1;
    m = `<rect width="1080" height="1920" fill="${f}"/>` + m + `<g transform="translate(540 850) scale(${z}) translate(-540 -850)">` + E[nom](l, cuando({ ...s, ini, fin }), fin - ini, pl ? pl.q : {}) + "</g>";
  }
  const destello = pl && t > 0.1 ? 0.55 * Math.exp(-l * 22) : 0;
  return m + (s.etiqueta ? pastilla(s.etiqueta, 540, 270, muelle(l, 0.15, 0.5), osc ? "#fff" : T, osc ? T : "#fff", 44) : "") + (destello > 0.02 ? `<rect width="1080" height="1920" fill="#fff" opacity="${destello}"/>` : "") + numero(s, t);
}
const PORTADA = {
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
  if (q.foto) return portadaFoto(q);
  let o = `<rect width="1080" height="1920" fill="${C[q.fondo] || C.cielo}"/>` + rayos(540, 850, 1500, 0, "#fff", 0.45) + PORTADA[q.dibujo || "gallina"](); if (!q.texto) return o; const L = q.texto.split("|");
  L.forEach((s, i) => { const tam = Math.min(170, 170 * 940 / ancho(s, 170)), w = ancho(s, tam); o += g(mv(540, 1520 + i * 190, 1, -2), i === L.length - 1 ? r(-w / 2 - 36, -tam * 0.86, w + 72, tam * 1.18, 40, C.coral) : "", `<g stroke="${i === L.length - 1 ? "none" : "#fff"}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${txt(s, 0, 0, tam, i === L.length - 1 ? "#fff" : T)}</g>`); });
  return o;
}
window.frame = (t) => {
  if (S.portada) { svg.innerHTML = portada(S.portada); return; }
  const i = Math.max(0, S.escenas.findLastIndex((q) => t >= q.ini)), s = S.escenas[i], TR = 0.36, pl = s.planos ? plano(s, t) : null, claro = pl ? !!pl.q.foto || OSCUROS.includes(pl.q.dibujo) : OSCUROS.includes(s.escena), k = i && !pl ? suave((t - s.ini) / TR) : 1; let h;
  if (k < 1) { // la escena nueva se abre como un círculo sobre la anterior
    const R = 1250 * k; h = pinta(S.escenas[i - 1], t) + `<clipPath id="tr"><circle cx="540" cy="820" r="${R}"/></clipPath><g clip-path="url(#tr)">${pinta(s, t)}</g>` + c(540, 820, R, "none", 16);
  } else h = pinta(s, t);
  svg.innerHTML = h + frase(t, claro && k > 0.6);
};
await Promise.all(["700 80px Fredoka", "600 80px Fredoka"].map((f) => document.fonts.load(f, "Aá¿¡1")));
for (const [k, u] of Object.entries(S.escudos || {})) { // viven fuera del svg que se repinta: siempre decodificados
  const m = new Image(); m.src = u; await m.decode();
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0"><image id="esc-${k}" href="${u}" x="-138" y="-138" width="276" height="276"/></svg>`);
}
await cargaFotos(); prepara(); window.LISTO = true;
