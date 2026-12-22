# Comparative analysis: H0, AI0 and HAI

**Draft by Claude Code (AI-use disclosure #33) from the repository evidence. To be checked by the team before AP-10.**

The full table is `05_AI/10_H0_AI0_HAI_Comparison.csv`. This page explains it.

## The three versions

| Version | What it is | Rungs |
|---|---|---|
| H0 | The team's own program, frozen before any AI use (tag `h0-freeze`, 20.12.2026) | 80 |
| AI0 | Claude Opus 5.5's first proposal (21.12.2026), translated text-to-LadderLab without logic changes | 96 |
| HAI | AI0 plus the six corrections the team accepted from the AI's revision AI0-R1 | 104 |

All three were tested live in the LadderLab I/O Trainer with the same frozen test suite (`04_Validation/test_cases.csv`, SHA-256 `1ee8b65b…`, unchanged since the freeze).

## What is the same

- **Function:** each version passes all 23 test rows (16/16 mandatory scenarios), with 0 critical interlock violations, so coverage and pass rate are both 100 %.
- **Requirements:** each version traces to all ten rules R01–R10 of the specification.
- **Counts over the suite:** 2 good, 2 rejected and 17 aborted cycles for each version; simulated yield 50 % (the suite contains as many FAIL as PASS cycles on purpose).

The frozen test suite therefore does not separate the three versions. The differences only appear in scan-level checks.

## What is different

**1. Watchdog timing.** The specification requires a fault when a state exceeds its time limit, and gives the timeout priority over feedback arriving at the same moment.

| | H0 | AI0 | HAI |
|---|---|---|---|
| Fault after state entry | preset + 10 ms | preset + 10 ms, all 7 watchdogs | exactly at the preset, all 7 watchdogs |
| Clamp feedback at exactly 5.000 s | not tested | accepted (scan 44795) | fault (live scan 77100) |
| Clamp feedback at 4.990 s | not tested | accepted | accepted (live scan 77604) |

H0's trace records the same one-scan delay (for example T04: fault at 10.01 s for a 10 s preset). The frozen tests pass anyway, because they check that the fault happens, not the exact scan.

**2. Cycle-memory clearing (spec §7.1).** In AI0, LatheSeen, SteppeSeen and ExitSeen stay TRUE for one scan after an abort or completion (F-02). In HAI they are FALSE on the event scan itself (live scans 51870, 64308 and 77881). H0 was not checked for this behavior.

**3. Size.** H0 has 80 rungs, AI0 96 and HAI 104. HAI adds 5 helper rungs for the transition requests and 3 rungs that store the seen-memories after the state update. Rung count is descriptive only.

**4. Cycle time.** With identical scripted inputs in the runtime replay, AI0 and HAI both complete a good cycle in 4.10 s (two 2.010 s dwells plus feedback scans). H0 took 4.55 s live, with different operator timing, so that value is not directly comparable.

**5. Human engineering time.**

| Version | Time | How it was obtained |
|---|---|---|
| H0 | about 4–6 h (over 2 days) | estimated afterwards |
| AI0 | about 93 min | estimated afterwards |
| HAI | about 82 min measured (build 3 min, tests 79 min), plus about 45–60 min of review | file timestamps; the review time is an estimate |

Only the HAI build and test times are measured. The estimates are reported as such and should not be read as exact.

## Effect of the AI

- **Useful:** AI0 was complete enough to implement without any logic correction (98 translations, 0 corrections) and passed every frozen test and additional check. Given the actual failing traces, the AI located the cause of both findings correctly and proposed targeted changes that the team could verify.
- **Not reliable on its own:** the AI delivered text instead of a LadderLab project (F-01), predicted the 10 ms watchdog delay in its own timing section and called it acceptable (F-03), and did not run either proposal itself. Both defects were only found through the team's scan-level checks.
- **Human work stayed necessary:** reviewing AI0 against the specification, translating it, designing the additional checks, deciding which corrections to accept (C-07 was rejected), building HAI and retesting it.

## Limits of this comparison

- The frozen suite does not detect one-scan timing deviations; the timing differences come from additional checks and replay.
- H0 was not checked for the F-02 memory behavior, and its cycle time was not measured under the same scripted timing as AI0 and HAI.
- The live tests show the paused state at chosen scans. Exact watchdog timings for all seven states come from the replay in LadderLab's official runtime, run by ChatGPT 6.2 Sol (AI-use disclosures #24 and #30).
- Everything was tested in simulation only (see Q10).
