#!/usr/bin/env python3
"""Pruebas de L14. Usa --starter para evaluar tu versión."""
import copy
import importlib
import json
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def propio():
    obj = json.loads(json.dumps(m.manifiestos()))
    k = {o["kind"]: o for o in obj["items"]}
    c = k["Deployment"]["spec"]["template"]["spec"]["containers"][0]
    assert k["Deployment"]["spec"]["replicas"] >= 2
    assert c["readinessProbe"] and c["livenessProbe"] and c["resources"]["limits"]
    assert k["Service"]["spec"]["ports"][0]["targetPort"] == c["ports"][0]["containerPort"]
    assert m.validar(obj) == []


def malo():
    obj = copy.deepcopy(m.manifiestos())
    dep, svc = obj["items"]
    dep["spec"]["replicas"] = 1
    dep["spec"]["template"]["spec"]["containers"] = [{"name": "api", "image": "x:latest"}]
    svc["spec"]["selector"] = {"app": "otra"}
    assert m.validar(obj) == ["latest", "recursos", "replicas", "root", "selector", "sondas"]


def main():
    casos = (propio, malo,)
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
