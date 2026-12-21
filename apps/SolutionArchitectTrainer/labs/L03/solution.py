"""L03 - Optimización de consultas con EXPLAIN QUERY PLAN."""
import sqlite3


LENTA = "SELECT COUNT(*) FROM evento WHERE region = 'R2' AND substr(fecha, 1, 7) = '2026-03'"


def crear_bd():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE evento(id INTEGER PRIMARY KEY, region TEXT, fecha TEXT, detalle TEXT)")
    db.executemany("INSERT INTO evento(region, fecha, detalle) VALUES (?,?,?)",
                   [(f"R{i % 8}", f"2026-{i % 12 + 1:02d}-{i % 28 + 1:02d}", "x") for i in range(5000)])
    return db


def plan(db, sql):
    """Texto del plan de ejecución."""
    return " | ".join(f[-1] for f in db.execute("EXPLAIN QUERY PLAN " + sql))


def crear_indice(db):
    """Crea el índice que sirve a la consulta mensual por región."""
    db.execute("CREATE INDEX IF NOT EXISTS ix_evento_region_fecha ON evento(region, fecha)")


def consulta_optimizada():
    """Misma respuesta que LENTA, apta para índice."""
    return "SELECT COUNT(*) FROM evento WHERE region = 'R2' AND fecha >= '2026-03-01' AND fecha < '2026-04-01'"
