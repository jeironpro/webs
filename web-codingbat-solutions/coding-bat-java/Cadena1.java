/* Problemas básicos de cadenas: sin bucles. Use + para combinar cadenas, str.length() es la cantidad de caracteres en una cadena, str.substring(i, j) extrae la subcadena comenzando en el índice i y continuando hasta el índice j, pero sin incluirlo.
*/

public class Cadena1 {
    /* 
    Given a string name, e.g. "Bob", return a greeting of the form "Hello Bob!".

    holaNombre("Bob") → "Hello Bob!"
    holaNombre("Alice") → "Hello Alice!"
    holaNombre("X") → "Hello X!"
    */
    
    public String HolaNombre(String nombre) {
        return "Hola " + nombre + "!";
    }

    /* 
    Given an "out" string length 4, such as "<<>>", and a word, return a new string where the word is in the middle of the out string, e.g. "<<word>>". Note: use str.substring(i, j) to extract the String starting at index i and going up to but not including index j.

    hacerCadenaSalida("<<>>", "Yay") → "<<Yay>>"
    hacerCadenaSalida("<<>>", "WooHoo") → "<<WooHoo>>"
    hacerCadenaSalida("[[]]", "word") → "[[word]]"
    */

    public String hacerCadenaSalida(String salida, String palabra) {
        return salida.substring(0, 2) + palabra + salida.substring(2, salida.length());
    }

    /* 
    Given a string of even length, return the first half. So the string "WooHoo" yields "Woo".

    primeraMitad("WooHoo") → "Woo"
    primeraMitad("HelloThere") → "Hello"
    primeraMitad("abcdef") → "abc"
    */

    public String primeraMitad(String cadena) {
        return cadena.substring(0, cadena.length()/2);
    }

    /* 
    Given 2 strings, return their concatenation, except omit the first char of each. The strings will be at least length 1.

    sinPrimerCaracter("Hello", "There") → "ellohere"
    sinPrimerCaracter("java", "code") → "avaode"
    sinPrimerCaracter("shotl", "java") → "hotlava"
    */

    public String sinPrimerCaracter(String a, String b) {
        return a.substring(1) + b.substring(1);
    }

    /* 
    Given a string, return a string length 1 from its front, unless front is false, in which case return a string length 1 from its back. The string will be non-empty.

    ultimoCaracter("Hello", true) → "H"
    ultimoCaracter("Hello", false) → "o"
    ultimoCaracter("oh", true) → "o"
    */

    public String ultimoCaracter(String cadena, boolean frente) {
        if (frente) {
            return cadena.substring(0, 1);
        } else {
            return cadena.substring(cadena.length()-1);
        }
    }

    /* 
    Given a string, return true if it ends in "ly".

    finalLy("oddly") → true
    finalLy("y") → false
    finalLy("oddy") → false
    */

    public boolean finalLy(String cadena) {
        if (cadena.length() >= 2) {
            String ly = cadena.substring(cadena.length()-2);

            if (ly.equals("ly")) return true;
        }
        return false;
    }

    /* 
    Given a string of odd length, return the string length 3 from its middle, so "Candy" yields "and". The string length will be at least 3.

    mitadTres("Candy") → "and"
    mitadTres("and") → "and"
    mitadTres("solving") → "lvi"
    */

    public String mitadTres(String cadena) {
        int mitad = cadena.length()/2;
        
        return cadena.substring(mitad - 1, mitad) + cadena.substring(mitad, mitad + 2);
    }

    /* 
    Given 2 strings, a and b, return a new string made of the first char of a and the last char of b, so "yo" and "java" yields "ya". If either string is length 0, use '@' for its missing char.

    ultimosCaracteres("last", "chars") → "ls"
    ultimosCaracteres("yo", "java") → "ya"
    ultimosCaracteres("hi", "") → "h@"
    */

    public String ultimosCaracteres(String a, String b) {
        if (a.isEmpty()) {
            a = "@";
        }

        if (b.isEmpty()) {
            b = "@";
        }

        return a.substring(0, 1) + b.substring(b.length()-1);
    }

    /* 
    Given a string, if the string begins with "red" or "blue" return that color string, otherwise return the empty string.

    color("redxx") → "red"
    color("xxred") → ""
    color("blueTimes") → "blue"
    */

    public String color(String cadena) {
        if (cadena.startsWith("red")) return "red";
        if (cadena.startsWith("blue")) return "blue";
        return "";
    }

    /* 
    Given a string, return a new string made of 3 copies of the first 2 chars of the original string. The string may be any length. If there are fewer than 2 chars, use whatever is there.

    frente3("Hello") → "HeHeHe"
    frente3("ab") → "ababab"
    frente3("H") → "HHH"
    */

