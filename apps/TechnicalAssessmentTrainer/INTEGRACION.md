# Integración en DevTools Learning Suite

Capa: **Aprendizaje y preparación profesional**.

| Punto | Cómo se integra |
| :--- | :--- |
| Hub CLI (`hub.ps1`, `hub.sh`) | Automático: descubre `app.manifest.yml` |
| Docker y PHP CLI | Automático: es estática y se sirve con el resto |
| `scripts/generate_catalog.py` | Automático solo si el README tiene marcadores de catálogo; hoy se edita a mano |
| Dashboard `index.php` | Manual; snippet en `snippets/dashboard-card-technical-assessment-trainer.html` |
| README, landing, manuales, wiki, catálogo | Manual |
| MCP | Recurso de solo lectura `repo://apps/technical-assessment-trainer/catalog` |
| CI | Job `test-assessment-trainer` |

## PythonEval3000

`src/python-eval.js` lee `../PythonEval3000/data/questions.quiz.json` bajo demanda, solo cuando se activa la opción.
No copia ni modifica el dataset. Mapea secciones a áreas, conserva el identificador de origen (`pe3000-<id>`),
descarta entradas inválidas y enunciados duplicados, y marca esas preguntas como externas (sin explicación por
alternativa). Si el archivo no está o cambia de formato, la app sigue con su banco propio. No cuentan como originales.

GitTrainer y KatasMultiLang no tienen preguntas con alternativas verificables; no se integran en esta versión.

## MCP: límites

El recurso expone perfiles, áreas y conteos del repositorio. El historial y el progreso viven en IndexedDB del
navegador: el servidor MCP no puede ni debe leerlos.
