# L22: Anonimización: seudónimos y k-anonimato

## Objetivo

Reducir el riesgo de reidentificación antes de difundir microdatos sintéticos.

## Concepto

La seudonimización con clave no es anonimización; se complementa con generalización y supresión de grupos pequeños. El k-anonimato no cubre todos los riesgos.

## Pasos

1. Implementa `seudonimo` y `generalizar`.
2. Implementa `anonimizar`.
3. Verifica el tamaño de cada grupo.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L22/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L22/test.py
```

## Resultado esperado

Sin identificadores directos y todo grupo con al menos k registros.

## Criterios de logro

- HMAC con clave, no hash simple.
- Edad en tramos de 10 años.
- Se informa cuántos registros se suprimen.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
