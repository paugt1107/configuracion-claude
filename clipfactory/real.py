"""FERNANDA · Montaje REAL: fotos y vídeos de verdad a pantalla completa, con varios planos por frase y cortes limpios.

Tarjeta del guion:
  {kind: real, planos: [...], rotulo: {texto, sub, t}}
Cada plano: {foto: nombre|ruta  o  video: nombre|ruta, de: [x, y, zoom], a: [x, y, zoom], peso: 1, espejo: false}
  x, y = punto de la foto (0-1) que queda en el centro · zoom 1 = la foto cubre justo la pantalla · peso = duración relativa
  punto: {x, y, r, t}         oscurece todo menos un círculo de la foto (señalar a UNA persona, UN número…)
  monedas: {foto, n, x, y, r} n monedas reales recortadas de una foto que van cayendo encima del plano
Los nombres sin ruta se buscan en media/reales/ (créditos en media/reales/creditos.json).
Todo depende solo del tiempo: mismo guion → mismo vídeo.
"""

from __future__ import annotations

import json
import math
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from . import media, rutas

W, H, FPS = 1080, 1920, 30
REALES = rutas.MEDIA / "reales"
FUENTE = Path(__file__).parent / "escena3d" / "vendor" / "Inter-Black.otf"
AMARILLO = (255, 208, 64)


def ruta(nombre: str, ext: str = ".jpg") -> Path:
    p = Path(nombre)
    return p if p.exists() else REALES / f"{nombre}{ext}"


def creditos(sc: dict) -> list[str]:
    f = REALES / "creditos.json"
    tabla = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    nombres = []
    for p in sc.get("planos") or []:
        if p.get("dibujo") or not (p.get("foto") or p.get("video")):
            continue
        nombres += [ruta(p["video"], ".mp4").name] if p.get("video") else [ruta(p["foto"]).name]
        if p.get("monedas"):
            nombres.append(ruta(p["monedas"]["foto"]).name)
    return [tabla[n] for n in dict.fromkeys(nombres) if n in tabla]


def _suave(x: float) -> float:
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def _rebote(x: float) -> float:
    x = min(1.0, max(0.0, x))
    return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2


