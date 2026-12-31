# web-calculadora-edad

Calculadora de edad que indica los años, meses y días transcurridos desde una fecha de nacimiento.

## Características

- Selección de la fecha de nacimiento mediante un campo de fecha.
- Cálculo de la edad exacta en años, meses y días.
- Validación de fechas vacías o futuras con mensajes accesibles.
- Resultado anunciado mediante una región viva.
- Interfaz en español, responsive y con foco visible para teclado.

## Tecnologías

- HTML5 semántico.
- CSS3 con custom properties y enfoque mobile-first.
- Google Fonts (Unbounded, Instrument Sans y Fragment Mono, más Material Symbols).
- JavaScript como módulo ES, sin dependencias de ejecución.

## Uso

1. Clona el repositorio.
2. Sirve la carpeta con un servidor estático local:

```bash
python3 -m http.server 8000
```

3. Abre `http://localhost:8000/web-calculadora-edad/`.

El JavaScript se carga como módulo, por lo que la página debe abrirse mediante HTTP, no con `file://`.

## Estructura del proyecto

```
web-calculadora-edad/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    └── icons/
        └── favicon.svg
```

## Diseño

Split a pantalla completa de dos paneles. El izquierdo, en crema, lleva arriba el header con el favicon como logo, la marca y los enlaces, y debajo el título en Unbounded, la fecha con línea gruesa y el botón redondo en lima. El derecho, en berenjena, muestra las cifras gigantes de años, meses y días en lima y guarda el pie con el copyright. En móvil los dos paneles se apilan con el header arriba.

## Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](../LICENSE) para más detalles.
