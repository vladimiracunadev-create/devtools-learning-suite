# Technical Assessment Trainer

Preparación y evaluación profesional. Versión `0.1.0`. Licencia MIT (la del repositorio).

> **Material independiente.** No contiene preguntas oficiales, no tiene afiliación con la Fuerza Aérea de Chile ni con
> otra institución y no sirve para intervenir en una evaluación real. Del examen real solo se conoce lo que informó el
> usuario (15 minutos) y lo que dice cada aviso: hay una evaluación en línea enviada al correo tras postular y pruebas
> psicolaborales. Cantidad de preguntas, puntuación, temario y proveedor **no están publicados**.

## Uso

Desde la raíz del repositorio:

```powershell
php -S 127.0.0.1:8000 -t .
```

Abrir `http://127.0.0.1:8000/apps/TechnicalAssessmentTrainer/`. Con Docker: `http://localhost:8080/apps/TechnicalAssessmentTrainer/`.
Cualquier servidor estático sirve; con `file://` no funciona porque usa módulos y `fetch()`.

| Sección | Qué hace |
| :--- | :--- |
| Inicio | Estado del perfil, áreas fuertes y débiles, recomendaciones con su motivo |
| Simular | 8 modalidades, filtros, semilla, penalización (apagada por defecto), reanudación |
| Estudiar | Práctica con retroalimentación, tarjetas, fichas y glosario, repaso de errores |
| Explorar | Búsqueda sin distinguir tildes, filtros, paginación, exportación |
| Analítica | Evolución, avance, mapa de calor, historial, CSV y JSON |
| Plan | 30 minutos a 30 días, o hasta la fecha y hora que indiques |
| Convocatorias | Crear, editar, duplicar, archivar, detectar tecnologías, importar, respaldar |
| Documentos | 12 documentos para imprimir o guardar como PDF |

Al restaurar un respaldo se fusiona con lo existente. El detalle del banco está en
[docs/INFORME_BANCO.md](docs/INFORME_BANCO.md).

## Estado de la entrega

El banco tiene 1.470 preguntas: 700 de Análisis de Datos, 670 de Computación (faltan 30 de Prontus) y 100
complementarias. Todas están pendientes de revisión humana.
Ver [docs/ESTADO_Y_RIESGOS.md](docs/ESTADO_Y_RIESGOS.md).

## Seguridad

- Sin backend y sin red externa: los datos se leen con rutas relativas de la propia
  carpeta. No hay CDN ni telemetría.
- CSP propia en `index.html` (`default-src 'self'`, `object-src 'none'`,
  `base-uri 'none'`, `form-action 'none'`), independiente del `.htaccess` del repo.
- La interfaz se construye solo con texto (`src/dom.js`): no se usa `innerHTML`.
- Importación acotada: tope de 3 MB por archivo, versión de respaldo verificada y
  validación de esquema en `src/validation.js`, la misma que corre en las pruebas y
  en el validador del banco en CI.
- Las referencias se muestran solo si el enlace es `http:` o `https:`.
- **El progreso no está cifrado**: queda en IndexedDB, en el perfil del navegador.
  No guardes datos sensibles en perfiles, notas ni convocatorias, y en un equipo
  compartido usa un perfil propio.

Detalle y matriz completa en [SECURITY.md](../../SECURITY.md).

## Desarrollo

Sin dependencias. Requiere Node 22 o superior solo para pruebas.

```powershell
node --test apps/TechnicalAssessmentTrainer/tests/*.test.mjs
```

```powershell
node apps/TechnicalAssessmentTrainer/scripts/validate-bank.mjs --write
```

Documentación: [arquitectura](docs/ARQUITECTURA.md), [autoría](docs/AUTORIA.md),
[mantenimiento](docs/PROMPT_MANTENIMIENTO.md), [integración](INTEGRACION.md), [cambios](CHANGELOG.md).
