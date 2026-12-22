# Catalogo General de Sistemas y Arquitectura

Este manual proporciona una vision profunda de cada componente de la suite **DevTools Learning Suite**, explicando su proposito, importancia y la justificacion tecnica detras de su creacion.

---

## 🏛️ La Nueva Arquitectura Core (El "Motor")

Antes de detallar las aplicaciones, es fundamental entender los cambios estructurales realizados para transformar este proyecto en un **Paquete PHP Profesional**.

### 1. Sistema de Autoloading PSR-4

- **Que es**: Un estandar moderno de carga automatica de clases.
- **Por que**: Elimina la necesidad de `include` o `require` manuales, reduciendo errores de "archivo no encontrado" y permitiendo que el sistema escale infinitamente sin desorden.
- **Importancia**: Garantiza que el proyecto funcione como una libreria estandar de la industria, permitiendo la integracion de cualquier paquete de terceros via Composer.

### 2. Capa Core (Config & Database)

- **Que es**: Clases centralizables en `src/Core/` que gestionan la "inteligencia" compartida.
- **Por que**: Aplicamos el patron **Singleton** para la base de datos (una sola conexion para todo el sistema) y el patron **12-Factor App** para la configuracion (mediante archivos `.env`).
- **Importancia**: Separa la logica de negocio de la configuracion sensible. Si cambias de servidor o de base de datos, solo tocas un archivo, no todo el codigo.

### 3. Contenedores Docker e Infraestructura Inmutable

- **Que es**: El sistema se empaqueta en una "caja" (contenedor) que incluye Apache, PHP y todas sus extensiones.
- **Por que**: Para evitar el clasico error "en mi maquina funciona".
- **Importancia**: Permite que un nuevo desarrollador o un servidor de produccion levante el sistema en segundos con una configuracion identica a la original.

### 4. Capa de Asistencia IA (Servidor MCP Local)

- **Que es**: Un servidor "Sidecar" escrito en Python (`mcp/server.py`) con API de Solo Lectura.
- **Por que**: Proporciona a modelos como Claude o GenAI un endpoint seguro para leer infraestructura y diagnosticar codigo a traves del *Model Context Protocol*, sin darles permisos de escritura destructiva.
- **Importancia**: Alinea el ecosistema DevTools Learning Suite con los ultimos estandares de IA en entornos locales.

---

## 🛠️ Catalogo de DevTools Learning Suite (apps/)

### 📊 CapacitySim (El Simulador de Carga)

- **Que hace?**: Simulador heuristico de capacidad y RPS para infraestructuras con estimacion de costos basado en proveedores cloud (AWS, GCP, Azure).
- **Para que?**: Para proyectar el hardware necesario y los costos operativos antes de realizar el despliegue real.
- **Importancia**: Ayuda en la toma de decisiones financieras y tecnicas, evitando el sobre-dimensionamiento o cuellos de botella inesperados.

### 📊 SQL Viewer (El Inspector de Datos)

- **Que hace?**: Permite explorar bases de datos MySQL, ver tablas y ejecutar consultas SQL desde el navegador.
- **Para que?**: Para evitar abrir herramientas pesadas como phpMyAdmin o clientes de escritorio para tareas rapidas de diagnostico.
- **Importancia**: Es la herramienta de "primera respuesta". Permite verificar datos en tiempo real de forma segura gracias a sus avisos de confirmacion en borrados.

### 📖 Git Trainer (La Biblioteca de Comandos)

- **Que hace?**: Un buscador interactivo de comandos Git con explicaciones detalladas.
- **Para que?**: Para servir como guia de referencia rapida ante escenarios complejos de Git que un desarrollador no recuerda de memoria.
- **Importancia**: Reduce errores humanos en el control de versiones, proporcionando comandos probados y seguros para el flujo de trabajo diario.

### 🐘 PHP Migrator (El Modernizador)

- **Que hace?**: Analiza codigo PHP antiguo y sugiere cambios para versiones modernas (PHP 8.2+).
- **Para que?**: Para facilitar la actualizacion de sistemas "legacy" (antiguos) que corren riesgo de seguridad por usar funciones obsoletas.
- **Importancia**: Da una segunda vida al software antiguo, transformando codigo de hace 10 anos en codigo moderno y eficiente de forma guiada.

### 📝 Log Viewer (El Auditor Seguro)

- **Que hace?**: Permite leer archivos de registro del servidor sin necesidad de acceder a la consola del sistema.
- **Para que?**: Para diagnosticar por que algo fallo sin tener conocimientos avanzados de administracion de servidores Linux.
- **Importancia**: Seguridad. Al usar una lista blanca de archivos, permite que un programador audite errores sin tener permisos de root o acceso a archivos sensibles del sistema operativo.

### 🔀 Conversor de Texto (El Sanitizador)

- **Que hace?**: Codifica textos especiales en HTML o Unicode.
- **Para que?**: Para asegurar que los textos con tildes o caracteres especiales no se "rompan" al enviarlos a una base de datos o mostrarlos en un sitio web.
- **Importancia**: Previene el *mojibake* (caracteres extranos) y asegura que tu aplicacion sea compatible con estandares internacionales de codificacion.

### 🛠️ JS Tools (El Optimizador)

- **Que hace?**: Minifica, formatea y protege codigo JavaScript.
- **Para que?**: Para preparar el codigo antes de subirlo a produccion, haciendolo mas ligero y dificil de copiar por terceros.
- **Importancia**: Rendimiento y Propiedad Intelectual. Menos peso de archivo significa que tu web carga mas rapido.

### 🧩 Katas MultiLang (El Comparador Visual Premium)

