#!/usr/bin/env python3
"""Pruebas de L11. Usa --starter para evaluar tu versión."""
import asyncio
import importlib
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
m = importlib.import_module("starter" if "--starter" in sys.argv[1:] else "solution")


def reintentos():
    intentos, activos, pico = {}, [0], [0]

    async def h(x):
        intentos[x] = intentos.get(x, 0) + 1
        activos[0] += 1
        pico[0] = max(pico[0], activos[0])
        await asyncio.sleep(0.01)
        activos[0] -= 1
        if x == 2 and intentos[x] < 3:
            raise RuntimeError("transitorio")
        if x == 4:
            raise RuntimeError("permanente")
        return x * 10

    res, dlq = asyncio.run(asyncio.wait_for(m.procesar(range(6), h, trabajadores=3, max_intentos=3), 5))
    assert res == {0: 0, 1: 10, 2: 20, 3: 30, 5: 50}, res
    assert dlq == [4] and intentos[4] == 3 and intentos[2] == 3
    assert 2 <= pico[0] <= 3


def main():
    casos = (reintentos,)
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
