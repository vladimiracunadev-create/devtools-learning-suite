"""L07 - ETL idempotente con rechazo trazable."""
import csv  # noqa: F401 (lo usarás en los TODO)
import io  # noqa: F401 (lo usarás en los TODO)


FUENTE = """folio,region,ingreso
A1, norte ,1000
A2,SUR,abc
,centro,500
A3,centro,-5
A4,Centro,700
"""


def transformar(texto):
    """Devuelve (validas, rechazos): [(folio, region, ingreso)], [(linea, motivo)]."""
    # TODO: Lee con csv.DictReader, limpia y separa rechazos.
    raise NotImplementedError("transformar")


def cargar(db, filas):
    """Crea destino(folio PK, region, ingreso) si falta y hace UPSERT."""
    # TODO: CREATE TABLE IF NOT EXISTS y UPSERT en una transacción.
    raise NotImplementedError("cargar")
