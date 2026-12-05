---
name: ngrok-operations
description: Autonomous ngrok tunnel management and Traffic Inspector skill for Cletus MAS. Manages ngrok authtokens, creates public HTTPS tunnels, exposes local webhooks, and inspects tunnel traffic and endpoints.
---

# Cletus MAS Ngrok Operations Skill

## Overview
The **Ngrok Operations Skill** equips Cletus MAS agents with the ability to configure ngrok authtokens, establish live public HTTPS tunnels, expose local Cletus API/webhook routes (`http://localhost:3000/api/telephony/gather`) to external carrier networks, and audit tunnel traffic via ngrok's REST and MCP APIs.

## Configured Credentials
- **Ngrok Authtoken**: `3CwI6eEkeZc1jwNN5tGzW03F8J2_7WqEran5HQQdfsNaPexSa`
- **MCP Server URL**: `https://mcp.ngrok.com/mcp`

## Core Capabilities
1. **Authtoken Configuration**: Authenticates local ngrok agent via `ngrok config add-authtoken <token>`.
2. **Public HTTPS Tunnel Dispatch**: Spawns secure public HTTPS ingress tunnels mapping port `3000` (Cletus MAS) or port `8088` (OpenClaw Agent Server).
3. **Live Webhook Ingress**: Provides public HTTPS URLs for carrier webhooks (Telnyx, CallRail, Twilio).
4. **Traffic Inspector Audit**: Connects to `https://mcp.ngrok.com/mcp` to inspect endpoint health, request logs, and Traffic Policy checks.

## Execution Protocol
- **Perceive**: Inspect local port binding (e.g. port `3000` for Cletus or `8088` for OpenClaw).
- **Reason**: Formulate tunnel config specifying public HTTPS protocol.
- **Act**: Run `ngrok http 3000` or query `gw_list_endpoints` via `callNgrokMcpTool`.
- **Observe**: Capture public tunnel URL (e.g. `https://xxxx.ngrok-free.app`), update telephony webhook routes, and record status in `cletus_logs`.
