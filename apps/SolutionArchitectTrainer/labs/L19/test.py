#!/usr/bin/env python3
"""Pruebas de L19. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def corte():
    s, c = m.Servidor(), m.Cliente()
    c.guardar("o1", "h1", "a", 0)
    c.guardar("o2", "h2", "b", 0)
    perdida = [True]

    def enviar(op):
        r = s.aplicar(op)
        if perdida[0]:
            perdida[0] = False
            raise ConnectionError("se perdió la respuesta")
        return r

    assert c.sincronizar(enviar) is False and len(c.pendientes) == 2
    assert c.sincronizar(enviar) is True and not c.pendientes and not c.conflictos
    assert s.datos == {"h1": ("a", 1), "h2": ("b", 1)}


def conflicto():
    s, c = m.Servidor(), m.Cliente()
    s.aplicar({"id": "otro", "clave": "h1", "valor": "servidor", "base": 0})
    c.guardar("o1", "h1", "offline", 0)
    c.sincronizar(s.aplicar)
    assert [o["id"] for o in c.conflictos] == ["o1"] and s.datos["h1"] == ("servidor", 1)


def main():
    casos = (corte, conflicto,)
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
