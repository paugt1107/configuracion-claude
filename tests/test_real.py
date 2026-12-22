import numpy as np
from PIL import Image

from clipfactory import real


def _foto(tmp_path, w=1600, h=900):
    p = tmp_path / "f.jpg"
    Image.fromarray(np.full((h, w, 3), 180, np.uint8)).save(p)
    return str(p)


def test_cuadros_llenan_pantalla_sin_bordes(tmp_path, monkeypatch):
    monkeypatch.setattr(real, "FPS", 5)
    f = _foto(tmp_path)
    fr = list(real.cuadros({"planos": [{"foto": f, "de": [0, 0, 1], "a": [1, 1, 1]}, {"foto": f}]}, 1.0))
    assert len(fr) == 5 and fr[0].shape == (real.H, real.W, 3)
    assert min(int(a.min()) for a in fr) > 30  # ni en las esquinas se ve el borde negro


def test_monedas_mas_claras_que_el_fondo(tmp_path, monkeypatch):
    monkeypatch.setattr(real, "FPS", 4)
    f = _foto(tmp_path)
    fr = list(real.cuadros({"planos": [{"foto": f, "luz": 0.3, "monedas": {"foto": f, "n": 17, "r": 0.2}}]}, 1.5))
    assert int(fr[-1].max()) > int(np.median(fr[-1])) + 60


def test_creditos_por_plano(tmp_path, monkeypatch):
    monkeypatch.setattr(real, "REALES", tmp_path)
    (tmp_path / "creditos.json").write_text('{"a.jpg": "A", "b.jpg": "B"}')
    assert real.creditos({"planos": [{"foto": "a", "monedas": {"foto": "b"}}, {"foto": "a"}]}) == ["A", "B"]


def test_ligera_pide_miniatura_estandar():
    from clipfactory.candidatas import ligera

    u = "https://upload.wikimedia.org/wikipedia/commons/3/32/Tambiolo.jpg?utm=x"
    assert ligera(u, 1248) == "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Tambiolo.jpg/960px-Tambiolo.jpg"
    assert ligera("https://live.staticflickr.com/a_b.jpg", 1024) == "https://live.staticflickr.com/a_b.jpg"
