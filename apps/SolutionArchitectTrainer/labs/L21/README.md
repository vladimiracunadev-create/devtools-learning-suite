# L21: Circuit breaker con reloj inyectado

## Objetivo

Cortar llamadas a una dependencia fallida y probar su recuperación.

## Concepto

Estados cerrado, abierto y semiabierto evitan fallos en cascada y agotamiento de recursos.

## Pasos

1. Implementa `Circuito.llamar`.
2. Abre tras N fallos consecutivos.
3. Permite una prueba tras la espera.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L21/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L21/test.py
```

## Resultado esperado

En abierto se falla rápido sin invocar la dependencia.

## Criterios de logro

- El éxito reinicia el contador.
- Un fallo en semiabierto reabre.
- No se usan esperas reales.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
