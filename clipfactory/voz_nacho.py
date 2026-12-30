"""FERNANDA · La voz fija de NACHO («cercano», tranquila; la «0» era la E, descartada). Corre en GitHub (voz-nacho.yml).

Qwen3-TTS (Apache 2.0) con un molde propio (media/voz/nacho-*.wav, voz inventada, no es de nadie). Se graba en bloques de 2-3 frases
con el mismo molde: si se graba todo seguido, la voz se va subiendo de tono hasta gritar. De cada bloque se guarda la toma más natural.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from clipfactory.voz_humana import dicho, parecido

MOLDE = "Pues alguien se ha colado por la ventana del baño. Según la prensa, esa ventana era el chat de la web. Habrían entrado el seis de diciembre, y no nos enteramos hasta el veintiuno."
CERCANO = (
    "¿Por qué en España comemos doce uvas en Nochevieja? La historia empieza con los ricos, y termina con un montón de uvas que sobraban."
)
CALMA = (
    "Native speaker of Castilian Spanish from Madrid, Spain. Charismatic man of 40 with a warm, resonant, low chest voice. He talks calmly to a friend sitting "
    "next to him, at a normal indoor volume, never shouting, never shrill. Fluid pace, natural varied intonation, a smile in the voice, dry humour. Low pitch throughout."
)


def bloques(lineas: list[str], letras: int = 230) -> list[str]:
    out: list[str] = []
    for x in lineas:
        if out and len(out[-1]) + len(x) <= letras:
            out[-1] += " " + x
        else:
            out.append(x)
    return out


def tono(y, sr: int) -> tuple[float, float, float]:
    """(tono medio en Hz, percentil 90, variación en semitonos)"""
    import librosa
    import numpy as np

    f, _, _ = librosa.pyin(librosa.resample(y, orig_sr=sr, target_sr=16000), fmin=65, fmax=500, sr=16000, hop_length=512)
    f = f[np.isfinite(f)]
    return float(np.median(f)), float(np.percentile(f, 90)), float(np.std(12 * np.log2(f / np.median(f))))


def main(texto: str, version: str, salida: str, tomas: int = 2) -> None:
    import numpy as np
    import soundfile as sf
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel

    molde, _, modo = version.partition("-")  # "cercano-molde", "0-molde" (la E), "5-timbre" o "0-calma"
    m = Qwen3TTSModel.from_pretrained(
        f"Qwen/Qwen3-TTS-12Hz-1.7B-{'VoiceDesign' if modo == 'calma' else 'Base'}", device_map="cpu", dtype=torch.float32
    )
    if modo != "calma":
        ficha = m.create_voice_clone_prompt(
            ref_audio=f"media/voz/nacho-{molde}.wav", ref_text=CERCANO if molde == "cercano" else MOLDE, x_vector_only_mode=modo == "timbre"
        )
    w = WhisperModel("small", device="cpu", compute_type="int8")
    out = Path(salida)
    out.mkdir(parents=True, exist_ok=True)
    lineas = [x.strip() for x in Path(texto).read_text(encoding="utf-8").splitlines() if x.strip()]
    for i, b in enumerate(bloques(lineas)):
        mejor = None
        for k in range(tomas):
            torch.manual_seed(40 + k)
            if modo == "calma":
                y, sr = m.generate_voice_design(text=dicho(b), language="Spanish", instruct=CALMA, max_new_tokens=600)
            else:
                y, sr = m.generate_voice_clone(text=dicho(b), language="Spanish", voice_clone_prompt=ficha, max_new_tokens=600)
            y = np.asarray(y[0], np.float32)
            sf.write("/tmp/t.wav", y, sr)
            seg, _ = w.transcribe("/tmp/t.wav", language="es", word_timestamps=True)
            oidas = [{"w": q.word, "a": q.start, "b": q.end} for s in seg for q in s.words]
            medio, alto, var = tono(y, sr)
            entiende = parecido(dicho(b), "".join(q["w"] for q in oidas))
            nota = entiende + 0.02 * min(var, 4) - 0.002 * max(0, medio - 170)
            print(
                version,
                i,
                k,
                f"entiende {entiende:.3f} · tono {medio:.0f} Hz (alto {alto:.0f}) · {var:.1f} semitonos · {len(y) / sr:.1f}s",
                flush=True,
            )
            if not mejor or nota > mejor["nota"]:
                mejor = {
                    "nota": nota,
                    "archivo": f"{i:02d}.wav",
                    "oidas": oidas,
                    "dur": len(y) / sr,
                    "texto": b,
                    "tono": medio,
                    "alto": alto,
                    "semitonos": var,
                }
                sf.write(out / f"{i:02d}.wav", y, sr)
        (out / f"{i:02d}.json").write_text(json.dumps(mejor, ensure_ascii=False), encoding="utf-8")


def sin_eco(carpeta: str) -> int:
    """El molde acaba en «veintiuno» y a veces se cuela un «uno» al empezar el bloque: se corta en el silencio que le sigue."""
    import numpy as np
    import soundfile as sf

    from clipfactory.voz_humana import limpia

    n = 0
    for f in sorted(Path(carpeta).glob("[0-9][0-9].json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        if limpia(d["oidas"][0]["w"]) not in ("uno", "1") or limpia(d["texto"].split()[0]) in ("uno", "1"):
            continue
        y, sr = sf.read(f.with_suffix(".wav"), dtype="float32")
        p = sr // 100
        e = np.array([np.sqrt((y[i : i + p] ** 2).mean()) for i in range(0, int(sr * 1.6), p)])
        voz = e > 0.04 * e.max()
        fin = int(np.flatnonzero(voz)[0])
        while voz[fin : fin + 12].any():  # hasta el primer silencio de 0,12 s
            fin += 1
        sigue = fin + int(np.flatnonzero(voz[fin:])[0])
        c = (sigue - 4) / 100
        sf.write(f.with_suffix(".wav"), y[int(c * sr) :], sr)
        d["oidas"] = [{"w": q["w"], "a": max(0.04, q["a"] - c), "b": max(0.08, q["b"] - c)} for q in d["oidas"][1:]]
        d["dur"] -= c
        f.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
        n += 1
    return n


def montar(texto: str, carpeta: str, salida: str, ritmo: float = 13.7) -> dict:
    """Une los bloques sin parones, ajusta el ritmo (letras/s, entre un 6 % más lento y un 15 % más rápido) y deja voz.wav + tiempos por frase y por palabra."""
    import subprocess

    from clipfactory.voz_humana import limpia, unir

    out = Path(salida)
    print("ecos cortados:", sin_eco(carpeta))
    d = unir(carpeta, salida)
    lineas = [x.strip() for x in Path(texto).read_text(encoding="utf-8").splitlines() if x.strip()]
    ws = json.loads((out / "voz.words.json").read_text(encoding="utf-8"))["words"]
    if [w["text"] for w in ws] != " ".join(lineas).split():
        raise RuntimeError("La voz grabada no corresponde a este guion")
    k = min(1.15, max(0.94, float(ritmo) * d["dur"] / len(limpia(" ".join(lineas)))))
    cruda = out / "cruda.wav"
    (out / "voz.wav").rename(cruda)
    af = f"rubberband=tempo={k:.4f}:formant=preserved:pitchq=quality,loudnorm=I=-14:TP=-1.5:LRA=11"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(cruda), "-af", af, "-ar", "48000", "-ac", "1", str(out / "voz.wav")], check=True
    )
    cruda.unlink()
    for w in ws:
        w["start"], w["end"] = round(w["start"] / k, 3), round(w["end"] / k, 3)
    spans, i = [], 0
    for x in lineas:
        n = len(x.split())
        spans.append({"text": x, "start": ws[i]["start"], "end": ws[i + n - 1]["end"]})
        i += n
    (out / "voz.words.json").write_text(json.dumps({"words": ws}, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "voz.lines.json").write_text(json.dumps({"provider": "qwen", "lines": spans}, ensure_ascii=False, indent=1), encoding="utf-8")
    return {"dur": round(d["dur"] / k, 2), "tempo": round(k, 3)}


if __name__ == "__main__":
    print(montar(*sys.argv[2:6])) if sys.argv[1] == "montar" else main(*sys.argv[1:4])
