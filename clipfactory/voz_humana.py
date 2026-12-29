"""FERNANDA · Voz humana de NACHO (Chatterbox, licencia MIT). Corre en GitHub (voz-nacho.yml), no en local.

ref    graba con edge una referencia propia y la baja de tono: hombre mayor. No se clona a ninguna persona real.
frases graba cada frase varias veces y se queda con la que mejor entiende un transcriptor (menos inventos y menos parones)
unir   junta las frases y saca los tiempos de cada palabra → voz.wav + voz.words.json + voz.lines.json
"""

from __future__ import annotations

import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

DICHO = {"DGT": "de ge te", "S.O.S.": "ese o ese"}  # lo que se escribe → lo que se dice
REFERENCIA = "Mira, te lo voy a contar como se lo cuento a mi nieta, despacito y sin líos. Que luego la gente se enfada, y no es para tanto. ¡Si es que nadie nos explica nada! Tú siéntate, que esto tiene su gracia."
PAUSA = 0.24  # segundos entre frases


def dicho(s: str) -> str:
    for a, b in DICHO.items():
        s = s.replace(a, b)
    return s


def limpia(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()))


def parecido(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, limpia(a), limpia(b), autojunk=False).ratio()


def tiempos(texto: str, oidas: list[dict], dur: float) -> list[dict]:
    """Reparte los tiempos del transcriptor entre las palabras del guion, letra a letra (vale aunque el transcriptor escriba distinto)."""
    letras, marcas = "", []
    for w in oidas:
        q = limpia(w["w"])
        letras += q
        marcas += [w["a"] + (w["b"] - w["a"]) * i / max(1, len(q)) for i in range(len(q))]
    guion, dueno = "", []
    palabras = texto.split()
    for k, w in enumerate(palabras):
        q = limpia(dicho(re.sub(r"[^\w.]", "", w)))
        guion += q
        dueno += [k] * len(q)
    t: list[float | None] = [None] * len(guion)
    for m in difflib.SequenceMatcher(None, guion, letras, autojunk=False).get_matching_blocks():
        for i in range(m.size):
            t[m.a + i] = marcas[m.b + i]
    puntos = [
        (-1, oidas[0]["a"] if oidas else 0.0),
        *[(i, x) for i, x in enumerate(t) if x is not None],
        (len(guion), oidas[-1]["b"] if oidas else dur),
    ]
    lleno, j = [], 0
    for i in range(len(guion)):
        while puntos[j + 1][0] < i:
            j += 1
        (a, x), (b, y) = puntos[j], puntos[j + 1]
        lleno.append(x + (y - x) * (i - a) / max(1, b - a))
    out = []
    for k, w in enumerate(palabras):
        idx = [i for i, q in enumerate(dueno) if q == k]
        a = lleno[idx[0]]
        b = lleno[idx[-1] + 1] if idx[-1] + 1 < len(lleno) else puntos[-1][1]
        out.append({"text": w, "start": round(a, 3), "end": round(min(max(b - 0.02, a + 0.05), a + 1.2), 3)})
    return out


def referencia(dst: str) -> None:
    import asyncio

    import edge_tts

    asyncio.run(edge_tts.Communicate(REFERENCIA, "es-ES-AlvaroNeural", rate="-4%", pitch="-6Hz").save("/tmp/ref.mp3"))
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            "/tmp/ref.mp3",
            "-af",
            "aresample=24000,asetrate=24000*0.92,aresample=24000,atempo=1.05",
            "-ac",
            "1",
            dst,
        ],
        check=True,
    )


def frases(texto: str, ref: str, salida: str, trozo: int, de: int, veces: int = 3) -> None:
    import torch
    import torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel

    carga = torch.load
    torch.load = lambda *a, **k: carga(*a, **{**k, "map_location": "cpu"})
    lineas = [x.strip() for x in Path(texto).read_text(encoding="utf-8").splitlines() if x.strip()]
    m, w = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu")), WhisperModel("small", device="cpu", compute_type="int8")
    out = Path(salida)
    out.mkdir(parents=True, exist_ok=True)
    for i, linea in enumerate(lineas):
        if i % de != trozo:
            continue
        mejor = None
        for v in range(veces):
            torch.manual_seed(11 + i * 10 + v)
            y = m.generate(
                dicho(linea),
                language_id="es",
                audio_prompt_path=ref,
                exaggeration=[0.7, 0.6, 0.8][v % 3],
                cfg_weight=[0.4, 0.5, 0.35][v % 3],
            )
            f = out / f"{i:02d}-{v}.wav"
            torchaudio.save(str(f), y, m.sr)
            seg, _ = w.transcribe(str(f), language="es", word_timestamps=True)
            oidas = [{"w": q.word, "a": q.start, "b": q.end} for s in seg for q in s.words]
            dur = y.shape[1] / m.sr
            hueco = max([b["a"] - a["b"] for a, b in zip(oidas, oidas[1:])] or [0])
            letras_s = len(limpia(linea)) / dur
            nota = parecido(dicho(linea), "".join(q["w"] for q in oidas)) - 0.08 * max(0, hueco - 0.6) - 0.02 * max(0, 11 - letras_s)
            print(i, v, round(nota, 3), f"{dur:.1f}s", f"hueco {hueco:.2f}", "".join(q["w"] for q in oidas), flush=True)
            if not mejor or nota > mejor["nota"]:
                mejor = {"nota": nota, "archivo": f.name, "oidas": oidas, "dur": dur, "texto": linea}
        (out / f"{i:02d}.json").write_text(json.dumps(mejor, ensure_ascii=False), encoding="utf-8")


