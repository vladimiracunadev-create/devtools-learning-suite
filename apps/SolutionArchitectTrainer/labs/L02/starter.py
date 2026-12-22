"""L02 - SQL avanzado: ventanas y CTE recursivas."""
import sqlite3


def crear_bd():
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE avance(region TEXT, encuestador TEXT, encuestas INTEGER);
        INSERT INTO avance VALUES ('N','ana',10),('N','beto',15),('N','caro',15),('S','dani',7);
        CREATE TABLE diario(dia INTEGER, n INTEGER);
        INSERT INTO diario VALUES (1,5),(2,3),(3,4);
        CREATE TABLE unidad(id INTEGER PRIMARY KEY, padre INTEGER, nombre TEXT);
        INSERT INTO unidad VALUES (1,NULL,'raiz'),(2,1,'a'),(3,1,'b'),(4,2,'a1');
    """)
    return db


def ranking(db):
    """(region, encuestador, posicion) con empates, ordenado por region, posicion, encuestador."""
    # TODO: RANK con PARTITION BY region.
    raise NotImplementedError("ranking")


def acumulado(db):
    """(dia, total acumulado)."""
    # TODO: SUM como ventana ordenada por dia.
    raise NotImplementedError("acumulado")


def descendientes(db, raiz):
    """(nombre, nivel) de todos los descendientes, ordenado por nivel y nombre."""
    # TODO: WITH RECURSIVE desde la raíz.
    raise NotImplementedError("descendientes")
