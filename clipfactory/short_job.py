"""Producción completa de un Short desde un guion YAML (canal-youtube/guiones/<ID>.yaml):
voz IA frase a frase → escenas sincronizadas → efectos + música → vídeo 1080x1920 → 3 portadas → publicacion.md.
Todo queda en entregas/<ID>/. Ver canal-youtube/guiones/PLANTILLA.yaml.
"""

from __future__ import annotations

import re
import subprocess
from pathlib import Path

import yaml

from . import calidad, hookscore_es, media, misterio, motion, musica, numeros, rutas, sfx, thumbs, visuales, voice

TAGS_BASE = ["#gta6", "#gtavi", "#gta6espanol", "#sabiasque", "#shorts"]


def _foto_libre(consulta: str, usadas: set):
    """Mejor foto libre para la consulta (Commons, y Openverse si falla). None si no hay ninguna nueva."""
    from . import libres

    try:
        r = libres.buscar(consulta)
        if not r:
            for p, cred, *_ in libres.openverse(consulta, 3, libres.CARPETA):
                r = (p, cred)
                break
    except Exception:
        r = None
    if r and r[1] not in usadas:  # misma foto con otro nombre de archivo = mismo crédito
        usadas.add(r[1])
        return r
    return None


def credito_imagen(path: str | Path) -> str | None:
    """Crédito (autor, licencia y enlace) de una imagen libre ya descargada: media/libres o el banco."""
    import json

    from . import libres

    p = Path(path)
    cred = libres.creditos().get(p.name)
    if cred and p.parent.resolve() == libres.CARPETA.resolve():
        return cred
    try:
        from . import banco

        rel = str(p.resolve().relative_to(banco.BANCO.resolve()))
    except (ValueError, OSError):
        return cred
    for idx in banco.BANCO.glob("indice-*.json"):
        for v in json.loads(idx.read_text(encoding="utf-8")).values():
            if v.get("archivo") == rel or v.get("dibujo") == rel:
                return v.get("credito")
    return cred


def _imagen_mundo(f: dict, usadas: set, creditos: list) -> dict | None:
    """Resuelve la imagen de una foto del mundo (archivo local, o foto libre por consulta) y apunta su crédito."""
    f = dict(f)
    if not (f.get("imagen") and Path(f["imagen"]).exists()):
        f.pop("imagen", None)
        for q in [f["libre"]] if isinstance(f.get("libre"), str) else f.get("libre") or []:
            r = _foto_libre(q, usadas)
            if r:
                f["imagen"] = str(r[0])
                creditos.append(r[1])
                break
        else:
            return None
        return f
    cred = credito_imagen(f["imagen"])
    if cred and cred not in usadas:
        usadas.add(cred)
        creditos.append(cred)
    return f


def unir_mundo(scenes: list[dict], mundo: dict | None, usadas: set, creditos: list) -> list[dict]:
    """Las escenas seguidas de tipo 'mundo' se funden en UN clip 3D continuo: cada una es una parada del viaje
    (hitos = segundo en que empieza cada frase). Así no hay cortes: la cámara viaja por una sola maqueta."""
    mundo = mundo or {}
    out: list[dict] = []
    for sc in scenes:
        if sc.get("tipo") != "mundo":
            out.append(sc)
            continue
        parada = {k: v for k, v in sc.items() if k not in ("kind", "tipo", "dur")}
        if out and out[-1].get("tipo") == "mundo":
            m = out[-1]
            m["hitos"].append(round(m["dur"], 3))
            m["paradas"].append(parada)
            m["dur"] = round(m["dur"] + sc["dur"], 3)
            continue
        fotos = {k: r for k, f in (mundo.get("fotos") or {}).items() if (r := _imagen_mundo(f, usadas, creditos))}
        galeria = [r for g in mundo.get("galeria") or [] if (r := _imagen_mundo(g, usadas, creditos))]
        out.append({"kind": "3d", "tipo": "mundo", "paradas": [parada], "hitos": [0.0], "dur": sc["dur"], "fotos": fotos, "galeria": galeria})
    return out


