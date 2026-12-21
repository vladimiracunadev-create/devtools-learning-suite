"""L12 - Idempotencia con clave de solicitud."""
import hashlib  # noqa: F401 (lo usarás en los TODO)
import json  # noqa: F401 (lo usarás en los TODO)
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
    # TODO: Huella, búsqueda de clave, efecto y registro en una transacción.
    raise NotImplementedError("registrar_pago_ficticio")
