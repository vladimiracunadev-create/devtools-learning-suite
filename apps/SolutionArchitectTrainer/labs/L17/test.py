#!/usr/bin/env python3
"""Pruebas de L17. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


K = b"clave-ficticia-de-laboratorio"


def tokens():
    t = m.firmar({"sub": "ana", "exp": 100}, K)
    assert m.verificar(t, K, 50)["sub"] == "ana"
    assert m.verificar(t, K, 100) is None
    assert m.verificar(t, b"otra", 50) is None
    otro = m.firmar({"sub": "admin", "exp": 100}, b"otra")
    assert m.verificar(otro.split(".")[0] + "." + t.split(".")[1], K, 50) is None
    assert m.verificar("basura", K, 0) is None


def limite():
    c = m.Cubeta(2, 1, 0)
    assert [c.permitir(0), c.permitir(0), c.permitir(0)] == [True, True, False]
    assert c.permitir(1) is True and c.permitir(1) is False
    assert [c.permitir(100), c.permitir(100), c.permitir(100)] == [True, True, False]


def objetos():
    o = {"propietario": "ana", "region": "N"}
    assert m.puede_leer({"sub": "ana"}, o)
    assert m.puede_leer({"sub": "s", "rol": "supervisor", "region": "N"}, o)
    assert not m.puede_leer({"sub": "s", "rol": "supervisor", "region": "S"}, o)
    assert not m.puede_leer({"sub": "beto"}, o) and not m.puede_leer(None, o)


def main():
    casos = (tokens, limite, objetos,)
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
