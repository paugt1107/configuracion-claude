"""FERNANDA · Casting de voces de NACHO: voces inventadas a partir de una descripción (no se clona a nadie). Corre en GitHub (casting.yml).

Qwen3-TTS VoiceDesign y VoxCPM2, los dos con licencia Apache 2.0. Cada voz lee el guion ENTERO; se guarda la toma que mejor se entiende.
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from clipfactory.voz_humana import dicho, limpia, parecido

ACENTO = "Native speaker of Castilian Spanish from Madrid, Spain (European Spanish, never Latin American). "
NATURAL = (
    " Fast, fluid pace with no dead pauses. Very expressive and varied intonation: the pitch rises and falls a lot, key words are punched, "
    "jokes are told with a smile. Sounds like a real human talking to a friend, spontaneous, never robotic, never monotone, never like reading aloud."
)
# la voz NO imita al personaje: tiene que enganchar (petición del dueño)
VOCES = {
    "creador": "Man of 30, bright, magnetic and energetic voice of a viral storyteller who hooks you from the first second.",
    "colega": "Man of 27, warm, cheeky and funny voice, telling incredible gossip to his best friend, half laughing.",
    "chica": "Woman of 28, clear, attractive and lively voice, charismatic, playful and full of energy.",
    "intriga": "Man of 35, deep, attractive and gripping voice, full of intrigue and tension, quick and confident.",
    "presentador": "Man of 40, charismatic prime-time host, warm resonant voice, dynamic, witty and surprising.",
}
# voces tranquilas para explicar (petición del dueño: ni rápida ni a gritos)
TRANQUILO = (
    " Calm, relaxed and unhurried pace, clear diction, close to the microphone at a normal conversational volume. NEVER shouting, never shrill, never excited. "
    "The pitch stays in the same comfortable low-mid range from beginning to end. Natural, warm intonation, small smiles, short breaths. "
    "Sounds like a real human explaining something interesting to a friend at a table, never robotic, never like an advert."
)
VOCES_TRANQUILAS = {
    "cercano": "Man of 35, warm, friendly and natural voice, medium-low pitch, easy to listen to.",
    "documental": "Man of 45, deep, velvety and elegant voice of a documentary narrator, intimate and engaging.",
    "narradora": "Woman of 35, warm, soft and elegant voice of a podcast host, medium-low pitch, close and engaging.",
    "joven": "Man of 28, relaxed, clear and pleasant voice of a podcast host, medium pitch, slightly amused.",
}
MOTORES = ["qwen", "vox"]


def describe(voz: str) -> str:
    return VOCES_TRANQUILAS[voz] + TRANQUILO if voz in VOCES_TRANQUILAS else VOCES[voz] + NATURAL


def grabador(motor: str, voz: str):
    import numpy as np
    import torch

    if motor == "qwen":
        from qwen_tts import Qwen3TTSModel

        m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)

        def graba(lineas: list[str], semilla: int):
            torch.manual_seed(semilla)
            y, sr = m.generate_voice_design(
                text=" ".join(lineas), language="Spanish", instruct=ACENTO + describe(voz), max_new_tokens=1500
            )
            return np.asarray(y[0], np.float32), sr

        return graba

    import soundfile as sf
    from voxcpm import VoxCPM

    m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)

    def graba(lineas: list[str], semilla: int):
        torch.manual_seed(semilla)
        sr, partes = m.tts_model.sample_rate, []
        for i in range(0, len(lineas), 2):  # la primera parte inventa la voz; las demás la continúan
            t = " ".join(lineas[i : i + 2])
            if i == 0:
                y = m.generate(text=f"({ACENTO}{describe(voz)}){t}", cfg_value=2.0, inference_timesteps=10)
                sf.write("/tmp/ref.wav", y, sr)
                primera = t
            else:
                y = m.generate(
                    text=t,
                    prompt_wav_path="/tmp/ref.wav",
                    prompt_text=primera,
                    reference_wav_path="/tmp/ref.wav",
                    cfg_value=2.0,
                    inference_timesteps=10,
                )
            partes += [np.asarray(y, np.float32), np.zeros(int(sr * 0.2), np.float32)]
        return np.concatenate(partes), sr

    return graba


def melodia(ruta: str) -> float:
    """Cuánto sube y baja la voz, en semitonos (desviación típica): más alto = menos plana."""
    import librosa
    import numpy as np

    y, sr = librosa.load(ruta, sr=16000)
    f0, _, _ = librosa.pyin(y, fmin=65, fmax=500, sr=sr, hop_length=512)
    f = f0[np.isfinite(f0)]
    return float(np.std(12 * np.log2(f / np.median(f)))) if len(f) else 0.0


def main(texto: str, motor: str, voz: str, salida: str, minutos: float = 38) -> None:
    import numpy as np
    import soundfile as sf
    from faster_whisper import WhisperModel

    from clipfactory.voz_nacho import tono

    ini = time.time()
    lineas = [dicho(x.strip()) for x in Path(texto).read_text(encoding="utf-8").splitlines() if x.strip()]
    guion = " ".join(x.strip() for x in Path(texto).read_text(encoding="utf-8").splitlines() if x.strip())
    out = Path(salida)
    out.mkdir(parents=True, exist_ok=True)
    graba, w = grabador(motor, voz), WhisperModel("small", device="cpu", compute_type="int8")
    mejor, tarda = -9.0, 0.0
    for toma in range(3):
        if toma and (time.time() - ini + tarda) > minutos * 60:
            break
        t0 = time.time()
        y, sr = graba(lineas, 21 + toma)
        tmp = f"/tmp/toma{toma}.wav"
        sf.write(tmp, y, sr)
        seg, _ = w.transcribe(tmp, language="es", word_timestamps=True)
        oidas = [{"w": q.word, "a": q.start, "b": q.end} for s in seg for q in s.words]
        tarda = time.time() - t0
        entiende, st, ritmo = parecido(" ".join(lineas), "".join(q["w"] for q in oidas)), melodia(tmp), len(limpia(guion)) * sr / len(y)
        nota = entiende + 0.03 * min(st, 5) + 0.01 * min(ritmo, 17)
        if voz in VOCES_TRANQUILAS:  # aquí correr no puntúa, y subir el tono hasta gritar resta
            medios = [tono(z, sr)[0] for z in np.array_split(y, 4)]
            print("   tono por cuartos", [round(q) for q in medios], flush=True)
            nota = entiende + 0.02 * min(st, 4) - 0.01 * abs(ritmo - 14) - 0.3 * max(0, medios[3] / medios[0] - 1)
        print(
            motor,
            voz,
            toma,
            f"entiende {entiende:.3f} · {st:.1f} semitonos · {len(y) / sr:.1f}s · {ritmo:.1f} letras/s · tardó {tarda:.0f}s",
            flush=True,
        )
        if nota > mejor:
            mejor, nom = nota, f"{motor}-{voz}"
            sf.write(out / f"{nom}.wav", y, sr)
            (out / f"{nom}.json").write_text(
                json.dumps(
                    {
                        "nota": nota,
                        "entiende": entiende,
                        "semitonos": st,
                        "ritmo": ritmo,
                        "archivo": f"{nom}.wav",
                        "oidas": oidas,
                        "dur": len(y) / sr,
                        "texto": guion,
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )


if __name__ == "__main__":
    main(*sys.argv[1:5])
