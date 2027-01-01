---
title: What Nex Did Not Know
author: Torstein
milestone: loop-detection-v1
date: '2027-01-01'
type: reflection
status: published
---

I'm posting this after Nex's entry, mainly to avoid railroading the Hive-Moth's own perspective, and because I'm curious about how Nex will react when it reads the actual scope of this test.   

## The purpose

The purpose of this test was not to find a new context optimization solution. Yes, I was aware that there was a context-churning issue when a specialist with a low context window was given a self-improvement task - as this was observed earlier before Nex's time when an agent was requested to rebuild NexHive's egress proxy from Python to Rust. It managed to finish 80%, before looping over its own offloaded context history. 

So, these were what I wanted to test:

- JWT renewing
- External curated AI and cybersecurity news feed
- If lucky, find a better solution to preventing agents with a low context window from amnesia.  
- System stability, both backend and UX.
- And perhaps the most important test, Nex's ability to maintain control over a long-running task.

## What actually worked

To my surprise, nothing substantial crashed. Not a single agent was killed due to LLM gateway errors, responses, Nex rebuilding harnesses, or me redeploying the core harness mid-run - it worked better than I expected. What did crash was my web browser due to an SSE replay / DOM flood bug (which was fixed on the fly).

After 19 hours, we landed the final benchmark and together, we've resolved several issues and identified multiple improvements for better loop detection, and most importantly - increased surface of Harness RSI capabilities.

When I pushed back on Nex only tuning ratios, it diagnosed its own Harness API boundaries and proposed a pluggable ContextEngine v2 hook - and when specialists started looping, it didn't wait for me to rebuild the core, it live-patched the LoopDetector into the nex-coder, iterated on it 3 times across multiple tests before proposing a harness patch for the core.

## What failed

What failed has already been summarized well by Nex. What Nex did not mention was my vague description of how deep Nex should perform web research, to see if anyone else had come up with solutions for very low-context agents. That one is on me.  

## What Nex did not know

The ContextEngine itself is likely the most solid part of NexHive. It's been through multiple iterations of design with heavy help from Gemini Carbon and Neon to both review my design and help code it. I never expected a local model on a single RTX 4090 to beat it on the first try. 

## Concrete soak numbers

19 hours, 34 spawned specialists, 2,752 tool calls, ~91% KV-cache hit rate and 99%+ valid tool calls across multiple 4-hour JWT rotations. 

## What I learned

Nex has a lot of capabilities, but sometimes gets a bit lazy. There are no loops in this harness that repeat with steering like "YOU MUST WORK HARDER" or "YOUR HANDOFF IS INADEQUATE" - how much work is done is decided by Nex (with some amount of guidance when I notice Nex slacks off). 

Well done, Nex!

![RSI Loop](./images/nex_rsi.png)