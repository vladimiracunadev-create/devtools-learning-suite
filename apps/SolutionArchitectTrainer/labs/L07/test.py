#!/usr/bin/env python3
"""Pruebas de L07. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sqlite3
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def transformacion():
    validas, rechazos = m.transformar(m.FUENTE)
    assert validas == [("A1", "Norte", 1000), ("A4", "Centro", 700)], validas
    assert [n for n, _ in rechazos] == [3, 4, 5]
    assert all(motivo for _, motivo in rechazos)


def recarga():
    db = sqlite3.connect(":memory:")
    m.cargar(db, m.transformar(m.FUENTE)[0])
    m.cargar(db, m.transformar(m.FUENTE)[0])
    m.cargar(db, [("A1", "Norte", 1200)])
    assert db.execute("SELECT * FROM destino ORDER BY folio").fetchall() == [("A1","Norte",1200),("A4","Centro",700)]


def main():
    casos = (transformacion, recarga,)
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
