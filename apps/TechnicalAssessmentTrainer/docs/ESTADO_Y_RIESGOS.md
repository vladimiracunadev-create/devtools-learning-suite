# Estado de la implementación, riesgos y limitaciones

Corte: 2026-12-07, versión `0.1.0`. Entrega **parcial**.

## Banco

| Perfil | Preguntas | Objetivo | Faltan |
| :--- | ---: | ---: | ---: |
| Computación e Informática | 670 | 700 | 30 |
| Análisis de Datos | 700 | 700 | 0 |
| Complementario transversal | 100 | 100 | 0 |
| **Total propio** | **1.470** | **1.500** | **30** |

Las 30 que faltan son de Prontus: no se rellenaron con contenido genérico.

PythonEval3000 aporta hasta 3.000 preguntas externas opcionales, que no cuentan como originales. Distribución por área,
dificultad, tipo, evidencia y verificación: [INFORME_BANCO.md](INFORME_BANCO.md). Trazabilidad:
[MATRIZ_TRAZABILIDAD.csv](MATRIZ_TRAZABILIDAD.csv). Enlaces: [ENLACES.md](ENLACES.md).

## Revisión pendiente

- **Las 1.470 preguntas están pendientes de revisión humana.** La etiqueta de
  verificación la puso quien redactó cada área.
- **Segunda lectura a ciegas (2026-12-07): solo las 250 preguntas `razonado` de Análisis de Datos.** Ninguna clave
  resultó errónea y se corrigieron 19 observaciones de redacción, ambigüedad y citas. De las 250, unas se confirmaron
  ejecutando o con la fuente y el resto solo razonando (ver el informe del banco). La lectura la hizo otro agente, del
  mismo tipo de modelo que el autor: puede compartir sus errores. El resto del banco no tiene segunda lectura.
- Verificación declarada por el autor: 480 `exec` (código o cálculo ejecutado), 200 `doc` (contrastadas) y
  790 `razonado` (sin contraste documental ni ejecución). WordPress, frontend y gran parte de infraestructura,
  seguridad y bases de datos son `razonado`.
- No hay entorno R: sus preguntas nunca se ejecutaron.
- 135 preguntas no citan fuente (razonamiento, instrucciones, fundamentos de CMS y similares).
- Varios `doc` se apoyan en resúmenes automáticos de las páginas, no en una lectura línea por línea.
- DAX, M, MySQL y MongoDB no se ejecutaron en sus motores.
- Las preguntas legales se contrastaron mediante resúmenes automáticos de las páginas, no línea por línea. Según el
  Diario Oficial consultado, la Ley 21.855 pospuso la vigencia de la Ley 21.719 al 15 de octubre de 2027.

## Prontus (requisito excluyente)

Los manuales de Prontus 12 (`develop.prontus.cl`) responden HTTP 401. Hay 31 preguntas basadas en páginas públicas del
fabricante y el manual de instalación 11.2, y 39 de fundamentos de CMS, que **no** describen funciones de Prontus.
Quedan sin cubrir marcas, FID, plantillas, flujo de publicación, taxonomía, usuarios y permisos. No basta para
preparar ese requisito: hay que estudiarlo con documentación a la que se tenga acceso autorizado.

## Funcionalidad parcial

- Fichas de estudio: concepto, error frecuente, ejemplo, comprobación, fuentes y glosario. Sin definición sencilla y
  técnica separadas, ni caso profesional o comparación como campos propios.
- Preguntas excluidas por perfil: el motor las respeta, pero no hay control en la interfaz.
- Los perfiles propios no permiten asociar preguntas una a una; se asocian por área.
- Planes: bloques por área según urgencia; se editan cambiando los pesos del perfil, no bloque a bloque.
- No hay preguntas con gráficos.

## Pruebas

| Prueba | Resultado |
| :--- | :--- |
| `node --test` (motor, aprendizaje, validación, adaptador) | 16 de 16 |
| `validate-bank.mjs` | Sin errores |
| Navegador integrado: simulación, recarga, finalización, expiración, secciones, documentos | Sin errores de consola |
| Navegador integrado: PythonEval3000, importación inválida, texto HTML en un perfil, ancho 375 px | Correcto |

No probado: Firefox, Safari, macOS, Linux, ChromeOS, teléfonos reales, lectores de pantalla, contraste medido, impresión
real a PDF, restauración de un respaldo desde la interfaz, creación de intentos con penalización o tiempo por pregunta
desde la interfaz, Docker (el motor no estaba en ejecución) y `index.php` servido por PHP (solo `php -l`). Las pruebas
de interfaz no quedaron automatizadas.

## Riesgos

- Un error de contenido puede enseñar algo equivocado: conviene contrastar con las fuentes ante cualquier duda.
- El formato real de la evaluación es desconocido.
- El progreso vive en un solo navegador y puerto: exportar respaldos.
- Algunas alternativas correctas son las más largas (ver señales de calidad del informe).
