#!/usr/bin/env python3
"""Pruebas de L05. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys
import tempfile
import threading

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def conflicto():
    with tempfile.TemporaryDirectory() as d:
        ruta = d + "/c.db"
        m.crear_bd(ruta)
        a, b = m.conectar(ruta), m.conectar(ruta)
        va, vb = m.leer(a), m.leer(b)
        assert m.actualizar(a, va[0] + 1, va[1]) is True
        assert m.actualizar(b, vb[0] + 1, vb[1]) is False
        assert m.leer(b) == (1, 1)
        a.close()
        b.close()


def hilos():
    with tempfile.TemporaryDirectory() as d:
        ruta = d + "/c.db"
        m.crear_bd(ruta)
        errores = []

        def trabajo():
            try:
                m.incrementar(ruta, 25)
            except BaseException as e:
                errores.append(e)

        ts = [threading.Thread(target=trabajo) for _ in range(8)]
        for t in ts:
            t.start()
        for t in ts:
            t.join()
        assert not errores, errores[0]
        db = m.conectar(ruta)
        assert m.leer(db)[0] == 200
        db.close()


def main():
    casos = (conflicto, hilos,)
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
