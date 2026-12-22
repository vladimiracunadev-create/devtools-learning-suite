"""L23 - Change Data Capture con triggers y checkpoint."""
import sqlite3  # noqa: F401 (lo usarás en los TODO)


def crear_origen():
    """item(id, valor) y cambios(seq, op 'I'|'U'|'D', id, valor) alimentada por triggers."""
    # TODO: Tablas item y cambios más los tres triggers.
    raise NotImplementedError("crear_origen")


def replicar(origen, replica, desde):
    """Aplica al dict `replica` los cambios con seq > desde y devuelve el nuevo checkpoint."""
    # TODO: Aplica en orden y devuelve el checkpoint.
    raise NotImplementedError("replicar")
