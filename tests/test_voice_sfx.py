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


def test_voz_corrida_acorta_pausas_y_cuadra(tmp_path, monkeypatch):
    def falso(provider, text, style, out):
        voice._tono(text, style, out)
        return [{"text": "Hola.", "start": 0.1, "end": 0.4}, {"text": "Adiós.", "start": 1.4, "end": 1.7}]

    monkeypatch.setattr(voice, "synth_line", falso)
    r = voice._corrida(["Hola.", "Adiós."], tmp_path, "tono")
    assert abs(r["words"][1]["start"] - r["words"][0]["end"] - 0.3) < 0.01


def test_con_signos_devuelve_la_puntuacion():
    ws = [{"text": t, "start": 0, "end": 0} for t in ["Sabes", "algo", "Hay", "100.000", "bolas"]]
    assert [w["text"] for w in voice.con_signos("¿Sabes algo? Hay cien mil bolas.", ws)] == ["¿Sabes", "algo?", "Hay", "100.000", "bolas."]
