# L02: SQL avanzado: ventanas y CTE recursivas

## Objetivo

Aplicar funciones de ventana y CTE recursivas.

## Concepto

Las funciones de ventana calculan sobre un grupo sin colapsar filas; una CTE recursiva recorre jerarquías.

## Pasos

1. Estudia las tablas de `crear_bd`.
2. Implementa ranking, acumulado y recorrido jerárquico.
3. Ejecuta las pruebas.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L02/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L02/test.py
```

## Resultado esperado

Ranking por región, acumulado por día y descendientes con su nivel.

## Criterios de logro

- Usa `RANK() OVER (PARTITION BY ...)`.
- El acumulado usa `SUM() OVER (ORDER BY ...)`.
- La jerarquía usa `WITH RECURSIVE`.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
