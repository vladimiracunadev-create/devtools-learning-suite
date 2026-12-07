# Manual de Usuario Final (USER_MANUAL)

Bienvenido a la guia oficial de **DevTools Learning Suite**. Este documento le ayudara a dominar cada herramienta para maximizar su productividad.

---

## 🧭 Introduccion al Ecosistema

La suite se organiza en un **Dashboard Central** que actua como puerta de enlace a aplicaciones modulares. Cada herramienta en `apps/` es independiente pero comparte la misma estetica y estandares de seguridad.

---

## 🛠️ Guia Detallada de Herramientas

### 📦 Gestion de Datos y Bases de Datos

#### SQL Viewer

* **Proposito**: Inspeccion agil y depuracion de bases de datos.
* **Workflow Pro**: Use la columna izquierda para explorar esquemas; el resaltado de sintaxis le ayudara a escribir consultas complejas.
* **Seguridad**: El sistema bloquea ejecuciones accidentales mediante dialogos de confirmacion persistentes.

#### Log Viewer

* **Proposito**: Auditoria y diagnostico de errores en tiempo real.
* **Workflow Pro**: Filtre las lineas por severidad (`ERROR`, `WARNING`) usando las funciones del navegador (`Ctrl + F`) sobre la vista estilo consola.

---

### 💻 Modernizacion y Desarrollo

#### PHP Migrator

* **Proposito**: Salto tecnologico de PHP 5.x a 8.2+.
* **Workflow Pro**: Pegue clases enteras; la herramienta detectara ineficiencias y ofrecera alternativas basadas en la documentacion oficial de PHP.

#### Git Trainer

* **Proposito**: Dominio interactivo de flujos Git.
* **Workflow Pro**: Busque por "dolores de cabeza" comunes (ej: "olvide anadir un archivo al ultimo commit") para encontrar soluciones elegantes.

---

### 🔧 Utilidades de Configuracion

#### YAML Studio

* **Proposito**: Ingenieria de configuracion impecable.
* **Workflow Pro**: Utilice las plantillas integradas para generar archivos `docker-compose.yml` base en segundos.

#### Conversor & JS Tools

* **Proposito**: Sanitizacion y optimizacion de codigo.
* **Workflow Pro**: Integre estos pasos antes de subir sus archivos a produccion para reducir el tamano de carga y evitar ataques de inyeccion de caracteres.

---

### 🏛️ Arquitectura de Sistemas

#### System Architect Studio

* **Proposito**: Clasificar, dimensionar, especificar y proyectar la evolucion de cualquier familia de sistema informatico, y generar prompts y artefactos de ingenieria.
* **Flujo recomendado**: cargue una de las 12 configuraciones de ejemplo, adaptela en las 18 secciones del formulario, revise las pestanas de compatibilidad, capacidad y evolucion, y exporte la especificacion o el paquete ZIP integral.
* **Honestidad de los resultados**: las cifras de capacidad son escenarios con supuestos declarados, no capacidad verificada; citar un estandar no implica conformidad; y seleccionar una jurisdiccion no otorga cumplimiento legal.
* **Nota tecnica**: usa `fetch()` para cargar sus catalogos, por lo que debe abrirse desde un servidor web (`http://`) y no con `file://`.

---

### 🚀 DevOps e Infraestructura Pro

#### Capacity Simulator

* **Proposito**: Planificacion estrategica de recursos y costos cloud.
* **Workflow Pro**: Guarde el "Escenario A" (actual) y comparelo con el "Escenario B" (propuesta de migracion) para generar un reporte de impacto financiero.

#### CI/CD Library

* **Proposito**: Consulta y generacion de arquitecturas de despliegue.
* **Workflow Pro**: Use el buscador para encontrar su stack (ej: "node ssh") y abra el modal de detalle para obtener el codigo YAML y la lista de secretos necesarios.

#### AWS Assistant Pro

* **Proposito**: Asistente inteligente para administracion de AWS CLI (v2.1.0).
* **Workflow Pro**: Use el **Selector de Intenciones**, observe el **Semaforo de Impacto** y valide con el **Modo Simulado** antes de ejecutar acciones reales.

---

### 🌐 Estudio y Aprendizaje

#### Katas MultiLang

* **Proposito**: Comparador visual de 195 katas de codigo en 67 lenguajes/frameworks.
* **Workflow Pro**: Seleccione dos lenguajes en el panel lateral y active el modo "Comparar Caso" para ver la solucion lado a lado. Use el boton copiar para transferir snippets al instante.

#### Technical Assessment Trainer

* **Proposito**: Prepararse para evaluaciones tecnicas de procesos de seleccion. Es material independiente: no contiene preguntas oficiales de ninguna institucion.
* **Workflow Pro**:
  1. Elija el **perfil activo** (convocatoria) en la cabecera.
  2. Haga un **Diagnostico rapido** y revise las areas debiles en **Inicio**.
  3. Use **Estudiar** (practica, tarjetas, fichas) y **Repasar errores**.
  4. Practique la **Simulacion estandar** de 15 minutos; el reloj sigue aunque recargue la pagina.
  5. Exporte un **respaldo** desde Convocatorias: el progreso vive solo en su navegador.
* **Nota tecnica**: requiere servidor web (`http://`). Con PHP CLI use `http://127.0.0.1:8000/apps/TechnicalAssessmentTrainer/`; con Docker `http://localhost:8080/apps/TechnicalAssessmentTrainer/`. Guia completa en `apps/TechnicalAssessmentTrainer/docs/`.

#### Python Eval 3000

* **Proposito**: Evaluacion y estudio de Python y Data Science con banco de 3000 preguntas JSON.
* **Workflow Pro**:
  1. Use los **filtros de Seccion, Nivel y Tipo** para acotar a un tema especifico (ej: `pandas`, nivel `Avanzada`).
  2. **Modo Evaluacion**: preguntas aleatorias con 4 alternativas y retroalimentacion inmediata.
  3. **Modo Explorador**: revision paginada con revelar-respuesta y boton "Llevar a evaluacion".
  4. Teclas **1-4** responden, **Enter** avanza, **/** enfoca la busqueda.
* **Nota tecnica**: Requiere ser abierta desde un servidor web (`http://`). No funciona con `file://`. Accede via `http://localhost/devtools-learning-suite/apps/PythonEval3000/`.

---

## ❓ Preguntas Frecuentes (FAQ)

### Como anado mis propias herramientas?

Usa el **Skill de Integracion** del repo: `skills/integrar-microapp/skill.md`.
Flujo de 6 pasos con plantillas. Consulta tambien la [Guia de Contribucion](Guia-de-Contribucion).

### Es seguro habilitar el SQL Viewer en servidores de produccion?

**Solo si** el acceso esta protegido por un VPN o un archivo `.htpasswd`. Por defecto, esta disenado para ser usado en entornos de red protegidos.

### He perdido la conexion con la base de datos.

Asegurese de que el servicio `db` de Docker este en ejecucion o que las credenciales en su archivo `.env` coincidan con las de su servidor MySQL local.
