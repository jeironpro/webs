# Redimensionar imagen

Herramienta para redimensionar imágenes en el navegador: se carga una imagen local, se ajusta su tamaño y se descarga el resultado.

## Características

- Carga de una imagen local mediante selector o arrastrando el archivo.
- Redimensionado proporcional en un canvas, respetando el ancho y alto máximos indicados.
- Previsualización de la imagen antes de descargar.
- Descarga del resultado en PNG.
- Validación del archivo y mensajes de error accesibles.
- Procesado completamente local, sin subir la imagen a ningún servidor.

## Stack

- HTML5 semántico, CSS3 con tokens y JavaScript ES6+ en módulos.
- API FileReader y canvas para la lectura y el procesado.
- Google Fonts (Familjen Grotesk y Space Mono, más Material Symbols).
- ESLint + Prettier.

## Uso

Abre `index.html` en el navegador o sirve la carpeta con un servidor estático:

```bash
python3 -m http.server 8000
```

Selecciona una imagen, indica el ancho y el alto máximos en píxeles y pulsa «Descargar imagen». Si dejas una dimensión vacía se usa la original; la imagen nunca se amplía por encima de su tamaño natural.

## Diseño

Mesa de luz de taller: papel cálido con una leve diagonal, cabecera fina con marca y enlace al catálogo, y dos paneles. A la izquierda, la bandeja oscura de vista previa con trama de cuadrícula, esquinas de encuadre y el área de carga; a la derecha, el título, las medidas como regla Ancho × Alto, el aviso, el botón naranja de descarga y la nota de privacidad. En móvil los paneles se apilan con la bandeja arriba. Tipografías Familjen Grotesk para títulos y texto y Space Mono para etiquetas, cifras y notas.

## Estructura

```text
web-redimensiona-imagen/
├── index.html
├── css/
│   ├── tokens.css
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    └── icons/
        └── favicon.svg
```

## Licencia

MIT. Consulta el archivo [LICENSE](../LICENSE).
