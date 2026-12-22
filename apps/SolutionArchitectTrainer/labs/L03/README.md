# L03: Optimización de consultas con EXPLAIN QUERY PLAN

## Objetivo

Leer el plan de ejecución, crear índices útiles y reescribir predicados no indexables.

## Concepto

Aplicar una función a la columna impide usar el índice; un rango sobre la columna sí lo permite.

## Pasos

1. Ejecuta `plan` sobre la consulta lenta.
2. Crea un índice compuesto en `crear_indice`.
3. Reescribe la consulta como rango.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L03/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L03/test.py
```

## Resultado esperado

El plan muestra `SEARCH` con un índice y el resultado no cambia.

## Criterios de logro

- Índice con la igualdad primero y el rango después.
- Sin funciones sobre la columna filtrada.
- Mismo resultado antes y después.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
