# L17: Seguridad de APIs: firma, límite y autorización por objeto

## Objetivo

Verificar tokens firmados, limitar la tasa y autorizar cada objeto.

## Concepto

Autenticar no basta: hay que comprobar expiración, firma en tiempo constante y propiedad del recurso.

## Pasos

1. Implementa `verificar`.
2. Implementa `Cubeta.permitir`.
3. Implementa `puede_leer`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L17/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L17/test.py
```

## Resultado esperado

Tokens alterados o vencidos se rechazan; el exceso se limita.

## Criterios de logro

- Usa `hmac.compare_digest`.
- No se accede a objetos ajenos.
- El reloj se inyecta para probar.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
