"""L20 - Patrón Transactional Outbox."""
import json  # noqa: F401 (lo usarás en los TODO)
import sqlite3


def crear_bd():
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE encuesta(id INTEGER PRIMARY KEY, estado TEXT);
        CREATE TABLE outbox(id INTEGER PRIMARY KEY AUTOINCREMENT, evento TEXT, publicado INTEGER DEFAULT 0);
        INSERT INTO encuesta VALUES (1,'abierta'),(2,'abierta');
    """)
    return db


def cerrar_encuesta(db, ident):
    """Cierra y encola {"tipo":"EncuestaCerrada","id":ident}; ValueError si no estaba abierta."""
    # TODO: UPDATE e INSERT en la misma transacción.
    raise NotImplementedError("cerrar_encuesta")


def publicar_pendientes(db, publicar):
    """publicar(id_evento, dict). Se detiene ante ConnectionError; devuelve cuántos publicó."""
    # TODO: Publica en orden y marca tras el éxito.
    raise NotImplementedError("publicar_pendientes")
