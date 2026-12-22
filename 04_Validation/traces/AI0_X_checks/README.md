# AI0 additional checks X1–X7: supporting files

Program: unchanged `03_PLC/AI0.json` (SHA-256 `85123f73…`). I/O Trainer, 10 ms scan.

These checks come from EVALUATION.md section 5 ("Additional checks"). They are not part of the frozen test suite and do not change it.

## Where things are

| What | File |
|---|---|
| Live results, 22.12.2026 (13/13 scored rows PASS) | `04_Validation/results_AI0_X_checks.csv` |
| Completed run sheet with notes | `04_Validation/AI0_extra_checks_runsheet.md` |
| Screenshots (28) | `04_Validation/screenshots/AI0_X*`, `AI0_F02_*`, `AI0_F03_*` |
| Scan, state, counters and I/O at each screenshot | `live_screenshot_metadata_22-12.json` |
| F-02 live and replay scan excerpts | `F02_live_memory_trace_excerpt.csv`, `F02_memory_trace_excerpt.csv` |
| F-03 live and replay scan excerpts | `F03_live_clamp_boundary_trace_excerpt.csv`, `F03_watchdog_boundaries.csv`, `F03_watchdog_boundary_trace_excerpt.csv` |
| AP-06 defect analysis (proposal) | `05_AI/16_AI0_Defect_Analysis_AP06.md` |
| First, shorter live run and the runtime replay, 21.12.2026 | `first_run_and_replay_21-12/` |

## Order of the runs

1. **21.12.2026, first live run:** one representative case per check, counters 5/2/31 → 8/2/36. See `first_run_and_replay_21-12/results_AI0_X_live_crosscheck.csv`.
2. **21.12.2026, runtime replay:** 24/24 subcases. ChatGPT 6.2 Sol ran it in its own environment with LadderLab's official runtime (source revision `1d88c77…`), so it is supplemental, not a live test.
3. **22.12.2026, full live run:** all 13 scored rows, starting at 8/2/36. Then the F-02 and F-03 scan diagnostics, ending at 11/2/50.

The counters continue without a gap from one run to the next.

WatchClamp ET/Q and the memory bits were read live in the Watch panel at the stated scans. They are recorded in the CSV excerpts, but are not always in the visible part of each screenshot.
