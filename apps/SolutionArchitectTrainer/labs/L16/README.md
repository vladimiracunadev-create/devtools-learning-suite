# L16: Observabilidad: logs, percentiles y presupuesto de error

## Objetivo

Calcular indicadores a partir de logs estructurados y evaluar un SLO.

## Concepto

Los percentiles muestran la cola de latencia; el presupuesto de error cuantifica cuánto fallo admite el SLO.

## Pasos

1. Implementa `percentil` (método nearest rank).
2. Implementa `indicadores`.
3. Implementa `traza`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L16/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L16/test.py
```

## Resultado esperado

Tasa de disponibilidad, p95, presupuesto consumido y eventos por correlación.

## Criterios de logro

- Las líneas corruptas se cuentan, no se pierden en silencio.
- Solo 5xx cuenta como fallo del servicio.
- La traza respeta el orden temporal.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
