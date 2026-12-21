# L14: Manifiesto Kubernetes con sondas y límites

## Objetivo

Definir Deployment y Service robustos y validar sus reglas.

## Concepto

Réplicas, sondas, recursos y contexto de seguridad sostienen la disponibilidad y el aislamiento.

## Pasos

1. Completa `manifiestos`.
2. Completa `validar`.
3. Opcional: `python3 solution.py > app.yaml` (JSON válido) y `kubectl apply --dry-run=client -f app.yaml`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L14/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L14/test.py
```

## Resultado esperado

Deployment y Service coherentes, sin hallazgos.

## Criterios de logro

- Al menos 2 réplicas y ambas sondas.
- Requests y limits definidos.
- El selector del Service coincide con las etiquetas.

## Ejecución pesada opcional

La ejecución real con la herramienta externa es opcional y no forma parte de la prueba.

## Limpieza

Las pruebas no dejan residuos. Si generaste el archivo de configuración o levantaste recursos, elimínalos.
