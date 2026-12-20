# H0 freeze simulation — 20 December 2026

**Program:** 03_PLC/H0.json (SHA-256: 1d989f00b23c7a7761271c71a7e95e220d30132eb2d40579b254b02cf74a283f)  
**Test matrix:** 04_Validation/test_cases.csv (SHA-256: 1ee8b65b1392a20f56ab2523b3a37f8a444917b5f0484d91aba9f2a1620a0fcf)  
**Repository:** branch part-e-prep, HEAD 64ebcc567a805bf1055b67e2730ec4dddd577d13. No h0-freeze tag existed.  
**Simulator:** https://mohammadrezaconstructor.github.io/ladderlab/ ; I/O Trainer; 10 ms PLC scan setting.

## Method and limitations

H0 was imported unchanged, then the 23 input scenarios were exercised through LadderLab's actual UI. Inputs were changed through the trainer buttons or their editable Watch input values; no output, state, timer or counter was forced. A whole scan was stepped for immediate-response tests. Running speed was varied (0.5×, 1× and 5×) to approach timeouts, then single scans were used to capture exact watchdog expirations. STOP→RUN and machine reset between independent cases reset the simulator counters; T01–T03 retained the previous counts, and T15 retained counters across its two cycles. Each result uses the recorded actual starting and final counts. No code, repository file or freeze tag was modified.

The following are transcriptions of actually observed timestamped Watch/scan-step values, not generated timing diagrams or screenshots. T01 was initially recorded as state/output/counter observations and not a complete input snapshot; its actions below were actually performed. A preliminary T08b attempt had an unlatched button due to the operator action; it was discarded and repeated with confirmed sampled PASS values. T06 and T07 were repeated to capture the exact expiry scan. Some intended 1-second idle/hold observations ran longer because of polling and pause latency; the true observed durations are reported. Cycle durations use scan interval differences, not wall-clock elapsed time. The scan clock in the UI is displayed to 0.1 s.

All 23 variants (all 16 mandatory IDs) exhibited the expected behavior at observed checkpoints. No critical conflicting command or one-hot state violation was seen at those checkpoints. This does not prove that no transient violation occurred between observations. These observations are not a replacement for required graphical captures or team review and approval. The input scripts were AI-assisted before freeze and this must be disclosed to the instructor and in the AI-use log. The teacher's independent-baseline requirement still needs to be resolved.

Counters below are in Good/Reject/Abort order. For fault timer measurements, the timer elapsed value reaches the preset exactly; the elapsed scan count from state entry includes the additional scan before the timer's first enabled evaluation (typically preset + 10 ms). The time to S7 completion depends on the scripted operator responses, so compare versions only with equivalent event-relative input timing.

## T01 — Nominal successful product

| Scan | Displayed simulation time (s) | State | Active outputs | Counters | Observed event/timer |
|---:|---:|---|---|---|---|
| 28 | 209.4 | S0 | ReadyLamp | 0/0/0 | Standard inputs sampled; ready |
| 29 | 209.5 | S1 | FeedBase, BusyLamp | 0/0/0 | Start accepted |
| 30 | 209.5 | S1 | FeedBase, BusyLamp | 0/0/0 | Start released |
| 34 | 209.5 | S1 | FeedBase, BusyLamp | 0/0/0 | WatchLoad ET 40 ms |
| 35 | 209.5 | S2 | ClampCmd, BusyLamp | 0/0/0 | HomeClear FALSE, BasePresent TRUE; WatchLoad ET 50 ms |
| 36 | 209.5 | S3 | ClampCmd, InsertLathe, BusyLamp | 0/0/0 | ClampFB TRUE |
| 37 | 209.5 | S3 | ClampCmd, InsertLathe, BusyLamp | 0/0/0 | LatheSeated TRUE; waits for dwell |
| 190 | 211.1 | S3 | ClampCmd, InsertLathe, BusyLamp | 0/0/0 | DwellLathe ET 1.53 s |
| 241 | 211.6 | S4 | ClampCmd, InsertSteppe, BusyLamp | 0/0/0 | DwellSteppe ET 0.03 s |
| 287 | 212.0 | S4 | ClampCmd, InsertSteppe, BusyLamp | 0/0/0 | DwellSteppe ET 0.49 s |
| 288 | 212.1 | S4 | ClampCmd, InsertSteppe, BusyLamp | 0/0/0 | SteppeSeated TRUE; DwellSteppe ET 0.50 s |
| 396 | 213.1 | S4 | ClampCmd, InsertSteppe, BusyLamp | 0/0/0 | DwellSteppe ET 1.58 s |
| 450 | 213.7 | S5 | ClampCmd, InspectCmd, BusyLamp | 0/0/0 | WatchInspect ET 0.11 s |
| 479 | 214.0 | S5 | ClampCmd, InspectCmd, BusyLamp | 0/0/0 | WatchInspect ET 0.40 s |
| 480 | 214.0 | S6 | BusyLamp | 0/0/0 | PASS sampled; WatchInspect ET 0.41 s |
| 481 | 214.0 | S6 | BusyLamp | 0/0/0 | PASS released |
| 482 | 214.0 | S7 | GoodRoute, BusyLamp | 0/0/0 | ClampFB FALSE; WatchRelease ET 0.01 s |
| 483 | 214.0 | S7 | GoodRoute, BusyLamp | 0/0/0 | Fixture clear; waiting for Exit |
| 484 | 214.0 | S0 | None | 1/0/0 | Exit sampled; WatchRoute ET 0.01 s |
| 485 | 214.0 | S0 | ReadyLamp | 1/0/0 | Exit released |

