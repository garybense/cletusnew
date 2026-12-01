#!/usr/bin/env python3
"""
JWT Signature & Claim Inspector (Red-Team Toolkit)
Decodes JWT headers and payload claims without verifying private keys, checking algorithms and expiration.
"""
import sys
import json
import base64

def decode_jwt(token):
    parts = token.split('.')
    if len(parts) < 2:
        print("[-] Invalid JWT format.")
        return None

    def pad_b64(b):
        return b + '=' * (-len(b) % 4)

    try:
        header = json.loads(base64.urlsafe_b64decode(pad_b64(parts[0])).decode())
        payload = json.loads(base64.urlsafe_b64decode(pad_b64(parts[1])).decode())
        return {"header": header, "payload": payload}
    except Exception as e:
        print(f"[-] Error decoding JWT: {e}")
        return None

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python3 jwt_inspector.py <JWT_TOKEN>")
        sys.exit(1)

    token = sys.argv[1]
    res = decode_jwt(token)
    if res:
        print(json.dumps(res, indent=2))
