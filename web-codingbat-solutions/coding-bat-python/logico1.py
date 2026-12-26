"""
Problemas básicos de lógica booleana: si, si no y o no
"""

"""
When squirrels get together for a party, they like to have cigars. A squirrel party is successful when the number of cigars is between 40 and 60, inclusive. Unless it is the weekend, in which case there is no upper bound on the number of cigars. Return True if the party with the given values is successful, or False otherwise.

fiesta_cigarros(30, Falso) → Falso
fiesta_cigarros(50, Falso) → Verdadero
fiesta_cigarros(70, Verdadero) → Verdadero
"""
def fiesta_cigarros(cigarros, fin_semana):
    if fin_semana:
        if cigarros >= 40:
            return True
        return False
    else:
        if cigarros >= 40 and cigarros <= 60:
            return True
        return False

"""
You are driving a little too fast, and a police officer stops you. Write code to compute the result, encoded as an int value: 0=no ticket, 1=small ticket, 2=big ticket. If speed is 60 or less, the result is 0. If speed is between 61 and 80 inclusive, the result is 1. If speed is 81 or more, the result is 2. Unless it is your birthday -- on that day, your speed can be 5 higher in all cases.

atrapado_acelerando(60, False) → 0
atrapado_acelerando(65, False) → 1
atrapado_acelerando(65, True) → 0
"""
def atrapado_acelerando(rapido, cumpleanos):
    if not cumpleanos:
        if rapido <= 60:
            return 0
        elif rapido >= 61 and rapido <= 80:
            return 1
        elif rapido >= 81:
            return 2
    else:
        if rapido <= 65:
            return 0
        elif rapido >= 66 and rapido <= 85:
            return 1
        elif rapido >= 86:
            return 2
        return 0
    
"""
The number 6 is a truly great number. Given two int values, a and b, return True if either one is 6. Or if their sum or difference is 6. Note: the function abs(num) computes the absolute value of a number.

amor6(6, 4) → Verdadero
amor6(4, 5) → Falso
amor6(1, 5) → Verdadero
"""
def amor6(a, b):
    if a == 6 or b == 6:
        return True

    if a + b == 6:
        return True

    if abs(a - b) == 6:
        return True

    return False

"""
You and your date are trying to get a table at a restaurant. The parameter "you" is the stylishness of your clothes, in the range 0..10, and "date" is the stylishness of your date's clothes. The result getting the table is encoded as an int value with 0=no, 1=maybe, 2=yes. If either of you is very stylish, 8 or more, then the result is 2 (yes). With the exception that if either of you has style of 2 or less, then the result is 0 (no). Otherwise the result is 1 (maybe).

cita_moda(5, 10) → 2
cita_moda(5, 2) → 0
cita_moda(5, 5) → 1
"""
def cita_moda(tu, cita):
    if tu >= 8 and cita > 2:
        return 2
    elif tu > 2 and cita >= 8:
        return 2
    elif tu <= 2 or cita <= 2:
        return 0
    else:
        return 1
    
"""
Given 2 ints, a and b, return their sum. However, sums in the range 10..19 inclusive, are forbidden, so in that case just return 20.

sorta_suma(3, 4) → 7
sorta_suma(9, 4) → 20
sorta_suma(10, 11) → 21
"""
def sorta_suma(a, b):
    if a + b >= 10 and a + b <= 19:
        return 20;
    elif a + b > 19:
        return a + b
    else:
        return a + b
    
"""
Given a number n, return True if n is in the range 1..10, inclusive. Unless outside_mode is True, in which case return True if the number is less or equal to 1, or greater or equal to 10.

en1a10(5, Falso) → Verdadero
en1a10(11, Falso) → Falso
en1a10(11, Verdadero) → Verdadero
"""
def en1a10(num, modo_afuera):
    if not modo_afuera and num >= 1 and num <= 10:
        return True
    elif modo_afuera and (num <= 1 or num >= 10):
        return True
    else:
        return False
    
"""
The squirrels in Palo Alto spend most of the day playing. In particular, they play if the temperature is between 60 and 90 (inclusive). Unless it is summer, then the upper limit is 100 instead of 90. Given an int temperature and a boolean is_summer, return True if the squirrels play and False otherwise.

juego_ardilla(70, False) → True
juego_ardilla(95, False) → False
juego_ardilla(95, True) → True
"""
def juego_ardilla(temperatura, es_verano):
    if es_verano and temperatura >= 60 and temperatura <= 100:
        return True

    if not es_verano and temperatura >= 60 and temperatura <= 90:
        return True
    else:
        return False

"""
Given a day of the week encoded as 0=Sun, 1=Mon, 2=Tue, ...6=Sat, and a boolean indicating if we are on vacation, return a string of the form "7:00" indicating when the alarm clock should ring. Weekdays, the alarm should be "7:00" and on the weekend it should be "10:00". Unless we are on vacation -- then on weekdays it should be "10:00" and weekends it should be "off".

despertador(1, False) → '7:00'
despertador(5, False) → '7:00'
despertador(0, False) → '10:00'
"""
def despertador(dia, vacaciones):
    if not vacaciones:
        if dia >= 1 and dia <= 5:
            return "7:00"
        else: 
            return "10:00"
    else:
        if dia >= 1 and dia <= 5:
            return "10:00"
        else:
            return "off"
        
"""
Given a non-negative number "num", return True if num is within 2 of a multiple of 10. Note: (a % b) is the remainder of dividing a by b, so (7 % 5) is 2. See also: Introduction to Mod

cerca_diez(12) → Verdadero
cerca_diez(17) → Falso
cerca_diez(19) → Verdadero
"""
def cerca_diez(num):
    if num % 10 == 0:
        return True

    if num % 10 == 1:
        return True

    if num % 10 == 2:
        return True

    if num % 10 == 8:
        return True


    if num % 10 == 9:
        return True
    else:
        return False