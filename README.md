# Mi Convenio

App para consultar el **VIII Convenio colectivo autonómico de centros y servicios de atención a personas con discapacidad de la Comunitat Valenciana** (DOGV 2021/9126).

Cada trabajador elige tipo de centro, puesto y fecha de entrada en la empresa (o años y meses de antigüedad) y ve sus vacaciones, pluses, permisos, trienios, baja (IT), excedencias y premio de jubilación, siempre con el artículo citado (al pulsarlo se abre el texto literal).

- Tabla salarial 2026 de centros especiales de empleo (pendiente de publicación en el DOGV).
- Chatbot sin IA que funciona sin conexión: corrige faltas, calcula el grado de parentesco, tiene en cuenta distancias y cita siempre el artículo.
- Búsqueda inteligente opcional (botón «Activar»): un modelo pequeño (multilingual-e5-small) que funciona dentro del móvil y entiende preguntas dichas con tus palabras. Se descarga una vez (unos 130 MB) desde Hugging Face y luego va sin conexión. No redacta: te lleva a la respuesta del asistente y a los artículos del convenio.
- Buscador en el texto completo del convenio y teléfonos de contacto de UGT.
- No envía datos a ningún sitio: todo se guarda en el propio móvil.

## Instalarla en el móvil

Dirección (con GitHub Pages activado en la rama `main`): https://alvarobonilla1980.github.io/mi-convenio/

- **Android (Chrome):** al abrirla sale el botón «Instalar» (o menú ⋮ → «Instalar aplicación»).
- **iPhone (Safari):** botón Compartir → «Añadir a pantalla de inicio».

Se abre a pantalla completa con su icono y funciona sin conexión. Cuando se publica una versión nueva, se actualiza sola la siguiente vez que se abre con conexión.

## Para modificarla

El código está en `src/app.html` y el texto del convenio en `src/arts.json`; `index.html` se genera con `python3 src/build.py`. Los pasos completos (pruebas, índice de la búsqueda inteligente y publicación) están en `.claude/skills/convenio-app/SKILL.md`, que Claude Code usa automáticamente al trabajar en este repositorio.

## Archivos

- `index.html`: la app completa (incluye el texto del convenio).
- `manifest.webmanifest`: nombre, colores e iconos de la app.
- `sw.js`: funcionamiento sin conexión.
- `vectores.bin`: índice precalculado de la búsqueda inteligente (temas del asistente y fragmentos del convenio).
- `icon-*.png`, `apple-touch-icon.png`: iconos.

Herramienta orientativa: ante cualquier duda manda el texto oficial del convenio y la Comisión Paritaria.
