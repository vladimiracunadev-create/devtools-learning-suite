# Autoría de preguntas

Contrato para redactar y ampliar el banco. El validador (`scripts/validate-bank.mjs`) lo hace cumplir.

## Archivo por área

Cada área vive en `data/questions/<area>.json` (UTF-8, sin BOM):

```json
{
  "schemaVersion": 1,
  "area": "prontus",
  "reviewedAt": "2026-12-07",
  "sources": [{ "id": "prontus-que-es", "title": "¿Qué es Prontus?", "url": "https://..." }],
  "glossary": [{ "term": "Plantilla", "def": "..." }],
  "questions": []
}
```

## Pregunta

```json
{
  "id": "prontus-001",
  "sub": "Plantillas",
  "comp": "Competencia evaluada, en una frase corta",
  "level": 2,
  "type": "single",
  "stem": "Enunciado claro y autocontenido",
  "code": { "lang": "python", "text": "..." },
  "options": [
    { "t": "Alternativa", "ok": true, "why": "Por qué es correcta" },
    { "t": "Distractor plausible", "ok": false, "why": "Por qué es incorrecta" }
  ],
  "concept": "Definición del concepto relevante",
  "pitfall": "Error conceptual frecuente",
  "example": "Ejemplo práctico (opcional)",
  "sec": 45,
  "refs": ["prontus-que-es"],
  "tags": ["plantillas"],
  "evidence": "requisito",
  "verified": "doc"
}
```

| Campo | Valores |
| :--- | :--- |
| `id` | `<area>-NNN`, estable; nunca se reutiliza |
| `level` | 1 Fundamentos, 2 Intermedio, 3 Avanzado, 4 Profesional |
| `type` | `single` (4 alternativas, 1 correcta), `tf` (2), `multi` (4–6, 2 o más correctas), `numeric`, `order`, `match`, `open` |
| `code` | Opcional |
| `evidence` | `requisito` (pedido en la convocatoria), `funcion` (función publicada), `complementario`, `institucional`, `hipotesis` |
| `verified` | `exec` (se ejecutó el código o cálculo), `doc` (contrastado con la fuente leída), `razonado` (conocimiento del autor, sin contraste) |

El campo `review` (mismos valores que `verified`) lo agrega solo quien hace la segunda lectura, nunca el autor.

Formatos sin `options`:

- `numeric`: `"answer": 12.5, "tol": 0.01, "why": "desarrollo del cálculo"`.
- `order`: `"items": ["paso 1", "paso 2", "paso 3"]` en el orden correcto, más `why`.
- `match`: `"pairs": [["concepto", "definición"]]` (3 a 5), más `why`.
- `open`: `"model": "respuesta modelo", "rubric": ["criterio 1", "criterio 2"]`.

## Reglas

- Español. Preguntas originales; no copiar bancos comerciales ni texto largo de las fuentes.
- Una sola respuesta correcta en `single`. Sin ambigüedad, sin "todas las anteriores" ni referencias a posiciones.
- Distractores plausibles y de longitud y forma similares a la correcta.
- Nada de variantes superficiales de otra pregunta.
- Mayoría `single`; algunos `tf`, `multi`, `numeric`, `order` y `match` donde aporten.
- Código: definir variables e imports; explicar el resultado en `why`; ejecutarlo si hay runtime.
- Fórmulas: explicar variables y mostrar el cálculo.
- `refs`: solo URL que existan de verdad (documentación oficial o primaria).
- No presentar nada como pregunta oficial de ninguna institución.
- No inventar funciones, comandos ni archivos propietarios.
