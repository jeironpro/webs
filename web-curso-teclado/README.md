# Diez dedos

Curso de teclado de 100 lecciones. Cada lección tiene su texto, un tiempo
objetivo y una demostración animada: el teclado y los dedos se mueven tecla a
tecla. `js/teclado.js` dibuja las dos manos por debajo del teclado: la palma y la
muñeca no tapan ninguna tecla, y los dedos suben hasta su tecla guía. El dedo
que toca cada tecla se estira hacia ella.

## Teclados

El curso no asume un teclado concreto. `js/teclados.js` guarda trece
distribuciones, cada una con su forma física:

| Forma física | Teclas | Rasgo                                                 |
| ------------ | ------ | ----------------------------------------------------- |
| ANSI         | 104    | Enter de una fila y Shift izquierdo largo             |
| ISO          | 105    | Enter alto y una tecla extra junto al Shift izquierdo |
| ABNT2        | 107    | ISO brasileño, con Ç junto a la L                     |
| JIS          | 109    | Japonés, con espacio corto y teclas 変換 y 無変換     |

Distribuciones incluidas: español de España y de Latinoamérica, inglés de EE. UU.
y del Reino Unido, alemán (QWERTZ), francés (AZERTY), italiano, portugués,
portugués de Brasil (ABNT2), nórdico, japonés en romaji, Dvorak y Colemak.

Cada entrada describe sus filas con dos cadenas por fila (sin Shift y con
Shift). De ahí salen las teclas, el dibujo y la lista de caracteres que ese
teclado puede escribir. La elección se guarda en `localStorage`, con la clave
`diez-dedos:teclado`.

Las lecciones que usan caracteres que el teclado elegido no tiene se muestran
desactivadas y explican qué falta. Por ejemplo, la lección de la eñe y las
tildes no está disponible en un teclado ANSI de EE. UU.

## Lecciones

`js/lecciones.js` genera cien lecciones en diez etapas de diez: fila guía, fila
superior, fila inferior, tres filas, números, mayúsculas, signos, palabras
largas, frases y velocidad. Cada etapa aprieta un poco el tiempo objetivo. El
texto se genera con una semilla fija, así que es el mismo en todos los
navegadores.

## Tiempo y medallas

El cronómetro arranca con la primera tecla. Oro con el 100 % del objetivo o
menos, plata hasta el 125 % y bronce hasta el 160 %. Las medallas se acumulan:
el oro muestra también bronce y plata; sin llegar al bronce no se muestra
ninguna.

## Progreso

`localStorage`, clave `diez-dedos:progreso`: mejor tiempo, intentos y medallas
de cada una de las cien lecciones. No se envía nada a ningún servidor.

## Estructura

```
index.html          una sola página: lecciones y escenario
css/style.css       tokens, diseño y animaciones
js/app.js           estado, cronómetro, demostración y resultado
js/teclado.js       SVG del teclado y de las manos
js/teclados.js      catálogo de distribuciones y caracteres
js/lecciones.js     las cien lecciones y su generador
js/progreso.js      funciones puras de tiempo, medallas y almacenamiento
```

Las pruebas de las funciones puras están en `tests/web-curso-teclado/`.
