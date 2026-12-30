# Generador de código QR

Generador de códigos QR a partir de una URL mediante la API pública de QRcode Monkey.

## Características

- Campo para introducir la URL que se quiere codificar.
- Generación del QR con la API de QRcode Monkey (`api.qrcode-monkey.com`).
- Inserción de la imagen generada en la propia página.
- Validación de entrada con mensaje si el campo está vacío.
- Manejo de errores si la API no puede cargar la imagen.
- Interfaz responsive y accesible.

## Stack

- HTML5 semántico
- CSS3 (tokens, BEM, Flexbox)
- JavaScript ES6+ (módulo ES)
- API externa de QRcode Monkey; la generación requiere conexión a internet
- Google Fonts (Fredoka)
- ESLint + Prettier

## Estructura

```
web-generador-codigo-qr/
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

## Dirección visual

Diseño propio de etiqueta de imprenta: papel crema con trama de puntos, tinta negra, bermellón y sombras duras. Unbounded para el titular y el botón, Instrument Sans para el texto y DM Mono para las etiquetas. La portada ocupa la columna izquierda con el titular y los pasos, y a la derecha va el puesto con el formulario y el marco del QR con esquinas de escáner; el pie reúne los enlaces y el copyright.

## Uso

Sirve la carpeta con un servidor HTTP, por ejemplo `python3 -m http.server 8000`, y abre <http://localhost:8000/web-generador-codigo-qr/>. Introduce una URL y pulsa **Generar**.

## Licencia

Consulta el archivo [LICENSE](../LICENSE) para más detalles.
