"""L22 - Anonimización: seudónimos y k-anonimato."""
import collections  # noqa: F401 (lo usarás en los TODO)
import hashlib  # noqa: F401 (lo usarás en los TODO)
import hmac  # noqa: F401 (lo usarás en los TODO)


def seudonimo(identificador, clave):
    """16 hex de HMAC-SHA256."""
    # TODO: HMAC-SHA256 truncado.
    raise NotImplementedError("seudonimo")


def generalizar(edad):
    """34 -> "30-39"."""
    # TODO: Tramos de 10 años.
    raise NotImplementedError("generalizar")


def anonimizar(filas, clave, k):
    """filas: {"rut","nombre","edad","comuna","ingreso"}. Devuelve (salida, suprimidas).

    Salida: {"id","tramo","comuna","ingreso"}; se suprimen los grupos (tramo, comuna) con menos de k.
    """
    # TODO: Quita identificadores y suprime grupos pequeños.
    raise NotImplementedError("anonimizar")
