"""L05 - Concurrencia y bloqueo optimista."""
import sqlite3


def conectar(ruta):
    return sqlite3.connect(ruta, timeout=30, isolation_level=None)


def crear_bd(ruta):
    db = conectar(ruta)
    db.execute("CREATE TABLE contador(id INTEGER PRIMARY KEY, valor INTEGER, version INTEGER)")
    db.execute("INSERT INTO contador VALUES (1, 0, 0)")
    db.close()


def leer(db):
    """(valor, version)."""
    return db.execute("SELECT valor, version FROM contador WHERE id = 1").fetchone()


def actualizar(db, valor, version_leida):
    """True solo si nadie cambió la fila desde la lectura."""
    cur = db.execute("UPDATE contador SET valor = ?, version = version + 1 WHERE id = 1 AND version = ?",
                     (valor, version_leida))
    return cur.rowcount == 1


def incrementar(ruta, veces):
    """Suma `veces` unidades reintentando ante conflicto."""
    db = conectar(ruta)
    try:
        for _ in range(veces):
            while True:
                valor, version = leer(db)
                if actualizar(db, valor + 1, version):
                    break
    finally:
        db.close()
