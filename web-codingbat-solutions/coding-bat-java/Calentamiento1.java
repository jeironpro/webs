/* 
 * Problemas de calentamiento sencillos
 */

public class Calentamiento1 {
    /*
    The parameter weekday is true if it is a weekday, and the parameter vacation is true if we are on vacation. We sleep in if it is not a weekday or we're on vacation. Return true if we sleep in.
    
    dormido(false, false) → true
    dormido(true, false) → false
    dormido(false, true) → true
    */

    public boolean dormido(boolean diaSemana, boolean vacaciones) {
        if (!diaSemana && !vacaciones) {
            return true;
        } else if (diaSemana && !vacaciones) {
            return false;
        } else if (!diaSemana && vacaciones) {
            return true;
        } else {
            return true;
        }
    }

    /*
    Given an int n, return the absolute difference between n and 21, except return double the absolute difference if n is over 21.

    diferencia21(19) → 2
    diferencia21(10) → 11
    diferencia21(21) → 0
    */

    public int diferencia21(int n) {
        if (n < 21) {
            return 21 - n;
        } else {
            return (n - 21)*2;
        }
    }

    /*
    Given an int n, return true if it is within 10 of 100 or 200. Note: Math.abs(num) computes the absolute value of a number.

    cercaCien(93) → true
    cercaCien(90) → true
    cercaCien(89) → false 
    */

    public boolean cercaCien(int n) {
        if (Math.abs(100 - n) <= 10 || Math.abs(200 - n) <= 10) {
            return true;
        }
        return false;
    }

    /*
    Given a non-empty string and an int n, return a new string where the char at index n has been removed. The value of n will be a valid index of a char in the original string (i.e. n will be in the range 0..str.length()-1 inclusive).

    eliminarCaracter("kitten", 1) → "ktten"
    eliminarCaracter("kitten", 0) → "itten"
    eliminarCaracter("kitten", 4) → "kittn"
    */

    public String eliminarCaracter(String cadena, int n) {
        String resultado = "";

        if (n >= 0 && n < cadena.length()) {
            for (int i = 0; i < cadena.length(); i++) {
                char c = cadena.charAt(i);
            
                if (i == n) {
                    continue;
                }
                resultado += c;
            }
            return resultado;
        }
        return cadena;
    }

    /*
    Given a string, take the last char and return a new string with the last char added at the front and back, so "cat" yields "tcatt". The original string will be length 1 or more.

    alrededor("cat") → "tcatt"
    alrededor("Hello") → "oHelloo"
    alrededor("a") → "aaa"
    */

    public String alrededor(String cadena) {
        String ultimoCaracter = cadena.substring(cadena.length() -1);

        String resultado = ultimoCaracter + cadena + ultimoCaracter;

        return resultado;
    }

    /* 
    Given a string, return true if the string starts with "hi" and false otherwise.

    comienzaHi("hi there") → true
    comienzaHi("hi") → true
    comienzaHi("hello hi") → false
    */

