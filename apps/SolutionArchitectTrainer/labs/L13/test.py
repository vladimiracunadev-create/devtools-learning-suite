#!/usr/bin/env python3
"""Pruebas de L13. Usa --starter para evaluar tu versión."""
import importlib
import json
import pathlib
import sys
import tempfile

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def propia():
    with tempfile.TemporaryDirectory() as d:
        ruta = d + "/compose.yaml"
        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(m.configuracion(), f)
        with open(ruta, encoding="utf-8") as f:
            c = json.load(f)
    api, db = c["services"]["api"], c["services"]["db"]
    assert api["depends_on"]["db"]["condition"] == "service_healthy"
    assert "healthcheck" in db and "ports" not in db and db["volumes"]
    assert all(":" in s["image"] and "latest" not in s["image"] for s in (api, db))
    assert m.validar(c) == []


def insegura():
    mala = {"services": {"api": {"image": "x/api"}, "db": {"image": "postgres:latest", "ports": ["5432:5432"],
            "environment": {"POSTGRES_PASSWORD": "ficticia"}}}}
    assert m.validar(mala) == ["latest", "puerto-db", "root", "salud", "secreto"]


def main():
    casos = (propia, insegura,)
    fallos = 0
    for caso in casos:
        try:
            caso()
            print("OK   ", caso.__name__)
        except NotImplementedError as error:
            fallos += 1
            print("FALLA", caso.__name__, "- pendiente:", error)
        except Exception as error:
            fallos += 1
            print("FALLA", caso.__name__, "-", type(error).__name__, error)
    print(f"{len(casos) - fallos}/{len(casos)} casos correctos")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
