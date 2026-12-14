# Generador de favicon

Crea el favicon de una web en PNG, ICO y SVG, más su `manifest.json`, sin subir ninguna imagen a un servidor.

## Características

- Icono a partir de un texto corto (hasta 3 caracteres) o de una imagen local (PNG, JPG, WEBP o SVG).
- Fondo, tinta y forma configurables: cuadrado, cuadrado redondeado o círculo.
- Vista previa a tamaño real y a 16, 32 y 48 px.
- Descargas: `favicon.ico` (16, 32 y 48 px), `favicon-16.png` a `favicon-512.png`, `favicon.svg` y `manifest.json`.
- Botón para copiar las etiquetas `<link>` que van en el `<head>`.
- Todo se genera en el navegador; ningún archivo sale del equipo.

## Stack

- HTML5 semántico
- CSS3 (tokens, BEM, Grid y Flexbox)
- JavaScript ES6+ (módulo ES, Canvas y `FileReader`)
- Google Fonts (Space Grotesk e IBM Plex Mono)

## Estructura

```
web-generador-favicon/
  index.html
  assets/
    icons/
      favicon.svg
  css/
    tokens.css
    styles.css
  js/
    app.js
  README.md
```

## Uso

Sirve la carpeta con un servidor HTTP, por ejemplo `python3 -m http.server 8000`, y abre <http://localhost:8000/web-generador-favicon/>. Elige el texto o la imagen, ajusta la forma y pulsa «Generar archivos».

## Licencia

Consulta el archivo [LICENSE](../LICENSE) para más detalles.
