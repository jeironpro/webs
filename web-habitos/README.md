# Hábitos

Registro diario de hábitos con rachas y mapa de calor. Los datos se guardan solo en el navegador, en `localStorage`.

## Características

- Alta de hábitos con nombre libre (hasta 40 caracteres) y sin duplicados.
- Marca de un toque para el día de hoy, con deshacer en el mismo botón.
- Racha actual y mejor racha de cada hábito, más el total de días marcados.
- Mapa de calor de las últimas 12 semanas, con el día de hoy resaltado.
- Resumen del día con barra de progreso y fecha en castellano.
- Borrado de un hábito con su historial (pide confirmación).
- Todo se guarda en `localStorage`; no se envía nada a ningún servidor.

## Stack

- HTML5 semántico
- CSS3 (tokens, BEM, Grid y Flexbox)
- JavaScript ES6+ (módulo ES y `localStorage`)
- Google Fonts (Space Grotesk e IBM Plex Mono)

## Estructura

```
web-habitos/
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

Sirve la carpeta con un servidor HTTP, por ejemplo `python3 -m http.server 8000`, y abre <http://localhost:8000/web-habitos/>. Añade un hábito y marca los días.

## Licencia

Consulta el archivo [LICENSE](../LICENSE) para más detalles.
