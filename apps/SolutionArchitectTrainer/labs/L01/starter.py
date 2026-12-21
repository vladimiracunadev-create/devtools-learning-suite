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
    # TODO: SELECT parametrizado con WHERE y ORDER BY.
    raise NotImplementedError("activas_de_region")


def total_por_region(db):
    """(region, cantidad de viviendas) ordenado por región."""
    # TODO: GROUP BY región.
    raise NotImplementedError("total_por_region")


def activas_sin_respuesta(db):
    """Ids (tuplas) de viviendas activas sin respuesta."""
    # TODO: LEFT JOIN y filtrar las filas sin respuesta.
    raise NotImplementedError("activas_sin_respuesta")
