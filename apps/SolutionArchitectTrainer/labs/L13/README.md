# L13: Docker Compose seguro y reproducible

## Objetivo

Describir una API y su base con buenas prácticas y validar la configuración.

## Concepto

Imágenes con versión fija, secretos fuera del entorno, healthcheck y puertos expuestos solo lo necesario.

## Pasos

1. Completa `configuracion` con los servicios `api` y `db`.
2. Completa `validar` para detectar malas prácticas.
3. Opcional: `python3 solution.py > compose.yaml` (JSON es YAML válido) y `docker compose -f compose.yaml config`.

## Cómo ejecutar

Desde la raíz del repositorio:

```bash
python3 apps/SolutionArchitectTrainer/labs/L13/test.py --starter
python3 apps/SolutionArchitectTrainer/labs/L13/test.py
```

## Resultado esperado

La configuración propia no tiene hallazgos y una insegura sí.

## Criterios de logro

- Sin `latest` ni contraseñas literales.
- Base sin puertos publicados.
- `depends_on` espera salud.

## Ejecución pesada opcional

La ejecución real con la herramienta externa es opcional y no forma parte de la prueba.

## Limpieza

Las pruebas no dejan residuos. Si generaste el archivo de configuración o levantaste recursos, elimínalos.
