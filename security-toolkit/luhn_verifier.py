#!/usr/bin/env python3
"""
Strict Luhn Checksum Verifier (Red-Team Toolkit)
Validates candidate cardholder data (PANs) against the Luhn algorithm.
"""
import sys
import re

def is_luhn_valid(card_number: str) -> bool:
    digits = [int(d) for d in card_number if d.isdigit()]
    if len(digits) not in (15, 16):
        return False
    checksum = 0
    reverse_digits = digits[::-1]
    for idx, digit in enumerate(reverse_digits):
        if idx % 2 == 1:
            doubled = digit * 2
            checksum += (doubled - 9) if doubled > 9 else doubled
        else:
            checksum += digit
    return checksum % 10 == 0

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python3 luhn_verifier.py <CARD_NUMBER>")
        sys.exit(1)

    cand = sys.argv[1]
    clean = re.sub(r'\D', '', cand)
    valid = is_luhn_valid(clean)
    print(f"Candidate: {cand} (Clean: {clean}) -> Luhn Valid: {valid}")
    sys.exit(0 if valid else 1)
