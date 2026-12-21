"""L01 - SQL básico sobre una muestra sintética."""
import sqlite3


def crear_bd():
    """Base en memoria con datos sintéticos."""
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE vivienda(id INTEGER PRIMARY KEY, region TEXT, activa INTEGER);
        CREATE TABLE respuesta(id INTEGER PRIMARY KEY, vivienda_id INTEGER, ingreso INTEGER);
        INSERT INTO vivienda VALUES (1,'Norte',1),(2,'Norte',0),(3,'Centro',1),(4,'Centro',1),(5,'Sur',1);
        INSERT INTO respuesta VALUES (1,1,500),(2,3,700),(3,4,900);
    """)
    return db


def activas_de_region(db, region):
    """Ids (tuplas) de viviendas activas de la región, ordenados."""
    return db.execute("SELECT id FROM vivienda WHERE region = ? AND activa = 1 ORDER BY id", (region,)).fetchall()


def total_por_region(db):
    """(region, cantidad de viviendas) ordenado por región."""
    return db.execute("SELECT region, COUNT(*) FROM vivienda GROUP BY region ORDER BY region").fetchall()


def activas_sin_respuesta(db):
    """Ids (tuplas) de viviendas activas sin respuesta."""
    return db.execute("""SELECT v.id FROM vivienda v LEFT JOIN respuesta r ON r.vivienda_id = v.id
                         WHERE v.activa = 1 AND r.id IS NULL ORDER BY v.id""").fetchall()
