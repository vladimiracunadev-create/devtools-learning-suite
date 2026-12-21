#!/usr/bin/env python3
"""Pruebas de L10. Usa --starter para evaluar tu versión."""
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def cuerpo(xml):
    return m.ET.fromstring(xml).find(f"{{{m.SOAP}}}Body")[0]


def exito():
    r = cuerpo(m.atender(m.solicitud("A<1&"), {"A<1&": "cerrada"}))
    assert r.tag == f"{{{m.NS}}}ConsultarEstadoResponse"
    assert r.findtext(f"{{{m.NS}}}estado") == "cerrada"


def faults():
    for xml in (m.solicitud("Z"), "<roto", '<!DOCTYPE a [<!ENTITY x "y">]><a>&x;</a>'):
        r = cuerpo(m.atender(xml, {}))
        assert r.tag == f"{{{m.SOAP}}}Fault"
        assert r.findtext("faultcode").endswith("Client") and r.findtext("faultstring")


def main():
    casos = (exito, faults,)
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
