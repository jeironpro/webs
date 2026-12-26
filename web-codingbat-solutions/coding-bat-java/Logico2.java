/* 
 * Problemas de nivel medio de logica booleana: if else && || !. 
 */
public class Logico2 {
    /* 
    We want to make a row of bricks that is goal inches long. We have a number of small bricks (1 inch each) and big bricks (5 inches each). Return true if it is possible to make the goal by choosing from the given bricks. This is a little harder than it looks and can be done without any loops. See also: Introduction to MakeBricks

    hacerLadrillos(3, 1, 8) → true
    hacerLadrillos(3, 1, 9) → false
    hacerLadrillos(3, 2, 10) → true
    */
    public boolean hacerLadrillos(int pequeno, int grande, int meta) {
        boolean resultado = ((pequeno + grande * 5) < meta) || (meta % 5 > pequeno) ? false : true;
        return resultado;
    }

    /* 
    Given 3 int values, a b c, return their sum. However, if any of the values is a teen -- in the range 13..19 inclusive -- then that value counts as 0, except 15 and 16 do not count as a teens. Write a separate helper "public int fixTeen(int n) {"that takes in an int value and returns that value fixed for the teen rule. In this way, you avoid repeating the teen code 3 times (i.e. "decomposition"). Define the helper below and at the same indent level as the main noTeenSum().

    noSumaAdolescentes(1, 2, 3) → 6
    noSumaAdolescentes(2, 13, 1) → 3
    noSumaAdolescentes(2, 1, 14) → 3
    */
    public int noSumaAdolescentes(int a, int b, int c) {
        if (a == 13 || a == 14 || a > 16 && a <= 19) {
            a = 0;
        }
        
        if (b == 13 || b == 14 || b > 16 && b <= 19) {
            b = 0;
        }
        
        if (c == 13 || c == 14 || c > 16 && c <= 19) {
            c = 0;
        }
        return a + b + c;
    }

    /* 
    Given 2 int values greater than 0, return whichever value is nearest to 21 without going over. Return 0 if they both go over.

    veintiuna(19, 21) → 21
    veintiuna(21, 19) → 21
    veintiuna(19, 22) → 19
    */
    public int veintiuna(int a, int b) {
        if (a <= 21 && b <= 21) {
            if (a > b) {
                return a;
            } else {
                return b;
            }
        } else if (a <= 21 && b > 21) {
            return a;
        } else if (b <= 21 && a > 21) {
            return b;
        } else {
            return 0;
        }
    }

    /* 
    Given 3 int values, a b c, return their sum. However, if one of the values is the same as another of the values, it does not count towards the sum.

    sumaSolitaria(1, 2, 3) → 6
    sumaSolitaria(3, 2, 3) → 2
    sumaSolitaria(3, 3, 3) → 0
    */
    public int sumaSolitaria(int a, int b, int c) {
        if (a == b && b == c) {
            return 0;
        } else if (a == b) {
            return c;
        } else if (b == c) {
            return a;
        } else if (a == c) {
            return b;
        } else {
            return a + b + c;
        }
    }

    /* 
    For this problem, we'll round an int value up to the next multiple of 10 if its rightmost digit is 5 or more, so 15 rounds up to 20. Alternately, round down to the previous multiple of 10 if its rightmost digit is less than 5, so 12 rounds down to 10. Given 3 ints, a b c, return the sum of their rounded values. To avoid code repetition, write a separate helper "public int round10(int num) {" and call it 3 times. Write the helper entirely below and at the same indent level as roundSum().

    redondearSuma(16, 17, 18) → 60
    redondearSuma(12, 13, 14) → 30
    redondearSuma(6, 4, 4) → 10
    */
    public int redondearSuma(int a, int b, int c) {
        int redondearA = redondear10(a);
        int redondearB = redondear10(b);
        int redondearC = redondear10(c);
        
        return redondearA + redondearB + redondearC;
    }
      
    public int redondear10(int num) {
        String cadena = "" + num;
        int numero = 0;
        
        if (cadena.length() == 1) {
            numero = Integer.parseInt(""+cadena.charAt(0));
        } else {
            numero = Integer.parseInt(""+cadena.charAt(cadena.length()-1));
        }
        
        if (numero == 4) {
            return num - 4;
        }
        
        if (numero == 3) {
            return num - 3;
        }
        
        if (numero == 2) {
            return num - 2;
        }
        
        if (numero == 1) {
            return num - 1;
        }
        
        if (numero == 5) {
            return num + 5;
        }
        if (numero == 6) {
            return num + 4;
        }
        if (numero == 7) {
            return num + 3;
        }
        if (numero == 8) {
            return num + 2;
        }
        if (numero == 9) {
            return num + 1;
        }
        return num;
    }

    /* 
    Given three ints, a b c, one of them is small, one is medium and one is large. Return true if the three values are evenly spaced, so the difference between small and medium is the same as the difference between medium and large.

    espacioUniforme(2, 4, 6) → true
    espacioUniforme(4, 6, 2) → true
    espacioUniforme(4, 6, 3) → false
    */
    public boolean espacioUniforme(int a, int b, int c) {
        if (a == b && b == c) {
            return true;
        }
        
        if (a == b || b == c) {
            return false;
        }
        
        if (Math.abs(a - b) == Math.abs(a - c)) {
            return true;
        }
        
        if (Math.abs(b - a) == Math.abs(b - c)) {
            return true;
        }
        
        if (Math.abs(c - a) == Math.abs(c - b)) {
            return true;
        } else {
            return false;
        }
    }
    
    /* 
    Given 3 int values, a b c, return their sum. However, if one of the values is 13 then it does not count towards the sum and values to its right do not count. So for example, if b is 13, then both b and c do not count.

    afortunadaSuma(1, 2, 3) → 6
    afortunadaSuma(1, 2, 13) → 3
    afortunadaSuma(1, 13, 3) → 1
    */
    public int afortunadaSuma(int a, int b, int c) {
        int suma = a + b + c;

        if (a == 13) {
            return 0;
        } else if (b == 13) {
            return a;
        } else if (c == 13) {
            return a + b;
        } else {
            return suma;
        }
    }

    /* 
    Given three ints, a b c, return true if one of b or c is "close" (differing from a by at most 1), while the other is "far", differing from both other values by 2 or more. Note: Math.abs(num) computes the absolute value of a number.

    cercaLejos(1, 2, 10) → verdadero
    cercaLejos(1, 2, 3) → falso
    cercaLejos(4, 1, 3) → verdadero
    */
    public boolean cercaLejos(int a, int b, int c) {
        if (Math.abs(a - b) <= 1) {
            if (Math.abs(a - c) >= 2 && Math.abs(b - c) >= 2) {
                return true;
            }
        }
        
        if (Math.abs(a - c) <= 1) {
            if (Math.abs(a - b) >= 2 && Math.abs(b - c) >= 2) {
                return true;
            }
        }
        return false;
    }

    /* 
    We want make a package of goal kilos of chocolate. We have small bars (1 kilo each) and big bars (5 kilos each). Return the number of small bars to use, assuming we always use big bars before small bars. Return -1 if it can't be done.

    hacerChocolates(4, 1, 9) → 4
    hacerChocolates(4, 1, 10) → -1
    hacerChocolates(4, 1, 7) → 2
    */
    public int hacerChocolates(int pequena, int grande, int meta) {
        int barrasGrandes = 0;

        if (grande < meta / 5) {
            barrasGrandes = grande;
        } else {
            barrasGrandes = meta/5;
        }
        int resto = meta - (barrasGrandes * 5);
        if (resto <= pequena) return resto;
        return -1;
    }
}