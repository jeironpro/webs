/* 
 * Problemas de calentamiento de bucles de strings y arrays
 */

public class Calentamiento2 {
    /* 
    Given a string and a non-negative int n, return a larger string that is n copies of the original string.

    copiaCadena("Hi", 2) → "HiHi"
    copiaCadena("Hi", 3) → "HiHiHi"
    copiaCadena("Hi", 1) → "Hi"
    */

    public String copiaCadena(String cadena, int n) {
        String nuevaCadena = "";
        
        while (n > 0) {
            nuevaCadena += cadena;
            n--;
        }
        return nuevaCadena;
    }

    /* 
    Given a string, return true if the first instance of "x" in the string is immediately followed by another "x".

    dobleX("axxbb") → true
    dobleX("axaxax") → false
    dobleX("xxxxx") → true
    */
    boolean dobleX(String cadena) {
        for (int i = 0; i < cadena.length(); i++) {
            if (i < cadena.length()-1) {
                char ac = cadena.charAt(i);
                char sc = cadena.charAt(i+1);
                if (ac == 'x') {
                    if (sc == 'x') {
                        return true;
                    } else {
                        break;
                    }
                }
            }
        }
        return false;
    }
    /* 
    Given a string, return the count of the number of times that a substring length 2 appears in the string and also as the last 2 chars of the string, so "hixxxhi" yields 1 (we won't count the end substring).

    ultimosDos("hixxhi") → 1
    ultimosDos("xaxxaxaxx") → 1
    ultimosDos("axxxaaxx") → 2
    */
    public int ultimosDos(String cadena) {
        if (cadena.length() < 2) return 0;

        String ultDos = cadena.substring(cadena.length()-2);

        int i = 0;
        int contador = 0;

        while (i < cadena.length()-2) {
            if (cadena.substring(i, i+2).equals(ultDos)) {
                contador++;
            }
            i++;
        }
        return contador;
    }

    /* 
    Given an array of ints, return true if the sequence of numbers 1, 2, 3 appears in the array somewhere.

    matriz123([1, 1, 2, 3, 1]) → true
    matriz123([1, 1, 2, 4, 1]) → false
    matriz123([1, 1, 2, 1, 2, 3]) → true
    */
    public boolean matriz123(int[] nums) {
        boolean secuencia = false;
        
        for (int i = 0; i < nums.length; i++) {
            if (i < nums.length-2) {
                if (nums[i] == 1 && nums[i+1] == 2 && nums[i+2] == 3) {
                    secuencia = true; 
                }
            }
        }
        if (secuencia) return true;
        return false;
    }

    /* 
    Given a string, return a string made of the chars at indexes 0,1, 4,5, 8,9 ... so "kittens" yields "kien".

    paresAlternos("kitten") → "kien"
    paresAlternos("Chocolate") → "Chole"
    paresAlternos("CodingHorror") → "Congrr"
    */
    public String paresAlternos(String cadena) {
        String nuevaCadena = "";
        
        for (int i = 0; i < cadena.length(); i+=4) {
            if (cadena.length() > 1) {
                nuevaCadena += cadena.charAt(i);
                if (i < cadena.length()-1) {
                    nuevaCadena += cadena.charAt(i+1);
                }
            } else {
                return cadena;
            }
        }
        return nuevaCadena;
    }

    /* 
    Given an array of ints, we'll say that a triple is a value appearing 3 times in a row in the array. Return true if the array does not contain any triples.

    noTres([1, 1, 2, 2, 1]) → true
    noTres([1, 1, 2, 2, 2, 1]) → false
    noTres([1, 1, 1, 2, 2, 2, 1]) → false
    */
    public boolean noTres(int[] nums) {
        boolean tres = false;
        
        for (int i = 0; i < nums.length; i++) {
            if (i < nums.length-2) {
                if (nums[i] == nums[i+1] && nums[i+1] == nums[i+2]) {
                    tres = true;
                }
            }
        }
        
        if (tres) return false;
        return true;
    }

    /* 
    Given a string and a non-negative int n, we'll say that the front of the string is the first 3 chars, or whatever is there if the string is less than length 3. Return n copies of the front;

    copiasFrente("Chocolate", 2) → "ChoCho"
    copiasFrente("Chocolate", 3) → "ChoChoCho"
    copiasFrente("Abc", 3) → "AbcAbcAbc"
    */
    public String copiasFrente(String cadena, int n) {
        String nuevaCadena = "";
        int contador = 0;
        
        if (n == 0) {
            return "";
        }
        
        while (contador < n) {
            if (cadena.length() > 2) {
                nuevaCadena += cadena.substring(0, 3);
                contador++;  
            } else {
                nuevaCadena += cadena;
                contador++;
            }
        }
        return nuevaCadena;
    }

    /* 
    Given a string, return a new string made of every other char starting with the first, so "Hello" yields "Hlo".

    cadenaBits("Hello") → "Hlo"
    cadenaBits("Hi") → "H"
    cadenaBits("Heeololeo") → "Hello"
    */
    public String cadenaBits(String cadena) {
        String nuevaCadena = "";
        int i = 0;
        
        while (i < cadena.length()) {
            nuevaCadena += cadena.charAt(i);
            i+=2;
        }
        return nuevaCadena;
    }

