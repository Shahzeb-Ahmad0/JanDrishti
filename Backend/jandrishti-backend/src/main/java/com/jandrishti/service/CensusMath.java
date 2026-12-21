package com.jandrishti.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class CensusMath {
    private CensusMath() {}

    public static BigDecimal percentage(Long numerator, Long denominator) {
        if (numerator == null || denominator == null || denominator <= 0 || numerator < 0) return null;
        return BigDecimal.valueOf(numerator).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 2, RoundingMode.HALF_UP);
    }

    public static BigDecimal literacy(Long literate, Long population, Long children) {
        if (population == null || children == null || children > population) return null;
        return percentage(literate, population - children);
    }

    public static Integer sexRatio(Long female, Long male) {
        if (female == null || male == null || male <= 0) return null;
        return BigDecimal.valueOf(female).multiply(BigDecimal.valueOf(1000))
                .divide(BigDecimal.valueOf(male), 0, RoundingMode.HALF_UP).intValueExact();
    }
}
