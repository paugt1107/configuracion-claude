from conftest import needs_ffmpeg

from clipfactory import media, sfx, voice


@needs_ffmpeg
def test_produce_line_by_line_offline(tmp_path):
    lines = ["¿Sabías que esto es una prueba?", "Segunda frase con más palabras aquí.", "Y cierre."]
    r = voice.produce(lines, tmp_path, provider="tono")
    spans = r["lines"]
    assert [s["style"] for s in spans] == ["gancho", "narracion", "cierre"]
    assert all(a["end"] <= b["start"] for a, b in zip(spans, spans[1:]))
    assert len(r["words"]) == sum(len(l.split()) for l in lines)
    assert abs(media.duration(r["audio"]) - spans[-1]["end"]) < 0.3


@needs_ffmpeg
def test_mix_with_sfx_and_music(tmp_path):
    r = voice.produce(["Hola mundo de prueba.", "Fin."], tmp_path, provider="tono")
    out = sfx.mix(r["audio"], [(0.0, "impacto"), (1.0, "whoosh"), (1.5, "tic")], tmp_path / "mix.wav", music=True)
    assert abs(media.duration(str(out)) - (media.duration(r["audio"]) + 0.6)) < 0.15
    assert media.has_audio(str(out))


def test_provider_chain_fallbacks(monkeypatch):
    monkeypatch.setenv("ELEVENLABS_API_KEY", "x")
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    assert voice.provider_chain("auto") == ["elevenlabs", "edge"]
    monkeypatch.delenv("ELEVENLABS_API_KEY")
    assert voice.provider_chain("auto") == ["edge"]
    assert voice.provider_chain("tono") == ["tono"]


def test_pronunciacion_jason_suena_yeison_pero_se_lee_jason():
    from clipfactory import voice

    tabla = {"Jason": "Yeison"}
    assert voice.pronunciar("Lucía y Jason, ¿Jason?", tabla) == "Lucía y Yeison, ¿Yeison?"
    ws = voice.restaurar([{"text": "Yeison,", "start": 0, "end": 1}], tabla)
    assert ws[0]["text"] == "Jason,"


def test_voz_corrida_reparte_frases(tmp_path):
    lines = ["Hola a todos.", "Hay cien mil bolas aquí.", "Y solo una es tuya."]
    ws = ["Hola", "a", "todos", "Hay", "100.000", "bolas", "aquí", "Y", "solo", "una", "es", "tuya"]
    sp = voice.repartir(lines, [{"text": w, "start": i * 0.3, "end": i * 0.3 + 0.2} for i, w in enumerate(ws)])
    assert [s["start"] for s in sp] == [0.0, 0.9, 2.1]


def test_voz_corrida_corta_el_sonido_igual_que_los_tiempos(tmp_path, monkeypatch):
    """Tres pitidos con pausas de 1 s: los pitidos tienen que SONAR donde dicen los tiempos (no basta con mover los tiempos)."""
    import subprocess

    import numpy as np

    marcas = [(0.2, 0.6), (1.6, 2.0), (3.0, 3.4)]

    def falso(provider, text, style, out):
        on = "+".join(f"between(t,{a},{b})" for a, b in marcas)
        src = f"aevalsrc='0.5*sin(2*PI*440*t)*({on})':d=4.2:s=48000"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", src, "-f", "wav", str(out)], check=True)
        return [{"text": x, "start": a, "end": b} for x, (a, b) in zip(["Uno", "Dos", "tres"], marcas)]

    monkeypatch.setattr(voice, "synth_line", falso)
    r = voice._corrida(["Uno.", "Dos, tres."], tmp_path, "tono")
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", r["audio"], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True)
    x = np.abs(np.frombuffer(raw.stdout, np.float32))
    e = np.array([x[i : i + 160].max() for i in range(0, len(x) - 160, 160)]) > 0.05
    subidas = [i / 100 for i in range(1, len(e)) if e[i] and not e[max(0, i - 8) : i].any()]
    assert len(subidas) == 3
    assert all(abs(s - w["start"]) < 0.06 for s, w in zip(subidas, r["words"]))
    assert abs(r["words"][1]["start"] - r["words"][0]["end"] - voice.PAUSA_FRASE) < 0.03
    assert abs(r["words"][2]["start"] - r["words"][1]["end"] - voice.PAUSA_DENTRO) < 0.03


def test_con_signos_devuelve_la_puntuacion():
    ws = [{"text": t, "start": 0, "end": 0} for t in ["Sabes", "algo", "Hay", "100.000", "bolas"]]
    assert [w["text"] for w in voice.con_signos("¿Sabes algo? Hay cien mil bolas.", ws)] == ["¿Sabes", "algo?", "Hay", "100.000", "bolas."]
