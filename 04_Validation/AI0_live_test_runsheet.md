# AI0 live test run sheet

Date: 21.12.2026  
Project: AI0; I/O Trainer; 10 ms PLC scan cycle.  
Tested by: Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez, Julissa Barahona (live I/O Trainer). Observations recorded and text written with ChatGPT 6.2 Sol (AI-use disclosure #22).

## Part 1: AP-05 spot check

The loaded LadderLab project was checked against the six specified raw-response rungs using LadderLab’s ST equivalent. The imported project SHA-256 matches the prepared AI0.json: `85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037`. The program was not modified.

| Rung | Raw response logic | Loaded LadderLab equivalent | Same? |
|---|---|---|---|
| N09 | TON WatchLoad: S1, PT=T#10s | `WatchLoad(IN := S1, PT := T#10s);` | Yes |
| N16 | TON DwellLathe: S3, PT=T#2s | `DwellLathe(IN := S3, PT := T#2s);` | Yes |
| N54 | NextS1 = StartOK ∨ (S1 ∧ ¬TrS1S2 ∧ ¬FaultRequest) | `NextS1 := StartOK OR S1 AND NOT TrS1S2 AND NOT FaultRequest;` | Yes |
| N71 | FaultLatched = (AbortEvent ∨ FaultLatched) ∧ ¬ResetAccept | `FaultLatched := (AbortEvent OR FaultLatched) AND NOT ResetAccept;` | Yes |
| N73 | FeedBase = OutPermit ∧ S1 ∧ ¬BasePresent | `FeedBase := OutPermit AND S1 AND NOT BasePresent;` | Yes |
| N83 | CTU GoodCount: CU=CompleteGood, R=FirstScan, PV=9999 | `GoodCount(CU := CompleteGood, R := FirstScan, PV := 9999);` | Yes |

**AP-05 technical spot check: 6/6 match.** Team approval: AP-05 approved by Julissa Barahona and Mario Enrique Iraheta Lopez on 21.12.2026 (`05_AI/13_Human_Approval_Log.csv`).

## Part 2: Live validation results

**17/17 PASS.** All fourteen fault tests reached SF with only Alarm active and exactly one Abort increment. The three non-fault scenarios behaved as required.

The original run began at Good/Reject/Abort = 1/1/3 and ended at 4/2/17. The last two tests (T14a and T15) have original-run screenshots. For the other fifteen tests, repeat runs on the unchanged project were conducted to replace temporary captures lost during the T14a session interruption; all results agreed. The repeat run began at 4/2/17. The table below reports the actual before/after counts from the run corresponding to each included screenshot, not a single continuous run. The separate first-run CSV preserves the original 17 observations and counts.

| Test | Counters before (G/R/A) | Counters after (G/R/A) | Final state | What was observed | PASS / FAIL | Screenshot names | Evidence run |
|---|---|---|---|---|---|---|---|
| T05 | 4/2/17 | 4/2/18 | SF | ClampFB stayed OFF in S2; SF/Alarm, InsertLathe OFF. | PASS | AI0_T05_clamp_watchdog_fault.jpeg | Repeat |
| T06 | 4/2/18 | 4/2/19 | SF | LatheSeated OFF in S3; SF/Alarm, InsertSteppe OFF. | PASS | AI0_T06_lathe_watchdog_fault.jpeg | Repeat |
| T07 | 4/2/19 | 4/2/20 | SF | SteppeSeated OFF in S4; SF/Alarm, InspectCmd OFF. | PASS | AI0_T07_steppe_watchdog_fault.jpeg | Repeat |
| T16a | 4/2/20 | 4/2/21 | SF | ClampFB lost in S3, scan 26087→26088: SF, only Alarm. | PASS | AI0_T16a_clamp_lost_S3.jpeg | Repeat |
| T16b | 4/2/21 | 4/2/22 | SF | ClampFB lost in S4, scan 26439→26440: SF, only Alarm. | PASS | AI0_T16b_clamp_lost_S4.jpeg | Repeat |
| T16c | 4/2/22 | 4/2/23 | SF | ClampFB lost in S5, scan 26989→26990: SF, only Alarm. | PASS | AI0_T16c_clamp_lost_S5.jpeg | Repeat |
| T16d | 4/2/23 | 4/2/24 | SF | LatheSeated lost in S4, scan 27333→27334: SF, only Alarm. | PASS | AI0_T16d_lathe_lost_S4.jpeg | Repeat |
| T16e | 4/2/24 | 4/2/25 | SF | LatheSeated lost in S5, scan 27876→27877: SF, only Alarm. | PASS | AI0_T16e_lathe_lost_S5.jpeg | Repeat |
| T16f | 4/2/25 | 4/2/26 | SF | SteppeSeated lost in S5, scan 28408→28409: SF, only Alarm. | PASS | AI0_T16f_steppe_lost_S5.jpeg | Repeat |
| T11 | 4/2/26 | 4/2/27 | SF | Permit loss in S5: scan 28969→28970, SF/Alarm; Permit restored without Reset at 28971, SF retained; only one Abort. | PASS | AI0_T11_first_output_after_permit_loss.jpeg; AI0_T11_fault_retained.jpeg | Repeat |
| T09 | 4/2/27 | 4/2/28 | SF | Both PASS and FAIL TRUE before scan 29498→29499; SF/Alarm; Good and Reject unchanged. | PASS | AI0_T09_both_buttons_fault.jpeg | Repeat |
| T08a | 4/2/28 | 4/2/29 | SF | Early PASS held through S5 (scans 30024 and 30941); watchdog later expired, SF/Alarm. | PASS | AI0_T08a_held_pass_watchdog_fault.jpeg | Repeat |
| T13 | 4/2/29 | 4/2/30 | SF | ClampFB stuck ON in S6; SF/Alarm, both routes OFF. | PASS | AI0_T13_release_watchdog_fault.jpeg | Repeat |
| T14b | 4/2/30 | 4/2/31 | SF | S7 GoodRoute at scan 33166; fixture remained occupied, no Exit; SF/Alarm, Good unchanged. | PASS | AI0_T14b_route_watchdog_fault.jpeg | Repeat |
| T08b | 4/2/31 | 4/2/31 | S6 | Early PASS ignored in S5; released then fresh PASS entered S6, counters unchanged. | PASS | AI0_T08b_fresh_pass_accepted.jpeg | Repeat |
| T14a | 2/1/17 | 2/1/17 | S7 | Exit held in S6 for 1.88 s of simulated time, then fixture cleared in S7; held 1.44 s after clearing, no count. | PASS | AI0_T14a_held_exit_no_count.jpeg | Original |
| T15 | 3/1/17 | 4/2/17 | S0 | S0 with Start and Exit held 2.17 s (scan 22543), no restart; RejectRoute with held Exit at 23465, no count; fresh Exit led to S0 at 23467, Reject +1. | PASS | AI0_T15_held_start_no_restart.jpeg; AI0_T15_held_exit_no_count.jpeg; AI0_T15_two_cycles_done.jpeg | Original |

## Cleanup and timing notes

- Original T08b cleanup: 1/1/17 → 2/1/17; original T14a cleanup: 2/1/17 → 3/1/17. These were outside their scored endpoints.
- Repeat T08b cleanup: 4/2/31 → 5/2/31; final simulator paused in S0, ReadyLamp ON, no Alarm.
- Watchdog screenshots show the paused state observed after expiry, not necessarily the exact first scan on which the watchdog output asserted. One-scan interlocks and conflict checks used the single-scan control.
- The screenshots were captured at 3600 × 2260. In the repository the top 240 px (browser tabs and bookmarks) were cropped by Claude Code; nothing else changed.
- No changes were made to AI0 logic or timer presets.

## Files

- `04_Validation/traces/AI0_live_results_with_evidence.csv`: the 17 results matched to screenshot scan and counters.
- `04_Validation/traces/AI0_live_first_run_observations.csv`: all 17 original-run observations.
- `04_Validation/traces/AI0_screenshot_observations.json`: capture scan numbers, state, counters, and available input/output values.
- `04_Validation/traces/AI0_loaded_ST_equivalent.txt`: exported read-only logic of the LadderLab project.
- `04_Validation/screenshots/`: 20 named evidence screenshots (cropped as above).
