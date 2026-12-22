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
    return db.execute("""SELECT region, encuestador,
        RANK() OVER (PARTITION BY region ORDER BY encuestas DESC) AS pos
        FROM avance ORDER BY region, pos, encuestador""").fetchall()


def acumulado(db):
    """(dia, total acumulado)."""
    return db.execute("SELECT dia, SUM(n) OVER (ORDER BY dia) FROM diario ORDER BY dia").fetchall()


def descendientes(db, raiz):
    """(nombre, nivel) de todos los descendientes, ordenado por nivel y nombre."""
    return db.execute("""WITH RECURSIVE t(id, nombre, nivel) AS (
            SELECT id, nombre, 0 FROM unidad WHERE id = ?
            UNION ALL
            SELECT u.id, u.nombre, t.nivel + 1 FROM unidad u JOIN t ON u.padre = t.id)
        SELECT nombre, nivel FROM t WHERE nivel > 0 ORDER BY nivel, nombre""", (raiz,)).fetchall()
