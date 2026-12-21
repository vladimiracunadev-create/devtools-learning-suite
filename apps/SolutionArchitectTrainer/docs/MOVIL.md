# Usar el entrenador desde el celular

El entrenador es una página web estática: no se instala desde una release, se abre por
HTTPS y el navegador la guarda para usarla sin conexión.

## Dirección

[https://vladimiracunadev-create.github.io/devtools-learning-suite/trainer/](https://vladimiracunadev-create.github.io/devtools-learning-suite/trainer/)

## Instalar como app

- **Android (Chrome):** abrir la dirección, esperar unos segundos y pulsar
  «Instalar en este dispositivo» o el menú ⋮ → «Instalar aplicación».
- **iPhone (Safari):** botón Compartir → «Agregar a pantalla de inicio».

La primera visita descarga los contenidos (unos 4 MB). Después funciona sin conexión.
Con conexión, cada apertura revisa si hay una versión nueva y la guarda.

## Qué se guarda y dónde

El progreso (historial, tarjetas, lecciones leídas, plan, diagramas) queda en el
almacenamiento local de ese navegador y de ese dispositivo. No se envía a ningún
servidor ni se sincroniza entre el celular y el computador. Borrar los datos del sitio
borra el progreso: antes, usar **Historial → Exportar progreso**.

## Límites en el celular

- Los laboratorios se ejecutan con Python 3 en un computador; en el celular se puede
  leer su enunciado y su código.
- Los PDF se descargan desde **PDF** y se abren con el visor del teléfono.
- Un examen en curso conserva el plazo aunque se cierre la pestaña; al volver se retoma.

## Servidor propio

Alternativa local, útil en un Chromebook o computador:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8000/apps/SolutionArchitectTrainer/`. Para usarlo desde el
celular en la misma red hay que exponer el puerto en la red local, y entonces el
modo sin conexión no estará disponible porque el navegador lo exige solo en HTTPS o
`localhost`.
