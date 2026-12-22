#!/usr/bin/env python3
"""Pruebas de L03. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def mismo_resultado():
    db = m.crear_bd()
    antes = db.execute(m.LENTA).fetchone()
    m.crear_indice(db)
    assert antes[0] > 0
    assert db.execute(m.consulta_optimizada()).fetchone() == antes


def usa_indice():
    db = m.crear_bd()
    assert "SCAN" in m.plan(db, m.LENTA)
    m.crear_indice(db)
    p = m.plan(db, m.consulta_optimizada())
    assert "SEARCH" in p and "region=?" in p and "fecha>?" in p, p


def main():
    casos = (mismo_resultado, usa_indice,)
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
