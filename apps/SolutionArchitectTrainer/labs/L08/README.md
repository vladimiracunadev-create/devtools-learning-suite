# L08: Validación de datos por reglas

## Objetivo

Implementar validaciones de dominio, tipo y consistencia entre campos.

## Concepto

Las reglas deben reportar todos los problemas de un registro y distinguir error de advertencia.

## Pasos

1. Implementa `validar`.
2. Implementa `resumen`.
3. Ejecuta las pruebas.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L08/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L08/test.py
```

## Resultado esperado

Cada registro devuelve una lista de pares regla y severidad.

## Criterios de logro

- Reporta todas las fallas, no solo la primera.
- Un valor de tipo incorrecto no detiene el proceso.
- Las advertencias no invalidan.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
