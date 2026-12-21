#!/usr/bin/env python3
"""Pruebas de L18. Usa --starter para evaluar tu versión."""
import importlib
import os
import pathlib
import sqlite3
import sys
import tempfile

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def q(ruta, sql):
    db = sqlite3.connect(ruta)
    try:
        with db:
            return db.execute(sql).fetchall()
    finally:
        db.close()


def ciclo():
    with tempfile.TemporaryDirectory() as d:
        o, r, n = (os.path.join(d, x) for x in ("o.db", "r.db", "n.db"))
        q(o, "CREATE TABLE t(a)")
        q(o, "INSERT INTO t VALUES (1)")
        h = m.respaldar(o, r)
        assert len(h) == 64
        q(o, "DELETE FROM t")
        m.restaurar(r, h, n)
        assert q(n, "SELECT a FROM t") == [(1,)]


def alterado():
    with tempfile.TemporaryDirectory() as d:
        o, r, n = (os.path.join(d, x) for x in ("o.db", "r.db", "n.db"))
        q(o, "CREATE TABLE t(a)")
        h = m.respaldar(o, r)
        with open(r, "ab") as f:
            f.write(b"x")
        try:
            m.restaurar(r, h, n)
        except ValueError:
            assert not os.path.exists(n)
            return
        raise AssertionError("se aceptó un respaldo alterado")


def rpo():
    assert m.cumple_rpo(100, 400, 300) and not m.cumple_rpo(100, 401, 300)


def main():
    casos = (ciclo, alterado, rpo,)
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
