"""
Problemas básicos de listas de Python: sin bucles. Utilice a[0], a[1], ... para acceder a los elementos de una lista, len(a) es la longitud.
"""

"""
Given an array of ints, return True if 6 appears as either the first or last element in the array. The array will be length 1 or more.

primero_ultimo6([1, 2, 6]) → Verdadero
primero_ultimo6([6, 1, 2, 3]) → Verdadero
primero_ultimo6([13, 6, 1, 2, 3]) → Falso
"""
def primero_ultimo6(nums):
    if len(nums) > 0:
        if nums[0] == 6 or nums[len(nums)-1] == 6:
            return True
        else:
            return False
    else:
        return False
    
"""
Given 2 arrays of ints, a and b, return True if they have the same first element or they have the same last element. Both arrays will be length 1 or more.

final_comun([1, 2, 3], [7, 3]) → Verdadero
final_comun([1, 2, 3], [7, 3, 2]) → Falso
final_comun([1, 2, 3], [1, 3]) → Verdadero
"""
def final_comun(a, b):
    if a[0] == b[0] or a[len(a)-1] == b[len(b)-1]:
        return True
    else:
        return False
    
"""
Given an array of ints length 3, return a new array with the elements in reverse order, so {1, 2, 3} becomes {3, 2, 1}.

alreves3([1, 2, 3]) → [3, 2, 1]
alreves3([5, 11, 9]) → [9, 11, 5]
alreves3([7, 0, 0]) → [0, 0, 7]
"""
def alreves3(nums):
    nuevos_numeros = [0] * len(nums)

    nuevos_numeros[0] = nums[2]
    nuevos_numeros[1] = nums[1]
    nuevos_numeros[2] = nums[0]

    return nuevos_numeros

"""
Given 2 int arrays, a and b, each length 3, return a new array length 2 containing their middle elements.

camino_medio([1, 2, 3], [4, 5, 6]) → [2, 5]
camino_medio([7, 7, 7], [3, 8, 0]) → [7, 8]
camino_medio([5, 2, 9], [1, 4, 5]) → [2, 4]
"""
def camino_medio(a, b):
    medio = []

    medio.append(a[1])
    medio.append(b[1])
    return medio

"""
Given an array of ints, return True if the array is length 1 or more, and the first element and the last element are equal.

mismo_primer_ultimo([1, 2, 3]) → Falso
mismo_primer_ultimo([1, 2, 3, 1]) → Verdadero
mismo_primer_ultimo([1, 2, 1]) → Verdadero
"""
def mismo_primer_ultimo(nums):
    if len(nums) > 0:
        if nums[0] == nums[len(nums)-1]:
            return True
        else:
            return False
    else:
        return False
    
"""
Given an array of ints length 3, return the sum of all the elements.

suma3([1, 2, 3]) → 6
suma3([5, 11, 2]) → 18
suma3([7, 0, 0]) → 7
"""
def suma3(nums):
    return nums[0] + nums[1] + nums[2]

"""
Given an array of ints length 3, figure out which is larger, the first or last element in the array, and set all the other elements to be that value. Return the changed array.

maximo_final3([1, 2, 3]) → [3, 3, 3]
maximo_final3([11, 5, 9]) → [11, 11, 11]
maximo_final3([2, 11, 3]) → [3, 3, 3]
"""
def maximo_final3(nums):
    nuevos_numeros = []
    tmp = 0

    if nums[0] < nums[2]:
        tmp = nums[2]
    else:
        tmp = nums[0]

    nuevos_numeros.append(tmp)
    nuevos_numeros.append(tmp)
    nuevos_numeros.append(tmp)
    return nuevos_numeros

"""
Given an array of ints, return a new array length 2 containing the first and last elements from the original array. The original array will be length 1 or more.

hacer_final([1, 2, 3]) → [1, 3]
hacer_final([1, 2, 3, 4]) → [1, 4]
hacer_final([7, 4, 6, 2]) → [7, 2]
"""
def hacer_final(nums):
    nuevos_numeros = []

    nuevos_numeros.append(nums[0])
    nuevos_numeros.append(nums[len(nums)-1])
    return nuevos_numeros

"""
Return an int array length 3 containing the first 3 digits of pi, {3, 1, 4}.

hacer_pi() → [3, 1, 4]
"""
def hacer_pi():
    pi = []

    pi.append(3)
    pi.append(1)
    pi.append(4)
    return pi

"""
Given an array of ints length 3, return an array with the elements "rotated left" so {1, 2, 3} yields {2, 3, 1}.

rotar_izquierda3([1, 2, 3]) → [2, 3, 1]
rotar_izquierda3([5, 11, 9]) → [11, 9, 5]
rotar_izquierda3([7, 0, 0]) → [0, 0, 7]
"""
def rotar_izquierda3(nums):
    nuevos_numeros = []

    nuevos_numeros.append(nums[1])
    nuevos_numeros.append(nums[2])
    nuevos_numeros.append(nums[0])
    return nuevos_numeros

"""
Given an array of ints, return the sum of the first 2 elements in the array. If the array length is less than 2, just sum up the elements that exist, returning 0 if the array is length 0.

suma2([1, 2, 3]) → 3
suma2([1, 1]) → 2
suma2([1, 1, 1, 1]) → 2
"""
def suma2(nums):
    if len(nums) > 1:
        return nums[0] + nums[1]
    elif len(nums) == 1:
        return nums[0]
    else:
        return 0
    
"""
Given an int array length 2, return True if it contains a 2 or a 3.

tiene23([2, 5]) → Verdadero
tiene23([4, 3]) → Verdadero
tiene23([4, 5]) → Falso
"""
def tiene23(nums):
    if nums[0] == 2 or nums[0] == 3:
        return True
    elif nums[1] == 2 or nums[1] == 3:
        return True
    else:
        return False