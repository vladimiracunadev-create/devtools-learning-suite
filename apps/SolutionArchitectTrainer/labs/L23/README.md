# L23: Change Data Capture con triggers y checkpoint

## Objetivo

Capturar cambios y aplicarlos a una réplica de forma reanudable.

## Concepto

Cada cambio se registra con secuencia; el consumidor aplica de forma idempotente y guarda su posición.

## Pasos

1. Implementa los triggers en `crear_origen`.
2. Implementa `replicar`.
3. Reaplica desde un checkpoint anterior.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L23/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L23/test.py
```

## Resultado esperado

La réplica converge con el origen, incluidos borrados.

## Criterios de logro

- Secuencia creciente.
- Insert, update y delete cubiertos.
- La reaplicación no altera el resultado.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
