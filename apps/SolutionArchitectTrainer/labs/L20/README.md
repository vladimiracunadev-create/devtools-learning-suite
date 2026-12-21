# L20: Patrón Transactional Outbox

## Objetivo

Publicar eventos sin escritura dual entre base y broker.

## Concepto

El evento se guarda en la misma transacción que el cambio; un relay lo publica al menos una vez.

## Pasos

1. Implementa `cerrar_encuesta`.
2. Implementa `publicar_pendientes`.
3. Simula la caída del broker.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L20/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L20/test.py
```

## Resultado esperado

Ningún evento se pierde; el consumidor tolera duplicados por id.

## Criterios de logro

- Cambio y evento son atómicos.
- Se marca publicado solo tras publicar.
- Orden por id.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
