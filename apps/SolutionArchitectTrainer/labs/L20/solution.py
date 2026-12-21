"""L20 - Patrón Transactional Outbox."""
import json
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
    with db:
        cur = db.execute("UPDATE encuesta SET estado='cerrada' WHERE id=? AND estado='abierta'", (ident,))
        if cur.rowcount != 1:
            raise ValueError("no está abierta")
        db.execute("INSERT INTO outbox(evento) VALUES (?)",
                   (json.dumps({"tipo": "EncuestaCerrada", "id": ident}),))


def publicar_pendientes(db, publicar):
    """publicar(id_evento, dict). Se detiene ante ConnectionError; devuelve cuántos publicó."""
    filas = db.execute("SELECT id, evento FROM outbox WHERE publicado=0 ORDER BY id").fetchall()
    n = 0
    for ident, evento in filas:
        try:
            publicar(ident, json.loads(evento))
        except ConnectionError:
            break
        with db:
            db.execute("UPDATE outbox SET publicado=1 WHERE id=?", (ident,))
        n += 1
    return n
