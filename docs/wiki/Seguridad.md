# Seguridad (SECURITY)

Este repositorio contiene microapps orientadas a productividad y soporte tecnico.
Algunas de ellas (por diseno) trabajan con **archivos locales**, **logs** y/o **consultas a base de datos**, por lo que deben usarse con criterios de seguridad.

Nueve de las catorce microapps son estaticas: no tienen backend, se ejecutan en el navegador, guardan lo que el usuario produce en su propio equipo y algunas importan archivos que el usuario elige. Lo guardado **no esta cifrado**: en un equipo compartido, usa un perfil de navegador propio.

> El modelo de amenaza, la matriz "protegido / sin proteccion" y el detalle del hardening estan en [SECURITY.md](https://github.com/vladimiracunadev-create/devtools-learning-suite/blob/main/SECURITY.md).

## Versiones soportadas

Este repositorio se mantiene como laboratorio/portafolio.
Se recomienda usar siempre la version mas reciente disponible en la rama principal.

## Reporte responsable de vulnerabilidades

Si encuentras una vulnerabilidad, por favor **no la publiques como issue**.

- Describe el problema con pasos para reproducir.
- Indica la microapp afectada y el archivo.
- Adjunta evidencia minima (capturas, logs) sin exponer datos sensibles.

**Canal sugerido:** crear un issue marcado como "security" **sin datos sensibles** y solicitar contacto privado, o comunicarlo por el canal directo que definas en tu perfil.

## Guia de uso seguro (recomendaciones)

### 1) No exponer estas microapps a Internet

Estas microapps estan pensadas para loopback local (Docker o PHP CLI) o redes controladas. XAMPP no es un runtime soportado; en Apache/Nginx el operador debe aplicar controles equivalentes.

✅ Recomendado: `http://localhost/...`  
❌ Evitar: servidor publico accesible desde Internet.

### 2) Principio de "minimo privilegio"

- Si una microapp requiere credenciales de BD, usar un usuario con permisos minimos (idealmente solo `SELECT`).
- Evitar credenciales de produccion.

### 3) Microapp 2 (PhpMyAdmin Acotado)

- Mantener `SELECT` como modo por defecto.
- Si se habilitan `INSERT/UPDATE/DELETE`, hacerlo solo con confirmaciones explicitas y en entornos controlados.

### 4) Microapp 3 (Visor de Logs y Configuracion)

- Debe operar en modo **solo lectura**.
- Usar whitelist de rutas/archivos permitidos.
- Bloquear traversal (`../`) y rutas absolutas fuera del scope permitido.

### 5) Datos sensibles

Nunca guardar:

- Passwords, tokens, keys, secrets en el repositorio.
- Dumps productivos o logs con datos personales.

Usar variables de entorno y archivos fuera del repo si aplica.

## Hardening Aplicado

Este repositorio ha pasado por un proceso de hardening para mitigar riesgos:

### 🛡️ Docker & Contenedores

- **Imagenes Especificas**: No se usan tags `latest`, se fijan versiones estables.
- **No-Root**: Los procesos principales corren bajo usuarios con privilegios limitados (`www-data`).
- **Healthchecks**: Monitoreo nativo del estado de salud de los servicios.
- **Capas Minimas**: Limpieza de cache de apt y archivos temporales.

### 🛡️ Kubernetes (K8s)

- **SecurityContext**: Se obliga a la ejecucion como no-root y se deshabilitan escaladas de privilegios.
- **Resource Limits**: Configuracion de cuotas de CPU y Memoria para evitar DoS por agotamiento de recursos.
- **NetworkPolicies**: Aislamiento de red para trafico este-oeste (demo).

### 🛡️ HUB CLI & Aplicaciones

- **Input Sanitization**: Validacion estricta de IDs de aplicacion.
- **Path Traversal Prevention**: Validacion de rutas usando `abspath` para asegurar el scope en `apps/`.
- **Allowed Commands**: Lista blanca de ejecutables permitidos (`php`, `python`, `node`, etc).

### 🛡️ Desarrollo & CI/CD

- **Secret Scanning**: Integracion de TruffleHog y pre-commit (detect-secrets).
- **Dependency Scanning**: Flujo de CI para deteccion de vulnerabilidades en librerias.
