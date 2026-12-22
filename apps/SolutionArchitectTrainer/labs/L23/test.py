#!/usr/bin/env python3
"""Pruebas de L23. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def convergencia():
    o, r = m.crear_origen(), {}
    o.execute("INSERT INTO item VALUES (1,'a')")
    o.execute("INSERT INTO item VALUES (2,'b')")
    cp = m.replicar(o, r, 0)
    assert r == {1: "a", 2: "b"} and cp == 2
    o.execute("UPDATE item SET valor='c' WHERE id=1")
    o.execute("DELETE FROM item WHERE id=2")
    nuevo = m.replicar(o, r, cp)
    assert r == {1: "c"} and nuevo == 4
    assert m.replicar(o, r, 0) == 4 and r == {1: "c"}
    assert m.replicar(o, r, nuevo) == nuevo


def main():
    casos = (convergencia,)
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
