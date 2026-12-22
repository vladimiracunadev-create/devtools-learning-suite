"""L18 - Respaldo, verificación y restauración."""
import hashlib
import sqlite3  # noqa: F401 (lo usarás en los TODO)


def _huella(ruta):
    with open(ruta, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def respaldar(origen, destino):
    """Copia consistente de la base `origen`; devuelve su SHA-256."""
    # TODO: backup() y devuelve SHA-256.
    raise NotImplementedError("respaldar")


def restaurar(respaldo, huella, destino):
    """Restaura solo si la huella y la integridad son correctas; si no, ValueError."""
    # TODO: Verifica huella e integridad antes de copiar.
    raise NotImplementedError("restaurar")


def cumple_rpo(ts_respaldo, ts_incidente, rpo_segundos):
    """True si la ventana de pérdida no supera el RPO."""
    # TODO: Compara la ventana con el RPO.
    raise NotImplementedError("cumple_rpo")
