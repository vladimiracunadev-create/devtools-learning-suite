# L18: Respaldo, verificación y restauración

## Objetivo

Respaldar en caliente, verificar integridad, restaurar y medir el RPO.

## Concepto

Un respaldo solo es confiable si se verifica y se restaura; el RPO se mide contra los datos perdidos.

## Pasos

1. Implementa `respaldar`.
2. Implementa `restaurar` verificando la huella.
3. Implementa `cumple_rpo`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L18/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L18/test.py
```

## Resultado esperado

La restauración recupera los datos y un archivo alterado se rechaza.

## Criterios de logro

- Usa la API de backup de sqlite3.
- Valida SHA-256 e `integrity_check`.
- No sobrescribe el destino si falla.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
