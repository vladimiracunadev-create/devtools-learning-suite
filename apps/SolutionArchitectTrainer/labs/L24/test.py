#!/usr/bin/env python3
"""Pruebas de L24. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def calculos():
    assert m.concurrencia(200, 0.25) == 50
    assert m.replicas(700, 100) == 11
    assert m.replicas(100, 100, utilizacion=1, reserva=0) == 1
    assert m.replicas(101, 100, utilizacion=1, reserva=0) == 2
    assert abs(m.almacenamiento_gb(1_000_000, 1000, 100, copias=3) - 390) < 1e-6
    assert m.cuello({"api": 900, "db": 400, "cola": 2000}, 300) == ("db", 0.75)


def main():
    casos = (calculos,)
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
