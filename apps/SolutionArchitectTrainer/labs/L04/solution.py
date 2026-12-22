"""L04 - Transacciones atómicas y SAVEPOINT."""
import sqlite3


def crear_bd():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE cupo(persona TEXT PRIMARY KEY, n INTEGER NOT NULL CHECK (n >= 0))")
    db.executemany("INSERT INTO cupo VALUES (?,?)", [("ana", 10), ("beto", 2)])
    return db


def transferir(db, origen, destino, cantidad):
    """Mueve cupos; lanza ValueError y no cambia nada si no es posible."""
    if cantidad <= 0:
        raise ValueError("cantidad inválida")
    db.execute("BEGIN IMMEDIATE")
    try:
        suma = db.execute("UPDATE cupo SET n = n + ? WHERE persona = ?", (cantidad, destino))
        resta = db.execute("UPDATE cupo SET n = n - ? WHERE persona = ?", (cantidad, origen))
        if suma.rowcount != 1 or resta.rowcount != 1:
            raise ValueError("persona inexistente")
        db.execute("COMMIT")
    except sqlite3.IntegrityError as error:
        db.execute("ROLLBACK")
        raise ValueError("saldo insuficiente") from error
    except ValueError:
        db.execute("ROLLBACK")
        raise


def cargar_lote(db, filas):
    """Inserta (persona, n); devuelve las personas rechazadas sin abortar el resto."""
    rechazadas = []
    db.execute("BEGIN")
    for persona, n in filas:
        db.execute("SAVEPOINT fila")
        try:
            db.execute("INSERT INTO cupo VALUES (?,?)", (persona, n))
        except sqlite3.IntegrityError:
            db.execute("ROLLBACK TO fila")
            rechazadas.append(persona)
        db.execute("RELEASE fila")
    db.execute("COMMIT")
    return rechazadas
