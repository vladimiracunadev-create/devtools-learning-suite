#!/usr/bin/env python3
"""Pruebas de L21. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def mal():
    raise TimeoutError


def intentar(c, f):
    try:
        return c.llamar(f)
    except (TimeoutError, m.Abierto) as e:
        return type(e).__name__


def estados():
    t = [0]
    c = m.Circuito(2, 10, lambda: t[0])
    assert intentar(c, mal) == "TimeoutError" and c.estado == "cerrado"
    assert intentar(c, lambda: 1) == 1
    intentar(c, mal)
    assert c.estado == "cerrado"
    intentar(c, mal)
    assert c.estado == "abierto"
    llamadas = []
    assert intentar(c, lambda: llamadas.append(1)) == "Abierto" and not llamadas
    t[0] = 10
    assert c.estado == "semiabierto"
    intentar(c, mal)
    assert c.estado == "abierto"
    t[0] = 20
    assert intentar(c, lambda: 7) == 7 and c.estado == "cerrado"


def main():
    casos = (estados,)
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
