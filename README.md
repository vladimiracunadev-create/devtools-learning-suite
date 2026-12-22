<div align="center">

# DevTools Learning Suite

### Developer Productivity Suite

[![Build](https://img.shields.io/github/actions/workflow/status/vladimiracunadev-create/devtools-learning-suite/docker-publish.yml?branch=main&label=build&logo=github&logoColor=white)](https://github.com/vladimiracunadev-create/devtools-learning-suite/actions)
[![Version](https://img.shields.io/github/v/tag/vladimiracunadev-create/devtools-learning-suite?label=version&color=0ea5e9)](https://github.com/vladimiracunadev-create/devtools-learning-suite/releases)
[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)
[![PHP](https://img.shields.io/badge/PHP-patched%20branches-777BB4?logo=php&logoColor=white)](COMPATIBILITY.md)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![Security](https://img.shields.io/badge/security-hardened-brightgreen?logo=shieldsdotio&logoColor=white)](SECURITY.md)
[![MCP](https://img.shields.io/badge/MCP-local-0ea5e9)](mcp/)
[![Pages](https://img.shields.io/badge/GitHub%20Pages-live-181717?logo=github&logoColor=white)](https://vladimiracunadev-create.github.io/devtools-learning-suite/)

<br>

Suite modular de **15 herramientas web** para diagnostico, soporte, DevOps, aprendizaje y modernizacion PHP.<br>
Unifica microapps, Hub CLI, Docker, PHP CLI y servidor MCP local en una sola base de codigo.

<br>

[Ver landing](https://vladimiracunadev-create.github.io/devtools-learning-suite/) &nbsp;·&nbsp;
[Documentacion](docs/INSTALL.md) &nbsp;·&nbsp;
[Seguridad](SECURITY.md) &nbsp;·&nbsp;
[Contribuir](CONTRIBUTING.md)

</div>

---

## ⚡ Caracteristicas

<table>
<tr>
<td width="33%">

**🧩 15 microapps**<br>
Arquitectura, soporte, DevOps, aprendizaje y modernizacion PHP agrupadas por capa funcional.

</td>
<td width="33%">

**⌨ Hub CLI unificado**<br>
Listar, ejecutar y diagnosticar cualquier app desde una sola entrada operativa.

</td>
<td width="33%">

**🐳 Docker + PHP CLI**<br>
Dos modos de uso: contenedor reproducible o servidor local oficial de PHP para desarrollo.

</td>
</tr>
<tr>
<td>

**🔐 Hardening en tres fases**<br>
Infraestructura, aplicacion y cadena de suministro. CSRF, rate limiting, supply-chain scan.

</td>
<td>

**🤖 MCP local (IA)**<br>
Servidor de contexto de solo lectura para Claude Desktop y otros asistentes.

</td>
<td>

**📦 CI/CD completo**<br>
TruffleHog, Trivy, Dependabot y markdownlint en cada push. SBOM en cada release.

</td>
</tr>
</table>

---

## 🚀 Inicio rapido

### Con Docker (recomendado)

```bash
# 1. Configura credenciales
cp .env.example .env
#    Edita .env -- cambia DB_PASS por un valor propio

# 2. Levanta el stack
make up

# 3. Abre el dashboard
#    http://localhost:8080
```

### Con PHP CLI oficial

Requiere PHP `8.2.36+`, `8.3.37+`, `8.4.28+`, `8.5.13+` u `8.6.0+` dentro de la rama elegida.
XAMPP ya no es una dependencia ni un modo soportado del proyecto.

```powershell
# 1. Instala PHP oficial y Composer, y confirma que ambos estan en PATH
php -v
composer --version

# 2. Configura entorno
cp .env.example .env

# 3. Instala dependencias PHP
composer install

# 4. Valida el runtime y levanta el servidor local en Windows
.\hub.ps1 serve
# En Linux/macOS: bash hub.sh serve

# Accede: http://127.0.0.1:8000
```

> **Nota:** El stack Docker usa el puerto interno 8080 (Apache no-root).
> La URL externa **no cambia**: `http://localhost:8080`.
> El servidor PHP CLI se enlaza solo a loopback y es exclusivo para desarrollo;
> no procesa `.htaccess` ni reemplaza un servidor de produccion.
> Consulta [SECURITY.md](SECURITY.md) para el modelo de amenaza completo.

---

## ⌨ Hub CLI

```bash
make hub-list                  # Lista todas las apps con su estado
make hub-run APP=SqlViewer     # Ejecuta una app en el navegador
make serve                     # Suite completa en http://127.0.0.1:8000
make hub-doctor                # Diagnostico completo del entorno
make smoke                     # Verificacion rapida (smoke test)
make help                      # Todos los comandos disponibles
```

---

## 📦 Aplicaciones

| App | Capa | Descripcion |
| :--- | :---: | :--- |
| [System Architect Studio](apps/SystemArchitectStudio) | `Arquitectura` | Clasificacion, dimensionamiento, especificacion y evolucion de sistemas con generacion determinista de prompts y artefactos |
| [Solution Architect Trainer](apps/SolutionArchitectTrainer) | `Evaluaciones` | Preparacion de pruebas de arquitectura TI: lecciones, tarjetas, 750 preguntas, simulacros cronometrados, casos, laboratorios y plan de estudio; instaladores para Android, Windows, macOS y Linux ([guia](apps/SolutionArchitectTrainer/docs/MOVIL.md)) |
| [AWS Assistant Pro](apps/AwsGenerator) | `DevOps` | Recetas guiadas para AWS CLI con semaforo de riesgo y resaltado de sintaxis |
| [CapacitySim](apps/CapacitySim) | `DevOps` | Simulador heuristico de capacidad, RPS y costos de infraestructura |
| [CicdLibrary](apps/CicdLibrary) | `DevOps` | Biblioteca de 192 combinaciones CI/CD para GitHub, GitLab y Jenkins |
| [SqlViewer](apps/SqlViewer) | `Soporte` | Inspector de BD sin clientes pesados — modo solo lectura por defecto |
| [LogViewer](apps/LogViewer) | `Soporte` | Visor de logs en tiempo real con whitelist de rutas y proteccion anti-traversal |
| [Conversor](apps/Conversor) | `Soporte` | Sanitizacion y codificacion segura de texto |
| [PhpMigrator](apps/PhpMigrator) | `Legacy` | Modernizacion de codigo PHP 5.x a estandares 8.x |
| [GitTrainer](apps/GitTrainer) | `Aprendizaje` | Biblioteca interactiva de comandos Git con guia visual |
| [KatasMultiLang](apps/KatasMultiLang) | `Aprendizaje` | Comparador side-by-side de 195 katas en 67 tecnologias |
| [JsTools](apps/JsTools) | `Aprendizaje` | Utilidades JavaScript locales, sin CDN, con descarga y sandbox aislado |
| [YmlGenerator](apps/YmlGenerator) | `Aprendizaje` | Generador visual de configuraciones YAML para Docker y Kubernetes |
| [PythonEval3000](apps/PythonEval3000) | `Aprendizaje` | Evaluador y explorador de 3000 preguntas de Python y Data Science con modo quiz y explorador filtrable |
| [Technical Assessment Trainer](apps/TechnicalAssessmentTrainer) | `Aprendizaje` | Preparacion y evaluacion profesional: simulaciones cronometradas, estudio, diagnostico y planes por convocatoria |

---

## 🔐 Seguridad

> **Solo uso local.** Este stack no esta disenado para exposicion publica sin proxy inverso, HTTPS y autenticacion. Ver [SECURITY.md](SECURITY.md).

### Revision de CVE (diciembre de 2026)

La version `v4.0.0` actualiza PHP a `8.6.0` sobre Debian `trixie`, Composer a
`2.11.3`, MySQL a `8.4 LTS` y las librerias con avisos conocidos. El detalle,
las mediciones y los riesgos que permanecen estan en
[docs/SECURITY_CVE_2026-12.md](docs/SECURITY_CVE_2026-12.md).

Versiones minimas admitidas: `8.2.36`, `8.3.37`, `8.4.28`, `8.5.13` y `8.6.0`,
dentro de cada rama. PHP 8.1 y anteriores no estan soportados.

### CVE criticos de PHP corregidos (octubre de 2026)

El 21 de octubre de 2026, PHP publico correcciones para dos vulnerabilidades
criticas del runtime, ambas capaces de producir ejecucion remota de codigo sin
autenticacion. El fallo ocurre debajo de la aplicacion, por lo que sanitizar
inputs, ocultar errores o ejecutar `composer audit` no corrige un interprete
vulnerable.

| CVE | Riesgo | Correccion aplicada |
| :--- | :--- | :--- |
| [CVE-2026-109618](https://github.com/php/php-src/security/advisories/GHSA-w8hw-w9fx-j79w) | Corrupcion durante condiciones de falta de memoria; el cierre de la solicitud puede procesar estado invalido. | PHP `8.5.12` en Docker; pisos corregidos bloqueados por Composer. |
| [CVE-2026-109619](https://github.com/php/php-src/security/advisories/GHSA-6wmf-4rv5-p3rp) | Estado global obsoleto puede sobrevivir entre solicitudes y terminar en RCE. | PHP corregido y `session.upload_progress.enabled=0`. |

El aviso oficial de octubre indica que Apache `mod_php`, PHP-FPM, CGI y otros
SAPI web estaban en alcance, incluso antes de ejecutar codigo de la aplicacion:
[aviso de seguridad de PHP](https://www.php.net/archive/2026.php#2026-10-21-1).

Como parte de la remediacion, XAMPP dejo de ser un runtime soportado. El proyecto
usa ahora Docker como ruta reproducible y PHP CLI oficial como alternativa de
desarrollo. `scripts/check_php_runtime.php` impide iniciar el modo local con una
rama o parche vulnerable. La migracion conserva dashboard, microapps, Composer,
configuracion `.env` y acceso opcional a MySQL; cambia solamente la forma de
proveer PHP y el servidor web.

### Fase 1 — Infraestructura

| Control | Estado | Detalle |
| :--- | :---: | :--- |
| Puertos loopback | ✅ | MySQL y Apache vinculados a `127.0.0.1` — inaccesibles desde la red |
| Credenciales obligatorias | ✅ | Fail-fast si `DB_PASS` no esta definido — sin fallback hardcodeado |
| Secret scanning | ✅ | TruffleHog en CI + `detect-secrets` pre-commit |
| Dependency scanning | ✅ | Dependabot + Trivy en cada build |
| Versiones fijas | ✅ | Sin tags `latest` en imagenes Docker |
| PHP RCE (octubre 2026) | ✅ | Runtime actualizado contra CVE-2026-109618 y CVE-2026-109619 |

### Fase 2 — Aplicacion

| Control | Estado | Detalle |
| :--- | :---: | :--- |
| HTTP security headers | ✅ | X-Frame-Options, CSP, nosniff, Referrer-Policy via `.htaccess` |
| SqlViewer solo lectura | ✅ | `SQLVIEWER_READONLY=true` bloquea INSERT/UPDATE/DELETE/DROP |
| Apache no-root | ✅ | Puerto 8080 interno, proceso corre como `www-data` |
| Usuario MySQL minimo | ✅ | `docker/init-db.sh` crea usuario con permisos minimos (opcional) |

### Fase 3 — CI / cadena de suministro

| Control | Estado | Detalle |
| :--- | :---: | :--- |
| `composer audit` en CI | ✅ | Escanea `composer.lock` contra PHP Security Advisories + GitHub Advisory DB |
| Supply chain scan — Trojan Source | ✅ | Detecta Unicode bidi (CVE-2021-42574) en todo el codigo fuente |
| Supply chain scan — ofuscacion | ✅ | Detecta `eval/base64`, `shell_exec($_`, `system($_REQUEST` y similares |
| Integridad de `composer.lock` | ✅ | Valida que el archivo de bloqueo este presente en cada build |

La remediacion, versiones minimas y evidencia de verificacion estan en
[Actualizacion de seguridad PHP — octubre 2026](docs/PHP_SECURITY_2026-10.md).

### Fase 3 — Aplicacion (SqlViewer)

| Control | Estado | Detalle |
| :--- | :---: | :--- |
| CSRF en SqlViewer | ✅ | Token por sesion (`random_bytes`) validado con `hash_equals` en cada POST |
| Rate limiting | ✅ | Max `SQLVIEWER_RATE_LIMIT` queries/min por sesion (default: 30) |
| Whitelist de host | ✅ | `SQLVIEWER_ALLOWED_HOSTS` en `.env` — rechaza hosts no autorizados |
| Autenticacion basica | ✅ | Bloque `.htpasswd` listo en `.htaccess` — activar descomentando 3 lineas |

**Variables de entorno relevantes**

```bash
DB_PASS=               # Obligatorio — el contenedor falla si no esta definido
SQLVIEWER_READONLY=true  # Bloquea escritura en SqlViewer (activo por defecto)
DB_APP_USER=           # Opcional — usuario MySQL con permisos minimos
DB_APP_PASS=           # Obligatorio si DB_APP_USER esta definido
```

---

## 🤖 Servidor MCP local

El servidor en `mcp/` expone documentacion y manifiestos del Hub a asistentes de IA
(Claude Desktop, Cursor, etc.) de forma segura y de solo lectura.

Ver [mcp/README.md](mcp/README.md) para configuracion del cliente.

---

## 🌐 Landing del producto

Pagina estatica en `landing/` publicada en GitHub Pages.

| Entorno | URL |
| :--- | :--- |
| Local | `http://localhost:8080/landing/` |
| GitHub Pages | [vladimiracunadev-create.github.io/devtools-learning-suite](https://vladimiracunadev-create.github.io/devtools-learning-suite/) |

---

## 📚 Documentacion de Usuario

| Documento | Descripcion |
| :--- | :--- |
| [Guia de Instalacion](docs/INSTALL.md) | Instalacion detallada con Docker o PHP CLI oficial |
| [Manual de Usuario](docs/USER_MANUAL.md) | Como sacar el maximo provecho a cada herramienta |
| [Guia del Hub CLI](docs/HUB.md) | Referencia completa de comandos del Hub |
| [Guia para Principiantes](docs/BEGINNERS_GUIDE.md) | Estructura del proyecto explicada desde cero |
| [Guia para Reclutadores](docs/RECRUITER.md) | Tour tecnico guiado: decisiones, stack y demos |
| [Catalogo de Sistemas](docs/SYSTEMS_CATALOG.md) | Detalles tecnicos de cada micro-app |
| [Referencia de Archivos](docs/FILES_REFERENCE.md) | Explicacion de cada archivo del repositorio |
| [Referencia de API](docs/API.md) | Como interactuar con el Core y extensiones |
| [Skills / Playbooks](skills/integrar-microapp/skill.md) | Flujos reutilizables para automatizar tareas |
| [Servidor MCP Local](mcp/README.md) | Configuracion del servidor de contexto para IA |
| [Landing del Producto](docs/LANDING_PAGE.md) | Documentacion de la pagina de presentacion |
| [Revision de CVE, diciembre 2026](docs/SECURITY_CVE_2026-12.md) | Estado vigente por tecnologia y riesgos pendientes |
| [Remediacion PHP, octubre 2026](docs/PHP_SECURITY_2026-10.md) | Registro historico de la remediacion anterior |
| [Pruebas funcionales PHP CLI](docs/FUNCTIONAL_TEST_REPORT_2026-10-27.md) | Flujos ejecutados y capturas visibles |
| [Prueba visual de toda la suite](docs/FULL_SUITE_FUNCTIONAL_TEST_2026-10-27.md) | Las 12 microaplicaciones de esa fecha, fallos y evidencia por pantalla |

---

## 🗂️ Centro de Documentacion y Gobernanza

### Operaciones, Arquitectura y Configuracion

| Documento | Descripcion |
| :--- | :--- |
| [ADR-0001](docs/adr/0001-contexto-y-decisiones-iniciales.md) | Arquitectura inicial y decisiones de diseno |
| [Arquitectura](docs/ARCHITECTURE.md) | Diagramas Mermaid y detalles del Core |
| [Specs Tecnicas](docs/TECHNICAL_SPECS.md) | Stack, estandares y normas de mantencion |
| [Requisitos del Sistema](docs/REQUIREMENTS.md) | Hardware, software y dependencias |
| [Modos de Ejecucion](OPERATING-MODES.md) | Docker, PHP CLI, servidor administrado y Hub local |
| [ADR-0002](docs/adr/0002-retirar-xampp.md) | Retiro de XAMPP y continuidad funcional |
| [ADR-0003](docs/adr/0003-renombrar-el-proyecto.md) | Renombre a DevTools Learning Suite: alcance, consecuencias y lo que se conserva |
| [Migracion a AWS ☁️](docs/AWS_MIGRATION.md) | Guia completa de despliegue en la nube AWS: 3 estrategias, costos, diagramas y paso a paso |
| [Matriz de Compatibilidad](COMPATIBILITY.md) | Entornos y versiones soportadas |
| [Manual de Operacion](RUNBOOK.md) | Diagnostico, arranque y recuperacion |
| [Estrategia de Versionado](RELEASE.md) | Proceso de release y Semantic Versioning |
| [Historial de Cambios](CHANGELOG.md) | Registro completo de versiones y mejoras |

### Soporte, Comunidad y Gobernanza

| Documento | Descripcion |
| :--- | :--- |
| [Politica de Soporte](SUPPORT.md) | Canales de asistencia y niveles de soporte |
| [Guia de Contribucion](CONTRIBUTING.md) | Como contribuir al proyecto |
| [Seguridad](SECURITY.md) | Modelo de amenaza, hardening Fase 1/2/3 y reporte de vulnerabilidades |
| [Guia de Mantenedores](docs/MAINTAINERS.md) | Informacion critica para administradores |
| [Codigo de Conducta](CODE_OF_CONDUCT.md) | Normas para una comunidad saludable |

### Configuracion Estrategica

Archivos de gobernanza que definen la calidad profesional del repositorio:

| Archivo | Descripcion |
| :--- | :--- |
| [CITATION.cff](CITATION.cff) | Metadatos de citacion academica del software |
| [CODEOWNERS](.github/CODEOWNERS) | Asignacion de responsabilidades por area |
| [dependabot.yml](.github/dependabot.yml) | Auditoria automatica de dependencias |
| [Plantillas de Issues](.github/ISSUE_TEMPLATE/) | Formularios estandar para bugs y features |
| [.editorconfig](.editorconfig) | Reglas globales de formateo para editores |

---

## 🤝 Contribuir

- **Reportar errores** — [plantilla de bug](https://github.com/vladimiracunadev-create/devtools-learning-suite/issues/new?template=bug_report.md)
- **Sugerir funciones** — [plantilla de feature](https://github.com/vladimiracunadev-create/devtools-learning-suite/issues/new?template=feature_request.md)
- **Resolver issues** — busca etiquetas `good first issue` o `help wanted`

Los cambios en `main` requieren Pull Request con revision. El CI valida build,
lint, secretos y vulnerabilidades antes de integrar.

---

<div align="center">

MIT &nbsp;·&nbsp; Desarrollado por [Vladimir Acuna Valdebenito](https://www.linkedin.com/in/vladimir-acu%C3%B1a-valdebenito-11924a29/)

</div>
