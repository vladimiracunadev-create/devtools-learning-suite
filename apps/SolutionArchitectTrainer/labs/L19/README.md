# L19: PWA offline: cola local y sincronización

## Objetivo

Sincronizar cambios hechos sin conexión, sin duplicar y detectando conflictos.

## Concepto

El cliente guarda operaciones con id único y versión base; el servidor es idempotente y no pisa datos más nuevos. Aquí se simula en Python la lógica que en el navegador usaría IndexedDB y un service worker.

## Pasos

1. Implementa `Servidor.aplicar`.
2. Implementa `Cliente.sincronizar`.
3. Simula un corte de red.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L19/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L19/test.py
```

## Resultado esperado

Las operaciones pendientes se conservan ante fallos y los conflictos quedan visibles.

## Criterios de logro

- Cada operación se aplica una vez.
- Conflicto por versión base obsoleta.
- Nada se descarta sin confirmación.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
