#!/usr/bin/env python3
"""Pruebas de L12. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def total(db):
    return db.execute("SELECT COUNT(*) FROM viatico").fetchone()[0]


def repeticion():
    db = m.crear_bd()
    a = m.registrar_pago_ficticio(db, "k1", {"persona": "p", "monto": 5})
    b = m.registrar_pago_ficticio(db, "k1", {"monto": 5, "persona": "p"})
    assert a == b and total(db) == 1
    m.registrar_pago_ficticio(db, "k2", {"persona": "p", "monto": 5})
    assert total(db) == 2


def conflicto():
    db = m.crear_bd()
    m.registrar_pago_ficticio(db, "k1", {"persona": "p", "monto": 5})
    try:
        m.registrar_pago_ficticio(db, "k1", {"persona": "p", "monto": 6})
    except m.Conflicto:
        assert total(db) == 1
        return
    raise AssertionError("faltó el conflicto")


def main():
    casos = (repeticion, conflicto,)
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
