"""
Problemas de calentamientos simples para comenzar, sin bucles.
"""

"""
The parameter weekday is True if it is a weekday, and the parameter vacation is True if we are on vacation. We sleep in if it is not a weekday or we're on vacation. Return True if we sleep in.

durmiendo_en(False, False) → True
durmiendo_en(True, False) → False
durmiendo_en(False, True) → True
"""
def durmiendo_en(semana, vacaciones):
    if semana and not vacaciones:
        return False
    else:
        return True

"""
Given an int n, return the absolute difference between n and 21, except return double the absolute difference if n is over 21.

diff21(19) → 2
diff21(10) → 11
diff21(21) → 0
"""
def diff21(n):
    if n < 21:
        return 21 - n
    else:
        return (n - 21) * 2
    
"""
Given an int n, return True if it is within 10 of 100 or 200. Note: abs(num) computes the absolute value of a number.

cerca_cien(93) → Verdadero
cerca_cien(90) → Verdadero
cerca_cien(89) → Falso
"""
def cerca_cien(n):
    if abs(100 - n) <= 10 or abs(200 - n) <= 10:
        return True
    else:
        return False
    
"""
Given a non-empty string and an int n, return a new string where the char at index n has been removed. The value of n will be a valid index of a char in the original string (i.e. n will be in the range 0..len(str)-1 inclusive).

caracter_faltante('kitten', 1) → 'ktten'
caracter_faltante('kitten', 0) → 'itten'
caracter_faltante('kitten', 4) → 'kittn'
"""
def caracter_faltante(str, n):
    return str[:n] + str[n+1:]

"""
We have two monkeys, a and b, and the parameters a_smile and b_smile indicate if each is smiling. We are in trouble if they are both smiling or if neither of them is smiling. Return True if we are in trouble.

mono_problema(True, True) → True
mono_problema(False, False) → True
mono_problema(True, False) → False
"""
def mono_problema(a, b):
    if a ^ b:
        return False
    else:
        return True
    
"""
We have a loud talking parrot. The "hour" parameter is the current hour time in the range 0..23. We are in trouble if the parrot is talking and the hour is before 7 or after 20. Return True if we are in trouble.

loro_problema(True, 6) → Verdadero
loro_problema(True, 7) → Falso
loro_problema(False, 6) → Falso
"""
def loro_problema(habla, hora):
    if habla and hora < 7:
        return True
    elif habla and hora > 20:
        return True
    else:
        return False
    
"""
Given 2 int values, return True if one is negative and one is positive. Except if the parameter "negative" is True, then return True only if both are negative.

pos_neg(1, -1, Falso) → Verdadero
pos_neg(-1, 1, Falso) → Verdadero
pos_neg(-4, -5, Verdadero) → Verdadero
"""

def pos_neg(a, b, negativo):
    if negativo:
        return a < 0 and b < 0
    else:
        return ((a < 0 and b > 0) or (a > 0 and b < 0))

"""
Given a string, return a new string where the first and last chars have been exchanged.

frente_atras('code') → 'eodc'
frente_atras('a') → 'a'
frente_atras('ab') → 'ba'
"""
def frente_atras(cadena):
    if len(cadena) >= 2:
        return cadena[-1] + cadena[1:-1] + cadena[0]
    else:
        return cadena
    
"""
Given two int values, return their sum. Unless the two values are the same, then return double their sum.

suma_doble(1, 2) → 3
suma_doble(3, 2) → 5
suma_doble(2, 2) → 8
"""
def suma_double(a, b):
    if a != b:
        return a + b
    elif a == b:
        return (a + b) * 2
    
"""
Given 2 ints, a and b, return True if one if them is 10 or if their sum is 10.

haces10(9, 10) → Verdadero
haces10(9, 9) → Falso
haces10(1, 9) → Verdadero
"""
def haces10(a, b):
    if a == 10 or b == 10:
        return True
    elif a + b == 10:
        return True
    else:
        return False
    
"""
Given a string, return a new string where "not " has been added to the front. However, if the string already begins with "not", return the string unchanged.

no_cadena('candy') → 'not candy'
no_cadena('x') → 'not x'
no_cadena('not bad') → 'not bad'
"""
def no_cadena(cadena):
    div = cadena.split(" ")
  
    if div[0] != "not": 
        return "not " + cadena
    elif "not" not in cadena:
        return "not " + cadena
    else:
        return cadena
    
"""
Given a string, we'll say that the front is the first 3 chars of the string. If the string length is less than 3, the front is whatever is there. Return a new string which is 3 copies of the front.

frente3('Java') → 'JavJavJav'
frente3('Chocolate') → 'ChoChoCho'
frente3('abc') → 'abcabcabc'
"""
def frente3(cadena):
  return cadena[0:3] * 3