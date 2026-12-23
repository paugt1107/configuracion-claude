"""Departamento de audio · LOCUCIÓN IA. Convierte un guion (una frase por línea) en una locución profesional.

- Sintetiza FRASE A FRASE: la primera con estilo "gancho" (más energía), el resto "narración", la última "cierre".
  Así cada frase tiene tiempos exactos (escenas sincronizadas) y pausas controladas.
- Proveedores (auto = el mejor disponible):
    elevenlabs  ELEVENLABS_API_KEY (+ ELEVENLABS_VOICE_ID). Máxima calidad. Tiempos por carácter.
    openai      OPENAI_API_KEY. gpt-4o-mini-tts con instrucciones de estilo. Tiempos por pausas.
    edge        Gratis, sin clave (voces neuronales de Microsoft). Tiempos por palabra. Necesita red.
    tono        Solo para tests sin red (pitidos).
- Postproducción: filtro de graves, presencia, compresor, de-esser y -14 LUFS.
"""

from __future__ import annotations

import asyncio
import base64
import json
import os
import subprocess
import tempfile
import urllib.request
from pathlib import Path

from . import align, media

EDGE_VOICE = os.environ.get("TTS_VOICE", "es-ES-AlvaroNeural")
EDGE_STYLE = {"gancho": ("+14%", "+3Hz"), "narracion": ("+9%", "+0Hz"), "suspense": ("-4%", "-3Hz"), "cierre": ("+4%", "+2Hz")}
OPENAI_VOICE = os.environ.get("OPENAI_TTS_VOICE", "ash")
OPENAI_INSTR = {
    "gancho": "Eres el narrador de un canal de curiosidades de videojuegos en YouTube Shorts. Español de España, claro. "
    "Arranca con mucha energía y sorpresa, como contando un secreto que engancha. Ritmo rápido, sin sonar gritón.",
    "narracion": "Narrador de curiosidades de videojuegos en Shorts. Español de España claro, ritmo ágil, entusiasta y cercano; "
    "enfatiza nombres propios, horas y números. Pausas cortas.",
    "suspense": "Baja el ritmo y la voz, casi en confidencia, como antes de revelar un secreto. Alarga un poco la última palabra "
    "y deja la frase en el aire. Tono de misterio, sin teatro exagerado.",
    "cierre": "Cierra con intriga y una ligera sonrisa en la voz, dejando la pregunta en el aire.",
}
ELEVEN_VOICE = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")  # cámbiala por una voz española de la Voice Library
ELEVEN_SETTINGS = {
    "gancho": (0.30, 0.55),
    "narracion": (0.40, 0.40),
    "suspense": (0.50, 0.60),
    "cierre": (0.45, 0.35),
}  # (stability, style)
GAP = {"gancho": 0.28, "narracion": 0.14, "suspense": 0.85, "cierre": 0.0}  # suspense = pausa dramática
POST = "highpass=f=70,equalizer=f=3200:width_type=o:width=1.2:g=2.5,deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2"


def pick_provider(name: str = "auto") -> str:
    if name != "auto":
        return name
    if os.environ.get("ELEVENLABS_API_KEY"):
        return "elevenlabs"
    if os.environ.get("OPENAI_API_KEY"):
        return "openai"
    return "edge"


def styles_for(n: int) -> list[str]:
    return ["gancho"] + ["narracion"] * max(0, n - 2) + (["cierre"] if n > 1 else [])


# ---------------- proveedores: devuelven palabras con tiempos o None ----------------
async def _edge(text, style, out, voz=None):
    import edge_tts

    rate, pitch = EDGE_STYLE.get(style) or style
    try:
        comm = edge_tts.Communicate(text, voice=voz or EDGE_VOICE, rate=rate, pitch=pitch, boundary="WordBoundary")
    except TypeError:
        comm = edge_tts.Communicate(text, voice=voz or EDGE_VOICE, rate=rate, pitch=pitch)
    words = []
    with open(out, "wb") as fh:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                fh.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"text": ch["text"], "start": s, "end": s + ch["duration"] / 1e7})
    return words or None


def _openai(text, style, out):
    body = json.dumps(
        {
            "model": os.environ.get("OPENAI_TTS_MODEL", "gpt-4o-mini-tts"),
            "voice": OPENAI_VOICE,
            "input": text,
            "instructions": OPENAI_INSTR[style],
            "response_format": "mp3",
        }
    ).encode()
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/speech",
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        Path(out).write_bytes(r.read())
    return None


