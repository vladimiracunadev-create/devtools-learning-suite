"""L11 - Procesamiento asíncrono con reintentos y DLQ."""
import asyncio  # noqa: F401 (lo usarás en los TODO)


async def procesar(mensajes, manejador, trabajadores=3, max_intentos=3):
    """Ejecuta `await manejador(msg)`; devuelve (resultados dict msg->valor, dlq lista de msg)."""
    # TODO: Cola asyncio, N trabajadores, reintentos y DLQ.
    raise NotImplementedError("procesar")
