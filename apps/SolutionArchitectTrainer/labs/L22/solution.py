"""L22 - Anonimización: seudónimos y k-anonimato."""
import collections
import hashlib
import hmac


def seudonimo(identificador, clave):
    """16 hex de HMAC-SHA256."""
    return hmac.new(clave, identificador.encode(), hashlib.sha256).hexdigest()[:16]


def generalizar(edad):
    """34 -> "30-39"."""
    base = edad // 10 * 10
    return f"{base}-{base + 9}"


def anonimizar(filas, clave, k):
    """filas: {"rut","nombre","edad","comuna","ingreso"}. Devuelve (salida, suprimidas).

    Salida: {"id","tramo","comuna","ingreso"}; se suprimen los grupos (tramo, comuna) con menos de k.
    """
    preparadas = [{"id": seudonimo(f["rut"], clave), "tramo": generalizar(f["edad"]),
                   "comuna": f["comuna"], "ingreso": f["ingreso"]} for f in filas]
    grupos = collections.Counter((f["tramo"], f["comuna"]) for f in preparadas)
    salida = [f for f in preparadas if grupos[(f["tramo"], f["comuna"])] >= k]
    return salida, len(preparadas) - len(salida)
