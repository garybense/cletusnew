---
name: telephony-calling
description: Autonomous telephony and outbound calling skill for Cletus MAS using CallRail V3 API and Twilio. Handles CallRail outbound click-to-call agent bridging, tracking number assignment, call script synthesis, and call telemetry auditing. Use when carrying out tasks that require making phone calls or managing telephony streams.
---

# Cletus MAS Telephony & CallRail Outbound Calling Skill

## Overview
The **Telephony Calling Skill** equips Cletus MAS agents (specifically `Execution-Engineer-01` and `Orchestrator-Prime`) with the ability to initiate and audit outbound phone calls via CallRail's V3 API (utilizing agent click-to-call bridging) and Twilio.

## Core Capabilities
1. **CallRail V3 Click-to-Call Agent Bridging**: Dispatches outbound calls via CallRail (`/v3/a/{account_id}/calls.json`) using verified agency API keys, company IDs, and active tracking numbers (e.g. Clove Dental Riverpark `+18053077659` bridging to destination `+18059837674`).
2. **Agent-First Ring Protocol**: Understands that CallRail outbound calls ring the business destination / agent first before bridging to the customer, ensuring proper call flow and lead logging.
3. **Dynamic Call Script & Note Synthesis**: Attaches detailed operational objectives and spoken dialogue scripts to call notes for immediate transcription and callscribe analysis.
4. **Call Recording & Telemetry Audit**: Ingests completed call recordings, transcribes conversation turns, and records operational outcomes in `cletus_logs` and `cletus_task_events`.

## Execution Protocol
- **Perceive**: Ingest target phone number, CallRail account ID, company ID, tracking number ID, and call objective.
- **Reason**: Formulate agent bridge plan acknowledging CallRail's business-first ring protocol.
- **Act**: Trigger `dispatch_outbound_call` tool with target number and CallRail V3 parameters.
- **Observe**: Monitor call telemetry status (`answered`, `duration`, `recording`), transcribe raw recording via Whisper STT, and update task DAG.
