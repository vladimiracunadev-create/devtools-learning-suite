# L04: Transacciones atómicas y SAVEPOINT

## Objetivo

Garantizar todo o nada en una operación y aislar fallos parciales en un lote.

## Concepto

Una transacción confirma o revierte en bloque; un SAVEPOINT revierte solo una parte.

## Pasos

1. Implementa `transferir`.
2. Implementa `cargar_lote` con un SAVEPOINT por elemento.
3. Ejecuta las pruebas.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L04/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L04/test.py
```

## Resultado esperado

Una transferencia inválida no altera saldos; el lote conserva los elementos válidos.

## Criterios de logro

- No hay estados intermedios visibles.
- Los errores se informan con excepción o lista.
- Cada elemento del lote es independiente.

## Limpieza

No se requiere: las pruebas usan memoria o directorios temporales que se eliminan solos.
