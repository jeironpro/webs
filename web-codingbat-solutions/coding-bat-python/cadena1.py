"""
Problemas básicos de cadenas en Python: sin bucles. Se usa + para combinar cadenas. Len(str) es el número de caracteres de una cadena. str[i:j] extrae la subcadena desde el índice i hasta el índice j, sin incluirlo.
"""

"""
Given a string name, e.g. "Bob", return a greeting of the form "Hello Bob!".

hola_nombre('Bob') → '¡Hola Bob!'
hola_nombre('Alice') → '¡Hola Alice!'
hola_nombre('X') → '¡Hola X!'
"""
def hola_nombre(nombre):
    return "Hola " + nombre + "!"

"""
Given an "out" string length 4, such as "<<>>", and a word, return a new string where the word is in the middle of the out string, e.g. "<<word>>".

distinguir_palabra('<<>>', 'Yay') → '<<Yay>>'
distinguir_palabra('<<>>', 'WooHoo') → '<<WooHoo>>'
distinguir_palabra('[[]]', 'palabra') → '[[palabra]]'
"""
def distinguir_palabra(fuera, palabra):
    return fuera[0:2] + palabra + fuera[2::]

"""
Given a string of even length, return the first half. So the string "WooHoo" yields "Woo".

primera_parte('WooHoo') → 'Woo'
primera_parte('HelloThere') → 'Hello'
primera_parte('abcdef') → 'abc'
"""
def primera_parte(cadena):
    return str[:len(cadena)/2]

"""
Given 2 strings, return their concatenation, except omit the first char of each. The strings will be at least length 1.

no_comienza('Hello', 'There') → 'ellohere'
no_comienza('java', 'code') → 'avaode'
no_comienza('shotl', 'java') → 'hotlava'
"""
def no_comienza(a, b):
    return a[1::] + b[1::]

"""
Given two strings, a and b, return the result of putting them together in the order abba, e.g. "Hi" and "Bye" returns "HiByeByeHi".

hacer_abba('Hola', 'Adiós') → 'HolaAdiósAdiósHola'
hacer_abba('Yo', 'Alice') → 'YoAliceAliceYo'
hacer_abba('Qué', 'Arriba') → 'QuéArribaArribaQué'
"""
def hacer_abba(a, b):
    return a + b + b + a

"""
Given a string, return a new string made of 3 copies of the last 2 chars of the original string. The string length will be at least 2.

extra_final('Hello') → 'lololo'
extra_final('ab') → 'ababab'
extra_final('Hi') → 'HiHiHi'
"""
def extra_final(str):
    return str[-2:] * 3

"""
Given a string, return a version without the first and last char, so "Hello" yields "ell". The string length will be at least 2.

sin_final('hello') → 'ell'
sin_final('java') → 'av'
sin_final('coding') → 'odin'
"""
def sin_final(cadena):
    return cadena[1:len(cadena)-1]

"""
Given a string, return a "rotated left 2" version where the first 2 chars are moved to the end. The string length will be at least 2.

izquierda2('Hello') → 'lloHe'
izquierda2('java') → 'vaja'
izquierda2('Hi') → 'Hi'
"""
def izquierda2(cadena):
    return cadena[2::] + cadena[0:2]

"""
The web is built with HTML strings like "<i>Yay</i>" which draws Yay as italic text. In this example, the "i" tag makes <i> and </i> which surround the word "Yay". Given tag and word strings, create the HTML string with tags around the word, e.g. "<i>Yay</i>".

hacer_etiquetas('i', 'Yay') → '<i>Yay</i>'
hacer_etiquetas('i', 'Hello') → '<i>Hello</i>'
hacer_etiquetas('cite', 'Yay') → '<cite>Yay</cite>'
"""
def hacer_etiquetas(etiqueta, palabra):
    return "<" + etiqueta + ">" + palabra + "</" + etiqueta + ">"

"""
Given a string, return the string made of its first two chars, so the String "Hello" yields "He". If the string is shorter than length 2, return whatever there is, so "X" yields "X", and the empty string "" yields the empty string "".

primeros_dos('Hola') → 'Ho'
primeros_dos('abcdefg') → 'ab'
primeros_dos('ab') → 'ab'
"""
def primeros_dos(cadena):
    if len(cadena) > 1:
        return cadena[0:2]
    else:
        return cadena
    
"""
Given 2 strings, a and b, return a string of the form short+long+short, with the shorter string on the outside and the longer string on the inside. The strings will not be the same length, but they may be empty (length 0).

combo_cadena('Hola', 'hi') → 'hiHolahi'
combo_cadena('hi', 'Hola') → 'hiHolahi'
combo_cadena('aaa', 'b') → 'baaab'
"""
def combo_cadena(a, b):
    if len(a) < len(b):
        return a + b + a
    else:
        return b + a + b