    public String frente3(String cadena) {
        if (cadena.length() >= 2) {
            String primerosDos = cadena.substring(0, 2);

            return primerosDos + primerosDos + primerosDos;
        }
        return cadena + cadena + cadena;
    }

    /* 
    Given a string and a second "word" string, we'll say that the word matches the string if it appears at the front of the string, except its first char does not need to match exactly. On a match, return the front of the string, or otherwise return the empty string. So, so with the string "hippo" the word "hi" returns "hi" and "xip" returns "hip". The word will be at least length 1.

    principioPalabra("hippo", "hi") → "hi"
    principioPalabra("hippo", "xip") → "hip"
    principioPalabra("hippo", "i") → "h"
    */
    
    public String principioPalabra(String cadena, String palabra) {
        if (cadena.length() >= palabra.length()) {
            String principioCadena = cadena.substring(1, palabra.length());

            String principioPalabra = palabra.substring(1, palabra.length());
            if (principioCadena.equals(principioPalabra)) {
                return principioCadena;
            } else {
                return "";
            }
        } else if (cadena.length() < palabra.length()) {
            return "";
        }
        return cadena;
    }

    /* 
    Given two strings, a and b, return the result of putting them together in the order abba, e.g. "Hi" and "Bye" returns "HiByeByeHi".

    crearABBA("Hi", "Bye") → "HiByeByeHi"
    crearABBA("Yo", "Alice") → "YoAliceAliceYo"
    crearABBA("What", "Up") → "WhatUpUpWhat"
    */

    public String crearABBA(String a, String b) {
        return a + b + b + a;
    } 

    /* 
    Given a string, return a new string made of 3 copies of the last 2 chars of the original string. The string length will be at least 2.

    final3("Hello") → "lololo"
    final3("ab") → "ababab"
    final3("Hi") → "HiHiHi"
    */

    public String final3(String cadena) {
        if (cadena.length() > 2) {
            String ultimosDos = cadena.substring(cadena.length()-2);
            return ultimosDos + ultimosDos + ultimosDos; 
        }
        return cadena + cadena + cadena;
    }

    /* 
    Given a string, return a version without the first and last char, so "Hello" yields "ell". The string length will be at least 2.

    sinPrimerUltimo("Hello") → "ell"
    sinPrimerUltimo("java") → "av"
    sinPrimerUltimo("coding") → "odin"
    */

    public String sinPrimerUltimo(String cadena) {
        return cadena.substring(1, cadena.length()-1);
    }

    /* 
    Given a string, return a "rotated left 2" version where the first 2 chars are moved to the end. The string length will be at least 2.

    cambia2("Hello") → "lloHe"
    cambia2("java") → "vaja"
    cambia2("Hi") → "Hi"
    */

    public String cambia2(String cadena) {
        if (cadena.length() >= 2) {
            return cadena.substring(2, cadena.length()) + cadena.substring(0, 2);
        }
        return cadena;
    }

    /* 
    Given a string, return a version without both the first and last char of the string. The string may be any length, including 0.

    sinPrimerUltimo2("Hello") → "ell"
    sinPrimerUltimo2("abc") → "b"
    sinPrimerUltimo2("ab") → ""
    */

    public String sinPrimerUltimo2(String cadena) {
        if (cadena.length() <= 1) return "";

        return cadena.substring(1, cadena.length()-1);
    }

    /* 
    Given a string and an int n, return a string made of the first and last n chars from the string. The string length will be at least n.

    nVeces("Hello", 2) → "Helo"
    nVeces("Chocolate", 3) → "Choate"
    nVeces("Chocolate", 1) → "Ce"
    */

    public String nVeces(String cadena, int n) {
        String primeraN = cadena.substring(0, n);
        String segundaN = cadena.substring(cadena.length()-n, cadena.length());

        return primeraN + segundaN;
    }

    /* 
    Given a string, return true if "bad" appears starting at index 0 or 1 in the string, such as with "badxxx" or "xbadxx" but not "xxbadxx". The string may be any length, including 0. Note: use .equals() to compare 2 strings.

    estaMal("badxx") → true
    estaMal("xbadxx") → true
    estaMal("xxbadxx") → false
    */

    public boolean estaMal(String cadena) {
        if (cadena.length() >= 3) {
            String bad0 = cadena.substring(0, 3);
            
            if (bad0.equals("bad")) {
                return true;
            }

            if (cadena.length() >= 4) {
                String bad1 = cadena.substring(1, 4);
    
                if (bad1.equals("bad")) {
                    return true;
                }
            }
        }
        return false;
    }

