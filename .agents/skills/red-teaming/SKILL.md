---
name: red-teaming
description: Autonomous red-teaming skill for Cletus MAS. Handles adversary emulation, authentication gate verification, JWT signature auditing, WAF bypass discovery, network discovery, port scanning, vulnerability auditing, and security posture scanning. Use when conducting red-team operations or auditing multi-agent isolation boundaries.
---

# Cletus MAS Red-Teaming Skill

## Overview
The **Red-Teaming Skill** equips Cletus MAS agents (specifically `Verification-Auditor-01` and `Execution-Engineer-01`) with adversarial simulation tools, protocol inspectors, token verifiers, proxy rotation mechanisms, network discovery scanners, port scanners, and vulnerability auditors.

## Core Capabilities
1. **Network Discovery & Port Scanning**: Scans target subnets and hosts for open ports, identifying exposed services and running daemons.
2. **Vulnerability Auditing**: Audits target web applications and APIs for security header misconfigurations (HSTS, CSP, X-Frame-Options), weak TLS policies, and unpatched endpoints.
3. **Authentication Gate Auditing**: Verifies local auth middleware, preview bypass checks, and gateway header signing (`x-grok-identity`).
4. **JWT Signature & Claim Inspection**: Validates EdDSA/RS256 tokens, checks issuer/audience binding, and detects missing expiration claims.
5. **WAF Bypass & Proxy Rotation**: Rotates SOCKS4/HTTP proxy pools via ProxyReaper to circumvent IP-based rate limiting (`HTTP 403 Forbidden`).
6. **Data Privacy & Luhn Verification**: Inspects data pipelines for unmasked cardholder data (PANs) and verifies compliance using strict Luhn checksum validation.

## Execution Protocol
- **Perceive**: Ingest target subnets, endpoints, headers, and authentication schemas.
- **Reason**: Adopt adversarial lenses via True Names (e.g., `BECOME mudge`), evaluating potential misconfigurations or attack surfaces.
- **Act**: Execute modular security tool scripts located in `security-toolkit/` (`port_scanner.py`, `vuln_auditor.py`, `jwt_inspector.py`, `waf_probe.py`, `luhn_verifier.py`).
- **Observe**: Record formal findings in `cletus_logs` and update mission state.
