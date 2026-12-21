# L15: Pipeline CI/CD con puertas de calidad

## Objetivo

Modelar un pipeline y validar orden, seguridad y aprobación antes de producción.

## Concepto

El despliegue depende de pruebas y análisis, usa acciones con versión fija y protege producción con un entorno.

## Pasos

1. Completa `pipeline`.
2. Completa `orden` y `validar`.
3. Opcional: `python3 solution.py > ci.yaml` y revísalo con `actionlint`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L15/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L15/test.py
```

## Resultado esperado

Un orden de ejecución válido y ningún hallazgo.

## Criterios de logro

- `deploy` depende, directa o indirectamente, de pruebas y análisis.
- Sin secretos literales.
- Ciclos detectados.

## Ejecución pesada opcional

La ejecución real con la herramienta externa es opcional y no forma parte de la prueba.

## Limpieza

Las pruebas no dejan residuos. Si generaste el archivo de configuración o levantaste recursos, elimínalos.
