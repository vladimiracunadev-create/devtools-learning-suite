# L05: Concurrencia y bloqueo optimista

## Objetivo

Evitar actualizaciones perdidas con control de versión y reintentos.

## Concepto

El bloqueo optimista actualiza solo si la versión leída sigue vigente; si no, se relee y reintenta.

## Pasos

1. Implementa `actualizar` condicionada por versión.
2. Implementa `incrementar` con reintento.
3. Comprueba con ocho hilos.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L05/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L05/test.py
```

## Resultado esperado

200 incrementos concurrentes terminan exactamente en 200.

## Criterios de logro

- La escritura incluye la versión en el WHERE.
- No se sobrescriben cambios ajenos.
- Cada hilo usa su conexión.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
