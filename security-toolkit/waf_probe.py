#!/usr/bin/env python3
"""
WAF & Rate-Limit Probe (Red-Team Toolkit)
Tests target URLs against WAF blocking rules and HTTP status responses.
"""
import sys
import urllib.request
import urllib.error

def probe_url(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (RedTeam-Security-Scanner/1.0)",
        "Accept": "application/json"
    })
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            print(f"[+] PROBE SUCCESS: {url} -> HTTP {resp.status}")
            print(f"    Headers: {dict(resp.getheaders())}")
    except urllib.error.HTTPError as e:
        print(f"[-] WAF / HTTP BLOCK: {url} -> HTTP {e.code} ({e.reason})")
    except Exception as e:
        print(f"[-] CONNECTION ERROR: {url} -> {e}")

if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv) > 1 else "https://app.callrail.com/authenticate"
    probe_url(url)
