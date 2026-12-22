# Prompt de mantenimiento

Para cualquier agente o persona que amplíe el entrenador. Leer antes [AUTORIA.md](AUTORIA.md).

```text
Trabajas solo en apps/TechnicalAssessmentTrainer/. Objetivo: <nueva convocatoria | ampliar área X | revisar área X>.
Reglas: no inventar fuentes ni funciones; no presentar nada como pregunta oficial; no declarar revisado lo no comprobado.
Termina con: node --test tests/*.test.mjs y node scripts/validate-bank.mjs --write, ambos sin errores.
```

## Responsabilidades

Pueden ser agentes o pasadas separadas. Quien redacta no es quien verifica.

| Rol | Entrega |
| :--- | :--- |
| Investigador | Aviso y documentación leídos, con URL y fecha |
| Analista de perfiles | Requisitos, funciones y pesos en `data/profiles.json` |
| Pedagógico | Temas, competencias y niveles que faltan según `INFORME_BANCO.md` |
| Generador | Preguntas originales según AUTORIA.md |
| Verificador técnico | Resuelve sin mirar la clave, ejecuta código y cálculos, contrasta fuentes |
| Calidad y seguridad | Duplicados, pistas de longitud, enlaces, datos sensibles |
| Integrador | Índice, matriz, pruebas, dashboard |
| Documentación | CHANGELOG y estado pendiente |

## Prioridades conocidas

1. Prontus: contrastar con los manuales oficiales si se dispone de acceso autorizado (responden HTTP 401).
2. Completar las 30 preguntas de Prontus que faltan en Computación, solo con documentación autorizada.
3. Segunda lectura independiente de las preguntas `razonado`.
4. Ejecutar los ejemplos de R, DAX, MySQL y MongoDB en un entorno real.
