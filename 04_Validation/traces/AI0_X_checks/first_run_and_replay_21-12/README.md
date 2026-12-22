# AI0 — Additional checks X1–X7: first live run and runtime replay (21.12.2026)

The runtime replay was run by ChatGPT 6.2 Sol in its own environment as supplemental evidence; the files were prepared with ChatGPT (AI-use disclosure #24). It is not a live I/O Trainer test.

Date: 21.12.2026  
Project: unchanged `03_PLC/AI0.json` (96 rungs, I/O Trainer, 10 ms PLC scan).  
SHA-256: `85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037`

## Results

| Check | Official runtime subcases | Live representative | Result |
|---|---:|---|---|
| X1 — feeder missing at insertion entry | 2/2 | LatheReady | PASS |
| X2 — own feeder drops during insertion | 2/2 | LatheReady | PASS |
| X3 — premature seating | 5/5 | SteppeSeated during S3 | PASS |
| X4 — seating pulse vanishes before dwell | 2/2 | LatheSeated | PASS |
| X5 — completion feedback on measured timeout scan | 7/7 | ClampFB on scan 38017 | PASS |
| X6 — base lost in S2–S5 | 4/4 | BasePresent lost during S2 | PASS |
| X7 — fresh Exit before fixture clear | 2/2 | Good route | PASS |
| **Total** | **24/24** | **7/7 categories** | **PASS** |

The seven additional checks in EVALUATION.md §5 are separate from the frozen 23-case test suite and do not change its result. The exhaustive runtime replay uses LadderLab's own compiler, runtime and physical-input interface, with fresh standard initial conditions and zero counters per subcase. A representative cross-check per category was also executed in the live I/O Trainer, with cumulative counters and paused screenshots. An additional live clamp timeout calibration and 14 runtime diagnostics are recorded separately and excluded from the 24-case pass count. No PLC logic, presets, or test acceptance criteria were modified.

## Files

- `runtime_results_AI0_X_summary.csv` — category-level results.
- `runtime_results_AI0_X1-X7.csv` — all runtime subcases and diagnostics.
- `results_AI0_X_live_crosscheck.csv` — live observations, before/after counters, scan numbers and screenshot references.
- `screenshots/` — 13 unannotated live screenshots (browser bar cropped by Claude Code, top 240 px), including before/after clamp deadline and simultaneous-feedback fault.
- `live_screenshot_metadata.json` — scan, input/output states and counters at each capture.
- `AI0_X_scan_traces.csv` — 26,210 scan records.
- `AI0_X_checkpoints.json` — timestamped physical input changes and observation checkpoints.
- `AI0_X_report.json` — run summary, checks and detailed observations.
- `replay_AI0_X_checks.cjs` — replay script; run with Node >=22 against the official LadderLab source (source revision used: 1d88c77bce4494da445a51b211605dc59d91b60a), the unchanged AI0 JSON, and a separate output directory. The script checks the AI0 hash before running.
- `../F02_memory_trace_excerpt.csv` — exact original T01 replay rows from `04_Validation/traces/AI0_replay/AI0_engine_scan_traces.csv`.
- `../F03_watchdog_boundaries.csv` and `../F03_watchdog_boundary_trace_excerpt.csv` — measured timeout and nominal-deadline diagnostics.
- The first AP-06 draft from this package was not kept; it is replaced by `05_AI/16_AI0_Defect_Analysis_AP06.md` (22.12.2026).

The live Trainer was left at S0 with standard initial inputs, ReadyLamp on, the PLC paused, and counters 8/2/36. The full live run of 22.12.2026 continues from these counters: see `04_Validation/results_AI0_X_checks.csv`.
