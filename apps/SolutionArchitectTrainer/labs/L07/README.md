# L07: ETL idempotente con rechazo trazable

## Objetivo

Extraer un CSV, transformarlo, cargarlo y registrar rechazos.

## Concepto

Un ETL robusto se puede reejecutar sin duplicar y explica cada fila descartada.

## Pasos

1. Implementa `transformar`.
2. Implementa `cargar` con UPSERT.
3. Ejecuta dos veces la misma carga.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L07/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L07/test.py
```

## Resultado esperado

Filas válidas cargadas una sola vez y rechazos con número de línea y motivo.

## Criterios de logro

- Normaliza espacios y mayúsculas.
- Conserva la trazabilidad de rechazos.
- La recarga no duplica.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
