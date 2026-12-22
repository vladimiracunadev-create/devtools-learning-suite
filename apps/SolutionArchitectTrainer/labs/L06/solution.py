"""L06 - Integridad declarativa del modelo."""
import sqlite3


def crear_bd():
    """Tablas region(codigo, nombre), hogar(id, folio, region_codigo) y persona(id, hogar_id, edad)."""
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript("""
        CREATE TABLE region(codigo TEXT PRIMARY KEY, nombre TEXT NOT NULL UNIQUE);
        CREATE TABLE hogar(
            id INTEGER PRIMARY KEY,
            folio TEXT NOT NULL UNIQUE CHECK (length(folio) = 6),
            region_codigo TEXT NOT NULL REFERENCES region(codigo));
        CREATE TABLE persona(
            id INTEGER PRIMARY KEY,
            hogar_id INTEGER NOT NULL REFERENCES hogar(id) ON DELETE CASCADE,
            edad INTEGER NOT NULL CHECK (edad BETWEEN 0 AND 120));
    """)
    return db
