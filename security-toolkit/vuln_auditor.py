#!/usr/bin/env python3
"""
Vulnerability Auditor & Security Header Analyzer (Red-Team Toolkit)
Audits target HTTP/HTTPS URLs for security header misconfigurations, missing HSTS, CSP, and information disclosure.
"""
import sys
import urllib.request
import urllib.error

def audit_url(url):
    print(f"[*] Auditing security posture of {url}...")
    req = urllib.request.Request(url, headers={"User-Agent": "Cletus-VulnAuditor/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            headers = dict(resp.getheaders())
            print(f"    Status: {resp.status} {resp.reason}")
            print("    --- Security Headers Audit ---")

            security_checks = [
                ("Strict-Transport-Security", "HSTS Missing (Insecure HTTP downgrade risk)"),
                ("Content-Security-Policy", "CSP Missing (XSS vulnerability risk)"),
                ("X-Frame-Options", "X-Frame-Options Missing (Clickjacking risk)"),
                ("X-Content-Type-Options", "X-Content-Type-Options Missing (MIME-sniffing risk)"),
                ("Server", "Server Information Disclosure")
            ]

            for header_name, warning in security_checks:
                found = None
                for hk, hv in headers.items():
                    if hk.lower() == header_name.lower():
                        found = hv
                        break
                if found:
                    print(f"    [PASS] {header_name}: {found}")
                else:
                    print(f"    [WARN] {warning}")

    except urllib.error.HTTPError as e:
        print(f"    [!] HTTP Error {e.code}: {e.reason}")
    except Exception as e:
        print(f"    [!] Connection Error: {e}")

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
    audit_url(target)
