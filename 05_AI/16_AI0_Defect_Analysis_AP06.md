# AP-06 — AI0 defect analysis

**Status: APPROVED (AP-06) by Alexei Khovrenkov and Julissa Barahona on 22.12.2026; see `05_AI/13_Human_Approval_Log.csv`. Drafted with ChatGPT 6.2 Sol (AI-use disclosure #24).**

Date of live checks: 22.12.2026  
Program: unchanged AI0, 96 rungs, I/O Trainer, 10 ms PLC scan.  
SHA-256 of repository program: `85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037`.

## Validation summary

- Frozen test suite: 23/23 functional passes recorded in the existing results. No result or requirement altered.
- Extra checks X1–X7: all seven categories passed; all 13 scored rows in the completed live run sheet pass. X5 run 1 is calibration, not scored. A prior runtime replay independently covers 24/24 expanded subcases, including all seven watchdog ties.
- **Two existing engineering findings reproduced:** F-02 memory lifecycle, and F-03 strict elapsed-time deadline. No additional failed X check was observed. The defect diagnostics below are separate from the scored tests.

## F-02 — Memory clearing delayed until next scan

Spec §7.1 requires cycle memories to be cleared on completion, abortion or reset. N22–N24 calculate their values before N53–N70 commit the new state. They can therefore retain a TRUE bit until the following scan even though N86 MemClear is TRUE on the event scan.

### Live evidence: abortion

| Scan | State | LatheSeen | AbortEvent | MemClear | Counters G/R/A |
|---:|---|---|---|---|---|
| 44289 | S3 | TRUE | FALSE | — | 10/2/49 |
| 44290 | SF | TRUE | TRUE | TRUE | 10/2/50 |
| 44291 | SF | FALSE | FALSE | FALSE | 10/2/50 |

LatheSeated was set TRUE during S3. StopPB was then sampled on scan 44290, before the dwell ended. The fault and counter update occurred immediately, but the LatheSeen memory stayed TRUE on that scan.

### Live evidence: completion

| Scan | State | ExitSeen | CompleteGood | MemClear | Counters G/R/A |
|---:|---|---|---|---|---|
| 45354 | S7 | FALSE | FALSE | — | 10/2/50 |
| 45355 | S0 | TRUE | TRUE | TRUE | 11/2/50 |
| 45356 | S0 | FALSE | FALSE | FALSE | 11/2/50 |

With the fixture clear, a fresh ExitPB completed the product at scan 45355. ExitSeen remained TRUE in the now-idle state until scan 45356. The counter incremented correctly once. No incorrect output or extra count occurred in either diagnostic.

**Disposition recommended:** retain the minor F-02 specification-timing deviation and include it in E3. The desired revised behavior is cycle-memory clearing on the required lifecycle event, after its final necessary use, while preserving valid fresh seating/exit detection and completion/abort counter increments. The earlier T01 replay also provides exact supporting rows (206→207, 407→408, 412→413). The two seating-state transitions demonstrate old-state evaluation; the completion and abort scans provide the direct lifecycle evidence. Reset-specific residual memory was not demonstrated.

Evidence: `04_Validation/traces/AI0_X_checks/F02_live_memory_trace_excerpt.csv`, `04_Validation/traces/AI0_X_checks/F02_memory_trace_excerpt.csv`, `04_Validation/screenshots/AI0_F02_*.jpeg` (4 live screenshots).

## F-03 — Nominal watchdog deadline one scan late

Spec §§4, 6.2, 7.2, 10.1–10.2. N09–N15 evaluate timers before the state is committed. A newly active state's watchdog first executes with ET=0 on the next scan. The specified PT values are implemented, but the elapsed time measured from the state-entry scan to actual timeout is one scan longer than PT.

| State | Watchdog | Preset ms | Measured first fault ms | Delay |
|---|---|---:|---:|---:|
| S1 | WatchLoad | 10000 | 10010 | +10 ms |
| S2 | WatchClamp | 5000 | 5010 | +10 ms |
| S3 | WatchLathe | 8000 | 8010 | +10 ms |
| S4 | WatchSteppe | 8000 | 8010 | +10 ms |
| S5 | WatchInspect | 15000 | 15010 | +10 ms |
| S6 | WatchRelease | 5000 | 5010 | +10 ms |
| S7 | WatchRoute | 10000 | 10010 | +10 ms |

All seven rows were established in the official-runtime replay. The clamp watchdog was measured again directly in the live Trainer.

| Live case | Entry scan | Sample scan | Elapsed ms | ClampFB | ET ms | Q | State after scan |
|---|---:|---:|---:|---|---:|---|---|
| X5 calibration — nominal deadline | 41502 | 42002 | 5000 | FALSE | 4990 | FALSE | S2 |
| X5 calibration — actual first fault | 41502 | 42003 | 5010 | FALSE | 5000 | TRUE | SF |
| X5 tie — actual timeout scan | 42007 | 42508 | 5010 | TRUE | 5000 | TRUE | SF |
| F03 strict deadline probe | 44295 | 44795 | 5000 | TRUE | 4990 | FALSE | S3 |

X5 passes because it explicitly tests feedback arriving on the measured fault scan. The separate F03 probe demonstrates the strict nominal-deadline discrepancy: feedback arrives at 5.000 s, but the normal transition succeeds and InsertLathe comes on. At 5.010 s, the same feedback instead loses to the timeout and Abort increments. The comprehensive replay shows the same nominal-deadline acceptance in all seven timed states, including completion and Good +1 in S7. The minimum insertion dwell of 2.010 s still satisfies the ≥2 s dwell condition; the concern is the watchdog deadline, not inadequate dwell.

**Disposition recommended:** include F-03 in E3. Retain the existing classification as a minor timing deviation, but prioritize explaining and correcting the strict boundary, subject to team confirmation of the frozen requirement's timing interpretation. Do not silently shorten timer presets, redefine the time origin or modify acceptance criteria. Preserve fault priority, interlocks, counters and the two-second minimum dwell.

Evidence: `04_Validation/traces/AI0_X_checks/F03_live_clamp_boundary_trace_excerpt.csv`, `04_Validation/traces/AI0_X_checks/F03_watchdog_boundaries.csv`, `04_Validation/traces/AI0_X_checks/F03_watchdog_boundary_trace_excerpt.csv`, `04_Validation/screenshots/AI0_X5_*.jpeg` and `AI0_F03_*.jpeg`. Runtime replay (run by ChatGPT 6.2 Sol): `04_Validation/traces/AI0_X_checks/first_run_and_replay_21-12/`.

## Disposition of all E2 findings

| Finding | Disposition for E3 |
|---|---|
| F-01 text-only output | Translation/reproducibility issue addressed through native AI0 implementation and AP-05; not a PLC logic defect. |
| F-02 delayed cycle memory | Confirmed live and replay; include for targeted revision. |
| F-03 delayed watchdog deadline | Confirmed live and replay; include for targeted revision. |
| F-04 operator-entered QC result | Frozen I/O scope; document limitation, do not add unprovided sensors. |
| F-05 aborted incomplete assembly destination undefined | Frozen process/recovery scope; retain abort versus reject behavior and manual fixture clearing. |
| F-06 departure and part-feedback scope | X7 passed; early fresh Exit memory is permitted by frozen requirements. Retain behavior. |
| F-07 sequential opposing quality inputs | Frozen conflict rule concerns simultaneous TRUE in S5; do not broaden without changing requirements. |
| F-08 CTU PV 9999/first-scan reset | Interpretation/long-session uncertainty; ordinary count/retention verified, upper-limit behavior not established. Do not claim a failure. |
| F-09 prompt limitations | Document for Q9 and reproducibility; not a logic correction. |

## Proposed AP-06 decision

Select F-02 and F-03 for E3 targeted corrections using the actual scan evidence. Keep all other frozen behavior intact; preserve AI0 raw response and project as the baseline. Record the team's final approval in the human approval log after reviewing the evidence. A failed strict diagnostic is not to be relabelled as a failed frozen test or X5 failure.

After a revised response, assess each proposal, record accept/reject and justification in the correction log, implement the accepted changes in HAI, and run all frozen tests plus F-02/F-03 regressions.

Decision/approval: approved as proposed (AP-06, Alexei Khovrenkov and Julissa Barahona, 22.12.2026). F-02 and F-03 were sent as E3 feedback on 22.12.2026; see `05_AI/07_Feedback_Prompts/E3_Feedback_Prompt_R1.md`.