    /* 
    Given an array of ints, return the number of 9's in the array.

    cuentaMatriz9([1, 2, 9]) → 1
    cuentaMatriz9([1, 9, 9]) → 2
    cuentaMatriz9([1, 9, 9, 3, 9]) → 3
    */
    public int cuentaMatriz9(int[] nums) {
        int contador = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == 9) {
                contador++;
            }
        }
        return contador;
    }

    /* 
    Given 2 strings, a and b, return the number of the positions where they contain the same length 2 substring. So "xxcaazz" and "xxbaaz" yields 3, since the "xx", "aa", and "az" substrings appear in the same place in both strings.

    cadenaPartida("xxcaazz", "xxbaaz") → 3
    cadenaPartida("abc", "abc") → 2
    cadenaPartida("abc", "axc") → 0
    */
    public int cadenaPartida(String a, String b) {
        int contador = 0;
        int longitud = Math.min(a.length(), b.length());
        
        for (int i = 0; i < longitud; i++) {
            if (i < longitud-1) {
                String sub = a.substring(i, i+2);
                if (sub.equals(b.substring(i, i+2))) {
                    contador++;
                }
            }
        }
        return contador;
    }

    /* 
    Suppose the string "yak" is unlucky. Given a string, return a version where all the "yak" are removed, but the "a" can be any char. The "yak" strings will not overlap.

    cadenaYak("yakpak") → "pak"
    cadenaYak("pakyak") → "pak"
    cadenaYak("yak123ya") → "123ya"
    */
    public String cadenaYak(String cadena) {
        String nuevaCadena = "";
        
        for (int i = 0; i < cadena.length(); i++) {
            if (i < cadena.length()-2 && cadena.charAt(i) == 'y' && cadena.charAt(i+2) == 'k') {
                i = i + 2;
            } else {
                nuevaCadena += cadena.charAt(i);
            }
        }
        return nuevaCadena;
    }

    /* 
    Given an array of ints, return true if it contains a 2, 7, 1 pattern: a value, followed by the value plus 5, followed by the value minus 1. Additionally the 271 counts even if the "1" differs by 2 or less from the correct value.

    tiene271([1, 2, 7, 1]) → true
    tiene271([1, 2, 8, 1]) → false
    tiene271([2, 7, 1]) → true
    */
    public boolean tiene271(int[] nums) {
        for (int i = 0; i < nums.length-2; i++) {
            int siete = nums[i]+5;
            int dos = Math.abs(nums[i+2] - (siete - 6));
            
            if (nums[i+1] == siete && dos <= 2) {
                return true;
            }
        }
        return false;
    }

    /* 
    Count the number of "xx" in the given string. We'll say that overlapping is allowed, so "xxx" contains 2 "xx".

    cuentaXX("abcxx") → 1
    cuentaXX("xxx") → 2
    cuentaXX("xxxx") → 3
    */
    public int cuentaXX(String cadena) {
        int contador = -1;
        
        for (int i = 0; i < cadena.length(); i++) {
            if (Character.isWhitespace(cadena.charAt(i))) {
                contador++;
                break;
            }
            if (cadena.charAt(i) == 'x') {
                contador++;
            }
        }
        if (contador == -1) return 0;
        return contador;
    }

    /* 
    Given a non-empty string like "Code" return a string like "CCoCodCode".

    cadenaExplosion("Code") → "CCoCodCode"
    cadenaExplosion("abc") → "aababc"
    cadenaExplosion("ab") → "aab"
    */
    public String cadenaExplosion(String cadena) {
        String nuevaCadena = "";
        int contador = 1;

        for (int i = 0; i < cadena.length(); i++) {
            for (int j = 0; j < contador; j++) {
                nuevaCadena += cadena.charAt(j);
            }
            contador++;
        }
        return nuevaCadena;
    }

    /* 
    Given an array of ints, return true if one of the first 4 elements in the array is a 9. The array length may be less than 4.

    frenteMatriz9([1, 2, 9, 3, 4]) → true
    frenteMatriz9([1, 2, 3, 4, 9]) → false
    frenteMatriz9([1, 2, 3, 4, 5]) → false
    */
    public boolean frenteMatriz9(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            if (i < 4) {
                if (nums[i] == 9) {
                    return true;
                }
            }
        }
        return false;
    }

    /* 
    Given a string, return a version where all the "x" have been removed. Except an "x" at the very start or end should not be removed.
    
    cadenaX("xxHxix") → "xHix"
    cadenaX("abxxxcd") → "abcd" 
    cadenaX("xabxxxcdx") → "xabcdx"
    */
    public String cadenaX(String cadena) {
        String nuevaCadena = "";

        if (cadena.length() > 1) {
            nuevaCadena += cadena.charAt(0);
            for (int i = 0; i < cadena.length(); i++) {
                if (i > 0 && i < cadena.length()-1) {
                    if (cadena.charAt(i) != 'x') {
                        nuevaCadena += cadena.charAt(i);
                    }
                }
            }
            return nuevaCadena + cadena.charAt(cadena.length()-1);
        }
        return cadena;
    }

    /* 
    Given an array of ints, return the number of times that two 6's are next to each other in the array. Also count instances where the second "6" is actually a 7.

    matriz667([6, 6, 2]) → 1
    matriz667([6, 6, 2, 6]) → 1
    matriz667([6, 7, 2, 6]) → 1
    */
    public int matriz667(int[] nums) {
        int contador = 0;

        for (int i = 0; i < nums.length; i++) {
            if (i < nums.length-1) {
                if (nums[i] == 6 && (nums[i+1] == 6 || nums[i+1] == 7)) {
                    contador++;
                }
            }
        }
        return contador;
    }
}