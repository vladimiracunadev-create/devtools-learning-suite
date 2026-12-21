# Estado, pruebas y limitaciones (0.2.0, 2026-12-21)

## Cantidades

750 preguntas, 39 lecciones, 310 términos, 30 casos, 100 preguntas de entrevista,
24 laboratorios, 15 simulacros de 120 minutos y 11 PDF. Se comprueban con
`tools/validate_content.py`.

## Pruebas ejecutadas

| Prueba | Resultado |
| :--- | :--- |
| Validador de contenidos | 0 errores |
| Motor de evaluación y repaso espaciado (navegador) | 12 de 12 |
| Laboratorios con `solution.py` | 24 de 24 |
| Laboratorios con `--starter` | 24 fallan, como se espera |
| Pruebas MCP (sin fuga de respuestas) | 5 de 5 |
| Examen: recarga, bloqueo, entrega automática y autoevaluación | Correcto |
| Lecciones, práctica por tema, tarjetas y filtros (vista móvil 375 px) | Correcto, sin errores de consola |
| Sitio de Pages en subruta, sin conexión (Chrome headless, servidor detenido) | Correcto |

## No ejecutado

PHP, Docker, Node, markdownlint, ruff y PHPStan no se ejecutaron en el equipo de
desarrollo (el CI sí ejecuta markdownlint, PHPStan y la prueba de Node). No se probó en
un teléfono físico ni en iOS, Windows o macOS. No hubo prueba de rendimiento medida.

## Calidad de contenidos

- Preguntas y lecciones tuvieron una revisión independiente automatizada con modelos
  de lenguaje: las claves se respondieron a ciegas y se recalcularon las cifras. No hubo
  revisión humana experta ni cotejo sistemático contra las fuentes.
- La revisión corrigió defectos en lecciones (secciones mal formadas, un diagrama,
  una definición de RTO/RPO, matices de Kafka, RabbitMQ y SQL).
- El campo `fuente` indica una referencia temática, no una cita textual.
- 563 preguntas distintas en los 15 simulacros; algunas se repiten entre formatos.
- En 40 % de las preguntas de selección única la correcta es la alternativa más larga.
- Algunas lecciones (por ejemplo las de método) son más breves que el resto.
- La fuente `iso27001` no se verificó y se menciona solo de forma genérica.

## Información no verificada

Ver `data/verificacion.json` o la sección Biblioteca. En particular, el aviso oficial de
la convocatoria no se pudo abrir y la prueba de 120 minutos no figura en la fuente
consultada: confirmar con la citación.