    /* 
    Given two strings, append them together (known as "concatenation") and return the result. However, if the concatenation creates a double-char, then omit one of the chars, so "abc" and "cat" yields "abcat".

    concatenar("abc", "cat") → "abcat"
    concatenar("dog", "cat") → "dogcat"
    concatenar("abc", "") → "abc"
    */

    public String concatenar(String a, String b) {
        if (!a.isEmpty() && !b.isEmpty()) { 
            String ultimoCaracterA = a.substring(a.length()-1);
            String primerCaracterB = b.substring(0, 1);

            if (ultimoCaracterA.equals(primerCaracterB)) {
                return a.substring(0, a.length()-1) + b;
            }
        }
        return a + b;
    }

    /*
    Given a string, return true if the first 2 chars in the string also appear at the end of the string, such as with "edited".

    frenteFinal("edited") → true
    frenteFinal("edit") → false
    frenteFinal("ed") → true
    */

    public boolean frenteFinal(String cadena) {
        if (cadena.length() >= 2) {
            String primerosDos = cadena.substring(0, 2);
            String ultimosDos = cadena.substring(cadena.length()-2);

            if (primerosDos.equals(ultimosDos)) {
                return true;
            }
        }
        return false;
    }

    /* 
    Given a string, if a length 2 substring appears at both its beginning and end, return a string without the substring at the beginning, so "HelloHe" yields "lloHe". The substring may overlap with itself, so "Hi" yields "". Otherwise, return the original string unchanged.

    sinPrimero2("HelloHe") → "lloHe"
    sinPrimero2("HelloHi") → "HelloHi"
    sinPrimero2("Hi") → ""
    */

    public String sinPrimero2(String cadena) {
        if (cadena.length() == 1) {
            return cadena;
        } else if (cadena.length() > 2) {
            String primerosDos = cadena.substring(0, 2);
            String ultimosDos = cadena.substring(cadena.length()-2, cadena.length());

            if (primerosDos.equals(ultimosDos)) {
                return cadena.substring(2, cadena.length());
            } else {
                return cadena;
            }
        }
        return "";
    }

    /*
    Given a string, if the first or last chars are 'x', return the string without those 'x' chars, and otherwise return the string unchanged.

    cadenaSinX("xHix") → "Hi"
    cadenaSinX("xHi") → "Hi"
    cadenaSinX("Hxix") → "Hxi"
    */

    public String cadenaSinX(String cadena) {
        if (cadena.length() >= 2) {
            if (cadena.startsWith("x") && !cadena.endsWith("x")) {
                return cadena.substring(1);
            } else if (!cadena.startsWith("x") && cadena.endsWith("x")) { 
                return cadena.substring(0, cadena.length()-1);
            } else if (cadena.startsWith("x") && cadena.endsWith("x")) {
                return cadena.substring(1, cadena.length()-1);
            } else {
                return cadena;
            }
        }
        return "";
    }

    /* 
    The web is built with HTML strings like "<i>Yay</i>" which draws Yay as italic text. In this example, the "i" tag makes <i> and </i> which surround the word "Yay". Given tag and word strings, create the HTML string with tags around the word, e.g. "<i>Yay</i>".

    creaEtiquetas("i", "Yay") → "<i>Yay</i>"
    creaEtiquetas("i", "Hello") → "<i>Hello</i>"
    creaEtiquetas("cite", "Yay") → "<cite>Yay</cite>"
    */

    public String creaEtiquetas(String etiqueta, String palabra) {
        return "<" + etiqueta + ">" + palabra + "</" + etiqueta + ">";
    }

    /* 
    Given a string, return the string made of its first two chars, so the String "Hello" yields "He". If the string is shorter than length 2, return whatever there is, so "X" yields "X", and the empty string "" yields the empty string "". Note that str.length() returns the length of a string.

    primerosDos("Hello") → "He"
    primerosDos("abcdefg") → "ab"
    primerosDos("ab") → "ab"
    */

    public String firstTwo(String str) {
        return (str.length() > 1) ? str.substring(0, 2) : str;
    }

    /*
    Given 2 strings, a and b, return a string of the form short+long+short, with the shorter string on the outside and the longer string on the inside. The strings will not be the same length, but they may be empty (length 0).

    comboCadena("Hello", "hi") → "hiHellohi"
    comboCadena("hi", "Hello") → "hiHellohi"
    comboCadena("aaa", "b") → "baaab"
    */

    public String comboCadena(String a, String b) {
        if (a.length() > b.length()) {
            return b + a + b;
        } else {
            return a + b + a;
        }
    }

    /* 
    Given a string, return a "rotated right 2" version where the last 2 chars are moved to the start. The string length will be at least 2.

    rotar2("Hello") → "loHel"
    rotar2("java") → "vaja"
    rotar2("Hi") → "Hi"
    */

