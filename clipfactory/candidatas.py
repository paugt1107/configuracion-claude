"""TOMMY · Candidatas: reúne muchas fotos y vídeos REALES con licencia libre por consulta, en miniatura, para elegir VIÉNDOLAS.

Uso (en GitHub Actions, workflow candidatas.yml; el resultado va a la rama `candidatas`, no a main):
  python3 -m clipfactory.candidatas buscar "bombo loteria; cat:Spanish Christmas Lottery; video:lottery" --salida cand
  python3 -m clipfactory.candidatas bajar canal-youtube/guiones/S008.fuentes.json   # las elegidas, a buen tamaño, a media/reales
Prefijos: cat: = categoría de Commons · video: = solo vídeos de Commons · sin prefijo = fotos de Commons y Openverse.
"""

from __future__ import annotations

import argparse
import json
import re
import urllib.parse
from pathlib import Path

from . import rutas
from .libres import OK_LICENSES, _abrir, _get, slug

REALES = rutas.MEDIA / "reales"


def _credito(p: dict, ii: dict) -> tuple[str, str]:
    meta = ii.get("extmetadata", {})
    lic = meta.get("LicenseShortName", {}).get("value", "")
    autor = " ".join(re.sub(r"<[^>]+>", " ", meta.get("Artist", {}).get("value", "desconocido")).split())[:80]
    return lic, f"{p.get('title', '').replace('File:', '')} — {autor} — {lic} — {ii.get('descriptionurl', '')}"


