"""L18 - Respaldo, verificación y restauración."""
import hashlib
import sqlite3


def _huella(ruta):
    with open(ruta, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def respaldar(origen, destino):
    """Copia consistente de la base `origen`; devuelve su SHA-256."""
    a, b = sqlite3.connect(origen), sqlite3.connect(destino)
    try:
        a.backup(b)
    finally:
        a.close()
        b.close()
    return _huella(destino)


def restaurar(respaldo, huella, destino):
    """Restaura solo si la huella y la integridad son correctas; si no, ValueError."""
    if _huella(respaldo) != huella:
        raise ValueError("huella distinta")
    a = sqlite3.connect(respaldo)
    try:
        if a.execute("PRAGMA integrity_check").fetchone() != ("ok",):
            raise ValueError("respaldo corrupto")
        b = sqlite3.connect(destino)
        try:
            a.backup(b)
        finally:
            b.close()
    finally:
        a.close()


def cumple_rpo(ts_respaldo, ts_incidente, rpo_segundos):
    """True si la ventana de pérdida no supera el RPO."""
    return 0 <= ts_incidente - ts_respaldo <= rpo_segundos
