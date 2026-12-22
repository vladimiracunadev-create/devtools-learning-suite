"""L09 - API REST con semántica HTTP correcta."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Api:
    """Recurso /encuestas. manejar() devuelve (estado, cabeceras, cuerpo dict).

    POST /encuestas {"nombre": str no vacío} -> 201 con Location y ETag '"1"'; 400 si es inválido.
    GET /encuestas/{id} -> 200 con ETag o 404.
    PUT /encuestas/{id} -> 428 sin If-Match, 412 si no coincide, 200 con ETag nuevo.
    Otro método en una ruta conocida -> 405. Ruta desconocida -> 404.
    """

    def __init__(self):
        self.datos = {}

    def manejar(self, metodo, ruta, cabeceras, cuerpo):
        partes = ruta.strip("/").split("/")
        if partes == ["encuestas"]:
            if metodo != "POST":
                return 405, {"Allow": "POST"}, {"error": "método no permitido"}
            nombre = self._nombre(cuerpo)
            if nombre is None:
                return 400, {}, {"error": "nombre requerido"}
            ident = str(len(self.datos) + 1)
            self.datos[ident] = (nombre, 1)
            return 201, {"Location": f"/encuestas/{ident}", "ETag": '"1"'}, {"id": ident, "nombre": nombre}
        if len(partes) == 2 and partes[0] == "encuestas":
            ident = partes[1]
            if metodo not in ("GET", "PUT"):
                return 405, {"Allow": "GET, PUT"}, {"error": "método no permitido"}
            if ident not in self.datos:
                return 404, {}, {"error": "no existe"}
            nombre, version = self.datos[ident]
            if metodo == "PUT":
                esperado = cabeceras.get("If-Match")
                if esperado is None:
                    return 428, {}, {"error": "falta If-Match"}
                if esperado != f'"{version}"':
                    return 412, {}, {"error": "versión obsoleta"}
                nombre = self._nombre(cuerpo)
                if nombre is None:
                    return 400, {}, {"error": "nombre requerido"}
                version += 1
                self.datos[ident] = (nombre, version)
            return 200, {"ETag": f'"{version}"'}, {"id": ident, "nombre": nombre}
        return 404, {}, {"error": "ruta desconocida"}

    @staticmethod
    def _nombre(cuerpo):
        try:
            valor = json.loads(cuerpo or "")["nombre"]
        except (ValueError, KeyError, TypeError):
            return None
        return valor.strip() if isinstance(valor, str) and valor.strip() else None


def crear_servidor(api):
    """Servidor HTTP en 127.0.0.1 y puerto libre (entregado ya resuelto)."""
    class Manejador(BaseHTTPRequestHandler):
        def _atender(self):
            largo = int(self.headers.get("Content-Length") or 0)
            estado, cab, cuerpo = api.manejar(self.command, self.path, self.headers,
                                              self.rfile.read(largo).decode())
            datos = json.dumps(cuerpo).encode()
            self.send_response(estado)
            for k, v in {**cab, "Content-Type": "application/json", "Content-Length": len(datos)}.items():
                self.send_header(k, str(v))
            self.end_headers()
            self.wfile.write(datos)

        do_GET = do_POST = do_PUT = do_DELETE = _atender

        def log_message(self, *args):
            pass

    return ThreadingHTTPServer(("127.0.0.1", 0), Manejador)
