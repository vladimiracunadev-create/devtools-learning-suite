# Contrato de contenidos

Todos los archivos son JSON UTF-8 válido, en español (terminología técnica en inglés cuando corresponda).

## Reglas comunes

- Contenido original. Prohibido presentarlo como examen oficial o inventar antecedentes internos del INE.
- El repositorio es público: ningún dato personal de quien estudia.
- Las referencias usan solo identificadores de `data/sources.json`. No inventar URL ni referencias.
- Sin relleno ni preguntas repetidas con cambios de palabras. Cada respuesta correcta debe ser inequívoca
  o declarar en el enunciado las condiciones que la hacen correcta.

## Áreas y cuotas mínimas de preguntas

| Id | Área | Preguntas |
| --- | --- | --- |
| A01 | Arquitectura empresarial | 80 |
| A02 | Arquitectura de soluciones y software | 80 |
| A03 | Modelamiento de arquitectura | 50 |
| A04 | Integración e interoperabilidad | 60 |
| A05 | Arquitectura y gobierno de datos | 70 |
| A06 | Linux e infraestructura | 40 |
| A07 | Docker y Kubernetes | 50 |
| A08 | DevOps y DevSecOps | 40 |
| A09 | Seguridad de la información | 50 |
| A10 | Observabilidad y SRE | 30 |
| A11 | Continuidad operacional | 30 |
| A12 | Producción estadística institucional | 20 |

## Competencias de la convocatoria (puntos)

C01 Arquitectura empresarial y de soluciones (5, avanzado). C02 Arquitectura de aplicaciones, datos e
integración (5, avanzado). C03 REST, SOAP, eventos y mensajería (3, avanzado). C04 Gobierno e integración
de datos (3, avanzado). C05 Modelamiento, SQL Server, PostgreSQL, MariaDB y Data Lake (3, avanzado).
C06 Linux, Docker y Kubernetes (3, intermedio). C07 DevOps y CI/CD (2, intermedio). C08 Seguridad de la
información (2, intermedio). C09 Observabilidad y monitoreo (1, intermedio). C10 Continuidad operacional
(1, intermedio). C11 ArchiMate, BPMN, C4 y UML (2, intermedio).

## Preguntas: `data/questions/Axx.json`

Arreglo de objetos. Ejemplo:

```json
{"id":"A01-001","area":"A01","subarea":"TOGAF ADM","competencia":"C01","dificultad":2,
 "tipo":"unica","enunciado":"...","codigo":"","alternativas":["...","...","...","..."],
 "correctas":[2],"explicacion":"explicación pedagógica","justificacion":"justificación técnica",
 "porQueNo":{"0":"...","1":"...","3":"..."},"fuente":"togaf","segundos":90,"puntaje":1,
 "etiquetas":["adm"],"version":"1.0","revisado":"2026-12-21","clasificacion":"simulada-original"}
```

- `tipo`: `unica` (4 alternativas, 1 correcta), `multiple` (4 a 6, 2 o más correctas), `vf`
  (alternativas `["Verdadero","Falso"]`, 1 correcta, más `rubrica` para la justificación),
  `abierta` (sin alternativas, con `rubrica` y `respuestaModelo`).
- `rubrica`: arreglo de `{"criterio":"...","puntos":n}`; la suma es igual a `puntaje`.
- `porQueNo`: una entrada por cada alternativa incorrecta (índice como texto) en `unica` y `multiple`.
- `dificultad`: 1 básica, 2 intermedia, 3 avanzada. Aproximadamente 25 %, 50 %, 25 %.
- `codigo`: bloque opcional de texto (diagrama ASCII, código, YAML, SQL, log) para interpretar.
- Mezcla por área: cerca de 65 % `unica`, 10 % `multiple`, 10 % `vf`, 15 % `abierta`. Incluir
  interpretación de diagramas, de código, análisis de configuraciones, resolución de errores,
  comparación de alternativas, casos breves y diseño. La etiqueta indica la modalidad.
- Variar la posición de la alternativa correcta y no hacerla sistemáticamente la más larga.

## Glosario: `data/glossary/gN.json`

Arreglo de objetos con: `id` (slug único), `area`, `es`, `en`, `sigla` (vacía si no tiene),
`simple`, `formal`, `proposito`, `funcionamiento`, `componentes` (arreglo), `ventajas` (arreglo),
`limitaciones` (arreglo), `comparacion`, `usar`, `evitar`, `ejemploSimple`, `ejemploProfesional`,
`pregunta`, `refs` (arreglo de ids de fuentes) y, solo si aplica, `formula`
(`{"expresion":"","variables":"","unidades":"","ejemplo":""}`).
Cada campo con contenido específico del término, no frases intercambiables.

