# Plan de exámenes

Planificador de exámenes y entregas del ciclo DAW por módulo, con cuenta atrás y estado de estudio. Los datos se guardan solo en el navegador, en `localStorage`.

## Características

- Alta de pruebas con título, módulo, tipo (examen, entrega o práctica) y fecha.
- Cuenta atrás en cada prueba: hoy, mañana, en N días o hace N días.
- Aviso visual en las pruebas de los próximos tres días y en las que ya pasaron.
- Filtro por módulo, con los trece módulos del ciclo DAW.
- Marcar como hecha, deshacer y borrar con confirmación.
- Panel con la siguiente prueba y sus días restantes.
- Todo se guarda en `localStorage`; no se envía nada a ningún servidor.

## Stack

- HTML5 semántico
- CSS3 (tokens, BEM, Grid y Flexbox)
- JavaScript ES6+ (módulo ES y `localStorage`)
- Google Fonts (Bricolage Grotesque y Spline Sans Mono)

## Estructura

```
web-plan-examenes/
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

Sirve la carpeta con un servidor HTTP, por ejemplo `python3 -m http.server 8000`, y abre <http://localhost:8000/web-plan-examenes/>. Añade una prueba y sigue los días que faltan.

## Licencia

Consulta el archivo [LICENSE](../LICENSE) para más detalles.
