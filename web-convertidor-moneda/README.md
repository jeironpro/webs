# web-convertidor-moneda

Convertidor de monedas que obtiene las tasas de cambio desde una API pública y calcula la conversión entre dos divisas.

## Características

- Selección de la divisa de origen y de destino mediante listas desplegables.
- Tasas de cambio desde la API pública `open.er-api.com` (`/v6/latest`).
- Conversión al pulsar el botón correspondiente.
- Intercambio rápido de las divisas seleccionadas.
- Resultado con el importe convertido y manejo de errores de red.
- Interfaz responsive en español.

## Tecnologías

- HTML5 semántico.
- CSS3 con custom properties, mobile-first y nomenclatura BEM.
- JavaScript como módulo ES nativo.
- API externa: `open.er-api.com`.
- Google Fonts (Archivo Black, Space Grotesk, Space Mono y Material Symbols).

## Diseño

Hoja clara tipo cartel de casa de cambio: cabecera con el favicon como logo y los enlaces, y un tablero a todo el ancho. El método se presenta con la palabra CON-VER-SOR en Archivo Black, una línea de resultado con texto de espera, los dos selectores en columnas con el botón de intercambio en el centro y la cantidad con su botón en una regla gruesa. A la derecha, en pantalla ancha, una franja acanalada con las palabras compra y venta giradas. El pie va al final, fuera del tablero. En móvil la franja se oculta y todo se apila.

## Uso

1. Clona el repositorio.
2. Sirve la carpeta con un servidor estático local:

```bash
python3 -m http.server 8000
```

3. Abre `http://localhost:8000/web-convertidor-moneda/`.

Los módulos ES requieren abrir la página mediante HTTP, no con `file://`.

## Estructura

```
web-convertidor-moneda/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    └── icons/
        └── favicon.svg
```

## Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](../LICENSE) para más detalles.
