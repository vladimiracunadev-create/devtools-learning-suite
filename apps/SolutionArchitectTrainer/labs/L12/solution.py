"""L12 - Idempotencia con clave de solicitud."""
import hashlib
import json
import sqlite3


class Conflicto(Exception):
    """La clave ya se usó con otra solicitud."""


def crear_bd():
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE viatico(id INTEGER PRIMARY KEY, persona TEXT, monto INTEGER);
        CREATE TABLE idempotencia(clave TEXT PRIMARY KEY, huella TEXT, respuesta TEXT);
    """)
    return db


def registrar_pago_ficticio(db, clave, solicitud):
    """Registra {"persona","monto"} una vez por clave y devuelve {"id","monto"}."""
    huella = hashlib.sha256(json.dumps(solicitud, sort_keys=True).encode()).hexdigest()
    with db:
        previa = db.execute("SELECT huella, respuesta FROM idempotencia WHERE clave = ?", (clave,)).fetchone()
        if previa:
            if previa[0] != huella:
                raise Conflicto(clave)
            return json.loads(previa[1])
        cur = db.execute("INSERT INTO viatico(persona, monto) VALUES (?,?)",
                         (solicitud["persona"], solicitud["monto"]))
        respuesta = {"id": cur.lastrowid, "monto": solicitud["monto"]}
        db.execute("INSERT INTO idempotencia VALUES (?,?,?)", (clave, huella, json.dumps(respuesta)))
    return respuesta
