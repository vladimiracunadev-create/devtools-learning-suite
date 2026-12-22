# L24: Planificación de capacidad

## Objetivo

Estimar concurrencia, réplicas y almacenamiento a partir de supuestos explícitos.

## Concepto

Ley de Little: concurrencia = tasa de llegada por tiempo en el sistema. Se dimensiona con margen y tolerancia a fallos.

## Pasos

1. Implementa `concurrencia` y `replicas`.
2. Implementa `almacenamiento_gb`.
3. Implementa `cuello`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L24/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L24/test.py
```

## Resultado esperado

Cálculos con las unidades indicadas en cada docstring.

## Criterios de logro

- Redondea réplicas hacia arriba.
- Considera utilización objetivo y N+1.
- Identifica el componente más saturado.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
