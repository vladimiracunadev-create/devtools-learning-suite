#!/usr/bin/env python3
"""Pruebas de L09. Usa --starter para evaluar tu versión."""
import http.client
import importlib
import pathlib
import sys
import threading

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def contrato():
    a = m.Api()
    e, c, _ = a.manejar("POST", "/encuestas", {}, '{"nombre":"ENE"}')
    assert (e, c["Location"], c["ETag"]) == (201, "/encuestas/1", '"1"')
    assert a.manejar("POST", "/encuestas", {}, '{"nombre":" "}')[0] == 400
    assert a.manejar("POST", "/encuestas", {}, 'x')[0] == 400
    assert a.manejar("GET", "/encuestas/9", {}, "")[0] == 404
    assert a.manejar("DELETE", "/encuestas/1", {}, "")[0] == 405
    assert a.manejar("GET", "/otra", {}, "")[0] == 404
    cuerpo = '{"nombre":"ENE 2"}'
    assert a.manejar("PUT", "/encuestas/1", {}, cuerpo)[0] == 428
    assert a.manejar("PUT", "/encuestas/1", {"If-Match": '"1"'}, cuerpo)[1]["ETag"] == '"2"'
    assert a.manejar("PUT", "/encuestas/1", {"If-Match": '"1"'}, cuerpo)[0] == 412


def por_http():
    s = m.crear_servidor(m.Api())
    s.handle_error = lambda *a: None
    t = threading.Thread(target=s.serve_forever, daemon=True)
    t.start()
    try:
        c = http.client.HTTPConnection("127.0.0.1", s.server_address[1], timeout=5)
        c.request("POST", "/encuestas", '{"nombre":"ENE"}')
        r = c.getresponse()
        assert r.status == 201 and r.getheader("Location") == "/encuestas/1"
        c.close()
    finally:
        s.shutdown()
        s.server_close()
        t.join()


def main():
    casos = (contrato, por_http,)
    fallos = 0
    for caso in casos:
        try:
            caso()
            print("OK   ", caso.__name__)
        except NotImplementedError as error:
            fallos += 1
            print("FALLA", caso.__name__, "- pendiente:", error)
        except Exception as error:
            fallos += 1
            print("FALLA", caso.__name__, "-", type(error).__name__, error)
    print(f"{len(casos) - fallos}/{len(casos)} casos correctos")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
