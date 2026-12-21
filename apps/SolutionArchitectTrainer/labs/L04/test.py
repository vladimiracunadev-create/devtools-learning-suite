#!/usr/bin/env python3
"""Pruebas de L04. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def saldos(db):
    return dict(db.execute("SELECT persona, n FROM cupo"))


def falla(db, *a):
    try:
        m.transferir(db, *a)
    except ValueError:
        return True
    return False


def exito():
    db = m.crear_bd()
    m.transferir(db, "ana", "beto", 4)
    assert saldos(db) == {"ana": 6, "beto": 6}


def reversa():
    db = m.crear_bd()
    assert falla(db, "beto", "ana", 5)
    assert falla(db, "ana", "nadie", 1)
    assert falla(db, "nadie", "ana", 1)
    assert falla(db, "ana", "beto", -1)
    assert saldos(db) == {"ana": 10, "beto": 2}


def lote():
    db = m.crear_bd()
    assert m.cargar_lote(db, [("caro", 1), ("ana", 3), ("dani", -1), ("eva", 2)]) == ["ana", "dani"]
    assert saldos(db) == {"ana": 10, "beto": 2, "caro": 1, "eva": 2}


def main():
    casos = (exito, reversa, lote,)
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
