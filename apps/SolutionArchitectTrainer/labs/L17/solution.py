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
    datos, _, firma = token.partition(".")
    if not hmac.compare_digest(firma.encode(), _firma(datos, clave).encode()):
        return None
    claims = json.loads(base64.urlsafe_b64decode(datos))
    return claims if ahora < claims.get("exp", 0) else None


class Cubeta:
    """Token bucket: capacidad y reposición por segundo."""

    def __init__(self, capacidad, por_segundo, ahora):
        self.capacidad, self.tasa = capacidad, por_segundo
        self.saldo, self.ultimo = capacidad, ahora

    def permitir(self, ahora):
        self.saldo = min(self.capacidad, self.saldo + (ahora - self.ultimo) * self.tasa)
        self.ultimo = ahora
        if self.saldo >= 1:
            self.saldo -= 1
            return True
        return False


def puede_leer(claims, objeto):
    """Rol supervisor de la misma región, o propietario del objeto."""
    if not claims:
        return False
    if claims.get("sub") == objeto["propietario"]:
        return True
    return claims.get("rol") == "supervisor" and claims.get("region") == objeto["region"]
