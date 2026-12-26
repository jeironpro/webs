/*
 * Problemas básicos de matrices: sin bucles. Utilice a[0], a[1], ... para acceder a los elementos de una matriz, a.length es la longitud (tenga en cuenta que s.length() es para cadenas). Asigne una nueva matriz de esta manera: int[] a = new int[10]; // matriz de longitud 10
 */

public class Matriz1 {
    /* 
    Given an array of ints, return true if 6 appears as either the first or last element in the array. The array will be length 1 or more.

    primeroUltimo6([1, 2, 6]) → true
    primeroUltimo6([6, 1, 2, 3]) → true
    primeroUltimo6([13, 6, 1, 2, 3]) → false
    */

    public boolean primeroUltimo6(int[] nums) {
        if (nums[0] == 6 || nums[nums.length-1] == 6) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given 2 arrays of ints, a and b, return true if they have the same first element or they have the same last element. Both arrays will be length 1 or more.

    primeroUltimoComun([1, 2, 3], [7, 3]) → true
    primeroUltimoComun([1, 2, 3], [7, 3, 2]) → false
    primeroUltimoComun([1, 2, 3], [1, 3]) → true
    */

    public boolean primeroUltimoComun(int[] a, int[] b) {
        if (a[0] == b[0]) {
            return true;
        } else if (a[a.length-1] == b[b.length-1]) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given an array of ints length 3, return a new array with the elements in reverse order, so {1, 2, 3} becomes {3, 2, 1}.

    revertir3([1, 2, 3]) → [3, 2, 1]
    revertir3([5, 11, 9]) → [9, 11, 5]
    revertir3([7, 0, 0]) → [0, 0, 7]
    */

    public int[] revertir3(int[] nums) {
        return new int[] {nums[2], nums[1], nums[0]};
    }
    
    /* 
    Given 2 int arrays, a and b, each length 3, return a new array length 2 containing their middle elements.

    intermedio([1, 2, 3], [4, 5, 6]) → [2, 5]
    intermedio([7, 7, 7], [3, 8, 0]) → [7, 8]
    intermedio([5, 2, 9], [1, 4, 5]) → [2, 4]
    */

    public int[] intermedio(int[] a, int[] b) {
        int[] c = new int[2];
        
        c[0] = a[1];
        c[1] = b[1];
        
        return c;
    }

    /* 
    Given an int array length 2, return true if it does not contain a 2 or 3.

    ni2Ni3([4, 5]) → true
    ni2Ni3([4, 2]) → false
    ni2Ni3([3, 5]) → false
    */

    public boolean ni2Ni3(int[] nums) {
        if (nums[0] == 2) {
          return false;
        }
        if (nums[1] == 2) {
            return false;
        }
        if (nums[0] == 3) {
            return false;
        }
        if (nums[1] == 3) {
            return false;
        }
        return true;
    }

    /* 
    Given an int array length 3, if there is a 2 in the array immediately followed by a 3, set the 3 element to 0. Return the changed array.

    arreglo23([1, 2, 3]) → [1, 2, 0]
    arreglo23([2, 3, 5]) → [2, 0, 5]
    arreglo23([1, 2, 1]) → [1, 2, 1]
    */

    public int[] arreglo23(int[] nums) {
        if (nums[0] == 2 && nums[1] == 3) {
            nums[1] = 0;
        }
        if (nums[1] == 2 && nums[2] == 3) {
            nums[2] = 0;
        }
        return nums;
    }

    /* 
    Given an array of ints of even length, return a new array length 2 containing the middle two elements from the original array. The original array will be length 2 or more.

    dosMedio([1, 2, 3, 4]) → [2, 3]
    dosMedio([7, 1, 2, 3, 4, 9]) → [2, 3]
    dosMedio([1, 2]) → [1, 2]
    */

    public int[] makeMiddle(int[] nums) {
        int mid = nums.length/2;
        
        return new int[] {nums[mid-1], nums[mid]};
    }

    /* 
    Given an array of ints of odd length, return a new array length 3 containing the elements from the middle of the array. The array length will be at least 3.

    medioTres([1, 2, 3, 4, 5]) → [2, 3, 4]
    medioTres([8, 6, 7, 5, 3, 0, 9]) → [7, 5, 3]
    medioTres([1, 2, 3]) → [1, 2, 3]
    */

    public int[] medioTres(int[] nums) {
        int mid = nums.length/2;
        
        return new int[] {nums[mid-1], nums[mid], nums[mid+1]};
    }

    /* 
    We'll say that a 1 immediately followed by a 3 in an array is an "unlucky" 1. Return true if the given array contains an unlucky 1 in the first 2 or last 2 positions in the array.

    desafortunado1([1, 3, 4, 5]) → true
    desafortunado1([2, 1, 3, 4, 5]) → true
    desafortunado1([1, 1, 1]) → false
    */

    public boolean desafortunado1(int[] nums) {
        if (nums.length >= 2) {
            if (nums[0] == 1 && nums[1] == 3) {
                return true;
            } else if (nums[1] == 1 && nums[2] == 3) {
                return true;
            } else if (nums[nums.length-2] == 1 && nums[nums.length-1] == 3) {
                return true;
            }
        }
        return false;
    }
    
    /* 
    Given an array of ints, return true if the array is length 1 or more, and the first element and the last element are equal.

    igualPrimeroUltimo([1, 2, 3]) → false
    igualPrimeroUltimo([1, 2, 3, 1]) → true
    igualPrimeroUltimo([1, 2, 1]) → true
    */

    public boolean igualPrimeroUltimo(int[] nums) {
        if (nums.length >= 1) {
            if (nums[0] == nums[nums.length-1]) {
                return true;
            }
        }
        return false;
    }

    /* 
    Given an array of ints length 3, return the sum of all the elements.

    suma3([1, 2, 3]) → 6
    suma3([5, 11, 2]) → 18
    suma3([7, 0, 0]) → 7
    */

    public int suma3(int[] nums) {
        return nums[0] + nums[1] + nums[2];
    }

    /* 
    Given an array of ints length 3, figure out which is larger, the first or last element in the array, and set all the other elements to be that value. Return the changed array.

    maximo3([1, 2, 3]) → [3, 3, 3]
    maximo3([11, 5, 9]) → [11, 11, 11]
    maximo3([2, 11, 3]) → [3, 3, 3]
    */

    public int[] maximo3(int[] nums) {
        if (nums[0] > nums[nums.length-1]) {
            nums[0] = nums[0];
            nums[1] = nums[0];
            nums[2] = nums[0];
        } else {
            nums[0] = nums[nums.length-1];
            nums[1] = nums[nums.length-1];
            nums[2] = nums[nums.length-1];
        }
        return nums;
    }

    /* 
    Given an array of ints, return a new array length 2 containing the first and last elements from the original array. The original array will be length 1 or more.

    laterales([1, 2, 3]) → [1, 3]
    laterales([1, 2, 3, 4]) → [1, 4]
    laterales([7, 4, 6, 2]) → [7, 2]
    */

    public int[] laterales(int[] nums) {
        return new int[] {nums[0], nums[nums.length-1]};
    }

    /* 
    Given an int array, return a new array with double the length where its last element is the same as the original array, and all the other elements are 0. The original array will be length 1 or more. Note: by default, a new int array contains all 0's.

    ceroHastaUltimo([4, 5, 6]) → [0, 0, 0, 0, 0, 6]
    ceroHastaUltimo([1, 2]) → [0, 0, 0, 2]
    ceroHastaUltimo([3]) → [0, 3]
    */

    public int[] ceroHastaUltimo(int[] nums) {
        int longitud = nums.length * 2;
        int[] cerosNums = new int[longitud];

        cerosNums[longitud-1] = nums[nums.length-1];
        
        return cerosNums;
    }

    /* 
    Start with 2 int arrays, a and b, of any length. Return how many of the arrays have 1 as their first element.

    comienza1([1, 2, 3], [1, 3]) → 2
    comienza1([7, 2, 3], [1]) → 1
    comienza1([1, 2], []) → 1
    */

    public int comienza1(int[] a, int[] b) {
        if (a.length > 0 && a[0] == 1) {
            if (b.length > 0 && b[0] == 1) {
                return 2;
            } else {
                return 1;
            }
        }
        if (b.length > 0 && b[0] == 1) {
            return 1;
        }
        return 0;
    }

    /* 
    Given 2 int arrays, each length 2, return a new array length 4 containing all their elements.

    juntasDos([1, 2], [3, 4]) → [1, 2, 3, 4]
    juntasDos([4, 4], [2, 2]) → [4, 4, 2, 2]
    juntasDos([9, 2], [3, 4]) → [9, 2, 3, 4]
    */

    public int[] juntasDos(int[] a, int[] b) {
        return new int[] {a[0], a[1], b[0], b[1]};
    }

    /* 
    Given an array of ints of odd length, look at the first, last, and middle values in the array and return the largest. The array length will be a least 1.

    maximoTres([1, 2, 3]) → 3
    maximoTres([1, 5, 3]) → 5
    maximoTres([5, 2, 3]) → 5
    */

    public int maximoTres(int[] nums) {
        int mayor = 0;
        
        for (int i = 0; i < nums.length; i++) {
            if (i == 0 || i == nums.length/2 || i == nums.length-1) {
                if (mayor < nums[i]) {
                    mayor= nums[i];
                }
            }
        }
        return mayor;
    }

    /*
    Given 2 int arrays, a and b, return a new array length 2 containing, as much as will fit, the elements from a followed by the elements from b. The arrays may be any length, including 0, but there will be 2 or more elements available between the 2 arrays.

    hacer2([4, 5], [1, 2, 3]) → [4, 5]
    hacer2([4], [1, 2, 3]) → [4, 1]
    hacer2([], [1, 2]) → [1, 2]
    */

    public int[] hacer2(int[] a, int[] b) {
        if (a.length >= 2) {
            return new int[] {a[0], a[1]};
        }
        if (a.length == 1) {
            return new int[] {a[0], b[0]};
        }
        return b;
    }   
    
    /*
    Return an int array length 3 containing the first 3 digits of pi, {3, 1, 4}.

    crearPi() → [3, 1, 4]
    */

    public int[] makePi() {
        return new int[] {3, 1, 4};
    }

    /*
    Given an array of ints length 3, return an array with the elements "rotated left" so {1, 2, 3} yields {2, 3, 1}.

    cambiarAIzquierda3([1, 2, 3]) → [2, 3, 1]
    cambiarAIzquierda3([5, 11, 9]) → [11, 9, 5]
    cambiarAIzquierda3([7, 0, 0]) → [0, 0, 7]
    */

    public int[] cambiarAIzquierda3(int[] nums) {
        return new int[] {nums[1], nums[2], nums[0]};
    }

    /* 
    Given an array of ints, return the sum of the first 2 elements in the array. If the array length is less than 2, just sum up the elements that exist, returning 0 if the array is length 0.

    suma2([1, 2, 3]) → 3
    suma2([1, 1]) → 2
    suma2([1, 1, 1, 1]) → 2
    */

    public int suma2(int[] nums) {
        int suma = 0;
        
        if (nums.length >= 2) {
            suma += nums[0];
            suma += nums[1];
        } else if (nums.length == 1) {
            suma = nums[0];
        }
        return suma;
    }

    /* 
    Given an int array length 2, return true if it contains a 2 or a 3.

    tiene2O3([2, 5]) → true
    tiene2O3([4, 3]) → true
    tiene2O3([4, 5]) → false
    */

    public boolean tiene2O3(int[] nums) {
        if (nums[0] == 2 || nums[1] == 3) return true;
        if (nums[0] == 3 || nums[1] == 2) return true;
        return false;
    }

    /* 
    Given an int array, return true if the array contains 2 twice, or 3 twice. The array will be length 0, 1, or 2.

    doble23([2, 2]) → true
    doble23([3, 3]) → true
    doble23([2, 3]) → false
    */

    public boolean doble23(int[] nums) {
        if (nums.length > 1) {
            if (nums[0] == 2 && nums[1] == 2) {
                return true;
            }
            if (nums[0] == 3 && nums[1] == 3) {
                return true;
            }
        }
        return false;
    }

    /* 
    Start with 2 int arrays, a and b, each length 2. Consider the sum of the values in each array. Return the array which has the largest sum. In event of a tie, return a.

    dosGrandes([1, 2], [3, 4]) → [3, 4]
    dosGrandes([3, 4], [1, 2]) → [3, 4]
    dosGrandes([1, 1], [1, 2]) → [1, 2]
    */

    public int[] dosGrandes(int[] a, int[] b) {
        if (a[0] + a[1] > b[0] + b[1]) {
            return a;
        } else if (a[0] + a[1] < b[0] + b[1]) {
            return b;
        } else {
            return a;
        }
    }

    /*
    Given an array of ints, swap the first and last elements in the array. Return the modified array. The array length will be at least 1.

    cambiaFinal([1, 2, 3, 4]) → [4, 2, 3, 1]
    cambiaFinal([1, 2, 3]) → [3, 2, 1]
    cambiaFinal([8, 6, 7, 9, 5]) → [5, 6, 7, 9, 8] 
    */

    public int[] cambiaFinal(int[] nums) {
        int tmp = nums[0];
        nums[0] = nums[nums.length-1];
        nums[nums.length-1] = tmp;
        return nums;
    }

    /* 
    Given an int array of any length, return a new array of its first 2 elements. If the array is smaller than length 2, use whatever elements are present.

    dosElementos([1, 2, 3]) → [1, 2]
    dosElementos([1, 2]) → [1, 2]
    dosElementos([1]) → [1]
    */

    public int[] dosElementos(int[] nums) {
        if (nums.length >= 2) {
            return new int[] {nums[0], nums[1]};
        } else {
            return nums;
        }
    }

    /* 
    Given 2 int arrays, a and b, of any length, return a new array with the first element of each array. If either array is length 0, ignore that array.

    primerosElementos([1, 2, 3], [7, 9, 8]) → [1, 7]
    primerosElementos([1], [2]) → [1, 2]
    primerosElementos([1, 7], []) → [1]
    */

    public int[] primerosElementos(int[] a, int[] b) {
        if (a.length == 0 && b.length == 0) {
            return new int[0];
        } else if (a.length >= 1) {
            if (b.length >= 1) {
                return new int[] {a[0], b[0]};
            } else {
                return new int[] {a[0]};
            }
        } else {
            return new int[] {b[0]};
        }
    }
}