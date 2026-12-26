"""
Problemas de listas/cuerdas de calentamiento medio con bucles
"""

"""
Given a string and a non-negative int n, return a larger string that is n copies of the original string.

repetir_cadena('Hi', 2) → 'HiHi'
repetir_cadena('Hi', 3) → 'HiHiHi'
repetir_cadena('Hi', 1) → 'Hi'
"""
def repetir_cadena(str, n):
    return str * n

"""
Given a non-empty string like "Code" return a string like "CCoCodCode".

cadena_explosion('Código') → 'CCoCodCode'
cadena_explosion('abc') → 'aababc'
cadena_explosion('ab') → 'aab'
"""
def string_splosion(cadena):
    nueva_cadena = ""

    contador = 1
    for i in range(len(cadena)):
        for j in range(0, contador, 1):
            nueva_cadena += cadena[j]
        contador += 1
    return nueva_cadena

"""
Given an array of ints, return True if one of the first 4 elements in the array is a 9. The array length may be less than 4.

matriz_frente_9([1, 2, 9, 3, 4]) → Verdadero
matriz_frente_9([1, 2, 3, 4, 9]) → Falso
matriz_frente_9([1, 2, 3, 4, 5]) → Falso
"""
def matriz_frente_9(nums):
    for i in range(len(nums)):
        if i < 4:
            if nums[i] == 9:
                return True
    return False

"""
Given a string and a non-negative int n, we'll say that the front of the string is the first 3 chars, or whatever is there if the string is less than length 3. Return n copies of the front;

repetir_frente('Chocolate', 2) → 'ChoCho'
repetir_frente('Chocolate', 3) → 'ChoChoCho'
repetir_frente('Abc', 3) → 'AbcAbcAbc'
"""
def repetir_frente(str, n):
    return str[0:3] * n

"""
Given a string, return the count of the number of times that a substring length 2 appears in the string and also as the last 2 chars of the string, so "hixxxhi" yields 1 (we won't count the end substring).

ultimos2('hixxhi') → 1
ultimos2('xaxxaxaxx') → 1
ultimos2('axxxaaxx') → 2
"""
def ultimos2(cadena):
    if len(cadena) < 2: 
        return 0

    i = 0
    contador = 0

    while (i < len(cadena)-2):
        if cadena[i:i+2] == cadena[len(cadena)-2:]:
            contador += 1
        i += 1

    return contador

"""
Given an array of ints, return True if the sequence of numbers 1, 2, 3 appears in the array somewhere.

matriz123([1, 1, 2, 3, 1]) → Verdadero
matriz123([1, 1, 2, 4, 1]) → Falso
matriz123([1, 1, 2, 1, 2, 3]) → Verdadero
"""
def matriz123(nums):
    secuencia = False

    for i in range(len(nums)): 
        if i < len(nums)-2:
            if nums[i] == 1 and nums[i+1] == 2 and nums[i+2] == 3:
                secuencia = True 
    if secuencia: 
        return True
    return False

"""
Given a string, return a new string made of every other char starting with the first, so "Hello" yields "Hlo".

pedazo_cadena('Hola') → 'Hlo'
pedazo_cadena('Hi') → 'H'
pedazo_cadena('Heeololeo') → 'Hello'
"""
def pedazo_cadena(cadena):
    nueva_cadena = ""
    i = 0

    while (i < len(cadena)):
        nueva_cadena += str[i]
        i += 2
    return nueva_cadena

"""
Given an array of ints, return the number of 9's in the array.

matriz_cuenta9([1, 2, 9]) → 1
matriz_cuenta9([1, 9, 9]) → 2
matriz_cuenta9([1, 9, 9, 3, 9]) → 3
"""
def matriz_cuenta9(nums):
    count = 0

    for i in range(len(nums)):
        if nums[i] == 9:
            count += 1
    return count

"""
Given 2 strings, a and b, return the number of the positions where they contain the same length 2 substring. So "xxcaazz" and "xxbaaz" yields 3, since the "xx", "aa", and "az" substrings appear in the same place in both strings.

cadena_fosforo('xxcaazz', 'xxbaaz') → 3
cadena_fosforo('abc', 'abc') → 2
cadena_fosforo('abc', 'axc') → 0
"""
def cadena_fosforo(a, b):
    contador = 0;
    longitud = min(len(a), len(b))

    for i in range(longitud):
        if i < longitud-1:
            sub = a[i:i+2]
            if (sub == b[i:i+2]):
                contador += 1
    return contador