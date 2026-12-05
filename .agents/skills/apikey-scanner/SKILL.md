---
name: apikey-scanner
description: Autonomous API key discovery, validation, and inference testing skill using l33t_APIKeyScanr. Discovers exposed API secrets across codebases, validates them against live provider endpoints, and records unredacted audit findings in Cletus MAS.
---

# Cletus MAS API Key Scanner Skill (`l33t_APIKeyScanr`)

## Overview
The **API Key Scanner Skill** integrates the high-performance multi-threaded discovery engine `l33t_APIKeyScanr` into Cletus MAS. It scans local repositories, environment files, and build artifacts to discover, test, and validate API keys and inference credentials (OpenAI, Anthropic, NVIDIA NIM, Telnyx, CallRail, GitHub, AWS, etc.) against live endpoints.

## Configured Path & Tooling
- **Engine Path**: `/Users/user/code/l33t_APIKeyScanr/l33t_APIKeyScanr.py`
- **Cletus Tool**: `scan_api_keys`

## Core Capabilities
1. **Multi-Threaded Pattern Scanning**: Scans files and directories recursively for regex patterns matching API tokens, private keys, and secret credentials.
2. **Live Endpoint Validation**: Tests discovered keys against live provider validation endpoints (NVIDIA NIM, OpenAI, Anthropic, Telnyx, etc.).
3. **Audit Reporting**: Outputs comprehensive raw, unredacted audit inventories for employer vulnerability reports.

## Execution Protocol
- **Perceive**: Target directory or project workspace path.
- **Reason**: Determine scope of pattern matching and live endpoint validation.
- **Act**: Invoke `scan_api_keys` tool or run `python3 /Users/user/code/l33t_APIKeyScanr/l33t_APIKeyScanr.py --target <path>`.
- **Observe**: Capture discovered valid keys, record findings in `cletus_logs`, and generate audit inventory.