- **Que hace?**: Compara visualmente 195 soluciones unicas de codigo en multiples lenguajes y frameworks a traves de una interfaz de alta factura visual (Glassmorphism & Grid Layout).
- **Para que?**: Para encontrar rapidamente la sintaxis o enfoque correcto de un patron en diferentes lenguajes con opciones de filtrado, copiado instantaneo, y soporte de modo paralelo (lado a lado).
- **Importancia**: Acelera el desarrollo en entornos poliglotas, funcionando como una referencia unificada y rapida para buenas practicas con un diseno inmersivo y oscuro antifatiga.

### 📄 YAML Studio (El Ingeniero de Configuracion)

- **Que hace?**: Generador visual de archivos de configuracion YAML.
- **Para que?**: Para crear archivos de Docker o CI/CD (como los que usa este propio proyecto) sin errores de indentacion.
- **Importancia**: El formato YAML es estricto y un espacio de mas puede romper todo. Esta herramienta elimina ese riesgo mediante la generacion visual validada.

### 🏗️ CI/CD Library (El Consultor DevOps)

- **Que hace?**: Biblioteca tecnica interactiva que genera configuraciones de automatizacion para 192 escenarios diferentes.
- **Para que?**: Para estandarizar como el codigo se prueba y se despliega en GitHub, GitLab o Jenkins sin tener que investigar archivos YAML complejos desde cero.
- **Importancia**: Eficiencia y Robustez. Proporciona patrones probados que incluyen mejores practicas de seguridad (como OIDC y escaneo de secretos), permitiendo que cualquier proyecto de la suite sea "production-ready" en minutos.

### ☁️ AWS Assistant Pro (El Recetario Cloud Pro)

- **Que hace?**: Asistente inteligente (v2.1.0) para AWS CLI basado en intenciones reales de negocio.
- **Para que?**: Para facilitar la administracion de infraestructura AWS (S3, ECR, ECS, IAM) mediante una navegacion guiada y segura.
- **Importancia**: Es la herramienta de "seguridad primero". Incluye un **Semaforo de Impacto** visual, **Syntax Highlighting** (GlassCode) y **EduIcons** (ⓘ) que ensenan arquitectura mientras se opera, garantizando ejecuciones precisas en entornos locales y CI/CD.

### ⏱️ Technical Assessment Trainer (El Preparador de Evaluaciones)

- **Que hace?**: Microapp estatica que convierte los requisitos de un cargo en un plan de estudio, simulaciones cronometradas y diagnostico, con un banco local de preguntas explicadas.
- **Para que?**: Para preparar evaluaciones tecnicas de seleccion laboral (primeros perfiles: dos convocatorias publicadas de la Fuerza Aerea de Chile, sin afiliacion institucional).
- **Importancia**: Declara lo que sabe y lo que no: cada pregunta indica su evidencia y como se verifico, y todo el banco figura como pendiente de revision humana.

### 🐍 Python Eval 3000 (El Evaluador de Conocimiento)

- **Que hace?**: Microapp estatica de evaluacion y estudio para Python y Data Science basada en un banco local de 3000 preguntas en JSON con 4 alternativas, modo quiz aleatorio y explorador de preguntas.
- **Para que?**: Para autoevaluar el dominio de Python, pandas, NumPy, ML y Data Science con preguntas organizadas por seccion, nivel (Basica/Intermedia/Avanzada) y tipo, sin necesidad de backend ni registro.
- **Importancia**: Acelera el ciclo de preparacion tecnica. Al funcionar 100% en el navegador con JSON local, puede usarse sin conexion desde PHP CLI o Docker, persiste el progreso en `localStorage` y permite reemplazar el dataset sin tocar la UI.

### 🏛️ System Architect Studio (El Taller de Arquitectura)

- **Que hace?**: Plataforma de ingenieria que clasifica, dimensiona, especifica y proyecta la evolucion de sistemas informaticos. Combina un catalogo de 127 tipos de sistema en 12 familias, 9 dimensiones de clasificacion independientes y 39 reglas de compatibilidad con un motor determinista que calcula capacidad, evolucion temporal, arquitectura y requisitos.
- **Para que?**: Para pasar de una idea a una especificacion estructurada, y de esa especificacion a prompts por disciplina, planes de escalabilidad, hojas de ruta y planes de prueba, sin perder por el camino los supuestos ni las decisiones pendientes.
- **Importancia**: Es la herramienta de "honestidad tecnica" de la suite. Cada cifra de capacidad declara su formula, sus unidades y los supuestos que el motor tuvo que introducir; las proyecciones se presentan como escenarios y no como predicciones; y la generacion es determinista, sin Internet y sin consumo de tokens. Genera ademas skill, definiciones de agentes, especificacion de harness y especificacion de adaptador MCP, diferenciando siempre la especificacion de la implementacion.

---

## 🚀 Conclusion: Por que creamos todo esto?

Este proyecto nacio para convertir el desarrollo individual en un **proceso industrial**.

- Cada sistema creado resuelve un **"dolor de cabeza"** especifico del dia a dia de un programador.
- La union de todas estas microapps bajo una arquitectura profesional (**Composer + Docker + CI/CD**) significa que ahora tienes una herramienta que no solo es util, sino que es **robusta, escalable y digna de un entorno de ingenieria senior**.

---

### 🎓 Solution Architect Trainer (Evaluaciones Profesionales)

Entrenador estatico y offline para pruebas tecnicas de Arquitectura de Soluciones TI.
Incluye el perfil `CL-INE-SOLUTION-ARCHITECT-2026`, 39 lecciones, tarjetas de repaso,
750 preguntas originales, simulacros cronometrados, casos, laboratorios en Python y
11 PDF. Se publica en GitHub Pages (`/trainer/`) y se instala como app en el celular.
No es un examen oficial. Guia: [README del modulo](../apps/SolutionArchitectTrainer/README.md).