def _eleven(text, style, out):
    stab, sty = ELEVEN_SETTINGS[style]
    body = json.dumps(
        {
            "text": text,
            "model_id": os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2"),
            "voice_settings": {"stability": stab, "similarity_boost": 0.8, "style": sty, "use_speaker_boost": True},
        }
    ).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=body,
        method="POST",
        headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.loads(r.read())
    Path(out).write_bytes(base64.b64decode(data["audio_base64"]))
    al = data.get("alignment") or {}
    chars, st, en = al.get("characters", []), al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
    words, cur, cs, pe = [], "", None, 0.0
    for c, s, e in zip(chars, st, en):
        if c.isspace():
            if cur:
                words.append({"text": cur, "start": cs, "end": pe})
            cur, cs = "", None
        else:
            cur, cs, pe = cur + c, (s if cs is None else cs), e
    if cur:
        words.append({"text": cur, "start": cs, "end": pe})
    return words or None


def _tono(text, style, out):
    dur = max(0.6, len(text.split()) * 0.33)
    subprocess.run(
        [
            media.require("ffmpeg"),
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            f"sine=frequency=220:duration={dur}",
            "-af",
            "volume=0.3",
            str(out),
        ],
        check=True,
    )
    return None


def synth_line(provider, text, style, out):
    if provider == "edge":
        return asyncio.run(_edge(text, style, out))
    return {"openai": _openai, "elevenlabs": _eleven, "tono": _tono}[provider](text, style, out)


# ---------------- producción completa ----------------
def provider_chain(provider: str = "auto") -> list[str]:
    """Orden de intento: el elegido y, si falla (cuota agotada, red, clave mala), los siguientes disponibles."""
    first = pick_provider(provider)
    if first == "tono":
        return ["tono"]
    rest = [p for p in ("elevenlabs", "openai", "edge") if p != first and (p == "edge" or os.environ.get(KEYS[p]))]
    return [first, *rest]


KEYS = {"elevenlabs": "ELEVENLABS_API_KEY", "openai": "OPENAI_API_KEY"}


def produce(
    lines: list[str],
    out_dir: str | Path,
    provider: str = "auto",
    lead: float = 0.15,
    log=print,
    styles: list[str] | None = None,
    corrida: bool = False,
    frases: list[dict] | None = None,
) -> dict:
    """Locución completa con respaldo automático de proveedor. Toda la pieza usa UNA sola voz (sin mezclar)."""
    errors = []
    for prov in provider_chain(provider):
        try:
            return _corrida(lines, out_dir, prov, frases) if corrida else _produce(lines, out_dir, prov, lead, styles)
        except Exception as e:  # noqa: BLE001 - se informa y se pasa al siguiente proveedor
            errors.append(f"{prov}: {e}")
            log(f"[voz] {prov} falló ({e}); probando el siguiente proveedor")
    raise RuntimeError("Ningún proveedor de voz funcionó: " + " | ".join(errors))


def _pronunciacion() -> dict[str, str]:
    from . import rutas

    p = rutas.FUENTES / "pronunciacion.yaml"
    if not p.exists():
        return {}
    import yaml

    return {str(k): str(v) for k, v in (yaml.safe_load(p.read_text(encoding="utf-8")) or {}).get("palabras", {}).items()}


def pronunciar(text: str, tabla: dict[str, str] | None = None) -> str:
    """Cambia palabras por cómo deben SONAR (Jason → Yeison). Los subtítulos siguen con la grafía original."""
    import re

    for orig, dicho in (tabla if tabla is not None else _pronunciacion()).items():
        text = re.sub(rf"(?<!\w){re.escape(orig)}(?!\w)", dicho, text, flags=re.I)
    return text


def restaurar(words: list[dict], tabla: dict[str, str] | None = None) -> list[dict]:
    """Vuelve a poner la grafía original en las palabras con tiempos (para los subtítulos)."""
    import re

    tabla = tabla if tabla is not None else _pronunciacion()
    out = []
    for w in words:
        txt = w["text"]
        for orig, dicho in tabla.items():
            if " " not in dicho:
                txt = re.sub(rf"(?<!\w){re.escape(dicho)}(?!\w)", orig, txt, flags=re.I)
        out.append({**w, "text": txt})
    return out


