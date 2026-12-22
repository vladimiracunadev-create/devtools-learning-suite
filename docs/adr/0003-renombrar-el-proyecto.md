# ADR 0003 — Renombrar el proyecto a DevTools Learning Suite

- **Fecha:** 2026-12-07
- **Estado:** Aceptada
- **Reemplaza parcialmente a:** [0001 — Contexto y decisiones iniciales](0001-contexto-y-decisiones-iniciales.md)

## Contexto

El repositorio nacio como `microsistemas` y ese nombre quedo incrustado en tres
capas distintas:

1. **Texto visible**: README, documentacion, wiki, interfaces de las apps y el
   nombre del workflow de CI.
2. **Identificadores tecnicos**: namespace PHP `Microsistemas\Core`, paquete
   Composer `vladimir/microsistemas`, contenedores y red de Docker
   (`microsistemas-web`, `microsistemas-db`, `microsistemas-net`), imagen de CI y
   GHCR `microsistemas-suite`, y recursos de ejemplo de AWS.
3. **Vocabulario del dominio**: cada aplicacion de la suite se llamaba
   "microsistema", mientras el README ya hablaba de "microapps".

Un primer renombre (commit `e3ece3b`) cambio solo la capa 1 y dejo las otras dos
con el nombre antiguo. El resultado fue peor que no renombrar: la documentacion
decia "DevTools Learning Suite" y los contenedores, el namespace y la imagen
publicada decian "microsistemas". Ademas `ci.yml` publicaba
`ghcr.io/<owner>/microsistemas-suite` mientras `docker-publish.yml` publicaba
`ghcr.io/<owner>/devtools-learning-suite`: dos paquetes para un mismo artefacto.

## Decision

Renombrar las tres capas:

| Elemento | Antes | Ahora |
| :--- | :--- | :--- |
| Namespace PHP | `Microsistemas\Core` | `DevToolsSuite\Core` |
| Paquete Composer | `vladimir/microsistemas` | `vladimir/devtools-learning-suite` |
| Contenedores Docker | `microsistemas-web` / `microsistemas-db` | `devtools-suite-web` / `devtools-suite-db` |
| Red Docker | `microsistemas-net` | `devtools-suite-net` |
| Imagen de CI y GHCR | `microsistemas-suite` | `devtools-learning-suite` |
| Workflow de CI | `CI Microsistemas` | `CI DevTools Learning Suite` |
| Skill de integracion | `skills/integrar-microsistema/` | `skills/integrar-microapp/` |
| Recurso MCP de la skill | `repo://skills/integrar-microsistema` | `repo://skills/integrar-microapp` |
| Termino del dominio | "microsistema" | "microapp" |

Lo que **no** se renombra, por ser registro historico:

- Las entradas ya publicadas del `CHANGELOG.md`.
- El ADR 0001 y los informes con fecha en el nombre
  (`FUNCTIONAL_TEST_REPORT_2026-10-27.md`, `FULL_SUITE_FUNCTIONAL_TEST_2026-10-27.md`,
  `docs/evidence/`).

Tampoco cambia la base de datos: se llama `portal_portafolio` y nunca uso el
nombre del proyecto.

## Consecuencias

- **El paquete de GHCR cambia de nombre.** `ghcr.io/<owner>/microsistemas-suite`
  deja de recibir publicaciones nuevas; las etiquetas ya publicadas siguen donde
  estan. Quien consumiera esa imagen debe apuntar a
  `ghcr.io/<owner>/devtools-learning-suite`. El paquete antiguo puede archivarse a
  mano cuando ya nadie lo use.
- **Los contenedores y la red locales se recrean.** Un entorno levantado con los
  nombres antiguos no se reutiliza: `docker compose down` y `docker compose up -d`
  crean los nuevos. El volumen de datos de MySQL es nombrado por Compose y no
  dependia del `container_name`, pero conviene verificar antes de borrar nada.
- **`composer.lock` cambia de `content-hash`**, porque el nombre del paquete es
  parte de lo que se firma. Se actualizo solo ese campo, sin tocar versiones.
- **El namespace PHP es un cambio incompatible** para cualquier codigo externo que
  importara `Microsistemas\Core\...`. Dentro del repositorio solo lo usan
  `apps/LogViewer` y `apps/SqlViewer`.

## Alternativas descartadas

- **Renombrar solo lo visible** (lo que hizo `e3ece3b`): mantiene la incoherencia
  entre lo que la documentacion afirma y lo que el sistema ejecuta, y deja dos
  nombres de imagen en GHCR.
- **Volver al nombre `microsistemas`**: el nombre nuevo describe mejor lo que es
  hoy — herramientas de desarrollo y preparacion tecnica — y ya esta publicado en
  la URL del repositorio y en GitHub Pages.
