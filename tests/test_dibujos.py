"""Dibujos animados: una sola animación continua, con gestos clavados a la voz."""

import re
from pathlib import Path

from clipfactory import short_job


def test_unir_dibujos_reparte_palabras_y_cifras():
    ws = [{"text": t, "start": i * 0.5, "end": i * 0.5 + 0.4} for i, t in enumerate(["Hay", "cien", "mil", "bolas.", "Gana", "una."])]
    sc = [{"kind": "dibujo", "escena": "bolsa", "clave": ["100000"]}, {"kind": "dibujo", "escena": "gordo", "clave": ["una"]}]
    (d,) = short_job.unir_dibujos(sc, ws, [0.0, 1.92], 3.5)
    assert [[p["w"] for p in e["palabras"]] for e in d["escenas"]] == [["Hay", "100.000", "bolas."], ["Gana", "una."]]
    assert d["tipo"] == "dibujos" and d["dur"] == 3.5


def test_guiones_usan_dibujos_que_existen():
    import yaml

    js = Path("clipfactory/escena3d/dibujos/escenas.js").read_text(encoding="utf-8")
    hay = set(re.findall(r"^  (\w+)\(t, w, d(?:, q)?\)", js, re.M)) | set(re.findall(r"^E\.(\w+) = ", js, re.M))
    piezas, extras = (set(re.findall(r"(?:^  |, )(\w+): \((?:t|\)|k)", js.split(f"const {n} = {{")[1].split("\n};")[0], re.M)) for n in ("PIEZA", "EXTRA"))
    piezas |= set(re.findall(r"^  (\w+): \((?:t|\))", Path("clipfactory/escena3d/dibujos/chica.js").read_text(encoding="utf-8").split("export const nuevas")[1], re.M))
    decorados = set(re.findall(r"^  (\w+): \(", Path("clipfactory/escena3d/dibujos/decorados.js").read_text(encoding="utf-8"), re.M))
    cine = set(re.findall(r"^  (\w+)(?:\(\) \{ const E = (?:real\()?escena|: enMovil\()", Path("clipfactory/escena3d/dibujos/cine.js").read_text(encoding="utf-8"), re.M))
    for f in Path("canal-youtube/guiones").glob("S*.yaml"):
        for e in yaml.safe_load(f.read_text(encoding="utf-8")).get("escenas") or []:
            t = e.get("tarjeta") or {}
            if t.get("kind") != "dibujo":
                continue
            planos = t.get("planos") or [{"dibujo": t.get("escena")}]
            for p in planos:
                assert p.get("foto") or p.get("video") or p.get("cine") in cine or p.get("dibujo") in hay, f"{f.name}: falta el dibujo {p}"
                assert p.get("fondo", "noche") in decorados, f"{f.name}: falta el fondo {p['fondo']}"
                for z in p.get("piezas") or []:
                    assert z["p"] in piezas and set(z.get("con") or []) <= extras, f"{f.name}: falta la pieza {z}"
                    for k in ("a", "z"):  # la palabra que la hace entrar o salir se dice en la frase
                        if isinstance(z.get(k), str):
                            assert short_job.cortes_de({"ini": 0, "planos": [{"en": z[k]}], "palabras": [{"w": w, "a": i, "b": i} for i, w in enumerate(e["texto"].split())]})
            ws = [{"w": w, "a": i, "b": i + 0.9} for i, w in enumerate(e["texto"].replace("cien mil", "100.000").split())]
            cortes = short_job.cortes_de({"ini": 0, "planos": planos, "palabras": ws})  # falla si una palabra no se dice
            assert cortes == sorted(cortes), f"{f.name}: planos desordenados en «{e['texto']}»"


def test_escudos_de_los_partidos_existen_todos():
    """Un partido sin su escudo rompería el vídeo a mitad de producción."""
    import yaml

    from clipfactory import escena3d

    d = yaml.safe_load(Path("canal-youtube/guiones/S010.yaml").read_text(encoding="utf-8"))
    escenas = [e["tarjeta"] for e in d["escenas"]]
    partidos = [p for e in escenas for p in e["planos"] if p.get("dibujo") == "partido"]
    dados = escena3d.escudos_de(escenas)
    assert len(partidos) == 9 and all(p["local"] in dados and p["visita"] in dados for p in partidos)


def test_si_fallan_los_dibujos_no_hay_video(monkeypatch, tmp_path):
    """Un fallo del navegador no puede acabar en un vídeo con una tarjeta fija dado por bueno."""
    import pytest

    from clipfactory import escena3d, motion

    def falla(*a, **k):
        raise TimeoutError("captura")

    monkeypatch.setattr(escena3d, "clip", falla)
    with pytest.raises(RuntimeError, match="No se pudo dibujar"):
        motion.build([{"kind": "3d", "tipo": "dibujos", "escenas": [], "dur": 1.0}], [], tmp_path / "v.mp4", "x.wav", premixed=True)