def commons(consulta: str, n: int = 24, ancho: int = 500) -> list[dict]:
    q = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": ancho}
    if consulta.startswith("cat:"):
        q |= {"generator": "categorymembers", "gcmtitle": "Category:" + consulta[4:].strip(), "gcmtype": "file", "gcmlimit": n}
    else:
        tipo, texto = ("video", consulta[6:]) if consulta.startswith("video:") else ("bitmap", consulta)
        q |= {"generator": "search", "gsrsearch": f"filetype:{tipo} {texto.strip()}", "gsrnamespace": 6, "gsrlimit": n}
    import time

    for espera in (20, 45, 90, 0):  # Commons a veces contesta «ratelimited» con HTTP 200: sin esto parecía «0 resultados»
        r = _get(q)
        if "error" not in r:
            break
        print(f"[candidatas] {consulta}: {r['error'].get('code')} (espero {espera} s)")
        time.sleep(espera)
    pages = sorted((r.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    print(f"[candidatas] {consulta}: {len(pages)} en Commons")
    out = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        lic, cred = _credito(p, ii)
        if OK_LICENSES.match(lic) and ii.get("thumburl") and min(ii.get("width", 0), ii.get("height", 0)) >= 480:
            out.append({"mini": ii["thumburl"], "url": ii["url"], "titulo": p["title"], "credito": cred, "w": ii["width"], "h": ii["height"], "mime": ii.get("mime", "")})
    return out


def openverse(consulta: str, n: int = 12) -> list[dict]:
    q = urllib.parse.urlencode({"q": consulta, "license_type": "commercial,modification", "page_size": n, "mature": "false"})
    out = []
    for r in json.loads(_abrir("https://api.openverse.org/v1/images/?" + q, timeout=30, reintentos=2)).get("results", []):
        if min(r.get("width") or 0, r.get("height") or 0) < 600:
            continue
        nombre = r.get("license", "").lower()
        lic = {"cc0": "CC0", "pdm": "Dominio público"}.get(nombre, f"CC {nombre.upper()} {r.get('license_version', '')}")
        cred = f"{r.get('title', '')} — {r.get('creator', 'desconocido')} — {lic} — {r.get('foreign_landing_url', '')}"
        out.append({"mini": r.get("thumbnail") or r["url"], "url": r["url"], "titulo": r.get("title", ""), "credito": cred, "w": r["width"], "h": r["height"], "mime": "image/jpeg"})
    return out


def _montaje(items: list[dict], carpeta: Path, dst: Path) -> None:
    from PIL import Image, ImageDraw

    cols, lado = 6, 300
    im = Image.new("RGB", (cols * lado, ((len(items) - 1) // cols + 1) * lado), "#111")
    d = ImageDraw.Draw(im)
    for k, it in enumerate(items):
        with Image.open(carpeta / it["archivo"]) as f:
            f = f.convert("RGB")
            f.thumbnail((lado - 6, lado - 26))
            im.paste(f, ((k % cols) * lado + 3, (k // cols) * lado + 22))
        d.text(((k % cols) * lado + 4, (k // cols) * lado + 4), f"{it['id']} {it['w']}x{it['h']} {'VIDEO' if 'video' in it['mime'] else ''}", fill="#ffd25a")
    im.save(dst, quality=82)


def buscar(consultas: list[str], salida: Path) -> None:
    salida.mkdir(parents=True, exist_ok=True)
    indice, vistas = {}, set()
    for c in consultas:
        items = []
        for fuente in (commons,) if c.startswith(("cat:", "video:")) else (commons, openverse):
            try:
                items += fuente(c)
            except Exception as e:
                print(f"[candidatas] {c} ({fuente.__name__}): {e}")
        buenos, base = [], slug(c)[:40]
        for it in items:
            if it["url"] in vistas:
                continue
            vistas.add(it["url"])
            it |= {"id": f"{base}-{len(buenos) + 1}", "archivo": f"{base}-{len(buenos) + 1}.jpg"}
            try:
                (salida / it["archivo"]).write_bytes(_abrir(it["mini"], reintentos=3))
                from PIL import Image

                with Image.open(salida / it["archivo"]) as im:
                    im.verify()
            except Exception as e:
                print(f"[candidatas] sin miniatura {it['titulo']}: {e}")
                (salida / it["archivo"]).unlink(missing_ok=True)
                continue
            buenos.append(it)
            indice[it["id"]] = it
        if buenos:
            _montaje(buenos, salida, salida / f"_{base}.jpg")
        print(f"[candidatas] {c}: {len(buenos)}")
        (salida / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding="utf-8")


def ligera(url: str, w: int) -> str:
    """Commons limita los originales pero no sus miniaturas estándar: pide 1920/1280/960 px según el tamaño real."""
    url = url.split("?")[0]
    m = re.match(r"(https://upload\.wikimedia\.org/wikipedia/commons)/(\w/\w\w)/([^/]+\.jpe?g)$", url, re.I)
    anchos = [a for a in (1920, 1280, 960) if a < w]
    return f"{m[1]}/thumb/{m[2]}/{m[3]}/{anchos[0]}px-{m[3]}" if m and anchos else url


def bajar(lista: Path) -> None:
    """lista = {nombre: {url, credito, mime, desde?, dura?}} → media/reales/<nombre>.jpg|.mp4 + creditos.json"""
    import subprocess
    import tempfile

    from PIL import Image

    REALES.mkdir(parents=True, exist_ok=True)
    fc = REALES / "creditos.json"
    cred = json.loads(fc.read_text(encoding="utf-8")) if fc.exists() else {}
    for nombre, it in json.loads(lista.read_text(encoding="utf-8")).items():
        video = "video" in it.get("mime", "") or it["url"].endswith((".webm", ".ogv"))
        dst = REALES / f"{nombre}{'.mp4' if video else '.jpg'}"
        if not dst.exists():
            try:
                with tempfile.TemporaryDirectory() as tmp:
                    t = Path(tmp) / "f"
                    t.write_bytes(_abrir(it["url"] if video else ligera(it["url"], int(it.get("w", 0))), timeout=300))
                    if video:  # solo el trozo elegido, sin sonido
                        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(it.get("desde", 0)), "-t", str(it.get("dura", 8)), "-i", str(t),
                                        "-an", "-vf", "scale=-2:'min(1920,ih)',fps=30", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", str(dst)], check=True)  # fmt: skip
                    else:
                        with Image.open(t) as im:
                            im = im.convert("RGB")
                            im.thumbnail((3200, 3200))
                            im.save(dst, quality=88)
            except Exception as e:
                print(f"[candidatas] FALLO {nombre}: {e}")
                continue
        cred[dst.name] = it["credito"]
        print(f"[candidatas] {dst.name}")
    fc.write_text(json.dumps(cred, ensure_ascii=False, indent=1), encoding="utf-8")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="clipfactory.candidatas")
    ap.add_argument("accion", choices=["buscar", "bajar"])
    ap.add_argument("que")
    ap.add_argument("--salida", default="cand")
    a = ap.parse_args(argv)
    if a.accion == "buscar":
        buscar([c.strip() for c in a.que.split(";") if c.strip()], Path(a.salida))
    else:
        for f in a.que.split(";"):
            bajar(Path(f.strip()))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
