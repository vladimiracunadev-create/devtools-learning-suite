# L12: Idempotencia con clave de solicitud

## Objetivo

Lograr que un reintento del cliente no repita el efecto.

## Concepto

Se guarda la clave junto a la huella de la solicitud y la respuesta, en la misma transacción que el efecto.

## Pasos

1. Implementa `registrar_pago_ficticio`.
2. Repite la solicitud con la misma clave.
3. Reutiliza la clave con otro contenido.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L12/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L12/test.py
```

## Resultado esperado

Un solo efecto por clave; contenido distinto produce conflicto.

## Criterios de logro

- Clave única en la base.
- Efecto y clave son atómicos.
- Se detecta la reutilización indebida.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