    public boolean comienzaHi(String cadena) {
        if (cadena.startsWith("hi")) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    We'll say that a number is "teen" if it is in the range 13..19 inclusive. Given 3 int values, return true if 1 or more of them are teen.

    adolescente(13, 20, 10) → true
    adolescente(20, 19, 10) → true
    adolescente(20, 10, 13) → true
    */

    public boolean adolescente(int a, int b, int c) {
        if (a >= 13 && a <= 19) {
            return true;
        }
        if (b >= 13 && b <= 19) {
            return true;
        }
        if (c >= 13 && c <= 19) {
            return true;
        }
        return false;
    }

    /* 
    Return true if the given string begins with "mix", except the 'm' can be anything, so "pix", "9ix" .. all count.

    comienzaMix("mix snacks") → true
    comienzaMix("pix snacks") → true
    comienzaMix("piz snacks") → false
    */

    public boolean comienzaMix(String cadena) {
        if (!cadena.isEmpty()) {
            cadena = cadena.substring(1);

            if (cadena.startsWith("ix")) {
                return true;
            }
        }
        return false;
    }

    /*
    Given 2 int values, return whichever value is nearest to the value 10, or return 0 in the event of a tie. Note that Math.abs(n) returns the absolute value of a number.

    cerca10(8, 13) → 8
    cerca10(13, 8) → 8
    cerca10(13, 7) → 0
    */

    public int close10(int a, int b) {
        int primero = Math.abs(10 - a);
        int segundo = Math.abs(b - 10);
        
        if (primero < segundo) {
            return a;
        } else if (primero > segundo) {
            return b;
        } else {
            return 0;
        }
    }

    /* 
    Return true if the given string contains between 1 and 3 'e' chars.

    contieneE("Hello") → true
    contieneE("Heelle") → true
    contieneE("Heelele") → false
    */

    public boolean contieneE(String cadena) {
        int contador = 0;
        
        for (int i = 0; i < cadena.length(); i++) {
          char c = cadena.charAt(i);
          
            if (c == 'e') {
                contador++;
            }
        }

        if (contador > 0 && contador <= 3) {
            return true;
        }
        return false;
    }

    /* 
    Given a non-empty string and an int N, return the string made starting with char 0, and then every Nth char of the string. So if N is 3, use char 0, 3, 6, ... and so on. N is 1 or more.

    caracterN("Miracle", 2) → "Mrce"
    caracterN("abcdefg", 2) → "aceg"
    caracterN("abcdefg", 3) → "adg"
    */

    public String caracterN(String str, int n) {
        String resultado = "";
        int indice = 0;
        
        while (indice < str.length()) {
            resultado += str.charAt(indice);
            indice = indice + n;
        }
        return resultado;
    }

    /* 
    We have two monkeys, a and b, and the parameters aSmile and bSmile indicate if each is smiling. We are in trouble if they are both smiling or if neither of them is smiling. Return true if we are in trouble.

    monoProblema(true, true) → true
    monoProblema(false, false) → true
    monoProblema(true, false) → false
    */

    public boolean monoProblema(boolean aSonrie, boolean bSonrie) {
        if (aSonrie ^ bSonrie) {
            return false;
        } else {
            return true;
        }
    }

    /* 
    We have a loud talking parrot. The "hour" parameter is the current hour time in the range 0..23. We are in trouble if the parrot is talking and the hour is before 7 or after 20. Return true if we are in trouble.

    loroProblema(true, 6) → true
    loroProblema(true, 7) → false
    loroProblema(false, 6) → false
    */

    public boolean loroProblema(boolean hablando, int hora) {
        if (hablando && (hora < 7 || hora > 20)) {
            return true;
        }
        return false;
    }

    /* 
    Given 2 int values, return true if one is negative and one is positive. Except if the parameter "negative" is true, then return true only if both are negative.

    posNeg(1, -1, false) → true
    posNeg(-1, 1, false) → true
    posNeg(-4, -5, true) → true
    */

    public boolean posNeg(int a, int b, boolean negativo) {
        if (!negativo && (a < 0 ^ b < 0)) {
            return true;
        }
        
        if (negativo && (a < 0 && b < 0)) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given a string, return a new string where the first and last chars have been exchanged.

    cambiaPrimerUltimo("code") → "eodc"
    cambiaPrimerUltimo("a") → "a"
    cambiaPrimerUltimo("ab") → "ba"
    */

    public String cambiaPrimerUltimo(String cadena) {
        String resultado = "";

        if (!cadena.isEmpty()) {
            if (cadena.length() > 1) {
                resultado += cadena.charAt(cadena.length()-1);
                resultado += cadena.substring(1, cadena.length()-1);
                resultado += cadena.charAt(0);
            } else {
                return cadena;
            }
        }
        return resultado;
    }

    /*
    Return true if the given non-negative number is a multiple of 3 or a multiple of 5. Use the % "mod" operator -- see Introduction to Mod

    multiplo35(3) → true
    multiplo35(10) → true
    multiplo35(8) → false
    */

    public boolean or35(int n) {
        if (n % 3 == 0 || n % 5 == 0) {
            return true;
        }
        return false;
    }

    /* 
    Given two temperatures, return true if one is less than 0 and the other is greater than 100.

    frioCaliente(120, -1) → true
    frioCaliente(-1, 120) → true
    frioCaliente(2, 120) → false
    */

    public boolean frioCaliente(int temp1, int temp2) {
        if ((temp1 < 0 || temp2 < 0) && (temp1 > 100 || temp2 > 100)) {
            return true;
        } else {
            return false;
        }
    }
    
    /* 
    We'll say that a number is "teen" if it is in the range 13..19 inclusive. Given 2 int values, return true if one or the other is teen, but not both.

    AdolescenteSolitario(13, 99) → true
    AdolescenteSolitario(21, 19) → true
    AdolescenteSolitario(13, 13) → false
    */

    public boolean AdolescenteSolitario(int a, int b) {
        boolean aAdolescente = false;
        boolean bAdolescente = false;
        
        if (a >= 13 && a <= 19) {
            aAdolescente = true;
        }
        if (b >= 13 && b <= 19) {
            bAdolescente = true;
        }
        
        if ((aAdolescente && !bAdolescente) || (!aAdolescente && bAdolescente)) {
            return true;
        }
        return false;
    }

    /*
    Given a string, return a string made of the first 2 chars (if present), however include first char only if it is 'o' and include the second only if it is 'z', so "ozymandias" yields "oz".

    ComienzaOz("ozymandias") → "oz"
    ComienzaOz("bzoo") → "z"
    ComienzaOz("oxx") → "o"
    */

    public String ComienzaOz(String cadena) {
        String resultado = "";
        
        if (cadena.length() > 1) {
            if (cadena.charAt(0) == 'o') {
                resultado += cadena.charAt(0);
            }
            if (cadena.charAt(1) == 'z') {
                resultado += cadena.charAt(1);
            }
            return resultado;  
        }
        return cadena;
    }

    /* 
    Given 2 int values, return true if they are both in the range 30..40 inclusive, or they are both in the range 40..50 inclusive.

    entre3050(30, 31) → true
    entre3050(30, 41) → false
    entre3050(40, 50) → true
    */

    public boolean entre3050(int a, int b) {
        if ((a >= 30 && a <= 40) && (b >= 30 && b <= 40)) {
            return true;
        }

        if ((a >= 40 && a <= 50) && (b >= 40 && b <= 50)) {
            return true;
        }
        return false;
    }

    /* 
    Given two non-negative int values, return true if they have the same last digit, such as with 27 and 57. Note that the % "mod" operator computes remainders, so 17 % 10 is 7.

    ultimoDigito(7, 17) → true
    ultimoDigito(6, 17) → false
    ultimoDigito(3, 113) → true
    */

    public boolean ultimoDigito(int a, int b) {
        String aDigito = Integer.toString(a);
        String bDigito = Integer.toString(b);

        char primero = aDigito.charAt(Math.abs(aDigito.length()-1));
        char ultimo = bDigito.charAt(Math.abs(bDigito.length()-1));
        
        if (primero == ultimo) {
            return true;
        }
        return false;
    }

    /* 
    Given two int values, return their sum. Unless the two values are the same, then return double their sum.

    sumaDoble(1, 2) → 3
    sumaDoble(3, 2) → 5
    sumaDoble(2, 2) → 8
    */

    public int sumaDoble(int a, int b) {
        if (a != b) {
            return a + b;
        } else {
            return (a + b) * 2;
        }
    }

    /* 
    Given 2 ints, a and b, return true if one if them is 10 or if their sum is 10.

    es10(9, 10) → true
    es10(9, 9) → false
    es10(1, 9) → true
    */

    public boolean es10(int a, int b) {
        if ((a == 10 || b == 10) || a + b == 10) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given a string, return a new string where "not " has been added to the front. However, if the string already begins with "not", return the string unchanged. Note: use .equals() to compare 2 strings.

    comienzaNot("candy") → "not candy"
    comienzaNot("x") → "not x"
    comienzaNot("not bad") → "not bad"
    */

    public String notString(String cadena) {
        if (cadena.startsWith("not")) {
            return cadena;
        } else {
            String not = "not";

            return not + " " + cadena;
        }
    }

    /* 
    Given a string, we'll say that the front is the first 3 chars of the string. If the string length is less than 3, the front is whatever is there. Return a new string which is 3 copies of the front.

    frente3("Java") → "JavJavJav"
    frente3("Chocolate") → "ChoChoCho"
    frente3("abc") → "abcabcabc"
    */

    public String front3(String cadena) {
        String resultado = "";

        if (cadena.length() >= 3) {
            resultado = cadena.substring(0, 3);
        } else {
            resultado = cadena;
        }
        return resultado + resultado + resultado;
    }

    /* 
    Given a string, take the first 2 chars and return the string with the 2 chars added at both the front and back, so "kitten" yields"kikittenki". If the string length is less than 2, use whatever chars are there.

    dosPriFi("kitten") → "kikittenki"
    dosPriFi("Ha") → "HaHaHa"
    dosPriFi("abc") → "ababcab"
    */

    public String front22(String cadena) {
        String dosPrimeros;

        if (cadena.length() >= 2) {
            dosPrimeros = cadena.substring(0, 2);
        } else {
            dosPrimeros = cadena;
        }
        return dosPrimeros + cadena + dosPrimeros;
    }

    /* 
    Given 2 int values, return true if either of them is in the range 10..20 inclusive.

    entre1020(12, 99) → true
    entre1020(21, 12) → true
    entre1020(8, 99) → false
    */

    public boolean entre1020(int a, int b) {
        if (a >= 10 && a <= 20) {
            return true;
        }

        if (b >= 10 && b <= 20) {
            return true;
        }
        return false;
    }

    /* 
    Given a string, if the string "del" appears starting at index 1, return a string where that "del" has been deleted. Otherwise, return the string unchanged.

    eliminaDel("adelbc") → "abc"
    eliminaDel("adelHello") → "aHello"
    eliminaDel("adedbc") → "adedbc"
    */

    public String eliminaDel(String cadena) {
        if (cadena.length() >= 4) {
            String del = cadena.substring(1, 4);
          
            if (del.equals("del")) {
                String resultado = cadena.substring(0, 1) + cadena.substring(del.length() + 1, cadena.length());
                return resultado;
            }
        }
        return cadena;
    }

    /* 
    Given three int values, a b c, return the largest.

    enteroMayor(1, 2, 3) → 3
    enteroMayor(1, 3, 2) → 3
    enteroMayor(3, 2, 1) → 3
    */

    public int enteroMayor(int a, int b, int c) {
        if (a <= b && b <= c) {
            return c;
        } else if (a <= c && c <= b) {
            return b;
        } else if (b <= a && a <= c) {
            return c;
        } else if (b <= c && c <= a) {
            return a;
        } else if (c <= a && a <= b) {
            return b;
        } else {
            return a;
        }
    }

    /*
    Given 2 positive int values, return the larger value that is in the range 10..20 inclusive, or return 0 if neither is in that range.

    mayor1020(11, 19) → 19
    mayor1020(19, 11) → 19
    mayor1020(11, 9) → 11
    */

    public int max1020(int a, int b) {
        if (a < b) {
            int tmp = a;
            a = b;
            b = tmp;
        }

        if (a >= 10 && a <= 20) {
            return a;
        }

        if (b >= 10 && b <= 20) {
            return b;
        }

        return 0;
    }

    /* 
    Given a string, return a new string where the last 3 chars are now in upper case. If the string has less than 3 chars, uppercase whatever is there. Note that str.toUpperCase() returns the uppercase version of a string.

    finalMayusculas("Hello") → "HeLLO"
    finalMayusculas("hi there") → "hi thERE"
    finalMayusculas("hi") → "HI"
    */

    public String finalMayusculas(String cadena) {
        if (cadena.length() >= 3) {
            String resto = cadena.substring(0, cadena.length()-3);
            String ultimoTres = cadena.substring(cadena.length()-3);

            return resto + ultimoTres.toUpperCase();
        } else {
            return cadena.toUpperCase();
        }
    }
}