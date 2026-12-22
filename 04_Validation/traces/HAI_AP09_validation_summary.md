# HAI retest — AP-09 evidence

**Written with ChatGPT 6.2 Sol (AI-use disclosure #30). Live tests run by Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez and Julissa Barahona. This first summary lists tests that were still outstanding at the time; they were completed live afterwards, see `HAI_AP09_live_continuation_summary.md`. The final results are in `04_Validation/results_HAI.csv`.**


Date: 22.12.2026

## Execution method

- Unchanged `03_PLC/HAI.json` SHA-256: `ce9bca84001dbd6c9268f7a762a7df51dde4b48d4503addd3529254136379eb4`.
- Frozen test suite SHA-256: `1ee8b65b1392a20f56ab2523b3a37f8a444917b5f0484d91aba9f2a1620a0fcf` (matches both repository copies).
- LadderLab I/O Trainer, 10 ms scan; 104 rungs, 118 tags.
- All 23 frozen tests and six targeted regression cases were executed in LadderLab's official runtime under Node.js (source commit `1d88c77bce4494da445a51b211605dc59d91b60a`). The replay changes physical inputs only and executes discrete 10 ms scans. Each case uses a newly initialized runtime, so the replay counters and scan numbers are local to the test. It checks the committed state, outputs, counters, interlocks and timers after each scan.
- Separate live I/O Trainer observations were collected for T01–T07, T10, T12, T16a, T16b and RC-F02a; T03's specified one-second waits were only established by replay. Live counters are cumulative; live scan numbers are not interchangeable with replay scan numbers.
- The original capture session reset before saving images. A continuation session recovered the paused T07 screenshot and completed additional live T10, T12, T16a and T16b checks. Eight genuine screenshots are included (browser chrome removed only). T12 was observed through the scan following reset release; full waiting behavior is covered in replay. Live observation and runtime numbers are kept separate. Exact watchdog timings and all remaining checks are supported by runtime traces, not by live F10 screenshots. AP-09 human sign-off remains pending.

## Results

| Measure | Observed |
|---|---:|
| Frozen tests passed in runtime | 23/23 |
| Targeted F-02/F-03 checks passed in runtime | 6/6 |
| Watchdog timing checks at exact presets | 7/7 |
| Regression checks total | 13/13 |
| Scan records | 15,239 |
| Compilation or runtime assertion failures | 0 |

All three stored seen-memory tags clear on the respective event scan. Clamp feedback at 4990 ms advances normally; feedback at 5000 ms faults with Alarm and no InsertLathe. All seven watchdogs have zero scan timing offset relative to their presets. Minimum dwell settings were not changed.

## Outstanding live evidence

- Live frozen tests not yet performed: T08a, T08b, T09, T11, T13, T14a, T14b, T15, T16c, T16d, T16e, T16f.
- T03 timed waits and T12 longer post-reset wait have runtime evidence only. T01–T06 and RC-F02a initial screenshots were not preserved.
- All seven exact watchdog boundary captures and live RC-F02b/c and RC-F03a/b/c still require GUI evidence if required for approval. Runtime validation has already executed and passed all of these.
- No human approval, name or engineering-time entry has been made.

## Evidence files

- `results_HAI.csv`: 23 frozen results, with runtime method and separate live observations identified.
- `results_HAI_regression_checks.csv`: 13 regression rows (six targeted tests + seven watchdog timings).
- `traces/HAI_replay/HAI_engine_scan_traces.csv`: all 15,239 completed scans, including sampled inputs, committed states, outputs, counter values, memory tags, and timers.
- `traces/HAI_replay/case_traces/`: separate actual scan traces for each frozen test and targeted check.
- `traces/HAI_replay/HAI_F02_F03_event_excerpt.csv`: event and neighboring scan rows.
- `traces/HAI_replay/HAI_watchdog_boundaries.csv`: exact watchdog timings.
- `traces/HAI_live_observations.csv` and `traces/HAI_live_setup_attempts.csv`: observations from the live I/O Trainer, including unsuccessful input setup attempts (not valid PLC stimuli).
- `traces/HAI_replay/replay_HAI.cjs`: reproducible harness adapted from the unchanged AI0 replay.

## Reproduce

With Node.js >=22 and the official LadderLab source at the stated commit:

```sh
node 04_Validation/traces/HAI_replay/replay_HAI.cjs /path/to/ladderlab-main 03_PLC/HAI.json 05_AI/03_Input_Specification/Frozen_Test_Suite.csv /path/to/output
```

The original HAI program and test suite were not edited. No AP-09 human approval or human engineering time is recorded here: the team must complete and approve the required live evidence and record its actual human time. Runtime execution and live observation occurred on 22.12.2026 between 11:44 and 12:00 CET; this is the testing session interval, not a human engineering time claim.

Continuation session: 22.12.2026, approximately 12:12–12:25 CET. This is a simulator session interval, not a human engineering time entry. New screenshot index: `traces/HAI_live_screenshot_index.csv`.
