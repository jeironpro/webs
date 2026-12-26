"""
Problemas de listas de Python medianos: 1 bucle. Use a[0], a[1], ... para acceder a los elementos de una lista, len(a) es la longitud.
"""

"""
Return the number of even ints in the given array. Note: the % "mod" operator computes the remainder, e.g. 5 % 2 is 1.

contar_pares([2, 1, 2, 3, 4]) → 3
contar_pares([2, 2, 0]) → 3
contar_pares([1, 3, 5]) → 0
"""
def contar_pares(nums):
    contador = 0

    for i in range(len(nums)):
        if nums[i] % 2 == 0:
            contador += 1
    return contador

"""
Return the sum of the numbers in the array, returning 0 for an empty array. Except the number 13 is very unlucky, so it does not count and numbers that come immediately after a 13 also do not count.

suma13([1, 2, 2, 1]) → 6
suma13([1, 1]) → 2
suma13([1, 2, 2, 1, 13]) → 6
"""
def sum13(nums):
    suma = 0

    for i in range(len(nums)):
        if i > 0 and nums[i-1] == 13:
            continue

        if nums[i] != 13:
            suma += nums[i]
    return suma

"""

Given an array length 1 or more of ints, return the difference between the largest and smallest values in the array. Note: the built-in min(v1, v2) and max(v1, v2) functions return the smaller or larger of two values.

grande_diff([10, 3, 5, 6]) → 7
grande_diff([7, 2, 10, 9]) → 8
grande_diff([2, 10, 7, 2]) → 8
"""
def grande_diff(nums):
    return max(nums) - min(nums)

"""
Return the sum of the numbers in the array, except ignore sections of numbers starting with a 6 and extending to the next 7 (every 6 will be followed by at least one 7). Return 0 for no numbers.

suma67([1, 2, 2]) → 5
suma67([1, 2, 2, 6, 99, 99, 7]) → 5
suma67([1, 1, 6, 7, 2]) → 4
"""
def suma67(nums):
    total = 0
    tmp = False

    for num in nums:
        if num == 6:
            tmp = True
        elif tmp:
            if num == 7:
                tmp = False
        else:
            total += num
    return total

"""
Return the "centered" average of an array of ints, which we'll say is the mean average of the values, except ignoring the largest and smallest values in the array. If there are multiple copies of the smallest value, ignore just one copy, and likewise for the largest value. Use int division to produce the final average. You may assume that the array is length 3 or more.

promedio_centrado([1, 2, 3, 4, 100]) → 3
promedio_centrado([1, 1, 5, 5, 10, 8, 7]) → 5
promedio_centrado([-10, -4, -2, -4, -2, 0]) → -3
"""
def promedio_centrado(nums):
    nums_ordenados = sorted(nums)
    nums_invertidos = nums_ordenados[1:-1]
    return sum(nums_invertidos) // len(nums_invertidos)

"""
Given an array of ints, return True if the array contains a 2 next to a 2 somewhere.

tiene22([1, 2, 2]) → Verdadero
tiene22([1, 2, 1, 2]) → Falso
tiene22([2, 1, 2]) → Falso
"""
def tiene22(nums):
    for i in range(len(nums)):
        if i < len(nums)-1:
            if nums[i] == 2 and nums[i+1] == 2:
                return True
    return False