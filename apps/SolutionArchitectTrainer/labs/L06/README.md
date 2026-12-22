# L06: Integridad declarativa del modelo

## Objetivo

Definir claves, restricciones y reglas referenciales que impidan datos inválidos.

## Concepto

Las restricciones en la base protegen los datos aunque una aplicación tenga errores.

## Pasos

1. Diseña las tablas `region`, `hogar` y `persona`.
2. Declara PK, FK, UNIQUE y CHECK.
3. Activa las claves foráneas.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L06/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L06/test.py
```

## Resultado esperado

Los datos válidos entran y cada caso inválido produce `IntegrityError`.

## Criterios de logro

- `PRAGMA foreign_keys = ON`.
- Folio único y edad entre 0 y 120.
- Borrar un hogar borra sus personas.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
