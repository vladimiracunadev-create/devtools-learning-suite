#!/usr/bin/env python3
"""Pruebas de L15. Usa --starter para evaluar tu versión."""
import importlib
import json
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def propio():
    wf = json.loads(json.dumps(m.pipeline()))
    o = m.orden(wf)
    assert o.index("test") < o.index("build") < o.index("deploy") and o.index("scan") < o.index("build")
    assert m.validar(wf) == []


def malo():
    wf = {"jobs": {"deploy": {"steps": [{"uses": "a/b@main"}, {"run": "x", "env": {"TOKEN": "literal-ficticio"}}]}}}
    assert m.validar(wf) == ["aprobacion", "fijar", "pruebas", "secreto"]


def ciclo():
    for jobs in ({"a": {"needs": ["b"]}, "b": {"needs": ["a"]}}, {"a": {"needs": ["z"]}}):
        try:
            m.orden({"jobs": jobs})
        except ValueError:
            continue
        raise AssertionError("faltó ValueError")


def main():
    casos = (propio, malo, ciclo,)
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
