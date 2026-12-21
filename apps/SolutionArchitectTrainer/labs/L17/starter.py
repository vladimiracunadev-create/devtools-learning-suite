"""L17 - Seguridad de APIs: firma, límite y autorización por objeto."""
import base64
import hashlib
import hmac
import json


def _firma(datos, clave):
    return hmac.new(clave, datos.encode(), hashlib.sha256).hexdigest()


def firmar(claims, clave):
    """Token didáctico base64(json).hmac. En producción usa una biblioteca estándar de JWT/OIDC."""
    datos = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode()
    return datos + "." + _firma(datos, clave)


def verificar(token, clave, ahora):
    """Claims si la firma es válida y ahora < exp; si no, None."""
    # TODO: Compara la firma en tiempo constante y revisa exp.
    raise NotImplementedError("verificar")


class Cubeta:
    """Token bucket: capacidad y reposición por segundo."""

    def __init__(self, capacidad, por_segundo, ahora):
        self.capacidad, self.tasa = capacidad, por_segundo
        self.saldo, self.ultimo = capacidad, ahora

    def permitir(self, ahora):
        # TODO: Repone según el tiempo y consume una ficha.
        raise NotImplementedError("Cubeta.permitir")


def puede_leer(claims, objeto):
    """Rol supervisor de la misma región, o propietario del objeto."""
    # TODO: Autorización a nivel de objeto.
    raise NotImplementedError("puede_leer")
