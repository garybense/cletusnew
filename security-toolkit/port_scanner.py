#!/usr/bin/env python3
"""
TCP Port Scanner & Network Discovery (Red-Team Toolkit)
Performs fast concurrent TCP connect scans on target hosts and common ports.
"""
import sys
import socket
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

COMMON_PORTS = [21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 993, 995, 3306, 3389, 5432, 6379, 8080, 8443, 8545]

def scan_port(host, port, timeout=1.5):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(timeout)
        result = s.connect_ex((host, port))
        s.close()
        if result == 0:
            return port
    except Exception:
        pass
    return None

def scan_host(host, ports=COMMON_PORTS):
    print(f"[*] Starting TCP Port Scan on {host} ({len(ports)} ports)...")
    open_ports = []
    t0 = time.time()

    with ThreadPoolExecutor(max_workers=50) as executor:
        futures = {executor.submit(scan_port, host, p): p for p in ports}
        for f in as_completed(futures):
            p = f.result()
            if p:
                print(f"    [+] OPEN PORT: {host}:{p}")
                open_ports.append(p)

    elapsed = time.time() - t0
    print(f"[*] Scan finished in {elapsed:.2f}s. Open ports on {host}: {sorted(open_ports)}")
    return open_ports

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1"
    scan_host(target)
