/* 
 * Problemas básicos de logica booleana: if else && || !. 
 */

public class Logico1 {
    /* 
    When squirrels get together for a party, they like to have cigars. A squirrel party is successful when the number of cigars is between 40 and 60, inclusive. Unless it is the weekend, in which case there is no upper bound on the number of cigars. Return true if the party with the given values is successful, or false otherwise.

    FistaPuros(30, false) → false
    FistaPuros(50, false) → true
    FistaPuros(70, true) → true
    */

    public boolean FistaPuros(int puros, boolean finSemana) {
        if (finSemana) {
            if (puros >= 40) {
                return true;
            }
            return false;
        } else {
            if (puros >= 40 && puros <= 60) {
                return true;
            }
            return false;
        }
    }

    /* 
    You are driving a little too fast, and a police officer stops you. Write code to compute the result, encoded as an int value: 0=no ticket, 1=small ticket, 2=big ticket. If speed is 60 or less, the result is 0. If speed is between 61 and 80 inclusive, the result is 1. If speed is 81 or more, the result is 2. Unless it is your birthday -- on that day, your speed can be 5 higher in all cases.

    detencionVelocidad(60, false) → 0
    detencionVelocidad(65, false) → 1
    detencionVelocidad(65, true) → 0
    */

    public int detencionVelocidad(int velocidad, boolean cumpleanios) {
        if (!cumpleanios) {
            if (velocidad <= 60) {
                return 0;
            } else if (velocidad >= 61 && velocidad <= 80) {
                return 1;
            } else if (velocidad >= 81) {
                return 2;
            }
        } else {
            if (velocidad <= 65) {
                return 0;
            } else if (velocidad >= 66 && velocidad <= 85) {
                return 1;
            } else if (velocidad >= 86) {
                return 2;
            }
        }
        return 0;
    }

    /* 
    The number 6 is a truly great number. Given two int values, a and b, return true if either one is 6. Or if their sum or difference is 6. Note: the function Math.abs(num) computes the absolute value of a number.

    seis(6, 4) → true
    seis(4, 5) → false
    seis(1, 5) → true
    */

    public boolean seis(int a, int b) {
        if (a == 6) {
            return true;
        }

        if (b == 6) {
            return true;
        }

        if (a + b == 6) {
            return true;
        }

        if (Math.abs(a - b) == 6) {
            return true;
        }
        return false;
    }

    /* 
    Return true if the given non-negative number is 1 or 2 more than a multiple of 20. See also: Introduction to Mod

    masMultiplo20(20) → falso
    masMultiplo20(21) → verdadero
    masMultiplo20(22) → verdadero
    */

    public boolean masMultiplo20(int n) {
        if (n % 20 == 1 || n % 20 == 2) {
            return true;
        }
        return false;
    }
    
    /* 
    Given a non-negative number "num", return true if num is within 2 of a multiple of 10. Note: (a % b) is the remainder of dividing a by b, so (7 % 5) is 2. See also: Introduction to Mod

    cercaDiez(12) → true
    cercaDiez(17) → false
    cercaDiez(19) → true
    */

    public boolean cercaDiez(int num) {
        if (num % 10 == 0) {
            return true;
        }

        if (num % 10 == 1) {
            return true;
        }

        if (num % 10 == 2) {
            return true;
        }

        if (num % 10 == 8) {
            return true;
        }

        if (num % 10 == 9) {
            return true;
        }
        return false;
    }

    /* 
    We are having a party with amounts of tea and candy. Return the int outcome of the party encoded as 0=bad, 1=good, or 2=great. A party is good (1) if both tea and candy are at least 5. However, if either tea or candy is at least double the amount of the other one, the party is great (2). However, in all cases, if either tea or candy is less than 5, the party is always bad (0).

    fiestaTeDulce(6, 8) → 1
    fiestaTeDulce(3, 8) → 0
    fiestaTeDulce(20, 6) → 2
    */

