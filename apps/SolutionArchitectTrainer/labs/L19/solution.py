"""L19 - PWA offline: cola local y sincronización."""

class Servidor:
    def __init__(self):
        self.datos = {}      # clave -> (valor, version)
        self.vistas = {}     # op_id -> resultado

    def aplicar(self, op):
        """op = {"id","clave","valor","base"}. Devuelve "ok" o "conflicto"; repetir un id no repite efecto."""
        if op["id"] in self.vistas:
            return self.vistas[op["id"]]
        version = self.datos.get(op["clave"], (None, 0))[1]
        if op["base"] != version:
            resultado = "conflicto"
        else:
            self.datos[op["clave"]] = (op["valor"], version + 1)
            resultado = "ok"
        self.vistas[op["id"]] = resultado
        return resultado


class Cliente:
    def __init__(self):
        self.pendientes, self.conflictos = [], []

    def guardar(self, op_id, clave, valor, base):
        self.pendientes.append({"id": op_id, "clave": clave, "valor": valor, "base": base})

    def sincronizar(self, enviar):
        """Envía en orden; ante ConnectionError conserva lo pendiente. Los conflictos pasan a self.conflictos."""
        while self.pendientes:
            op = self.pendientes[0]
            try:
                resultado = enviar(op)
            except ConnectionError:
                return False
            self.pendientes.pop(0)
            if resultado == "conflicto":
                self.conflictos.append(op)
        return True
