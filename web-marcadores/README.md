# web-marcadores

Biblioteca personal de 378 marcadores repartidos en 13 categorías, con buscador instantáneo, filtros por categoría y tema, y favicons locales.

## Características

- 378 enlaces en 13 categorías, cada una con temas propios (subcategorías).
- Buscador instantáneo por nombre, descripción, dominio y tema.
- Filtros combinables por categoría y por tema.
- Tarjetas cuadradas con icono, dominio y descripción.
- Favicons locales: la web no pide iconos a ningún servicio externo.
- Atajos de teclado: `/` o `Ctrl+K` enfocan el buscador, `Esc` limpia la búsqueda y las flechas izquierda y derecha cambian de categoría.
- Skeleton de carga y año dinámico en el pie.
- Sin tema oscuro: un solo tema claro cálido.

## Tecnologías

- HTML5 semántico.
- CSS3 con custom properties, mobile-first y nomenclatura BEM.
- JavaScript como módulo ES, sin dependencias de ejecución.
- Google Fonts (Fraunces, Instrument Sans y Material Symbols).

## Iconos de los enlaces

Los iconos se guardan en `assets/favicons/enlaces/` y se listan en el manifiesto `ICONOS_ENLACES` de [`js/script.js`](js/script.js).

Para descargar los que faltan:

```bash
npm run marcadores:iconos
```

El comando ejecuta [`scripts/descarga-favicons-marcadores.mjs`](../scripts/descarga-favicons-marcadores.mjs), que busca el icono en el HTML del sitio, Google, el propio dominio, DuckDuckGo y, por último, en api.iconify.design. Después actualiza el manifiesto.

## Diseño

Una portada cálida de fondo crema con tipografía Fraunces en los títulos. La cabecera agrupa el buscador y los selectores de categoría y tema; debajo, un riel de categorías con flechas dibujadas en CSS. Los enlaces se muestran en tarjetas cuadradas de proporción 1:1, agrupadas por tema.

## Uso

1. Clona el repositorio.
2. Sirve la carpeta con un servidor estático local:

```bash
python3 -m http.server 8000
```

3. Abre `http://localhost:8000/web-marcadores/`.

## Estructura del proyecto

```
web-marcadores/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    └── favicons/
        ├── marcadores.png
        └── enlaces/
```

## Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](../LICENSE) para más detalles.
