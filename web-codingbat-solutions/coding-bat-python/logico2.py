"""
Acertijos de lógica booleana de nivel medio: si, si no y o no
"""

"""
We want to make a row of bricks that is goal inches long. We have a number of small bricks (1 inch each) and big bricks (5 inches each). Return True if it is possible to make the goal by choosing from the given bricks. This is a little harder than it looks and can be done without any loops. See also: Introduction to MakeBricks

hacer_ladrillos(3, 1, 8) → True
hacer_ladrillos(3, 1, 9) → False
hacer_ladrillos(3, 2, 10) → True
"""
def hacer_ladrillos(pequeno, grande, meta):
    if ((pequeno + grande * 5) < meta) or (meta % 5 > pequeno):
        return False
    else:
        return True
    
"""
Given 3 int values, a b c, return their sum. However, if any of the values is a teen -- in the range 13..19 inclusive -- then that value counts as 0, except 15 and 16 do not count as a teens. Write a separate helper "def fix_teen(n):"that takes in an int value and returns that value fixed for the teen rule. In this way, you avoid repeating the teen code 3 times (i.e. "decomposition"). Define the helper below and at the same indent level as the main no_teen_sum().

no_suma_diez(1, 2, 3) → 6
no_suma_diez(2, 13, 1) → 3
no_suma_diez(2, 1, 14) → 3
"""
def no_suma_diez(a, b, c):
    if a == 13 or a == 14 or a > 16 and a <= 19:
        a = 0
    if b == 13 or b == 14 or b > 16 and b <= 19:
        b = 0
    if c == 13 or c == 14 or c > 16 and c <= 19:
        c = 0
    return a + b + c

"""
We want make a package of goal kilos of chocolate. We have small bars (1 kilo each) and big bars (5 kilos each). Return the number of small bars to use, assuming we always use big bars before small bars. Return -1 if it can't be done.

hacer_chocolate(4, 1, 9) → 4
hacer_chocolate(4, 1, 10) → -1
hacer_chocolate(4, 1, 7) → 2
"""
def hacer_chocolate(pequeno, grande, meta):
    barras_grandes = 0
    if grande < meta / 5:
        barras_grandes = grande
    else:
        barras_grandes = meta/5
        resto = meta - (barras_grandes * 5)
    if resto <= pequeno: 
        return resto
    return -1

"""
Given 3 int values, a b c, return their sum. However, if one of the values is the same as another of the values, it does not count towards the sum.

suma_solitaria(1, 2, 3) → 6
suma_solitaria(3, 2, 3) → 2
suma_solitaria(3, 3, 3) → 0
"""
def suma_solitaria(a, b, c):
    if a == b and b == c:
        return 0
    elif a == b:
        return c
    elif b == c:
        return a
    elif a == c:
        return b
    else:
        return a + b + c
    
"""
For this problem, we'll round an int value up to the next multiple of 10 if its rightmost digit is 5 or more, so 15 rounds up to 20. Alternately, round down to the previous multiple of 10 if its rightmost digit is less than 5, so 12 rounds down to 10. Given 3 ints, a b c, return the sum of their rounded values. To avoid code repetition, write a separate helper "def round10(num):" and call it 3 times. Write the helper entirely below and at the same indent level as round_sum().

suma_redonda(16, 17, 18) → 60
suma_redonda(12, 13, 14) → 30
suma_redonda(6, 4, 4) → 10
"""
def suma_redonda(a, b, c):
    a_rond = rond10(a)
    b_rond = rond10(b)
    c_rond = rond10(c)
  
    return a_rond + b_rond + c_rond;

def rond10(num):
    if num % 10 >= 5:
        return (num // 10 + 1) * 10
    else:
        return (num // 10) * 10
  
"""
Given 3 int values, a b c, return their sum. However, if one of the values is 13 then it does not count towards the sum and values to its right do not count. So for example, if b is 13, then both b and c do not count.

suma_afortunada(1, 2, 3) → 6
suma_afortunada(1, 2, 13) → 3
suma_afortunada(1, 13, 3) → 1
"""
def suma_afortunada(a, b, c):
    suma = a + b + c
    if a == 13:
        return 0
    elif b == 13:
        return a
    elif c == 13:
        return a + b
    else:
        return suma

"""
Given three ints, a b c, return True if one of b or c is "close" (differing from a by at most 1), while the other is "far", differing from both other values by 2 or more. Note: abs(num) computes the absolute value of a number.

cerca_lejos(1, 2, 10) → Verdadero
cerca_lejos(1, 2, 3) → Falso
cerca_lejos(4, 1, 3) → Verdadero
"""
def cerca_lejos(a, b, c):
    if abs(a - b) <= 1:
        if abs(a - c) >= 2 and abs(b - c) >= 2:
            return True

    if abs(a - c) <= 1:
        if abs(a - b) >= 2 and abs(b - c) >= 2:
            return True
    return False