Accepted Start scan 29 and completed product scan 484: (484 − 29) × 0.01 = **4.55 s**. S4 entry derived from WatchSteppe ET on scan 241 (30 ms) is scan 237; S5 entry derived from WatchInspect ET on scan 450 (110 ms) is scan 438. This is 201 scan intervals (2.01 s) per dwell, consistent with a 2.00 s TON preset and first-enabled-scan ET of zero.

## T04 — Missing base, load watchdog

| Scan | Displayed t (s) | State | Active outputs | Counters | WatchLoad ET | Sampled inputs/actions |
|---:|---:|---|---|---|---|---|
| 1423 | 223.4 | S0 | ReadyLamp | 0/0/0 | 0 | Standard |
| 1424 | 223.4 | S1 | FeedBase, BusyLamp | 0/0/0 | 0 | StartPB TRUE |
| 1425 | 223.4 | S1 | FeedBase, BusyLamp | 0/0/0 | 0 | StartPB FALSE |
| 1426 | 223.4 | S1 | FeedBase, BusyLamp | 0/0/0 | 0.01 s | HomeClear FALSE, BasePresent FALSE |
| 2297 | 232.1 | S1 | FeedBase, BusyLamp | 0/0/0 | 8.72 s | BasePresent FALSE |
| 2380 | 233.0 | S1 | FeedBase, BusyLamp | 0/0/0 | 9.55 s | BasePresent FALSE |
| 2406 | 233.2 | S1 | FeedBase, BusyLamp | 0/0/0 | 9.81 s | BasePresent FALSE |
| 2424 | 233.4 | S1 | FeedBase, BusyLamp | 0/0/0 | 9.99 s | BasePresent FALSE; last pre-fault scan |
| 2425 | 233.4 | SF | Alarm | 0/0/1 | 10.00 s | BasePresent FALSE; first fault scan |

Watchdog expires at exactly 10.00 s ET; state-entry-to-fault time 10.01 s (1001 scan intervals).

## T10 — Stop during insertion

| Scan | t (s) | State | Active outputs | Counters | Sampled event |
|---:|---:|---|---|---|---|
| 9208 | 301.3 | S0 | ReadyLamp | 0/0/0 | Standard |
| 9209 | 301.3 | S1 | FeedBase, BusyLamp | 0/0/0 | Start TRUE |
| 9210 | 301.3 | S1 | FeedBase, BusyLamp | 0/0/0 | Start released |
| 9211 | 301.3 | S2 | ClampCmd, BusyLamp | 0/0/0 | BasePresent TRUE; HomeClear FALSE |
| 9212 | 301.3 | S3 | ClampCmd, InsertLathe, BusyLamp | 0/0/0 | ClampFB TRUE |
| 9213 | 301.3 | SF | Alarm | 0/0/1 | StopPB TRUE; first completed output update |
| 9214 | 301.3 | SF | Alarm | 0/0/1 | StopPB FALSE; fault retained |

The scan before Stop was 9212. After precisely one whole scan, observed outputs at 9213 contained only Alarm. The same was observed on release at 9214.

## T12 — Refused occupied-cell reset followed by valid reset

| Scan | t (s) | State | Active outputs | Counters | Sampled event |
|---:|---:|---|---|---|---|
| 9969 | 308.9 | S0 | ReadyLamp | 0/0/0 | Standard |
| 9970 | 308.9 | S1 | FeedBase, BusyLamp | 0/0/0 | Start TRUE |
| 9971 | 308.9 | S1 | FeedBase, BusyLamp | 0/0/0 | Start released |
| 9972 | 308.9 | S2 | ClampCmd, BusyLamp | 0/0/0 | BasePresent TRUE, HomeClear FALSE |
| 9973 | 308.9 | SF | Alarm | 0/0/1 | Stop TRUE creates occupied fixture fault |
| 9974 | 308.9 | SF | Alarm | 0/0/1 | Stop released |
| 9975 | 308.9 | SF | Alarm | 0/0/1 | Reset TRUE with BasePresent TRUE; denied |
| 9976 | 308.9 | SF | Alarm | 0/0/1 | Reset released |
| 9977 | 308.9 | SF | Alarm | 0/0/1 | Fixture feedback clear and HomeClear TRUE |
| 9978 | 308.9 | S0 | None | 0/0/1 | Fresh Reset TRUE accepted |
| 9979 | 309.0 | S0 | ReadyLamp | 0/0/1 | Reset released |
| 10154 | 310.7 | S0 | ReadyLamp | 0/0/1 | No fresh Start; no automatic restart |

## Summary metrics (observed preliminary runs)

- Mandatory scenarios exercised: 16/16 (23/23 individual rows).
- Observed behavior matching acceptance criteria: 23/23 rows; 16/16 grouped scenarios.
- Critical interlock violations observed at sampled checkpoints: 0.
- Nominal PASS cycle: 4.55 simulation s; FAIL cycle: 4.59 simulation s.
- Counter deltas summed over independent valid runs: Good +2, Reject +2, Abort +17. These are aggregate deltas, not a single accumulated runtime counter; the simulator reset between independent cases.
- Scripted simulated yield: 2/(2+2) × 100 = 50%. This is not a real-world quality estimate.
- Graphical evidence for formal submission: still to collect from the simulator (no timing diagrams or per-row screenshots were saved during this audit).