def unir_dibujos(scenes: list[dict], words: list[dict], starts: list[float], end: float) -> list[dict]:
    """Todas las tarjetas 'dibujo' forman UNA animación continua, con los gestos y la frase clavados a cada palabra de la voz."""
    pals = []
    for w in words:  # une solo «cien mil» → «100.000»; el resto se lee tal como se dice
        if pals and pals[-1]["w"].lower() == "cien" and w["text"].lower().startswith("mil"):
            pals[-1] = {"w": "100.000" + w["text"][3:], "a": pals[-1]["a"], "b": w["end"]}
        else:
            pals.append({"w": w["text"], "a": w["start"], "b": w["end"]})
    escenas = []
    for i, sc in enumerate(scenes):
        ini, fin = starts[i], starts[i + 1] if i + 1 < len(starts) else end
        escenas.append(
            {
                "escena": sc.get("escena", ""),
                "etiqueta": sc.get("etiqueta", ""),
                **{k: sc[k] for k in ("planos", "num", "dato", "chapa") if sc.get(k)},
                "clave": [re.sub(r"[^a-z0-9]", "", numeros._n(str(k))) for k in sc.get("clave") or []],
                "ini": round(ini, 3),
                "fin": round(fin, 3),
                "palabras": [p for p in pals if ini <= (p["a"] + p["b"]) / 2 < fin],
            }
        )
    return [{"kind": "3d", "tipo": "dibujos", "escenas": escenas, "dur": round(end, 3)}]


def cortes_de(e: dict) -> list[float]:
    """Segundo de cada corte de una escena con «planos» (cada plano entra cuando se dice su palabra «en»)."""

    def limpio(x):
        return re.sub(r"[^a-z0-9]", "", numeros._n(str(x)))

    out = []
    for p in e.get("planos") or []:
        en = p.get("en", 0)
        if isinstance(en, str):
            veces = [w["a"] for w in e["palabras"] if limpio(w["w"]).startswith(limpio(en)) or (en == "cien" and limpio(w["w"]) == "100000")]
            if len(veces) < p.get("vez", 1):
                raise ValueError(f"El plano entra en «{en}», pero esa palabra no se dice en la frase")
            out.append(veces[p.get("vez", 1) - 1] - 0.08)
        else:
            out.append(e["ini"] + float(en))
    return out


def _vuelos(mundo_sc: dict, t0: float) -> list[float]:
    """Segundos (absolutos) en que la cámara del mundo vuela de un sitio a otro: ahí, y solo ahí, va un whoosh suave."""
    from .escena3d import SITIO_DE_ZONA

    out, prev = [], None
    for h, p in zip(mundo_sc["hitos"], mundo_sc["paradas"]):
        sitio = SITIO_DE_ZONA.get(p.get("zona"), p.get("zona"))
        if prev is not None and sitio != prev:
            out.append(t0 + h - 0.45)
        prev = sitio
    return out


def title_checks(title: str, cover_text: str, gta: bool = True) -> list[str]:
    notes = []
    if len(title) > 60:
        notes.append(f"{len(title)} caracteres (>60, se corta)")
    if len(title) > 40:
        notes.append("en móvil se ven ~40 caracteres: lo importante al principio")
    if gta and not re.search(r"gta ?(6|vi)", title, re.I):
        notes.append("falta 'GTA 6' (lo que busca la gente)")
    shared = {w for w in re.findall(r"\w{4,}", cover_text.lower())} & {w for w in re.findall(r"\w{4,}", title.lower())}
    if shared:
        notes.append(f"la portada repite palabras del título: {', '.join(sorted(shared))}")
    return notes or ["ok"]


def creditos_cortos(creditos: str) -> str:
    """Autores en una línea: las licencias CC BY obligan a nombrarlos, pero no hace falta ensuciar el texto del vídeo."""
    autores, musica_ = [], ""
    for x in creditos.splitlines():
        if x.startswith("Imagen:"):
            partes = x.split(" — ")
            libre = len(partes) > 2 and re.search(r"public domain|cc0|pdm", partes[-2], re.I)
            if len(partes) > 2 and not libre and partes[-3] not in autores:
                autores.append(partes[-3])
        elif x.startswith("Música:"):
            musica_ = x.split(" · ")[0]
    return "\n".join(filter(None, ["Fotos (CC BY/BY-SA): " + ", ".join(autores) if autores else "", musica_ and musica_ + " · CC BY 4.0"]))