## Casos: `data/cases/cNN.json`

Arreglo de objetos: `id` (`CASO-01`), `titulo`, `dificultad` (1 a 3), `areas` (arreglo), `contexto`
(empieza con "Escenario hipotético:"), `problema`, `restricciones` [], `funcionales` [],
`noFuncionales` [], `cifras` [], `preguntas` [], `diagrama`, `solucion` (párrafos en un arreglo),
`alternativas` [], `compromisos` [], `riesgos` [], `implementacion` [] (fases) y `rubrica`
(`{"criterio","puntos","evidencia"}`, suma exacta 100). No imponer microservicios, Kubernetes ni nube.

## Diagramas

`{"titulo":"","nodos":[{"id":"web","label":"Portal","tipo":"cliente","col":0,"fila":0}],
"enlaces":[{"de":"web","a":"api","label":"HTTPS"}]}`
`tipo`: cliente, servicio, datos, mensajeria, externo, seguridad, proceso. `col` de 0 a 4 y `fila`
de 0 a 4 sin superposiciones; etiquetas de máximo 22 caracteres.

## Entrevistas: `data/interviews.json`

`{"id":"ENT-001","tema":"","pregunta":"","evalua":"","estructura":[],"ejemplo":"","errores":[],
"repreguntas":[],"rubrica":[{"criterio":"","puntos":n}]}` con rúbrica que suma 10.
El ejemplo de respuesta es genérico e hipotético.

## GSBPM: `data/gsbpm.json`

`{"nota":"","etapas":[{"n":1,"nombre":"","objetivo":"","actividades":[],"entradas":[],"salidas":[],
"actores":[],"software":[],"datos":"","integraciones":[],"riesgos":[],"calidad":[],"seguridad":[],
"indicadores":[],"automatizacion":[],"arquitectura":"","diagrama":{},"preguntas":[],"caso":""}]}`

## Laboratorios: `data/labs.json` y `labs/Lnn/`

`{"id":"L01","titulo":"","tema":"","objetivo":"","requisitos":[],"minutos":45,"concepto":"",
"ejecutar":"python3 apps/SolutionArchitectTrainer/labs/L01/test.py","esperado":"","criterios":[],
"limpieza":"","opcionalPesado":false,"archivos":["README.md","starter.py","solution.py","test.py"]}`
Cada carpeta: `README.md` (objetivo, pasos, resultado esperado; debe pasar markdownlint),
`starter.py` comentado con los TODO, `solution.py` y `test.py`. Solo biblioteca estándar de Python 3.
`test.py` prueba `solution.py` por defecto y `starter.py` con el argumento `--starter`, termina con código
distinto de cero si falla y no deja archivos ni procesos. Sin red externa, datos sintéticos.

## Lecciones: `data/lessons/Axx.json`

Material de estudio explicativo (no un glosario). Arreglo de lecciones por área:

```json
{"id":"LEC-A01-1","area":"A01","titulo":"...","minutos":25,"competencia":"C01",
 "objetivo":"qué sabrá hacer quien termine","prerrequisitos":["..."],
 "secciones":[{"titulo":"...","parrafos":["..."],"puntos":["..."],
   "tabla":{"cabeceras":["A","B"],"filas":[["..",".."]]},"codigo":"opcional","diagrama":{}}],
 "claves":["5 a 8 ideas que hay que recordar"],"trampas":["errores y confusiones típicas"],
 "enExamen":["cómo suele preguntarse y cómo responder"],
 "autoevaluacion":[{"p":"pregunta breve","r":"respuesta modelo"}],
 "etiquetas":["etiquetas de preguntas del banco para practicar"],"fuentes":["ids de sources.json"],
 "version":"1.0","revisado":"2026-12-21"}
```

- Entre 600 y 1000 palabras por lección, en español, con ejemplos concretos y cifras cuando ayuden.
- Cada sección con contenido propio (explicación, cuándo usarlo y cuándo no, ejemplo, comparación).
- `autoevaluacion`: 4 a 6 pares pregunta y respuesta que se puedan responder de memoria.
- `diagrama` (formato de Diagramas) en al menos una sección de cada lección cuando aporte.
- Sin afirmaciones normativas o de versiones que no estén en `data/verificacion.json` o `sources.json`.
