# AI0 official-runtime replay (supplemental evidence)

**Run by ChatGPT 6.2 Sol (High) on 21.12.2026**, at Julissa Barahona's request, as a cross-check of the team's live tests (AI-use disclosure #20). This is **not** the live I/O Trainer test that the book and EVALUATION.md require. The live results are in `04_Validation/results_AI0.csv`.

## What it is

ChatGPT downloaded the official LadderLab source at commit `1d88c77bce4494da445a51b211605dc59d91b60a` (https://github.com/MohammadrezaConstructor/ladderlab) and ran `03_PLC/AI0.json` in LadderLab's own runtime under Node.js. The replay changes only physical input values, at 10 ms per scan. It checks all 23 rows of the frozen test suite and records outputs, state invariants, counter events, feedback and timers scan by scan.

Reported result: 23/23 functional cases passed; 13,108 scan records; no runtime assertion or interlock violations; the official upstream test suite passed 153/153.

## Files

| File | Content |
|---|---|
| `replay_AI0.cjs` | Replay script |
| `results_AI0_engine_replay.csv` | Result per test row |
| `AI0_engine_replay.json`, `AI0_engine_checkpoints.json` | Replay sequence and checkpoints |
| `AI0_engine_scan_traces.csv` | Scan-by-scan trace (13,108 scans) |

## Reproduce

With Node 22 or later and the LadderLab source at the commit above:

```
node 04_Validation/traces/AI0_replay/replay_AI0.cjs /path/to/ladderlab-main 03_PLC/AI0.json 05_AI/03_Input_Specification/Frozen_Test_Suite.csv /path/to/output
```

SHA-256 of `03_PLC/AI0.json`: `85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037`. SHA-256 of the frozen test suite: `1ee8b65b1392a20f56ab2523b3a37f8a444917b5f0484d91aba9f2a1620a0fcf`.

## Timing notes from the replay

- F-02 (memory clears one scan late) was seen in T01 at scans 206→207, 407→408 and 412→413.
- F-03: committed state durations were 10 ms longer than the nominal preset; ET reached the original preset at the fault scan.