def publication(spec: dict, lines: list[str], provider: str) -> str:
    cover = (spec.get("portada") or {}).get("texto", "")
    hook = hookscore_es.score(lines[0])
    out = [
        f"# Publicación {spec['id']}",
        "",
        f"Gancho (frase 1): «{lines[0]}» → {hook['veredicto']} {hook['banda']} ({hook['mejora']})",
        "",
        "## Títulos (elige uno)",
    ]
    for t in spec.get("titulos", []):
        out.append(f"- **{t}** — {'; '.join(title_checks(t, cover, spec.get('juego') != 'ninguno'))}")
    if spec.get("juego") == "ninguno":
        tags = [*spec.get("hashtags", []), "#sabiasque", "#shorts"]
    else:
        tags = TAGS_BASE + spec.get("hashtags", [])
    fuentes = spec.get("fuentes", [])
    desc = spec.get("descripcion", "").strip()
    out += [
        "",
        "## Descripción YouTube (copiar)",
        "```",
        desc,
        "",
        "Fuentes:" if fuentes else "",
        *[f"- {f}" for f in fuentes],
        *([spec["creditos"]] if spec.get("creditos") else []),
        "Voz generada con IA.",
        " ".join(tags[:5]),
        "```",
        "",
        "## TikTok (copiar)",
        "```",
        (spec.get("pie") or lines[0]).strip() + "\n\n" + " ".join(t for t in tags if t != "#shorts")[:200],
        "```",
        "",
        "## Instagram Reels (copiar)",
        "```",
        # Instagram admite 5 hashtags como mucho (dic-2025): solo los del tema
        (spec.get("pie") or f"{lines[0]}\n\n{desc[:180]}").strip() + "\n\n" + " ".join([t for t in tags if t != "#shorts"][:5]),
        "```",
        "",
        *(
            [
                "## Créditos (pégalos en un comentario tuyo de TikTok/Instagram; así el texto queda limpio)",
                "```",
                creditos_cortos(spec["creditos"]),
                "```",
                "",
            ]
            if spec.get("creditos")
            else []
        ),
        "## Comentario fijado",
        spec.get("comentario", "¿Lo sabías? Te leo 👇"),
        "",
        "## Al subir",
        "- Marca **contenido alterado o sintético** si la plataforma lo pide (voz IA).",
        "- Portada: `portada-1.png` / `-2` / `-3` (elige la que más destaque en pequeño).",
        f"- Voz: {provider}. Revisa el vídeo entero antes de publicar.",
    ]
    return "\n".join(out) + "\n"


