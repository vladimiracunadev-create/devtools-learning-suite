#!/usr/bin/env python3
"""Pruebas de L06. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def base():
    db = m.crear_bd()
    db.execute("INSERT INTO region VALUES ('N','Norte')")
    db.execute("INSERT INTO hogar VALUES (1,'ABC123','N')")
    db.execute("INSERT INTO persona VALUES (1,1,30)")
    return db


def invalidos():
    db = base()
    for sql in ("INSERT INTO hogar VALUES (2,'ABC123','N')", "INSERT INTO hogar VALUES (2,'X','N')",
                "INSERT INTO hogar VALUES (2,'ZZZ999','Q')", "INSERT INTO persona VALUES (2,9,20)",
                "INSERT INTO persona VALUES (2,1,121)", "INSERT INTO persona VALUES (2,1,NULL)",
                "INSERT INTO region VALUES ('M','Norte')", "DELETE FROM region"):
        try:
            db.execute(sql)
        except m.sqlite3.IntegrityError:
            continue
        raise AssertionError("se aceptó: " + sql)


def cascada():
    db = base()
    db.execute("DELETE FROM hogar WHERE id = 1")
    assert db.execute("SELECT COUNT(*) FROM persona").fetchone() == (0,)


def main():
    casos = (invalidos, cascada,)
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
