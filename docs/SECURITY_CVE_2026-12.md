# Revision de CVE del repositorio - diciembre 2026

- **Fecha de la revision:** 2026-12-01
- **Version que incorpora los cambios:** `v4.0.0`
- **Alcance:** runtime PHP, imagenes de contenedor, dependencias Composer,
  Python, JavaScript por CDN, GitHub Actions y herramientas de desarrollo.
- **Reemplaza como referencia vigente a:**
  [PHP_SECURITY_2026-10.md](PHP_SECURITY_2026-10.md), que se conserva como
  registro historico.

## 1. Resumen

| Componente | Antes | Ahora | Motivo |
| :--- | :--- | :--- | :--- |
| PHP en Docker y demo Kubernetes | `8.5.12` / `8.2.35` | `8.6.0` | Correcciones de seguridad del 19-11-2026 |
| Base Debian de la imagen | `bookworm` | `trixie` + `apt-get upgrade` | Menos hallazgos del sistema operativo |
| Composer (imagen) | `composer:2.8` | `composer:2.11.3` | Avisos altos de escritura de archivos y ejecucion de comandos |
| `symfony/filesystem` | `5.4.45` | `7.4.25` | `GHSA-6prc-h956-hxjq` (rompia `composer audit` en `main`) |
| MySQL | `8.0.40` | `8.4.13` LTS | La rama 8.0 llego a fin de soporte en abril de 2026 |
| `mcp` (Python) | `>=1.3.0` | `>=1.28.1,<2` | 5 avisos altos |
| `pydantic` | `>=2.0.0` | `>=2.4.0` | `CVE-2024-3772` |
| PrismJS (CDN) | `1.29.0` | `1.30.0` | `CVE-2024-53382` |
| js-yaml (CDN) | `@4` flotante | `4.3.2` | `CVE-2026-84375` y relacionados |
| marked y Chart.js (CDN) | sin version | `18.4.0` y `4.6.2` | Version fija para evitar cambios no revisados |

## 2. PHP

PHP publico el 19-11-2026 las versiones `8.2.36`, `8.3.37`, `8.4.28`, `8.5.13`
(todas marcadas como de seguridad) y `8.6.0`. La severidad es la etiqueta del
aviso en GitHub, no una puntuacion CVSS.

| CVE | Componente | Severidad | Ramas con correccion listada |
| :--- | :--- | :--- | :--- |
| CVE-2026-129474 | Core (use-after-free, RCE) | Critica | 8.5, 8.6 |
| CVE-2026-129182 | Core (use-after-free, RCE) | Critica | 8.5, 8.6 |
| CVE-2026-129496 | Date (cache de zonas horarias) | Critica | todas |
| CVE-2026-129289 | FPM (request smuggling) | Critica | todas |
| CVE-2026-126714 | Session (archivos sobrescritos) | Critica | todas |
| CVE-2026-115560 | Session (serializador, RCE) | Critica | todas |
| CVE-2026-129481 | Session (use-after-free) | Critica | 8.3, 8.4, 8.5, 8.6 |
| CVE-2026-129291 | FPM (escalada local) | Alta | todas |
| CVE-2026-128090 | Phar (firma OpenSSL) | Alta | todas |
| CVE-2026-128064 | Standard (HTTPS en claro) | Alta | todas |
| CVE-2026-127960 | Standard (denegacion de servicio) | Alta | todas |
| CVE-2026-129538 | CGI | Moderada | todas |
| CVE-2026-129501 | DOM | Moderada | 8.4, 8.5, 8.6 |
| CVE-2026-129292 | FPM (XSS en estado) | Moderada | todas |
| CVE-2026-15353 | SOAP | Moderada | todas |
| CVE-2026-129506 | SOAP | Moderada | todas |
| CVE-2026-129438 | URI | Moderada | 8.5, 8.6 |
| CVE-2026-48841 | URI (uriparser 1.0.3) | Sin dato | 8.5, 8.6 |

Fuente: archivos `NEWS` de cada etiqueta en
[php/php-src](https://github.com/php/php-src) y
[sus avisos de seguridad](https://github.com/php/php-src/security/advisories).

### Versiones minimas admitidas

| Rama | Minimo | Fin de soporte de seguridad |
| :--- | :--- | :--- |
| 8.2 | `8.2.36` | 31-12-2026 |
| 8.3 | `8.3.37` | 31-12-2027 |
| 8.4 | `8.4.28` | 31-12-2028 |
| 8.5 | `8.5.13` | 31-12-2029 |
| 8.6 | `8.6.0` | 31-12-2030 |

La rama 8.2 deja de recibir parches el 31-12-2026: migre antes de esa fecha.
`composer.json` y `scripts/check_php_runtime.php` aplican estos pisos.

## 3. Imagenes de contenedor

Escaneo con Trivy limitado a severidades `CRITICAL` y `HIGH`.

| Imagen | Criticos | Altos | Con correccion disponible |
| :--- | ---: | ---: | ---: |
| `php:8.5.12-apache-bookworm` (base anterior) | 9 | 409 | 172 |
| Imagen construida con `v4.0.0` | 1 | 101 | 0 |
| `mysql:8.0.40` (anterior) | 5 | 263 | 268 |
| `mysql:8.4.13` | 2 | 42 | 44 |

La primera fila es la imagen base sin las capas del proyecto, por lo que la
comparacion es conservadora. Los conteos cambian a medida que se publican avisos.

## 4. Riesgos que permanecen

| Riesgo | Estado |
| :--- | :--- |
| `CVE-2026-6653` en `libxml2` (critico) en la imagen web | Debian no publica correccion al 2026-12-01 |
| Hallazgos en `mysql:8.4.13` (librerias Python y Go incluidas por el proveedor) | Dependen de una nueva imagen oficial; el puerto solo se publica en loopback |
| Hallazgos de Debian sin correccion (incluye cabeceras `linux-libc-dev`) | Se revisan en cada build con Trivy |
| `Content-Security-Policy` de `.htaccess` bloquea los scripts de `cdn.jsdelivr.net` en modo Docker/Apache | Limitacion previa: graficos de CapacitySim, YAML Studio y resaltado de Katas solo cargan en modo PHP CLI |
| El paquete local `mcp/` comparte nombre con el SDK `mcp` y `server.py` importa `fastmcp`, no declarado | Limitacion previa: el servidor MCP no arranca en un entorno limpio |

## 5. Verificacion realizada

- `composer validate --strict` y `composer audit --locked` sin avisos.
- PHPStan y la regresion de PhpMigrator en PHP `8.2.36` y `8.6.0`.
- 190 pruebas de System Architect Studio y la regresion de JsTools.
- Ruff sin hallazgos.
- Respuesta HTTP 200 del dashboard y las 13 aplicaciones en la imagen nueva.
- Actualizacion en sitio de un volumen MySQL `8.0.40` a `8.4.13`, con los datos
  conservados y conexion por `mysqli` y PDO.

## 6. Como repetir la revision

```bash
composer audit --locked
docker build -t devtools-learning-suite:local .
trivy image --severity CRITICAL,HIGH devtools-learning-suite:local
```