def repartir(lines: list[str], words: list[dict]) -> list[dict]:
    """Con la voz de una sola tirada, averigua dónde empieza y acaba cada frase (por letras acumuladas, tolera «100.000» ↔ «cien mil»)."""
    import re

    def limpia(x: str) -> str:
        return re.sub(r"[^a-z0-9áéíóúüñ]", "", x.lower())

    spans, i = [], 0
    for k, linea in enumerate(lines):
        if k == len(lines) - 1:
            j = len(words)
        else:
            sig = [limpia(x) for x in lines[k + 1].split()][:3]
            esperado = i + len(linea.split())
            # la frase siguiente empieza donde mejor encajan sus 3 primeras palabras, cerca de lo esperado
            cand = range(i + 1, min(len(words), esperado + 9))
            j = max(cand, key=lambda c: (sum(limpia(w["text"]) == q for w, q in zip(words[c : c + 3], sig)), -abs(c - esperado)), default=i + 1)
        tramo = words[i:j] or words[-1:]
        spans.append({"text": linea, "start": round(tramo[0]["start"], 3), "end": round(tramo[-1]["end"], 3), "style": "narracion"})
        i = j
    return spans


def con_signos(texto: str, words: list[dict]) -> list[dict]:
    """La voz devuelve las palabras sin signos: se los devuelve mirando el guion (los subtítulos cortan por ellos)."""
    import difflib
    import re

    def limpia(x: str) -> str:
        return re.sub(r"\W", "", x.lower())

    toks = texto.split()
    out = [dict(w) for w in words]
    m = difflib.SequenceMatcher(None, [limpia(x) for x in toks], [limpia(w["text"]) for w in words], autojunk=False)
    for a, b, n in m.get_matching_blocks():
        for k in range(n):
            out[b + k]["text"] = toks[a + k]
    return out


# ---------------- voz con vida: cada frase con su tono (velocidad, altura y volumen respecto a la voz normal del vídeo)
TONOS = {  # (% de velocidad, Hz, dB)
    "gancho": (4, 16, 1.0),
    "normal": (0, 0, 0.0),
    "agil": (7, 7, 0.0),  # lista, acumula datos
    "calma": (-5, -8, -0.5),  # cuenta algo en confianza
    "pregunta": (0, 20, 0.5),
    "grito": (5, 30, 2.0),
    "golpe": (-12, -12, 1.0),  # frase corta que remata
    "susurro": (-8, -16, -3.5),
}
VOCES = {"ella": "es-ES-XimenaNeural", "elvira": "es-ES-ElviraNeural", "alvaro": "es-ES-AlvaroNeural"}


def actuar(lines: list[str], escenas: list[dict] | None = None) -> list[dict]:
    """Reparte el guion en frases con tono propio, para que la voz no sea plana. La escena puede mandar: `tono:` y `voz:` (ella, elvira…)."""
    import re

    out = []
    for i, linea in enumerate(lines):
        e = (escenas or [{}] * len(lines))[i]
        for f in re.findall(r"[^.?!…]+[.?!…]+[»\"]?|[^.?!…]+$", linea):
            f = f.strip()
            if not f:
                continue
            if e.get("tono"):
                tono = e["tono"]
            elif "!" in f:
                tono = "grito"
            elif f.endswith("?"):
                tono = "gancho" if i == 0 else "pregunta"
            elif len(f.split()) <= 4 and i:
                tono = "golpe"
            else:
                antes = out[-1]["tono"] if out else ""
                tono = "gancho" if i == 0 else "calma" if antes in ("agil", "grito") else "agil" if antes in ("calma", "golpe") else "normal" if antes == "pregunta" else "calma"
            out.append({"texto": f, "tono": tono, "voz": VOCES.get(e.get("voz"), e.get("voz"))})
    return out


