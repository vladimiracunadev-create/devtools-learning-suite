"""L23 - Change Data Capture con triggers y checkpoint."""
import sqlite3


def crear_origen():
    """item(id, valor) y cambios(seq, op 'I'|'U'|'D', id, valor) alimentada por triggers."""
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE item(id INTEGER PRIMARY KEY, valor TEXT);
        CREATE TABLE cambios(seq INTEGER PRIMARY KEY AUTOINCREMENT, op TEXT, id INTEGER, valor TEXT);
        CREATE TRIGGER t_i AFTER INSERT ON item BEGIN
            INSERT INTO cambios(op, id, valor) VALUES ('I', new.id, new.valor); END;
        CREATE TRIGGER t_u AFTER UPDATE ON item BEGIN
            INSERT INTO cambios(op, id, valor) VALUES ('U', new.id, new.valor); END;
        CREATE TRIGGER t_d AFTER DELETE ON item BEGIN
            INSERT INTO cambios(op, id, valor) VALUES ('D', old.id, NULL); END;
    """)
    return db


def replicar(origen, replica, desde):
    """Aplica al dict `replica` los cambios con seq > desde y devuelve el nuevo checkpoint."""
    for seq, op, ident, valor in origen.execute(
            "SELECT seq, op, id, valor FROM cambios WHERE seq > ? ORDER BY seq", (desde,)):
        if op == "D":
            replica.pop(ident, None)
        else:
            replica[ident] = valor
        desde = seq
    return desde