def produce(spec_path: str | Path, provider: str = "auto", out_root: str | Path = rutas.ENTREGAS) -> Path:
    spec = yaml.safe_load(Path(spec_path).read_text(encoding="utf-8"))
    sid = spec["id"]
    escenas = spec["escenas"]
    lines = [e["texto"].strip() for e in escenas]
    out_dir = Path(out_root) / sid
    out_dir.mkdir(parents=True, exist_ok=True)
    work = rutas.TRABAJO / f"{sid}-voz"
    con_misterio = spec.get("misterio", True)
    estilos = misterio.estilos(lines, escenas) if con_misterio else None
    if spec.get("voz"):  # voz elegida para este vídeo
        voice.EDGE_VOICE = spec["voz"]
    if spec.get("velocidad"):  # p. ej. "+18%" para vídeos muy rápidos
        voice.EDGE_STYLE["narracion"] = (spec["velocidad"], voice.EDGE_STYLE["narracion"][1])
    # sin suspense: el guion se narra entero de una tirada (frase a frase se perdía el hilo)
    corrida = spec.get("voz_corrida", not con_misterio)
    frases = voice.actuar(lines, escenas) if corrida and spec.get("voz_viva", False) else None  # solo si el guion lo pide: al dueño le suena a dos voces distintas
    v = voice.produce(lines, work, provider=provider, styles=estilos, corrida=corrida, frases=frases)
    spans = v["lines"]
    import shutil

    for nombre in ("voz.lines.json", "voz.words.json"):  # tiempos reales de la voz (para revisar y ensayar en local)
        if (work / nombre).exists():
            shutil.copy2(work / nombre, out_dir / nombre)
    voz_sola = ["-i", str(v["audio"]), "-b:a", "96k", str(out_dir / "voz.mp3")]  # la voz sin música: para medir pausas y sincronía
    subprocess.run([media.require("ffmpeg"), "-y", "-loglevel", "error", *voz_sola], check=True)
    starts = [0.0] + [s["start"] - 0.08 for s in spans[1:]]
    end = spans[-1]["end"] + 0.6
    scenes, creditos_fotos, usadas = [], [], set()
    for i, e in enumerate(escenas):
        sc = dict(e.get("tarjeta") or {"kind": "dato", "grande": "?"})
        if sc.get("libre"):  # foto libre de internet (Commons/Openverse), con crédito
            for q in ([sc["libre"]] if isinstance(sc["libre"], str) else sc["libre"]):
                r = _foto_libre(q, usadas)
                if r:
                    sc["imagen"] = str(r[0])
                    creditos_fotos.append(r[1])
                    break
        sc["dur"] = round((starts[i + 1] if i + 1 < len(starts) else end) - starts[i], 3)
        if sc.get("kind") == "real" or sc.get("planos"):
            from . import real

            creditos_fotos += [c for c in real.creditos(sc) if c not in creditos_fotos]
        scenes.append(sc)
    con_mundo = any(sc.get("tipo") == "mundo" for sc in scenes)
    if con_mundo:
        scenes = unir_mundo(scenes, spec.get("mundo"), usadas, creditos_fotos)
    con_dibujos = bool(scenes) and all(sc.get("kind") == "dibujo" for sc in scenes)
    if con_dibujos:
        scenes = unir_dibujos(scenes, v["words"], starts, end)
        if spec.get("arranque"):  # titular gigante y escena ya completa desde el fotograma 0
            scenes[0]["arranque"] = spec["arranque"]
        if spec.get("contador"):  # las 12 uvas de arriba, que se van comiendo
            scenes[0]["contador"] = True
    # efectos: un impacto suave al empezar y un whoosh en cada CAMBIO de plano (en el mundo, solo cuando la cámara vuela)
    cues = [(0.0, "impacto")]
    t = 0.0
    for sc in scenes:
        if sc.get("tipo") == "mundo":
            cues += [(x, "whoosh") for x in _vuelos(sc, t)]
        elif sc.get("tipo") == "dibujos":  # barrido al cambiar de dibujo y un «pop» cuando sale lo importante
            cues += [(e["ini"], "impacto" if e.get("num") and e["num"] != a.get("num") else "whoosh") for a, e in zip(sc["escenas"], sc["escenas"][1:])]
            cues += [(x, "pop") for e in sc["escenas"] for x in cortes_de(e)[1:]]
            for e in sc["escenas"]:
                if e.get("planos"):  # con cortes rápidos el «pop» ya va en cada corte
                    continue
                claves = [p["a"] for p in e["palabras"] if re.sub(r"[^a-z0-9]", "", numeros._n(p["w"])) in e["clave"]]
                cues += [(x, "pop") for x in claves if x > e["ini"] + 0.4]
        elif t > 0:
            cues.append((t - 0.12, "whoosh"))
        t += sc["dur"]
    cam = misterio.plan(spans, v["words"], estilos or voice.styles_for(len(lines)), end) if con_misterio else None
    if cam:
        cues += cam["cues"]
    tema = musica.pista(spec) if spec.get("musica", True) else None
    if tema:
        spec = {**spec, "creditos": "\n".join(filter(None, [spec.get("creditos", ""), tema[1]]))}
    mixed = sfx.mix(
        v["audio"], cues, work / "mezcla.wav", music=spec.get("musica", True) is not False,
        silencios=cam["silencios"] if cam else None, pista=tema[0] if tema else None,
    )  # fmt: skip
    plan = visuales.planificar(visuales.detectar(v["words"])) if spec.get("imagenes_auto", True) else []
    # en las escenas 3D manda la animación: sin pegatinas encima (menos ruido en pantalla)
    zonas3d, t = [], 0.0
    for sc in scenes:
        if sc.get("kind") in ("3d", "real"):
            zonas3d.append((t, t + sc["dur"]))
        t += sc["dur"]
    plan = [p for p in plan if not any(a <= p["t"] < b for a, b in zonas3d)]
    overlays, creditos_libres = visuales.preparar(plan, work / "pops")
    video = motion.build(
        scenes,
        v["words"],
        out_dir / f"{sid}-final.mp4",
        str(mixed),
        premixed=True,
        overlays=overlays,
        camara=misterio.filtro(cam) if cam else None,
        subtitulos=not con_dibujos,
    )
    creditos_libres = [*creditos_libres, *creditos_fotos]
    if creditos_libres:
        spec = {**spec, "creditos": "\n".join(filter(None, [spec.get("creditos", ""), *("Imagen: " + c for c in creditos_libres)]))}
    if con_dibujos and (spec.get("portada") or {}).get("dibujos"):
        from . import escena3d

        for k, c in enumerate(spec["portada"]["dibujos"], 1):
            fotos = escena3d.fotos_reales([{"planos": [{"foto": c["foto"]}]}]) if c.get("foto") else {}
            escena3d.foto_dibujo({"portada": c, "escenas": [], "fotos": fotos, "escudos": escena3d.escudos(c.get("escudos"))}, out_dir / f"portada-{k}.png")
    elif (spec.get("portada") or {}).get("reales"):  # portadas con foto real
        from . import real

        for k, c in enumerate(spec["portada"]["reales"], 1):
            real.portada(c, c.get("texto") or spec["portada"]["texto"], c.get("sub", ""), out_dir / f"portada-{k}.png")
    elif spec.get("portada"):
        thumbs.make_covers(spec["portada"], out_dir)
    (out_dir / "publicacion.md").write_text(publication(spec, lines, v["provider"]), encoding="utf-8")
    calidad.informe(video, spec, lines, overlays, out_dir / "control-calidad.md")
    return video
