package com.sabkonaukri.util;

public final class PhoneNumberNormalizer {

    private PhoneNumberNormalizer() {
    }

    public static String normalize(String phoneNumber) {
        if (phoneNumber == null) {
            return "";
        }

        String trimmed = phoneNumber.trim();
        if (trimmed.isEmpty()) {
            return "";
        }

        boolean hasLeadingPlus = trimmed.startsWith("+");
        String digitsOnly = trimmed.replaceAll("\\D", "");
        if (digitsOnly.isEmpty()) {
            return "";
        }

        return hasLeadingPlus ? "+" + digitsOnly : digitsOnly;
    }
}
