"""L21 - Circuit breaker con reloj inyectado."""

class Abierto(Exception):
    """El circuito rechaza la llamada."""


class Circuito:
    def __init__(self, umbral, espera, reloj):
        self.umbral, self.espera, self.reloj = umbral, espera, reloj
        self.fallos, self.abierto_en = 0, None

    @property
    def estado(self):
        if self.abierto_en is None:
            return "cerrado"
        return "semiabierto" if self.reloj() - self.abierto_en >= self.espera else "abierto"

    def llamar(self, funcion):
        estado = self.estado
        if estado == "abierto":
            raise Abierto()
        try:
            resultado = funcion()
        except Exception:
            self.fallos += 1
            if estado == "semiabierto" or self.fallos >= self.umbral:
                self.abierto_en = self.reloj()
            raise
        self.fallos, self.abierto_en = 0, None
        return resultado
