#!/usr/bin/env python3
"""Pruebas de L20. Usa --starter para evaluar tu versión."""
import contextlib
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def atomicidad():
    db = m.crear_bd()
    m.cerrar_encuesta(db, 1)
    try:
        m.cerrar_encuesta(db, 1)
    except ValueError:
        pass
    else:
        raise AssertionError("cerró dos veces")
    assert db.execute("SELECT COUNT(*) FROM outbox").fetchone() == (1,)
    db.execute("DROP TABLE outbox")
    with contextlib.suppress(Exception):  # sin la tabla outbox el cierre debe fallar y deshacerse
        m.cerrar_encuesta(db, 2)
    assert db.execute("SELECT estado FROM encuesta WHERE id=2").fetchone() == ("abierta",)


def relay():
    db = m.crear_bd()
    m.cerrar_encuesta(db, 1)
    m.cerrar_encuesta(db, 2)
    vistos = []

    def caido(i, e):
        raise ConnectionError

    assert m.publicar_pendientes(db, caido) == 0
    assert m.publicar_pendientes(db, lambda i, e: vistos.append(e["id"])) == 2
    assert vistos == [1, 2] and m.publicar_pendientes(db, caido) == 0


def main():
    casos = (atomicidad, relay,)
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
