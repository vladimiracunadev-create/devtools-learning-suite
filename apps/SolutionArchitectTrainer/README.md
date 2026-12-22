# Solution Architect Trainer

Microsistema estático (HTML, JavaScript y JSON) para preparar pruebas técnicas de
Arquitectura de Soluciones TI. Versión 0.2.0. Funciona sin IA ni servicios externos y se instala como app en el celular (ver [docs/MOVIL.md](docs/MOVIL.md)).

El material es de entrenamiento y original. No es un examen oficial ni está afiliado
al Instituto Nacional de Estadísticas de Chile.

## Qué incluye

39 lecciones de estudio, tarjetas de repaso espaciado, 750 preguntas, 15 simulacros de
120 minutos, 30 casos, 24 laboratorios, 310 términos, 100 preguntas de entrevista, un
planificador por tiempo disponible y 11 PDF.

## Operación

Desde la raíz del repositorio, con cualquiera de los modos de la suite:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8000/apps/SolutionArchitectTrainer/`. También funciona con
`bash hub.sh serve` (PHP) y con `docker compose up -d` (puerto 8080). No abrir con
`file://`.

- Estudio diario: **Lecciones** y **Tarjetas**; luego **Preguntas** por competencia.
- Simulacro de 120 minutos: **Simuladores**, elegir SIM-A1, SIM-B1 o SIM-C1.
- Preparación urgente: **Dashboard**, «Preparación urgente (2 h)» y «Empezar ahora».

## Datos y privacidad

El historial, el plan, la experiencia declarada y los diagramas se guardan solo en el
`localStorage` del navegador. **Historial** permite exportarlos o borrarlos.

## Sin conexión

El service worker precarga contenidos, laboratorios y PDF en la primera visita.
Requiere `localhost` o HTTPS. La ejecución de laboratorios necesita Python 3; la
ejecución real con Docker o Kubernetes es opcional y requiere descargas previas.

## Mantenimiento

Después de cambiar contenidos:

```bash
python3 apps/SolutionArchitectTrainer/tools/build_exams.py
```

```bash
python3 apps/SolutionArchitectTrainer/tools/build_pdfs.py
```

```bash
python3 apps/SolutionArchitectTrainer/tools/build_index.py
```

```bash
python3 apps/SolutionArchitectTrainer/tools/validate_content.py
```

Pruebas del motor: abrir `tests/index.html` desde el servidor, o con Node 20+
`node --test apps/SolutionArchitectTrainer/tests/engine.test.mjs`.

## Seguridad

Contenido escapado antes de insertarse, sin CDN, sin evaluación de código y sin
ejecución de comandos desde el navegador. Los ejercicios SQL usan SQLite aislado.
El bloqueo de soluciones durante un examen es una ayuda de estudio, no un control
contra quien rinde: los archivos JSON son locales y legibles.

## Limitaciones

Ver [docs/ESTADO.md](docs/ESTADO.md). El contrato de contenidos está en
[docs/CONTENT_SCHEMA.md](docs/CONTENT_SCHEMA.md).
