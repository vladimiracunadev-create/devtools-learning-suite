# Hoja de Ruta (ROADMAP)

Este documento traza el camino evolutivo de **DevTools Learning Suite**. Nuestra vision es crear la navaja suiza definitiva para ingenieros de software.

## ✅ Hitos Alcanzados (2026)

- [x] **Modularizacion Pro**: Separacion estricta de apps en `apps/`.
- [x] **Arquitectura Core**: Implementacion de Paquete PHP con Autoloading PSR-4.
- [x] **Seguridad 12-Factor**: Gestion de secretos mediante variables de entorno `.env`.
- [x] **Dockerizacion Estandarizada**: Pipeline de construccion inmutable.
- [x] **Publicacion Automatica (CI/CD)**: Despliegue automatico a GitHub Packages (v1.0.1).
- [x] **Documentacion Nivel Enterprise**: Diagramas de arquitectura y manuales avanzados.
- [x] **DevOps Intelligence**: Implementacion de `CicdLibrary` con 192 patrones de automatizacion.
- [x] **Release v4.1.0 (diciembre 2026)**: Solution Architect Trainer (lecciones, tarjetas, simulacros) publicado en Pages e instalable en el celular.
- [x] **Release v4.0.0 (diciembre 2026)**: System Architect Studio, retiro de XAMPP, PHP 8.6.0, MySQL 8.4 LTS y revision de CVE por tecnologia.

---

## 🚀 Fase 1: Portafolio de Elite (Actual)

*Enfoque: Refinamiento visual y robustez.*

- [x] **Monitoreo y Salud**: Endpoints estandarizados `/health` y `/ready` en todas las apps + diagnostico extendido con `hub-doctor`.
- [x] **UI Unificada (Blueprint)**: Implementado el estandar **Glassmorphism / Slate Dark** en KatasMultiLang como modelo a seguir para el resto de la suite.
- [x] **Skills System**: Playbooks reutilizables en `skills/` para integrar microapps, actualizar docs y correr chequeos - elimina trabajo manual repetitivo.
- [x] **Guias para Desarrolladores**: `skills/integrar-microapp/skill.md` incluye tutorial completo de 6 pasos + plantillas listas para usar.
- [x] **CI/CD Hardening**: Scanner Trivy rebased a instalacion directa APT para mayor confiabilidad en runners GitHub Actions.
- [ ] **Localizacion (i18n)**: Soporte completo para Ingles y Espanol en todas las herramientas.
- [ ] **Technical Assessment Trainer**: completar las 30 preguntas de Prontus pendientes y la revision humana del contenido.
- [ ] **Seguridad de las microapps estaticas**: llevar al resto de las apps del
  navegador el nivel de Technical Assessment Trainer — CSP propia en `<meta>` y
  construccion del DOM solo con texto. Hoy AwsGenerator, CapacitySim, GitTrainer,
  KatasMultiLang, PythonEval3000 y YmlGenerator usan `innerHTML` y no declaran CSP
  propia; la matriz de [SECURITY.md](SECURITY.md) las marca como SIN REVISAR.
- [ ] **Manifest en todas las apps**: `AwsGenerator` y `CicdLibrary` no tienen
  `app.manifest.yml`, por lo que el Hub y el generador de catalogo no las detectan.

## 📦 Fase 2: Ecosistema Extensible

*Enfoque: Plugins y APIs.*

- [ ] **API Gateway**: Un punto de entrada JSON unico para que las microapps se comuniquen entre si.
- [ ] **Modulo de Autenticacion**: Sistema ligero de login para proteger la suite en servidores publicos.
- [ ] **Marketplace Local**: Facilitar la instalacion de nuevas microapps mediante un script de consola.

## 🔭 Fase 3: Inteligencia y Automatizacion

*Enfoque: IA y Diagnostico Proactivo.*

- [ ] **Asistente IA**: Integracion de LLMs locales para ayudar en la migracion de codigo y diagnostico de logs.
- [ ] **Monitorizacion en Tiempo Real**: Dashboards interactivos sobre el estado del servidor (CPU, RAM, Disco) integrados en el Log Viewer.

---

## Contribuciones al Roadmap

Si tienes una idea para una nueva fase o herramienta, abre un issue con la etiqueta `proposal`.