def _actuada(frases: list[dict], sr: int, tmp: Path):
    """Graba cada frase con su tono y las une. Los silencios los recorta después _corrida, igual en todas: así no se pierde el hilo."""
    import numpy as np

    base, hz = (int(q) for q in (EDGE_STYLE["narracion"][0].rstrip("%"), EDGE_STYLE["narracion"][1].removesuffix("Hz")))

    async def una(i, f, cola):
        v, a, _ = TONOS[f["tono"]]
        async with cola:
            for intento in range(4):
                try:
                    ws = await _edge(pronunciar(f["texto"]), (f"{base + v:+d}%", f"{hz + a:+d}Hz"), tmp / f"f{i:02d}.mp3", f["voz"])
                    if ws:
                        return ws
                except Exception:  # noqa: BLE001 - la voz gratuita a veces corta: se reintenta
                    if intento == 3:
                        raise
                await asyncio.sleep(1 + intento * 2)
        raise RuntimeError(f"la voz no devolvió «{f['texto']}»")

    async def todas():
        cola = asyncio.Semaphore(3)
        return await asyncio.gather(*(una(i, f, cola) for i, f in enumerate(frases)))

    grabadas, trozos, palabras, t = asyncio.run(todas()), [], [], 0.0
    for i, (f, ws) in enumerate(zip(frases, grabadas)):
        pcm = subprocess.run(
            [media.require("ffmpeg"), "-loglevel", "error", "-i", str(tmp / f"f{i:02d}.mp3"), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
            check=True, capture_output=True,
        ).stdout  # fmt: skip
        x = np.frombuffer(pcm, np.float32).copy()
        fuerte = x[np.abs(x) > 0.02]
        nivel = np.sqrt((fuerte**2).mean()) if len(fuerte) else 0.1
        x *= 0.13 / nivel * 10 ** (TONOS[f["tono"]][2] / 20)  # todas las voces al mismo nivel, y encima el gesto del tono
        trozos.append(np.clip(x, -0.99, 0.99))
        palabras += [{"text": w["text"], "start": w["start"] + t, "end": w["end"] + t} for w in con_signos(f["texto"], restaurar(ws))]
        t += len(x) / sr
    return np.concatenate(trozos), palabras


PAUSA_FRASE, PAUSA_DENTRO = 0.26, 0.09  # segundos de silencio que se dejan


def recortes(x, sr: int, ws: list[dict]) -> tuple[list[tuple[float, float]], float]:
    """Tramos de silencio que sobran, medidos en el sonido (no en los tiempos de la voz, que no cuentan la cola de cada palabra).
    Entre frases deja PAUSA_FRASE; dentro de la frase, comas incluidas, PAUSA_DENTRO. Devuelve (cortes, segundo final)."""
    import numpy as np

    n = sr // 100
    e = np.array([np.sqrt((x[i : i + n] ** 2).mean() + 1e-12) for i in range(0, len(x) - n + 1, n)])
    callado = e < max(np.percentile(e, 95) * 10 ** (-32 / 20), 1e-4)
    cortes, i, fin = [], 0, len(e) / 100
    while i < len(e):
        if not callado[i]:
            i += 1
            continue
        j = i
        while j < len(e) and callado[j]:
            j += 1
        a, b = i / 100, j / 100
        i = j
        if j >= len(e):  # cola final
            fin = min(fin, a + 0.3)
            break
        medio = (a + b) / 2
        antes = [w for w in ws if (w["start"] + w["end"]) / 2 < medio]
        if not antes:
            deja = 0.1
        else:
            deja = PAUSA_FRASE if antes[-1]["text"][-1:] in ".?!…" else PAUSA_DENTRO
        if b - a > deja + 0.04:
            cortes.append((round(a + deja * 0.6, 4), round(b - deja * 0.4, 4)))
    return cortes, fin


def _corrida(lines: list[str], out_dir: str | Path, provider: str, frases: list[dict] | None = None) -> dict:
    """Narra el guion ENTERO de una vez: entonación con hilo, sin cortes entre frases. Las pausas se acortan (ver recortes)."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    texto = " ".join(x.strip() for x in lines)
    final = out_dir / "voz.wav"
    with tempfile.TemporaryDirectory(prefix="voz-") as tmp:
        import numpy as np

        sr = 48000
        if frases and provider == "edge":
            x, ws = _actuada(frases, sr, Path(tmp))
        else:
            raw = Path(tmp) / "todo.mp3"
            ws = synth_line(provider, pronunciar(texto), "narracion", raw)
            ws = con_signos(texto, restaurar(ws) if ws else align.align_words(texto, str(raw)))
            pcm = subprocess.run(
                [media.require("ffmpeg"), "-loglevel", "error", "-i", str(raw), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                check=True, capture_output=True,
            ).stdout  # fmt: skip
            x = np.frombuffer(pcm, np.float32)
        # el SONIDO manda: busca los silencios de verdad y quita lo que sobra; los tiempos se mueven exactamente igual
        cortes, fin = recortes(x, sr, ws)

        def nuevo(t: float) -> float:
            return round(t - sum(min(t, b) - a for a, b in cortes if t > a), 3)

        ws = [{"text": w["text"], "start": nuevo(w["start"]), "end": nuevo(w["end"])} for w in ws]
        bordes = [0.0, *[t for par in cortes for t in par], fin]
        trozos, f = [], int(sr * 0.005)
        for a, b in zip(bordes[::2], bordes[1::2]):
            y = x[round(a * sr) : round(b * sr)].copy()
            if len(y) > 2 * f:
                y[:f] *= np.linspace(0, 1, f)
                y[-f:] *= np.linspace(1, 0, f)
            trozos.append(y)
        limpio = np.concatenate(trozos)
        subprocess.run(
            [media.require("ffmpeg"), "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
             "-af", f"{POST},loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(sr), "-ac", "1", str(final)],
            check=True, input=limpio.astype(np.float32).tobytes(),
        )  # fmt: skip
    if abs(media.duration(str(final)) - nuevo(fin)) > 0.15:
        raise RuntimeError(f"La voz ({media.duration(str(final)):.2f} s) no cuadra con sus tiempos ({nuevo(fin):.2f} s)")
    spans = repartir(lines, ws)
    (out_dir / "voz.words.json").write_text(json.dumps({"words": ws}, ensure_ascii=False, indent=1), encoding="utf-8")
    (out_dir / "voz.lines.json").write_text(
        json.dumps({"provider": provider, "lines": spans}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    return {"audio": str(final), "words": ws, "lines": spans, "provider": provider}


def _produce(lines: list[str], out_dir: str | Path, provider: str, lead: float, styles: list[str] | None = None) -> dict:
    """Devuelve {"audio": wav postproducido, "words": [...], "lines": [{"text","start","end"}], "provider": str}."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    styles = styles or styles_for(len(lines))
    words_all, spans, parts, t = [], [], [], lead
    with tempfile.TemporaryDirectory(prefix="voz-") as tmp:
        tmp = Path(tmp)
        sil = tmp / "lead.wav"
        subprocess.run(
            [
                media.require("ffmpeg"),
                "-y",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=48000:cl=mono",
                "-t",
                str(lead),
                str(sil),
            ],
            check=True,
        )
        parts.append(sil)
        for i, (text, style) in enumerate(zip(lines, styles)):
            raw = tmp / f"l{i:02d}.mp3"
            ws = synth_line(provider, pronunciar(text), style, raw)
            if ws:
                ws = restaurar(ws)
            wav = tmp / f"l{i:02d}.wav"
            gap = GAP[style]
            # recorta silencios del principio/fin de cada frase y añade la pausa deseada
            subprocess.run(
                [
                    media.require("ffmpeg"),
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(raw),
                    "-af",
                    # recorta silencios (dejando 40 ms de aire) y funde 10/25 ms cada borde: sin clics entre frases
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse,"
                    f"afade=t=in:d=0.01,areverse,afade=t=in:d=0.025,areverse,apad=pad_dur={gap}",
                    "-ar",
                    "48000",
                    "-ac",
                    "1",
                    str(wav),
                ],
                check=True,
            )
            dur = media.duration(str(wav))
            speech = dur - gap
            if not ws:
                ws = align.align_words(text, str(wav))
            else:  # reescala tiempos del proveedor a la frase recortada
                k = speech / max(ws[-1]["end"] - ws[0]["start"], 0.01)
                off = ws[0]["start"]
                ws = [{"text": w["text"], "start": (w["start"] - off) * k, "end": (w["end"] - off) * k} for w in ws]
            words_all += [{"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)} for w in ws]
            spans.append({"text": text, "start": round(t, 3), "end": round(t + speech, 3), "style": style})
            parts.append(wav)
            t += dur
        lst = tmp / "list.txt"
        lst.write_text("\n".join(f"file '{p}'" for p in parts), encoding="utf-8")
        raw_all = tmp / "voz.wav"
        subprocess.run(
            [media.require("ffmpeg"), "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw_all)],
            check=True,
        )
        final = out_dir / "voz.wav"
        subprocess.run(
            [media.require("ffmpeg"), "-y", "-loglevel", "error", "-i", str(raw_all), "-af", POST, "-ar", "48000", str(final)], check=True
        )
    (out_dir / "voz.words.json").write_text(json.dumps({"words": words_all}, ensure_ascii=False, indent=1), encoding="utf-8")
    (out_dir / "voz.lines.json").write_text(
        json.dumps({"provider": provider, "lines": spans}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    return {"audio": str(final), "words": words_all, "lines": spans, "provider": provider}


SAMPLE_VOICES = [
    "es-ES-AlvaroNeural",
    "es-ES-ElviraNeural",
    "es-ES-XimenaNeural",
    "es-MX-JorgeNeural",
    "es-MX-DaliaNeural",
    "es-US-AlonsoNeural",
]


def samples(text: str, out_dir: str | Path) -> list[Path]:
    """Muestras de voces gratuitas con la misma frase, para elegir la voz del canal."""
    global EDGE_VOICE
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    res = []
    for v in SAMPLE_VOICES:
        EDGE_VOICE = v
        p = out_dir / f"{v}.mp3"
        asyncio.run(_edge(text, "gancho", p))
        res.append(p)
    return res
