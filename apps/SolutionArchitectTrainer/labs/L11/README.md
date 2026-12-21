# L11: Procesamiento asíncrono con reintentos y DLQ

## Objetivo

Consumir una cola con varios trabajadores, limitar reintentos y aislar mensajes fallidos.

## Concepto

Los errores transitorios se reintentan; los permanentes terminan en una cola de mensajes muertos.

## Pasos

1. Implementa `procesar`.
2. Usa trabajadores concurrentes con asyncio.
3. Envía los fallidos a la DLQ.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L11/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L11/test.py
```

## Resultado esperado

Se devuelven resultados y DLQ sin perder mensajes.

## Criterios de logro

- Máximo de intentos respetado.
- Concurrencia real y acotada.
- Los trabajadores terminan limpiamente.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
