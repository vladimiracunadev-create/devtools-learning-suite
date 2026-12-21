# Estado, pruebas y limitaciones (0.1.0, 2026-12-21)

## Cantidades

600 preguntas, 310 términos, 30 casos, 100 preguntas de entrevista, 24 laboratorios,
15 simulacros de 120 minutos y 10 PDF. Se comprueban con `tools/validate_content.py`.

## Pruebas ejecutadas

| Prueba | Resultado |
| :--- | :--- |
| Validador de contenidos | 0 errores |
| Motor de evaluación (navegador) | 10 de 10 |
| Laboratorios con `solution.py` | 24 de 24 |
| Laboratorios con `--starter` | 24 fallan, como se espera |
| Examen: recarga, bloqueo y entrega automática | Correcto |
| Modo sin conexión (Chrome headless, servidor detenido) | Correcto |

## No ejecutado

PHP, Docker, Node, markdownlint, ruff, PHPStan y las pruebas MCP con `pytest` no se
ejecutaron en el equipo de desarrollo. Tampoco se probó en Windows, macOS ni en
pantallas táctiles. No hubo prueba de rendimiento medida.

## Calidad de contenidos

- Las preguntas tuvieron una segunda revisión automatizada con modelos de lenguaje;
  no hubo revisión humana experta ni cotejo sistemático contra las fuentes.
- El campo `fuente` indica una referencia temática, no una cita textual.
- 514 preguntas distintas en los 15 simulacros; algunas se repiten entre formatos.
- Los criterios de rúbrica de las entrevistas siguen una plantilla común.
- En 35 % de las preguntas de selección única la correcta es la alternativa más larga.

## Información no verificada

Ver `data/verificacion.json` o la sección Biblioteca. En particular, el aviso oficial de
la convocatoria no se pudo abrir y la prueba de 120 minutos no figura en la fuente
consultada: confirmar con la citación.
