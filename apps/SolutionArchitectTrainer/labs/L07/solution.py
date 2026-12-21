"""L07 - ETL idempotente con rechazo trazable."""
import csv
import io


FUENTE = """folio,region,ingreso
A1, norte ,1000
A2,SUR,abc
,centro,500
A3,centro,-5
A4,Centro,700
"""


def transformar(texto):
    """Devuelve (validas, rechazos): [(folio, region, ingreso)], [(linea, motivo)]."""
    validas, rechazos = [], []
    for linea, fila in enumerate(csv.DictReader(io.StringIO(texto)), start=2):
        folio = fila["folio"].strip()
        if not folio:
            rechazos.append((linea, "folio vacío"))
            continue
        try:
            ingreso = int(fila["ingreso"])
        except ValueError:
            rechazos.append((linea, "ingreso no numérico"))
            continue
        if ingreso < 0:
            rechazos.append((linea, "ingreso negativo"))
            continue
        validas.append((folio, fila["region"].strip().title(), ingreso))
    return validas, rechazos


def cargar(db, filas):
    """Crea destino(folio PK, region, ingreso) si falta y hace UPSERT."""
    with db:
        db.execute("CREATE TABLE IF NOT EXISTS destino(folio TEXT PRIMARY KEY, region TEXT, ingreso INTEGER)")
        db.executemany("""INSERT INTO destino VALUES (?,?,?)
            ON CONFLICT(folio) DO UPDATE SET region = excluded.region, ingreso = excluded.ingreso""", filas)
