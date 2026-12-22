"""L04 - Transacciones atómicas y SAVEPOINT."""
import sqlite3


def crear_bd():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE cupo(persona TEXT PRIMARY KEY, n INTEGER NOT NULL CHECK (n >= 0))")
    db.executemany("INSERT INTO cupo VALUES (?,?)", [("ana", 10), ("beto", 2)])
    return db


def transferir(db, origen, destino, cantidad):
    """Mueve cupos; lanza ValueError y no cambia nada si no es posible."""
    # TODO: BEGIN, dos UPDATE, COMMIT o ROLLBACK.
    raise NotImplementedError("transferir")


def cargar_lote(db, filas):
    """Inserta (persona, n); devuelve las personas rechazadas sin abortar el resto."""
    # TODO: SAVEPOINT por fila.
    raise NotImplementedError("cargar_lote")