    public int fiestaTeDulce(int te, int dulce) {
        if (te < 5 || dulce < 5) {
            return 0;
        } else if (te >= dulce*2 || dulce >= te*2) {
            return 2;
        } else {
            return 1;
        }
    }

    /* 
    Given three ints, a b c, return true if it is possible to add two of the ints to get the third.

    dosComoUno(1, 2, 3) → true
    dosComoUno(3, 1, 2) → true
    dosComoUno(3, 2, 2) → false
    */

    public boolean dosComoUno(int a, int b, int c) {
        if (a + b == c) {
            return true;
        } else if (b + c == a) {
            return true;
        } else if (a + c == b) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given three ints, a b c, return true if two or more of them have the same rightmost digit. The ints are non-negative. Note: the % "mod" operator computes the remainder, e.g. 17 % 10 is 7.

    ultimoDigito(23, 19, 13) → true
    ultimoDigito(23, 19, 12) → false
    ultimoDigito(23, 19, 3) → true
    */

    public boolean ultimoDigito(int a, int b, int c) {
        String aUltimo = "" + a % 10;
        String bUltimo = "" + b % 10;
        String cUltimo = "" + c % 10;
        
        if (aUltimo.equals(bUltimo)) {
            return true;
        }

        if (aUltimo.equals(cUltimo)) {
            return true;
        }

        if (bUltimo.equals(cUltimo)) {
            return true;
        }
        return false;
    }

    /* 
    Given two int values, return whichever value is larger. However if the two values have the same remainder when divided by 5, then the return the smaller value. However, in all cases, if the two values are the same, return 0. Note: the % "mod" operator computes the remainder, e.g. 7 % 5 is 2.

    mayorResiduo5(2, 3) → 3
    mayorResiduo5(6, 2) → 6
    mayorResiduo5(3, 2) → 3
    */

    public int mayorResiduo5(int a, int b) {
        int aResiduo = a % 5;
        int bResiduo = b % 5;
        
        if (a == b) {
            return 0;
        } else if (aResiduo == bResiduo) {
            if (a < b) {
                return a;
            } else {
                return b;
            }
        } else {
            if (a > b) {
                return a;
            } else {
                return b;
            }
        }
    }

    /* 
    You have a blue lottery ticket, with ints a, b, and c on it. This makes three pairs, which we'll call ab, bc, and ac. Consider the sum of the numbers in each pair. If any pair sums to exactly 10, the result is 10. Otherwise if the ab sum is exactly 10 more than either bc or ac sums, the result is 5. Otherwise the result is 0.

    billeteAzul(9, 1, 0) → 10
    billeteAzul(9, 2, 0) → 0
    billeteAzul(6, 1, 4) → 10
    */

    public int billeteAzul(int a, int b, int c) {
        if (a + b == 10 || b + c == 10 || a + c == 10) {
            return 10;
        } else if (a + b == b + c + 10 || a + b == a + c + 10) {
            return 5;
        } else {
            return 0;
        }
    }

    /* 
    You and your date are trying to get a table at a restaurant. The parameter "you" is the stylishness of your clothes, in the range 0..10, and "date" is the stylishness of your date's clothes. The result getting the table is encoded as an int value with 0=no, 1=maybe, 2=yes. If either of you is very stylish, 8 or more, then the result is 2 (yes). With the exception that if either of you has style of 2 or less, then the result is 0 (no). Otherwise the result is 1 (maybe).

    citaModa(5, 10) → 2
    citaModa(5, 2) → 0
    citaModa(5, 5) → 1
    */

    public int citaModa(int tu, int cita) {
        if (tu >= 8 && cita > 2) {
            return 2;
        } else if (tu > 2 && cita >= 8) {
            return 2;
        } else if (tu <= 2 || cita <= 2) {
            return 0;
        } else {
            return 1;
        }
    }

    /* 
    Given 2 ints, a and b, return their sum. However, sums in the range 10..19 inclusive, are forbidden, so in that case just return 20.

    ordenarSuma(3, 4) → 7
    ordenarSuma(9, 4) → 20
    ordenarSuma(10, 11) → 21
    */

    public int sortaordenarSumaSum(int a, int b) {
        if (a + b >= 10 && a + b <= 19) {
            return 20;
        } else if (a + b > 19) {
            return a + b;
        } else {
            return a + b;
        }
    }

    /* 
    Given a number n, return true if n is in the range 1..10, inclusive. Unless outsideMode is true, in which case return true if the number is less or equal to 1, or greater or equal to 10.

    en1A10(5, false) → true
    en1A10(11, false) → false
    en1A10(11, true) → true
    */

    public boolean en1A10(int n, boolean modoFuera) {
        if (!modoFuera && n >= 1 && n <= 10) {
            return true;
        } else if (modoFuera && (n <= 1 || n >= 10)) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Return true if the given non-negative number is a multiple of 3 or 5, but not both. Use the % "mod" operator -- see Introduction to Mod

    multiplo35(3) → true
    multiplo35(10) → true
    multiplo35(15) → false
    */

    public boolean multiplo35(int n) {
        if (n % 3 == 0 ^ n % 5 == 0) {
            return true;
        }
        return false;
    }

    /* 
    Given 2 ints, a and b, return their sum. However, "teen" values in the range 13..19 inclusive, are extra lucky. So if either value is a teen, just return 19.

    sumaAdolescente(3, 4) → 7
    sumaAdolescente(10, 13) → 19
    sumaAdolescente(13, 2) → 19
    */

    public int sumaAdolescente(int a, int b) {
        if (a >= 13 && a <= 19 || b >= 13 && b <= 19) {
          return 19;
        } else {
          return a + b;
        }
    }

    /* 
    Given a string str, if the string starts with "f" return "Fizz". If the string ends with "b" return "Buzz". If both the "f" and "b" conditions are true, return "FizzBuzz". In all other cases, return the string unchanged. (See also: FizzBuzz Code)

    cadenaEfervescencia("fig") → "Fizz"
    cadenaEfervescencia("dib") → "Buzz"
    cadenaEfervescencia("fib") → "FizzBuzz"
    */

    public String cadenaEfervescencia(String str) {
        if (str.startsWith("f") && str.endsWith("b")) {
            return "FizzBuzz";
        } else if (str.startsWith("f")) {
            return "Fizz";
        } else if (str.endsWith("b")) {
            return "Buzz";
        } else {
            return str;
        }
    }

    /* 
    Given three ints, a b c, return true if b is greater than a, and c is greater than b. However, with the exception that if "bOk" is true, b does not need to be greater than a.

    enOrden(1, 2, 4, false) → true
    enOrden(1, 2, 1, false) → false
    enOrden(1, 1, 2, true) → true
    */

    public boolean enOrden(int a, int b, int c, boolean bOk) {
        if (!bOk && b > a && c > b) {
            return true;
        } else if (bOk && c > b) {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Given three ints, a b c, return true if one of them is 10 or more less than one of the others.

    menos10(1, 7, 11) → true
    menos10(1, 7, 10) → false
    menos10(11, 1, 7) → true
    */

    public boolean menos10(int a, int b, int c) {
        if (Math.abs(a-b) >= 10) {
            return true;
        }

        if (Math.abs(b-c) >= 10) {
            return true;
        }

        if (Math.abs(a-c) >= 10) {
            return true;
        }
        return false;
    }

    /* 
    You have a red lottery ticket showing ints a, b, and c, each of which is 0, 1, or 2. If they are all the value 2, the result is 10. Otherwise if they are all the same, the result is 5. Otherwise so long as both b and c are different from a, the result is 1. Otherwise the result is 0.

    billeteRojo(2, 2, 2) → 10
    billeteRojo(2, 2, 1) → 0
    billeteRojo(0, 0, 0) → 5
    */

    public int billeteRojo(int a, int b, int c) {
        if (a == 2 && b == 2 && c == 2) {
            return 10;
        } else if (a == b && a == c) {
            return 5;
        } else if (b != a && c != a) {
            return 1;
        } else {
            return 0;
        }
    }

    /* 
    Given two ints, each in the range 10..99, return true if there is a digit that appears in both numbers, such as the 2 in 12 and 23. (Note: division, e.g. n/10, gives the left digit while the % "mod" n%10 gives the right digit.)

    compartirDigito(12, 23) → true
    compartirDigito(12, 43) → false
    compartirDigito(12, 44) → false
    */

    public boolean compartirDigito(int a, int b) {
        if (a / 10 == b / 10) {
            return true;
        }
        if (a % 10 == b % 10) {
            return true;
        }
        if (b / 10 == a % 10) {
            return true;
        }
        if (a / 10 == b % 10) {
            return true;
        }
        return false;
    }

    /* 
    The squirrels in Palo Alto spend most of the day playing. In particular, they play if the temperature is between 60 and 90 (inclusive). Unless it is summer, then the upper limit is 100 instead of 90. Given an int temperature and a boolean isSummer, return true if the squirrels play and false otherwise.

    ardillasJuegan(70, false) → true
    ardillasJuegan(95, false) → false
    ardillasJuegan(95, true) → true
    */

    public boolean ardillasJuegan(int temperatura, boolean verano) {
        if (verano && (temperatura >= 60 && temperatura <= 100)) {
            return true;
        }
        if (!verano && (temperatura >= 60 && temperatura <= 90)) {
            return true;
        }
        return false;
    }

    /* 
    Given a day of the week encoded as 0=Sun, 1=Mon, 2=Tue, ...6=Sat, and a boolean indicating if we are on vacation, return a string of the form "7:00" indicating when the alarm clock should ring. Weekdays, the alarm should be "7:00" and on the weekend it should be "10:00". Unless we are on vacation -- then on weekdays it should be "10:00" and weekends it should be "off".

    despertador(1, false) → "7:00"
    despertador(5, false) → "7:00"
    despertador(0, false) → "10:00"
    */

    public String alarmClock(int dia, boolean vacaciones) {
        if (!vacaciones) {
            if (dia >= 1 && dia <= 5) {
                return "7:00";
            } else {
                return "10:00";
            }
        } else {
            if (dia >= 1 && dia <= 5) {
                return "10:00";
            } else {
                return "off";
            }
        }  
    }

    /* 
    We'll say a number is special if it is a multiple of 11 or if it is one more than a multiple of 11. Return true if the given non-negative number is special. Use the % "mod" operator -- see Introduction to Mod

    especialMultiplo11(22) → true
    especialMultiplo11(23) → true
    especialMultiplo11(24) → false
    */

    public boolean especialMultiplo11(int n) {
        if (n % 11 == 0 || n % 11 == 1) {
            return true;
        }
        return false;
    }

    /* 
    Return true if the given non-negative number is 1 or 2 less than a multiple of 20. So for example 38 and 39 return true, but 40 returns false. See also: Introduction to Mod

    unoDosmultiplo20(18) → true
    unoDosmultiplo20(19) → true
    unoDosmultiplo20(20) → false
    */

    public boolean unoDosmultiplo20(int n) {
        if ((n+1) % 20 == 0) {
          return true;
        }

        if ((n+2) % 20 == 0) {
            return true;
        }
        return false;
    }

    /* 
    Your cell phone rings. Return true if you should answer it. Normally you answer, except in the morning you only answer if it is your mom calling. In all cases, if you are asleep, you do not answer.

    suenaCelular(false, false, false) → true
    suenaCelular(false, false, true) → false
    suenaCelular(true, false, false) → false
    */

    public boolean suenaCelular(boolean manana, boolean mama, boolean durmiendo) {
        if (mama && !durmiendo) {
            return true;
        } else if (!manana && !mama && !durmiendo) {
            return true;
        } else {
            return false;
        }
    }

    /*
    Given an int n, return the string form of the number followed by "!". So the int 6 yields "6!". Except if the number is divisible by 3 use "Fizz" instead of the number, and if the number is divisible by 5 use "Buzz", and if divisible by both 3 and 5, use "FizzBuzz". Note: the % "mod" operator computes the remainder after division, so 23 % 10 yields 3. What will the remainder be when one number divides evenly into another? (See also: FizzBuzz Code and Introduction to Mod)

    cadenaEfervescencia2(1) → "1!"
    cadenaEfervescencia2(2) → "2!"
    cadenaEfervescencia2(3) → "Fizz!"
    */

    public String cadenaEfervescencia2(int n) {
        if (n % 3 == 0 && n % 5 == 0) {
            return "FizzBuzz!";
        }
        if (n % 3 == 0) {
            return "Fizz!";
        } 
        if (n % 5 == 0) {
            return "Buzz!";
        } 
        return String.format("%d!", n);
    }
    
    /* 
    Given three ints, a b c, return true if they are in strict increasing order, such as 2 5 11, or 5 6 7, but not 6 5 7 or 5 5 7. However, with the exception that if "equalOk" is true, equality is allowed, such as 5 5 7 or 5 5 5.

    enOrdenIgual(2, 5, 11, false) → true
    enOrdenIgual(5, 7, 6, false) → false
    enOrdenIgual(5, 5, 7, true) → true
    */

    public boolean enOrdenIgual(int a, int b, int c, boolean igualdad) {
        if (a == b && b < c && igualdad) {
            return true;
        } else if (a == b && b == c && igualdad) {
            return true;
        } else if (a < b && b == c && igualdad) {
            return true;
        }else if (a < b && b < c && !igualdad)  {
            return true;
        } else {
            return false;
        }
    }

    /* 
    Return the sum of two 6-sided dice rolls, each in the range 1..6. However, if noDoubles is true, if the two dice show the same value, increment one die to the next value, wrapping around to 1 if its value was 6.

    sinDobles(2, 3, true) → 5
    sinDobles(3, 3, true) → 7
    sinDobles(3, 3, false) → 6
    */

    public int sinDobles(int dado1, int dado2, boolean dobles) {
        if (dado1 == 6 && dado2 == 6 && dobles) {
            return dado1 + 1;
        } else if (dado1 == dado2 && dobles) {
            return dado1 + dado2 + 1;
        } else {
            return dado1 + dado2;
        }
    }

    /*
    You have a green lottery ticket, with ints a, b, and c on it. If the numbers are all different from each other, the result is 0. If all of the numbers are the same, the result is 20. If two of the numbers are the same, the result is 10.

    billeteVerde(1, 2, 3) → 0
    billeteVerde(2, 2, 2) → 20
    billeteVerde(1, 1, 2) → 10
    */

    public int billeteVerde(int a, int b, int c) {
        if (a == b && b == c) {
            return 20;
        } else if (a != b && b == c) {
            return 10;
        } else if (a == b && b != c) {
            return 10;
        } else if (a == c && c != b) {
            return 10;
        } else {
            return 0;
        }
    }

    /* 
    Given 2 non-negative ints, a and b, return their sum, so long as the sum has the same number of digits as a. If the sum has more digits than a, just return a without b. (Note: one way to compute the number of digits of a non-negative int n is to convert it to a string with String.valueOf(n) and then check the length of the string.)

    sumaLimite(2, 3) → 5
    sumaLimite(8, 3) → 8
    sumaLimite(8, 1) → 9
    */

    public int sumaLimite(int a, int b) {
        String aCadena = String.valueOf(a);
        int suma = a + b;
        String sumaInt = String.valueOf(suma);
        
        if (aCadena.length() == sumaInt.length()) {
          return a + b;
        } else {
          return a;
        }
    }
}