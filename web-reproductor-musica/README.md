# Reproductor de música

Reproductor de música en el navegador con 18 canciones incluidas y controles de reproducción.

## Características

- Lista de canciones con artista y título a página completa; la pista activa queda marcada.
- Controles accesibles de reproducir, pausar, anterior y siguiente.
- Vinilo dibujado con SVG que gira mientras suena la música.
- Barra de progreso con búsqueda dentro de la canción y tiempos de escucha y duración.
- Avance automático al terminar cada pista.
- Reproducción local sin subir archivos ni depender de servicios externos.

## Stack

- HTML5 semántico, CSS3 con tokens y BEM, y JavaScript ES6+ en módulos.
- Elemento de audio HTML5 con archivos MP3 incluidos.
- Google Fonts (Outfit y Onest) e iconos Material Symbols.
- ESLint + Prettier.

## Uso

Abre `index.html` en el navegador o sirve la carpeta con un servidor estático:

```bash
python3 -m http.server 8000
```

Elige una canción en la cola y usa la barra de reproducción superior para reproducir, pausar o cambiar de pista. La línea de progreso permite saltar a cualquier punto de la canción.

## Estructura

```text
web-reproductor-musica/
├── index.html
├── css/
│   ├── tokens.css
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    ├── icons/
    │   └── favicon.svg
    └── media/
        └── 18 pistas MP3
```

## Dirección visual

**Ultraviolet** (skill Hallmark, colorway lavender): papel lavanda, tinta violeta negra y un solo violeta saturado en dos fuerzas. Outfit en minúsculas para títulos, etiquetas y controles, Onest para el texto, píldoras y filetes finos, sin sombras ni degradados. El vinilo es dibujado con SVG: disco oscuro, surcos, brillo, sello violeta y eje central; gira mientras suena. Sin cabecera: la página abre directamente con la barra de reproducción y la cola de pistas.

## Créditos

Las canciones pertenecen a sus respectivos artistas y sellos. Este proyecto es una demostración local sin ánimo de lucro.

## Licencia

MIT. Consulta el archivo [LICENSE](../LICENSE).
