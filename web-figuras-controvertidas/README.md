# web-figuras-controvertidas

Archivo informativo de 100 figuras históricas y políticas controvertidas, con su biografía, los hechos documentados y enlaces a sus fuentes.

## Características

- 100 fichas ordenadas por un índice de rechazo y notoriedad.
- Buscador por nombre, país o hecho.
- Ficha con retrato, bandera, país, años, biografía y lista de hechos documentados.
- Enlace a la fuente en Wikipedia en español.
- Rutas compartibles por figura (`#/figura/<número>`) y navegación entre fichas.
- Aviso de uso informativo y año dinámico en el pie.

## Tecnologías

- HTML5 semántico.
- CSS3 con custom properties y mobile-first.
- JavaScript como módulo ES, sin dependencias de ejecución.
- Google Fonts (Fraunces, Archivo y Material Symbols).
- Retratos y banderas locales en `assets/images/`.

## Uso

1. Clona el repositorio.
2. Sirve la carpeta con un servidor estático local:

```bash
python3 -m http.server 8000
```

3. Abre `http://localhost:8000/web-figuras-controvertidas/`.

## Estructura del proyecto

```
web-figuras-controvertidas/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   └── data.js
└── assets/
    ├── favicon.svg
    └── images/
        ├── flags/
        └── portraits/
```

## Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](../LICENSE) para más detalles.
