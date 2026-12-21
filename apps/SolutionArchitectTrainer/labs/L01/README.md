# L01: SQL básico sobre una muestra sintética

## Objetivo

Escribir consultas con filtro, agregación, JOIN y LEFT JOIN.

## Concepto

Filtrar, agrupar y unir tablas; un LEFT JOIN conserva las filas sin coincidencia y permite detectar ausencias.

## Pasos

1. Revisa el esquema en `crear_bd`.
2. Completa las tres consultas en `starter.py`.
3. Ejecuta `test.py --starter` hasta que pase.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L01/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L01/test.py
```

## Resultado esperado

Las tres consultas devuelven listas de tuplas ordenadas según el docstring.

## Criterios de logro

- Usa parámetros en lugar de concatenar texto.
- Las ausencias se detectan con LEFT JOIN o NOT EXISTS.
- El orden es determinista.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
