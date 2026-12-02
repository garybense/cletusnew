---
name: telephony-calling
description: Autonomous telephony and outbound calling skill for Cletus MAS. Handles automated phone call dispatch, call script synthesis, DTMF handling, speech recognition, and call log auditing. Use when carrying out tasks that require making phone calls or managing telephony streams.
---

# Cletus MAS Telephony & Phone Calling Skill

## Overview
The **Telephony Calling Skill** equips Cletus MAS agents (specifically `Execution-Engineer-01` and `Orchestrator-Prime`) with the ability to initiate, manage, and audit outbound phone calls, synthesize spoken conversation scripts via NVIDIA NIM TTS, handle DTMF tones, and process live audio responses.

## Core Capabilities
1. **Outbound Call Initiation**: Dispatches automated phone calls via REST API endpoints (Twilio / Plivo / SIP WebSockets / CallRail outbound bridge).
2. **Dynamic Call Script Synthesis**: Generates clear, concise spoken dialogue scripts tailored to the operational goal.
3. **Speech & DTMF Ingestion**: Processes inbound spoken responses via Whisper STT and handles DTMF keypress inputs.
4. **Call Recording & Telemetry Audit**: Ingests completed call recordings, transcribes conversation turns, and records operational outcomes in `cletus_logs` and `cletus_task_events`.

## Execution Protocol
- **Perceive**: Ingest target phone number, call objective, and required dialogue parameters.
- **Reason**: Draft concise spoken script ensuring zero markdown artifacts or robotic filler.
- **Act**: Trigger `dispatch_outbound_call` tool with target number and synthesized TwiML / audio script.
- **Observe**: Monitor call status webhooks (`initiated` ➔ `ringing` ➔ `in-progress` ➔ `completed`), transcribe raw recording, and update task DAG.