@lru_cache(maxsize=1)
def _vineta() -> np.ndarray:
    """Viñeta suave + sombra donde van los subtítulos, para que se lean sobre cualquier foto."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.hypot((x / W - 0.5) * 1.0, (y / H - 0.5) * 1.15)
    v = 1 - 0.42 * np.clip((r - 0.32) / 0.45, 0, 1) ** 1.6
    sub = np.exp(-(((y / H - 0.68) / 0.12) ** 2))
    return (v * (1 - 0.30 * sub))[..., None]


@lru_cache(maxsize=1)
def _curva() -> np.ndarray:
    """Contraste de cine: negros algo más hondos, luces protegidas, un punto cálido."""
    x = np.linspace(0, 1, 256)
    s = 0.72 * x + 0.28 * (x * x * (3 - 2 * x))
    return np.stack([np.clip(s * 1.03, 0, 1), s, np.clip(s * 0.96 + 0.008, 0, 1)], axis=1).astype(np.float32) * 255


def _color(img: Image.Image, luz: float = 1.0) -> np.ndarray:
    a = np.asarray(img)
    c = _curva()
    out = np.stack([c[:, k][a[..., k]] for k in range(3)], axis=-1)
    return out * _vineta() * luz


@lru_cache(maxsize=1)
def _grano() -> list[np.ndarray]:
    rng = np.random.default_rng(7)
    return [np.repeat(np.repeat(rng.normal(0, 1.8, (H // 2, W // 2, 1)), 2, 0), 2, 1).astype(np.float32) for _ in range(5)]


class _Foto:
    def __init__(self, p: Path, espejo: bool, zmax: float):
        im = Image.open(p).convert("RGB")
        if espejo:
            im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        cubre = max(W / im.width, H / im.height)
        e = min(1.0, cubre * zmax)  # reduce antes con buen filtro: sin parpadeos en el detalle fino
        if e < 0.98:
            im = im.resize((round(im.width * e), round(im.height * e)), Image.Resampling.LANCZOS)
        self.im, self.cubre = im, max(W / im.width, H / im.height)

    def vista(self, x: float, y: float, z: float, giro: float = 0.0) -> tuple:
        """Coeficientes afines pantalla → foto, sin dejar ver nunca el borde."""
        s = self.cubre * max(z, 1.0 + abs(giro) * 1.9 + 0.004)
        mx, my = W / 2 / s + abs(giro) * H / 2 / s, H / 2 / s + abs(giro) * W / 2 / s
        cx = min(max(x * self.im.width, mx), self.im.width - mx) if 2 * mx < self.im.width else self.im.width / 2
        cy = min(max(y * self.im.height, my), self.im.height - my) if 2 * my < self.im.height else self.im.height / 2
        c, n = math.cos(giro) / s, math.sin(giro) / s
        return (c, -n, cx - c * W / 2 + n * H / 2, n, c, cy - n * W / 2 - c * H / 2)

    def cuadro(self, m: tuple) -> Image.Image:
        return self.im.transform((W, H), Image.Transform.AFFINE, m, Image.Resampling.BICUBIC)


def _a_pantalla(m: tuple, x: float, y: float) -> tuple[float, float]:
    a, b, c, d, e, f = m
    det = a * e - b * d
    return (e * (x - c) - b * (y - f)) / det, (-d * (x - c) + a * (y - f)) / det


def _pulso(t: float, fase: float) -> tuple[float, float, float]:
    """Cámara en mano: deriva mínima e irregular (px, px, rad)."""
    return (
        3.2 * math.sin(t * 1.7 + fase) + 1.6 * math.sin(t * 3.9 + fase * 2),
        2.8 * math.sin(t * 1.3 + fase * 3) + 1.4 * math.sin(t * 4.3 + fase),
        0.0022 * math.sin(t * 1.1 + fase),
    )


def _moneda(cfg: dict, d: int) -> Image.Image:
    """Recorta en círculo una moneda de una foto real (x, y, r en fracción del ANCHO de la foto)."""
    im = Image.open(ruta(cfg["foto"])).convert("RGB")
    x, y, r = cfg.get("x", 0.5) * im.width, cfg.get("y", 0.5) * im.height, cfg.get("r", 0.45) * im.width
    im = im.crop((round(x - r), round(y - r), round(x + r), round(y + r))).resize((d * 2, d * 2), Image.Resampling.LANCZOS)
    m = Image.new("L", (d * 2, d * 2), 0)
    ImageDraw.Draw(m).ellipse((4, 4, d * 2 - 5, d * 2 - 5), fill=255)
    im.putalpha(m)
    return im.resize((d, d), Image.Resampling.LANCZOS)


def _poner_monedas(base: Image.Image, mon: Image.Image, n: int, t: float, dur: float) -> None:
    cols, d = 4, mon.width
    filas, paso = math.ceil(n / cols), d + 26
    y0 = 270
    for i in range(n):
        t0 = 0.15 + i * (dur * 0.72 / n)
        k = (t - t0) / 0.34
        if k <= 0:
            continue
        f, c = divmod(i, cols)
        en_fila = cols if f < filas - 1 else n - cols * (filas - 1)
        x = W / 2 + (c - (en_fila - 1) / 2) * paso
        y = y0 + d / 2 + f * paso
        k = min(1.0, k)
        alto = math.sin(k * math.pi) * 170 if k < 1 else 0.0
        gira = abs(math.cos(k * math.pi * 3)) if k < 1 else 1.0
        tam = 1 + 0.28 * (alto / 170)
        w, h = max(6, round(d * tam)), max(6, round(d * tam * gira))
        sombra = Image.new("RGBA", (d + 80, d + 80), (0, 0, 0, 0))
        ImageDraw.Draw(sombra).ellipse((40, 40, 40 + d, 40 + d), fill=(0, 0, 0, round(150 - 90 * alto / 170)))
        sombra = sombra.filter(ImageFilter.GaussianBlur(9 + alto / 10))
        base.paste(sombra, (round(x - d / 2 - 40 + 8), round(y - d / 2 - 40 + 12)), sombra)
        m = mon.rotate((i * 47) % 24 - 12, Image.Resampling.BICUBIC).resize((w, h), Image.Resampling.LANCZOS)
        base.paste(m, (round(x - w / 2), round(y - h / 2 - alto)), m)


def _fuente(texto: str, tam: int, maxw: int) -> ImageFont.FreeTypeFont:
    while tam > 40 and ImageFont.truetype(str(FUENTE), tam).getlength(texto) > maxw:
        tam -= 4
    return ImageFont.truetype(str(FUENTE), tam)


def _rotulo(r: dict) -> Image.Image:
    """Rótulo de edición: letra gruesa con sombra blanda, sin cajas ni iconos."""
    im = Image.new("RGBA", (W, 420), (0, 0, 0, 0))
    capa = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    f1 = _fuente(r["texto"], int(r.get("tam", 128)), 920)
    d.text((W / 2, 150), r["texto"], font=f1, fill=(*AMARILLO, 255), anchor="mm")
    if r.get("sub"):
        d.text((W / 2, 150 + f1.size * 0.5 + 52), r["sub"], font=_fuente(r["sub"], 54, 900), fill=(255, 255, 255, 255), anchor="mm")
    a = capa.getchannel("A").filter(ImageFilter.MaxFilter(5))
    for radio, fuerza in ((26, 1.6), (7, 1.0)):
        s = a.filter(ImageFilter.GaussianBlur(radio)).point(lambda v, q=fuerza: min(255, int(v * q)))
        im.paste((0, 0, 0, 255), (0, 0), s)
    im.alpha_composite(capa)
    return im


def _leer_video(p: Path, n: int):
    """Fotogramas RGB 9:16 (recorte según el plano se hace después sobre el cuadro completo)."""
    q = subprocess.run([media.require("ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(p)],
                       capture_output=True, text=True, check=True).stdout.strip().split("x")  # fmt: skip
    w, h = int(q[0]), int(q[1])
    pr = subprocess.Popen([media.require("ffmpeg"), "-loglevel", "error", "-stream_loop", "-1", "-i", str(p), "-r", str(FPS), "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                          stdout=subprocess.PIPE)  # fmt: skip
    ult = None
    try:
        for _ in range(n):
            b = pr.stdout.read(w * h * 3)
            if len(b) == w * h * 3:
                ult = Image.frombytes("RGB", (w, h), b)
            yield ult
    finally:
        pr.stdout.close()
        pr.wait()


def cuadros(sc: dict, dur: float):
    """Genera los fotogramas (H, W, 3) uint8 de la tarjeta."""
    planos = sc["planos"]
    total = max(1, round(dur * FPS))
    pesos = [float(p.get("peso", 1)) for p in planos]
    cortes = [round(total * sum(pesos[:i]) / sum(pesos)) for i in range(len(planos))] + [total]
    rot = _rotulo(sc["rotulo"]) if sc.get("rotulo") else None
    rt = float((sc.get("rotulo") or {}).get("t", 0.3))
    ry = int((sc.get("rotulo") or {}).get("y", 250))
    grano = _grano()
    for i, p in enumerate(planos):
        n = cortes[i + 1] - cortes[i]
        d = n / FPS
        de = list(p.get("de") or [0.5, 0.5, 1.03])
        a = list(p.get("a") or [de[0], de[1], de[2] * 1.07])
        zmax = max(de[2], a[2]) * 1.06
        vid = _leer_video(ruta(p["video"], ".mp4"), n) if p.get("video") else None
        foto = None if vid else _Foto(ruta(p["foto"]), bool(p.get("espejo")), zmax)
        mon = _moneda(p["monedas"], 205) if p.get("monedas") else None
        fase = 1.7 * i + len(str(p.get("foto") or p.get("video")))
        for k in range(n):
            t = k / FPS
            if vid:
                fr = next(vid)
                foto = foto or _Foto.__new__(_Foto)
                foto.im, foto.cubre = fr, max(W / fr.width, H / fr.height)
            u = t / d
            u = 0.6 * u + 0.4 * _suave(u)
            entra = 0.035 * (1 - _suave(t / 0.22)) if (i or cortes[i]) else 0.0  # el corte «asienta» un poco
            x, y, z = (de[j] + (a[j] - de[j]) * u for j in range(3))
            px, py, giro = (0.0, 0.0, 0.0) if vid else _pulso(t, fase)
            z *= 1 + entra
            m = foto.vista(x + px / (foto.im.width * foto.cubre * z), y + py / (foto.im.height * foto.cubre * z), z, giro)
            im = foto.cuadro(m)
            luz = float(p.get("luz", 1))
            if mon:  # la luz baja solo en el fondo: las monedas brillan
                im, luz = im.point(lambda v, q=luz: int(v * q)), 1.0
                _poner_monedas(im, mon, int(p["monedas"].get("n", 17)), t, d)
            arr = _color(im, luz)
            if p.get("punto"):
                q = p["punto"]
                kk = _suave((t - float(q.get("t", 0.3))) / 0.5)
                sx, sy = _a_pantalla(m, q["x"] * foto.im.width, q["y"] * foto.im.height)
                r = float(q.get("r", 0.03)) * foto.im.width * foto.cubre * z
                yy, xx = np.ogrid[0:H, 0:W]
                dist = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2).astype(np.float32)
                dentro = np.clip((r + 4 - dist) / 8, 0, 1)[..., None]
                arr = arr * (1 - 0.72 * kk * (1 - dentro))
                aro = np.clip(1 - np.abs(dist - r - 5) / 5, 0, 1)[..., None] * kk
                arr = arr * (1 - aro) + np.array(AMARILLO, dtype=np.float32) * aro
            arr = np.clip(arr + grano[(cortes[i] + k) % len(grano)], 0, 255).astype(np.uint8)
            tg = (cortes[i] + k) / FPS
            if rot is not None and tg >= rt:
                kk = (tg - rt) / 0.28
                e = max(0.02, _rebote(kk))
                r2 = rot if kk >= 1 else rot.resize((max(2, round(W * e)), max(2, round(420 * e))), Image.Resampling.BILINEAR)
                f = Image.fromarray(arr)
                f.paste(r2, (round((W - r2.width) / 2), round(ry + (420 - r2.height) / 2)), r2)
                arr = np.asarray(f)
            yield arr


def clip(sc: dict, dur: float, out: str | Path) -> Path:
    pr = subprocess.Popen(
        [media.require("ffmpeg"), "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-vf", "format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-r", str(FPS), str(out)],
        stdin=subprocess.PIPE,
    )  # fmt: skip
    for arr in cuadros(sc, dur):
        pr.stdin.write(arr.tobytes())
    pr.stdin.close()
    if pr.wait():
        raise RuntimeError("ffmpeg no pudo escribir el plano real")
    return Path(out)


def portada(sc: dict, texto: str, sub: str, out: Path) -> Path:
    """Portada con foto real: primer cuadro del plano + titular grande."""
    arr = next(iter(cuadros({"planos": sc["planos"][:1]}, 0.1)))
    im = Image.fromarray(arr)
    r = _rotulo({"texto": texto, "sub": sub, "tam": 190})
    im.paste(r, (0, int(sc.get("y", 700))), r)
    im.save(out, optimize=True)
    return out
