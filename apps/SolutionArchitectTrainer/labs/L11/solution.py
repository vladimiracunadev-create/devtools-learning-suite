"""L11 - Procesamiento asíncrono con reintentos y DLQ."""
import asyncio


async def procesar(mensajes, manejador, trabajadores=3, max_intentos=3):
    """Ejecuta `await manejador(msg)`; devuelve (resultados dict msg->valor, dlq lista de msg)."""
    cola = asyncio.Queue()
    for msg in mensajes:
        cola.put_nowait((msg, 1))
    resultados, dlq = {}, []

    async def trabajar():
        while True:
            msg, intento = await cola.get()
            try:
                resultados[msg] = await manejador(msg)
            except Exception:
                if intento < max_intentos:
                    cola.put_nowait((msg, intento + 1))
                else:
                    dlq.append(msg)
            finally:
                cola.task_done()

    tareas = [asyncio.create_task(trabajar()) for _ in range(trabajadores)]
    await cola.join()
    for t in tareas:
        t.cancel()
    await asyncio.gather(*tareas, return_exceptions=True)
    return resultados, dlq
