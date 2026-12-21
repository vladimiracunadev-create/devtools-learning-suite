"""L19 - PWA offline: cola local y sincronización."""

class Servidor:
    def __init__(self):
        self.datos = {}      # clave -> (valor, version)
        self.vistas = {}     # op_id -> resultado

    def aplicar(self, op):
        """op = {"id","clave","valor","base"}. Devuelve "ok" o "conflicto"; repetir un id no repite efecto."""
        # TODO: Idempotencia por id y control de versión base.
        raise NotImplementedError("Servidor.aplicar")


class Cliente:
    def __init__(self):
        self.pendientes, self.conflictos = [], []

    def guardar(self, op_id, clave, valor, base):
        self.pendientes.append({"id": op_id, "clave": clave, "valor": valor, "base": base})

    def sincronizar(self, enviar):
        """Envía en orden; ante ConnectionError conserva lo pendiente. Los conflictos pasan a self.conflictos."""
        # TODO: Envío en orden, tolerante a cortes.
        raise NotImplementedError("Cliente.sincronizar")
