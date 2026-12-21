#!/usr/bin/env python3
"""Pruebas de L16. Usa --starter para evaluar tu versión."""
import importlib
import json
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def datos():
    ev = [{"ts": i, "corr": f"c{i}", "servicio": "api", "status": 200, "ms": i} for i in range(1, 99)]
    ev += [{"ts": 101, "corr": "x", "servicio": "db", "status": 503, "ms": 99},
           {"ts": 100, "corr": "x", "servicio": "api", "status": 500, "ms": 100}]
    return [json.dumps(e) for e in ev] + ["{roto"]


def metricas():
    r = m.indicadores(datos(), slo=0.99)
    assert (r["total"], r["corruptas"], r["p95"]) == (100, 1, 95), r
    assert r["disponibilidad"] == 0.98 and r["presupuesto_consumido"] == 2.0
    assert m.percentil([5, 1, 3], 50) == 3 and m.percentil([7], 1) == 7


def correlacion():
    assert m.traza(datos(), "x") == ["api", "db"]


def main():
    casos = (metricas, correlacion,)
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
