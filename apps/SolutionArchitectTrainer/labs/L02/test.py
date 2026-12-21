#!/usr/bin/env python3
"""Pruebas de L02. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def ventana():
    assert m.ranking(m.crear_bd()) == [("N","beto",1),("N","caro",1),("N","ana",3),("S","dani",1)]


def suma():
    assert m.acumulado(m.crear_bd()) == [(1,5),(2,8),(3,12)]


def jerarquia():
    db = m.crear_bd()
    assert m.descendientes(db, 1) == [("a",1),("b",1),("a1",2)]
    assert m.descendientes(db, 4) == []


def main():
    casos = (ventana, suma, jerarquia,)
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