def quitado(cortes: list, s: float) -> float:
    """Segundos recortados antes del instante s."""
    return sum(max(0.0, min(s, b) - a) for a, b in cortes if s > a)


def unir(carpeta: str, salida: str, sr: int = 48000) -> dict:
    """Une las frases elegidas; recorta el silencio de los bordes y los parones internos de más de 0,34 s."""
    import numpy as np

    trozos, palabras, lineas, t = [np.zeros(int(sr * 0.1), np.float32)], [], [], 0.1
    for f in sorted(Path(carpeta).glob("[0-9][0-9].json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        x = np.frombuffer(
            subprocess.run(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-i",
                    str(f.parent / d["archivo"]),
                    "-af",
                    "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ac",
                    "1",
                    "-ar",
                    str(sr),
                    "-f",
                    "f32le",
                    "-",
                ],
                check=True,
                capture_output=True,
            ).stdout,
            np.float32,
        )
        ws = tiempos(d["texto"], d["oidas"], d["dur"])
        n = sr // 100
        env = np.array([float(np.sqrt((x[i : i + n] ** 2).mean())) for i in range(0, len(x) - n, n)])
        voz = env > max(0.004, float(np.percentile(env, 95)) * 0.035)
        suena = np.flatnonzero(voz)
        cortes, a0 = [(0.0, max(0.0, suena[0] / 100 - 0.03))], None
        for i in range(suena[0], suena[-1]):
            if not voz[i] and a0 is None:
                a0 = i
            elif voz[i] and a0 is not None:
                if (i - a0) / 100 > 0.34:  # deja 0,28 s: respira, pero no se para
                    cortes.append((a0 / 100 + 0.16, i / 100 - 0.12))
                a0 = None
        fin = min(len(x) / sr, suena[-1] / 100 + 0.08)
        bordes = [cortes[0][1], *[q for par in cortes[1:] for q in par], fin]
        r = int(sr * 0.006)
        for a, b in zip(bordes[::2], bordes[1::2]):
            y = x[round(a * sr) : round(b * sr)].copy()
            y[:r] *= np.linspace(0, 1, r)
            y[-r:] *= np.linspace(1, 0, r)
            trozos.append(y)
        ini = t
        for w in ws:
            a, b = t + w["start"] - quitado(cortes, w["start"]), t + w["end"] - quitado(cortes, w["end"])
            palabras.append({"text": w["text"], "start": round(a, 3), "end": round(max(b, a + 0.04), 3)})
        t += fin - quitado(cortes, fin)
        lineas.append({"text": d["texto"], "start": round(ini, 3), "end": round(t, 3)})
        trozos.append(np.zeros(int(sr * PAUSA), np.float32))
        t += int(sr * PAUSA) / sr
    out = Path(salida)
    out.mkdir(parents=True, exist_ok=True)
    todo = np.concatenate(trozos).astype(np.float32)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "f32le",
            "-ar",
            str(sr),
            "-ac",
            "1",
            "-i",
            "-",
            "-af",
            "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11",
            "-ar",
            str(sr),
            "-ac",
            "1",
            str(out / "voz.wav"),
        ],
        check=True,
        input=todo.tobytes(),
    )
    (out / "voz.words.json").write_text(json.dumps({"words": palabras}, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "voz.lines.json").write_text(
        json.dumps({"provider": "chatterbox", "lines": lineas}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    return {"dur": round(t, 2), "palabras": len(palabras)}


if __name__ == "__main__":
    orden, *a = sys.argv[1:]
    if orden == "ref":
        referencia(a[0])
    elif orden == "frases":
        frases(a[0], a[1], a[2], int(a[3]), int(a[4]))
    else:
        print(unir(a[0], a[1]))
