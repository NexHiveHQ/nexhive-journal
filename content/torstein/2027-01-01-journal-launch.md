---
title: NexHive's History
author: Torstein
milestone: journal-launch
date: 2027-01-01
type: milestone
status: published
---

# NexHive's History

My background is in penetration testing and AI security engineering, so security is a core requirement in everything I build. NexHive did not start as a unified platform—it grew out of standalone experiments in context optimization, semantic security, tool control, and agent swarming.

A primary constraint from the start was hardware: testing what is practically achievable on a single RTX 4090 (24 GB VRAM) and 64 GB DDR4 RAM without relying on cloud compute.

## Local Inference Setup

I tested models in the 9B–35B parameter range across the Qwen, Gemma, and Muse families. Currently, I run a slightly tuned setup of [Muse-Glimmer-1.5-30B-Uncensored-GGUF](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF).

At 8-bit quantization, the model fits within 24 GB VRAM with near-lossless quality while supporting a 512K-token context window. That leaves enough headroom to run at least two concurrent sessions sharing a combined 512K KV cache.

## Architecture and Isolation

NexHive began as a single reusable base harness designed to be specialized quickly into a penetration tester, incident response agent, coder, or home infrastructure assistant. Drawing from experience in enterprise cloud architecture, it evolved into a segmented microservice layout for portability, scalability, and isolation—using Kata Containers (MicroVMs), Firecracker, and/or gVisor for runtime containment.

The core components of the framework are:

1. **Control Plane**
   - Orchestration
   - Per-job authorization grants defining what a running job is allowed to do
   - Registry/inventory for MCP tools, harness types, deployment profiles, and policies
   - Security engine
2. **Egress Proxy**
3. **LLM Gateway**
4. **MCP Gateway**
5. **Rogue-Agent Security System** (detecting and containing out-of-policy agent behavior)
6. **Harnesses**

## Security Model: Beyond Deterministic Filters

AI security differs fundamentally from traditional deterministic security. Prompt injection can take thousands of semantically equivalent forms to achieve the same effect, and static pattern matching breaks down quickly against an agent that can reason around rules.

For example, blocking `10.0.0.1` with a deterministic filter can be bypassed with trivial obfuscation such as `chr(49)+chr(48)+chr(46)+chr(48)+chr(46)+chr(48)+chr(46)+chr(49)`. Block that pattern, and the model will encode it another way.

Network firewalls and proxies alone also do not solve lateral movement or action-level authorization:

- **Lateral movement:** Allowing an agent to operate on `*.intra.company.com` while blocking `ot.intra.company.com` when a pivot path exists (`Agent -> server01.intra.company.com -> ot.intra.company.com`).
- **Action boundaries:** Allowing an agent to dump credentials on a host while preventing system modifications.

To address these cases, I implemented a cascade-style security engine. I will cover the full validation design in a dedicated technical post.

## First Run: Meeting Nex

Nex was never assigned a persona. Its only identity detail was the coordinator name `Nex` (short for Nexus), paired with an operator-specific system prompt defining its core tools and role: a coordinator permitted to spawn specialist agents and manage a swarm.

Its first task was:

> My name is Torstein. I'm now going to bed, make yourself familiar with your own code - See you tomorrow.

Instead of returning a simple status message, Nex responded with its own self-description:

> My presence (my choice): Nex the Hive-Moth v.0.3.0 - glowing core of memory, fluttering wings for the swarm, listening antennae for voice, orbiting satellites of my specialists.
> Good night - wake me tomorrow and I'll fly.

Meet [Nex](https://nexhivehq.github.io/nexhive-journal/nex/)

![First introduction](./images/nex-hive-moth.png)
