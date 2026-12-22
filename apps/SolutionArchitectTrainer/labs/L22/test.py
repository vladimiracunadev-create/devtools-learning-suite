#!/usr/bin/env python3
"""Pruebas de L22. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


FILAS = [{"rut": f"ficticio-{i}", "nombre": f"Persona {i}", "edad": e, "comuna": c, "ingreso": i}
         for i, (e, c) in enumerate([(31, "A"), (34, "A"), (39, "A"), (31, "B"), (70, "A")])]


def seudonimos():
    a = m.seudonimo("x", b"k1")
    assert a == m.seudonimo("x", b"k1") != m.seudonimo("x", b"k2") and len(a) == 16
    assert m.generalizar(30) == "30-39" and m.generalizar(9) == "0-9"


def grupos():
    salida, suprimidas = m.anonimizar(FILAS, b"k", 3)
    assert len(salida) == 3 and suprimidas == 2
    assert all(set(f) == {"id", "tramo", "comuna", "ingreso"} for f in salida)
    assert "Persona" not in str(salida) and "ficticio" not in str(salida)


def main():
    casos = (seudonimos, grupos,)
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
