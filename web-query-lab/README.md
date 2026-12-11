# Query Lab

Laboratorio de consultas: un test de opción múltiple sobre bases de datos y SQL. Funciona 100 % en el navegador, sin backend ni dependencias; las 50 preguntas viven en `data/preguntas.json`.

## Características

- Una pregunta por pantalla, con corrección inmediata: la opción correcta se marca en verde y la elegida incorrecta en rojo.
- Respuesta con el ratón o con las teclas A–E; Enter pasa a la siguiente pregunta.
- Raíl de progreso con las 50 preguntas, contador de aciertos y fallos, y reinicio en cualquier momento.
- Resultado final con porcentaje, aciertos, fallos, una nota según el puntaje y la lista de preguntas falladas con la opción correcta para repasar antes de repetir.
- Diseño responsive (raíl superior en móvil, lateral en escritorio) con tipografía Instrument Serif, DM Sans y JetBrains Mono.

## Estructura del proyecto

```
├── index.html          # Página principal
├── css/
│   └── consulta.css    # Tokens, raíl, hoja de preguntas, estados y responsive
├── js/
│   ├── quiz.js         # Carga las preguntas y controla el flujo del test
│   └── puntaje.js      # Funciones puras: letras, porcentaje y mensaje final
├── data/
│   └── preguntas.json  # Banco de preguntas (pregunta, opciones, índice correcto)
└── icon/
    └── favicon.svg     # Favicon (base de datos sobre verde noche)
```

## Cómo usarlo

Los navegadores bloquean `fetch()` sobre `file://`. Sirve la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8080
npx serve .
```

Luego abre `http://localhost:8080/`.

## Editar las preguntas

Añade o modifica entradas en `data/preguntas.json` con este formato:

```json
{
  "pregunta": "¿Qué hace SELECT?",
  "opciones": ["Recupera datos", "Borra datos", "Crea tablas", "Nada"],
  "correcta": 0
}
```

`correcta` es el índice (base 0) de la opción válida dentro de `opciones`.

## Licencia

Este proyecto está bajo la licencia **MIT**.
Consulta el archivo [LICENSE](../LICENSE) para más detalles.