    public String rotar2(String cadena) {
        if (cadena.length() >= 2) {
            String ultimosDos = cadena.substring(cadena.length()-2);
            String resto = cadena.substring(0, cadena.length()-2);
          return ultimosDos + resto;
        }
        return cadena;
    }

    /* 
    Given a string of even length, return a string made of the middle two chars, so the string "string" yields "ri". The string length will be at least 2.

    dosMedio("string") → "ri"
    dosMedio("code") → "od"
    dosMedio("Practice") → "ct"
    */

    public String dosMedio(String str) {
        int mitad = str.length()/2;
        
        return str.substring(mitad - 1, mitad) + str.substring(mitad, mitad + 1);
    }

    /* 
    Given a string and an index, return a string length 2 starting at the given index. If the index is too big or too small to define a string length 2, use the first 2 chars. The string length will be at least 2.

    dosCaracteres("java", 0) → "ja"
    dosCaracteres("java", 2) → "va"
    dosCaracteres("java", 3) → "ja"
    */

    public String dosCaracteres(String cadena, int indice) {
        if (indice < 0 || indice == 0 || ((cadena.length() - indice) < 2)) {
          return cadena.substring(0, 2);
        } else {
          return cadena.substring(indice, indice + 2);
        }
    }

    /* 
    Given a string, return a string length 2 made of its first 2 chars. If the string length is less than 2, use '@' for the missing chars.

    enPrimer("hello") → "he"
    enPrimer("hi") → "hi"
    enPrimer("h") → "h@"
    */

    public String enPrimer(String cadena) {
        if (cadena.isEmpty()) {
          return "@@";
        } else if (cadena.length() >= 2) {
          return cadena.substring(0, 2);
        } else {
          return cadena + "@";
        }
    }

    /* 
    Given a string of any length, return a new string where the last 2 chars, if present, are swapped, so "coding" yields "codign".

    cambiaUltimosDos("coding") → "codign"
    cambiaUltimosDos("cat") → "cta"
    cambiaUltimosDos("ab") → "ba"
    */

    public String cambiaUltimosDos(String cadena) {
        if (cadena.length() >= 2) {
            char ultimo = cadena.charAt(cadena.length()-1);
            char penultimo = cadena.charAt(cadena.length()-2);
            String resto = cadena.substring(0, cadena.length()-2);

            return resto + ultimo + penultimo;
        }
        return cadena;
    }

    /* 
    Given two strings, append them together (known as "concatenation") and return the result. However, if the strings are different lengths, omit chars from the longer string so it is the same length as the shorter string. So "Hello" and "Hi" yield "loHi". The strings may be any length.

    minimaConcatenacion("Hello", "Hi") → "loHi"
    minimaConcatenacion("Hello", "java") → "ellojava"
    minimaConcatenacion("java", "Hello") → "javaello"
    */

    public String minimaConcatenacion(String a, String b) {
        if (a.length() > b.length()) {
            int diferencia = a.length() - b.length();
            String igualar = a.substring(diferencia, a.length()); 
            return igualar + b;
        } else if (b.length() > a.length()) {
            int diferencia = b.length() - a.length();
            String igualar = b.substring(diferencia, b.length());
            return a + igualar;
        } 
        return a + b;
    }

    /* 
    Given a string, return a version without the first 2 chars. Except keep the first char if it is 'a' and keep the second char if it is 'b'. The string may be any length. Harder than it looks.

    sinFrente("Hello") → "llo"
    sinFrente("java") → "va"
    sinFrente("away") → "aay"
    */

    public String sinFrente(String cadena) {    
        String resultado = "";
        
        if (cadena.charAt(0) == 'a') {
            resultado += cadena.charAt(0);
        }
        if (cadena.charAt(1) == 'b') {
            resultado += cadena.charAt(1);
        }
        resultado += cadena.substring(2, cadena.length());
        return resultado;
    }

    /* 
    Given a string, if one or both of the first 2 chars is 'x', return the string without those 'x' chars, and otherwise return the string unchanged. This is a little harder than it looks.

    sinX2("xHi") → "Hi"
    sinX2("Hxi") → "Hi"
    sinX2("Hi") → "Hi"
    */

    public String sinX2(String cadena) {

        if (cadena.length() <= 1) return "";

        String xCero = cadena.substring(0, 1);
        String xUno = cadena.substring(1, 2);
        
        if (xCero.equals("x") && xUno.equals("x")) {
            return cadena.substring(2);
        } else if (xCero.equals("x")) {
            return cadena.substring(1);
        } else if (xUno.equals("x")) {
            return cadena.substring(0, 1) + cadena.substring(2);
        }
        return cadena;
    }
}
