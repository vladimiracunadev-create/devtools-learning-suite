# L10: SOAP: construir, leer y responder Fault

## Objetivo

Construir y procesar sobres SOAP 1.1 con espacios de nombres y errores estándar.

## Concepto

SOAP define un sobre XML con Body; los errores viajan como `Fault` con `faultcode` y `faultstring`.

## Pasos

1. Implementa `solicitud`.
2. Implementa `atender`.
3. Prueba folios válidos, inexistentes y XML hostil.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L10/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L10/test.py
```

## Resultado esperado

Respuesta con el estado del folio o un Fault Client.

## Criterios de logro

- Usa espacios de nombres, no concatenación.
- Rechaza DTD antes de parsear.
- No filtra trazas internas.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
