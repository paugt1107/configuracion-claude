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
    hay = set(re.findall(r"^  (\w+)\(t, w, d(?:, q)?\)", js, re.M))
    for f in Path("canal-youtube/guiones").glob("S*.yaml"):
        for e in yaml.safe_load(f.read_text(encoding="utf-8")).get("escenas") or []:
            t = e.get("tarjeta") or {}
            if t.get("kind") != "dibujo":
                continue
            planos = t.get("planos") or [{"dibujo": t.get("escena")}]
            for p in planos:
                assert p.get("foto") or p.get("video") or p["dibujo"] in hay, f"{f.name}: falta el dibujo {p}"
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
