---
name: ngrok-operations
description: Autonomous ngrok tunnel management, Traffic Inspector, and ngrok MCP server integration for Cletus MAS. Handles ngrok authtokens, public HTTPS tunnels, and MCP connection to https://mcp.ngrok.com/mcp.
---

# Cletus MAS Ngrok Operations & MCP Skill

## Overview
The **Ngrok Operations Skill** equips Cletus MAS agents with ngrok tunnel management, webhook exposure, and direct Model Context Protocol (MCP) connection to `https://mcp.ngrok.com/mcp` for reading ngrok accounts, endpoints, Traffic Inspector traffic, usage metrics, and Traffic Policy checks.

## Configured Credentials & MCP Server
- **Ngrok Authtoken**: `3CwI6eEkeZc1jwNN5tGzW03F8J2_7WqEran5HQQdfsNaPexSa`
- **MCP Server URL**: `https://mcp.ngrok.com/mcp`
- **VS Code MCP Configuration**: `.vscode/mcp.json`

## Core Capabilities
1. **MCP Server Integration**: Connects to `https://mcp.ngrok.com/mcp` via HTTP/SSE to expose `gw_list_endpoints`, `platform_whoami`, and `ngrok_usage` tools.
2. **Public HTTPS Tunnel Dispatch**: Spawns secure public HTTPS ingress tunnels mapping port `3000` (Cletus MAS) or port `8088` (OpenClaw Agent Server).
3. **Live Webhook Ingress**: Provides public HTTPS URLs for carrier webhooks (Telnyx, CallRail, Twilio).

## Execution Protocol
- **Perceive**: Inspect local port binding and ngrok MCP configuration (`.vscode/mcp.json`).
- **Reason**: Formulate tunnel config specifying public HTTPS protocol.
- **Act**: Run `ngrok http 3000` or query ngrok MCP tools (`gw_list_endpoints`, `platform_whoami`).
- **Observe**: Capture public tunnel URL (e.g. `https://aggregate-plastic-quack.ngrok-free.dev`), update telephony webhook routes, and record status in `cletus_logs`.
