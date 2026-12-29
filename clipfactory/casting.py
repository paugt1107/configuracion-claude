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
NATURAL = " Sounds like a real person chatting with a friend: spontaneous, lively and varied intonation, flowing sentences without long pauses, never like an announcer reading a text."
VOCES = {
    "abuelo-bar": "Man of about 68, warm, slightly raspy low voice, friendly and mischievous, telling a juicy story at the bar with a smile.",
    "abuelo-guason": "Man of about 62, bright and expressive voice, witty and cheeky, very animated, amused by what he is telling, quick pace.",
    "narrador": "Man of about 55, deep, rich and velvety voice, calm and trustworthy storyteller who keeps you hooked, medium pace.",
    "vecino": "Man of about 50, natural medium-pitched everyday voice, close and down to earth, a bit indignant and funny, conversational pace.",
}
MOTORES = ["qwen", "vox"]


def grabador(motor: str, voz: str):
    import numpy as np
    import torch

    if motor == "qwen":
        from qwen_tts import Qwen3TTSModel

        m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)

        def graba(lineas: list[str], semilla: int):
            torch.manual_seed(semilla)
            y, sr = m.generate_voice_design(
                text=" ".join(lineas), language="Spanish", instruct=ACENTO + VOCES[voz] + NATURAL, max_new_tokens=1500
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
                y = m.generate(text=f"({ACENTO}{VOCES[voz]}{NATURAL}){t}", cfg_value=2.0, inference_timesteps=10)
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


def main(texto: str, motor: str, voz: str, salida: str, minutos: float = 38) -> None:
    import soundfile as sf
    from faster_whisper import WhisperModel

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
        nota = parecido(" ".join(lineas), "".join(q["w"] for q in oidas))
        print(
            motor,
            voz,
            toma,
            round(nota, 3),
            f"{len(y) / sr:.1f}s",
            f"{len(limpia(guion)) * sr / len(y):.1f} letras/s",
            f"tardó {tarda:.0f}s",
            flush=True,
        )
        if nota > mejor:
            mejor, nom = nota, f"{motor}-{voz}"
            sf.write(out / f"{nom}.wav", y, sr)
            (out / f"{nom}.json").write_text(
                json.dumps({"nota": nota, "archivo": f"{nom}.wav", "oidas": oidas, "dur": len(y) / sr, "texto": guion}, ensure_ascii=False),
                encoding="utf-8",
            )


if __name__ == "__main__":
    main(*sys.argv[1:5])
