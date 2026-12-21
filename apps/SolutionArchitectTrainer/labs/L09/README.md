# L09: API REST con semántica HTTP correcta

## Objetivo

Implementar un recurso con códigos de estado, validación y control de concurrencia por ETag.

## Concepto

REST usa métodos y estados HTTP con significado; `If-Match` evita pisar cambios.

## Pasos

1. Implementa `Api.manejar`.
2. Cubre 201, 200, 400, 404, 405, 412 y 428.
3. La prueba usa un servidor local efímero.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L09/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L09/test.py
```

## Resultado esperado

Las respuestas cumplen el contrato del docstring, también a través de HTTP.

## Criterios de logro

- POST devuelve `Location`.
- PUT exige `If-Match`.
- Errores con cuerpo JSON.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
