# Arquitectura

App estática en módulos ES, sin framework, sin CDN, sin backend.

```mermaid
flowchart LR
  UI["view-*.js, question-view.js"] --> State["state.js"]
  UI --> Engine["engine.js (puro)"]
  UI --> Learning["learning.js (puro)"]
  State --> Data["data/*.json (carga por área)"]
  State --> Store["store.js: IndexedDB"]
  State --> Adapter["python-eval.js (solo lectura)"]
  Adapter --> PE["PythonEval3000/data"]
  State --> Valid["validation.js"]
  CI["scripts/validate-bank.mjs"] --> Valid
```

## Flujo de evaluación

```mermaid
flowchart TD
  A[Configurar] --> B[Selección estratificada por pesos]
  B --> C["createAttempt: startedAt + deadline"]
  C --> D[Responder; guardado en cada cambio]
  D -->|recarga o suspensión| E[Recuperar intento guardado]
  E --> D
  D -->|finalizar o deadline| F["finishAttempt (idempotente)"]
  F --> G[Puntaje, historial y repaso espaciado]
```

## Modelo de datos

```mermaid
erDiagram
  PERFIL ||--o{ AREA : pondera
  AREA ||--o{ PREGUNTA : contiene
  PREGUNTA ||--o{ ALTERNATIVA : tiene
  PREGUNTA }o--o{ FUENTE : cita
  INTENTO }o--o{ PREGUNTA : usa
  INTENTO ||--|| RESULTADO : produce
```

Una pregunta pertenece a un área; los perfiles referencian áreas. Así una pregunta compartida tiene un único
identificador canónico y no se duplica. El perfil de cada pregunta se deriva de los pesos.

## Convocatoria y recomendaciones

```mermaid
flowchart LR
  O[Texto de la oferta] --> K[Detección de palabras clave] --> R[Revisión humana de pesos] --> P[Perfil activo]
  P --> S[Simulaciones y plan]
  H[Historial y cajas de Leitner] --> S
```

Urgencia de un área = peso × (error observado + 0,5 × fracción no vista). Sin historial el error se asume 0,5.

## Puntuación

- `porcentaje = correctas / total * 100`
- `precision = correctas / respondidas * 100`
- `tiempo_promedio = tiempo de respuesta / respondidas` (sin respondidas: sin dato)
- `ponderado = max(0, Σ peso·crédito − penalización·Σ peso de erróneas) / Σ peso * 100`

Las preguntas abiertas se autoevalúan con rúbrica y no entran en la puntuación automática.

## Persistencia

Una base IndexedDB (`technical-assessment-trainer`) con un almacén clave-valor: `active`, `attempts`, `progress`,
`favorites`, `flagged`, `profiles`, `banks`, `settings`, `plan:<perfil>`. El respaldo lleva `version`;
`migrateBackup` solo agrega o filtra, no reescribe datos válidos. No se usa LocalStorage.

## Decisiones

| Decisión | Motivo | Coste |
| :--- | :--- | :--- |
| Sin framework ni dependencias | Coherencia con el repositorio y equipos modestos | Más código de interfaz |
| Sin Service Worker | La app ya se sirve en local; evita interferir con otras apps | No hay modo offline si se publica en un servidor remoto |
| PDF por impresión del navegador | Evita una dependencia pesada | Numeración y márgenes varían según el navegador |
| Alternativas con id estable | Aleatorizar no cambia la corrección | Ninguno relevante |

## Seguridad

Todo el contenido se inserta como texto (no hay `innerHTML`, `eval` ni `new Function`). CSP propia sin `unsafe-inline`
en la página. Importaciones limitadas a 3 MB y validadas; enlaces solo `http` y `https`; CSV neutralizado contra
inyección de fórmulas. El modo examen no es una plataforma de supervisión ni antitrampas.
