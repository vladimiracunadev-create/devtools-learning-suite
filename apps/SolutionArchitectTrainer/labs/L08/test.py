#!/usr/bin/env python3
"""Pruebas de L08. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


OK = {"edad": 30, "sexo": "F", "horas": 40}


def validos():
    assert m.validar(OK) == []
    assert m.validar({**OK, "horas": 80}) == [("horas_altas", "aviso")]


def errores():
    assert {r for r, _ in m.validar({"edad": "x", "sexo": "?", "horas": 999})} == {"edad", "sexo", "horas"}
    assert ("coherencia", "error") in m.validar({**OK, "edad": 10})
    assert ("edad", "error") in m.validar({})
    assert ("edad", "error") in m.validar({**OK, "edad": True})


def conteo():
    assert m.resumen([OK, {**OK, "horas": 80}, {}]) == {"validos": 2, "invalidos": 1}


def main():
    casos = (validos, errores, conteo,)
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
