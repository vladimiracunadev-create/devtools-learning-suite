#!/usr/bin/env python3
"""Pruebas de L01. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def filtro():
    db = m.crear_bd()
    assert m.activas_de_region(db, "Norte") == [(1,)]
    assert m.activas_de_region(db, "' OR 1=1 --") == []


def agregacion():
    assert m.total_por_region(m.crear_bd()) == [("Centro", 2), ("Norte", 2), ("Sur", 1)]


def ausencias():
    assert m.activas_sin_respuesta(m.crear_bd()) == [(5,)]


def main():
    casos = (filtro, agregacion, ausencias,)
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
