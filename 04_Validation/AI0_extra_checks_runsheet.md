# AI0 additional checks X1–X7 — completed run sheet

Program: `03_PLC/AI0.json` (unchanged); I/O Trainer; 10 ms PLC scan.

Date: 22.12.2026  |  Tested by: Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez and Julissa Barahona (live I/O Trainer, 21.12 and 22.12.2026)  
Observations sorted and wording refined with ChatGPT 6.2 Sol (AI-use disclosure #24)

**Result: 13/13 scored rows PASS; X5 run 1 calibration recorded separately.** All seven additional check categories pass; the 23 frozen test results and acceptance criteria remain unchanged.

| Check | Counters before (G/R/A) | Counters after (G/R/A) | Final state | Key scan numbers | What was observed | PASS / FAIL | Screenshot(s) |
|---|---|---|---|---|---|---|---|
| X1a | 8/2/36 | 8/2/37 | SF | 38021: LatheReady OFF in S1; 38022: S2; 38023: SF | Fault at attempted S3 entry; InsertLathe OFF; Alarm only. | PASS | `04_Validation/screenshots/AI0_X1a_lathe_ready_lost.jpeg` |
| X1b | 8/2/37 | 8/2/38 | SF | 38029: SteppeReady OFF in S3; 38345: observed SF | Fault observed after lathe dwell; InsertSteppe OFF at observation. Prior exhaustive scan replay confirms fault on attempted S4 entry, with no InsertSteppe pulse. | PASS | `04_Validation/screenshots/AI0_X1b_steppe_ready_lost.jpeg` |
| X2 | 8/2/38 | 9/2/38 | S0 | 38351: LatheReady OFF in S3; 38667: S4; 38668: SteppeReady OFF in S4; 38870: S5; 38875: S0 | Both drops during own insertions allowed; no fault; Good +1. ReadyLamp OFF until feeder readiness restored. | PASS | `04_Validation/screenshots/AI0_X2_ready_lost_during_insertion.jpeg`; `04_Validation/screenshots/AI0_X2_completed_good.jpeg` |
| X3a | 9/2/38 | 9/2/39 | SF | 38879: LatheSeated ON → SF | Immediate fault in S2; no need to continue the cycle; Alarm only. | PASS | `04_Validation/screenshots/AI0_X3a_lathe_seated_early.jpeg` |
| X3b | 9/2/39 | 9/2/40 | SF | 38885: SteppeSeated ON → SF | Immediate fault in S3; no need to continue; Alarm only. | PASS | `04_Validation/screenshots/AI0_X3b_steppe_seated_early.jpeg` |
| X4a | 9/2/40 | 9/2/41 | SF | 38890: S3 entry; 38891 ON; 38944 OFF; 39334 S3; 39790 SF observed | 530 ms pulse; S3 still active 4.440 s after entry; no advance; eventual watchdog fault. | PASS | `04_Validation/screenshots/AI0_X4a_lathe_seat_pulse_no_advance.jpeg`; `04_Validation/screenshots/AI0_X4a_lathe_watchdog_fault.jpeg` |
| X4b | 9/2/41 | 9/2/42 | SF | 40133: S4 observed; 40134 ON; 40186 OFF; 40579 S4; 40916 SF observed | 520 ms pulse; S4 still active after dwell; no advance; eventual watchdog fault. | PASS | `04_Validation/screenshots/AI0_X4b_steppe_seat_pulse_no_advance.jpeg`; `04_Validation/screenshots/AI0_X4b_steppe_watchdog_fault.jpeg` |
| X5 run 1 | 9/2/43 | 9/2/44 | SF | 41502 entry; 42002 ET_before=4990 ms Q=FALSE; 42003 ET=5000 ms Q=TRUE | First SF at 5010 ms after S2 entry. ET and Q read from expanded WatchClamp. Calibration only. | INFO | `04_Validation/screenshots/AI0_X5_run1_last_scan_before_SF.jpeg`; `04_Validation/screenshots/AI0_X5_run1_first_SF.jpeg` |
| X5 run 2 | 9/2/44 | 9/2/45 | SF | 42007 entry; 42507 ET=4990 ms Q=FALSE; 42508 ClampFB ON, ET=5000 ms Q=TRUE | Timeout wins at measured fault scan; no transition to S3; Alarm only; Abort +1. | PASS | `04_Validation/screenshots/AI0_X5_run2_before_feedback.jpeg`; `04_Validation/screenshots/AI0_X5_feedback_in_timeout_scan.jpeg` |
| X6a | 9/2/45 | 9/2/46 | SF | 42512 S2 → 42513 SF | Immediate fault on BasePresent OFF; Alarm only. | PASS | `04_Validation/screenshots/AI0_X6a_base_lost_S2.jpeg` |
| X6b | 9/2/46 | 9/2/47 | SF | 42518 S3 → 42519 SF | Immediate fault on BasePresent OFF; Alarm only. | PASS | `04_Validation/screenshots/AI0_X6b_base_lost_S3.jpeg` |
| X6c | 9/2/47 | 9/2/48 | SF | 42827 S4 → 42828 SF | Immediate fault on BasePresent OFF; Alarm only. | PASS | `04_Validation/screenshots/AI0_X6c_base_lost_S4.jpeg` |
| X6d | 9/2/48 | 9/2/49 | SF | 43354 S5 → 43355 SF | Immediate fault on BasePresent OFF; Alarm only. | PASS | `04_Validation/screenshots/AI0_X6d_base_lost_S5.jpeg` |
| X7 | 9/2/49 | 10/2/49 | S0 | 43931 S7; 43932 Exit → S7; 43933 button released; 43934 clear → S0; 44285 S0 | Fresh Exit remembered while occupied; Good +1 on clearing without another Exit; count unchanged 3.510 s later. | PASS | `04_Validation/screenshots/AI0_X7_exit_pulse_while_occupied.jpeg`; `04_Validation/screenshots/AI0_X7_exit_before_clear_completes.jpeg`; `04_Validation/screenshots/AI0_X7_count_stable_after_2s.jpeg` |

## X5 calibration details

- ET before the first SF scan: **T#4s990ms** (4,990 ms), Q=FALSE, scan 42002.
- First SF: **42003**, ET=T#5s (5,000 ms), Q=TRUE; 5,010 ms from S2 entry 41502.
- Repeat: ClampFB ON sampled at 42508, ET=T#5s, Q=TRUE, SF/Alarm, Abort +1. This is a PASS under X5's measured-timeout criterion.

## Execution notes

- Standard input conditions restored and fault reset after each fault; counters were retained. PLC snapshots were paused. Single-scan events were sampled with the Single scan control; timers progressed using normal simulation speed or 0.25×. Values shown as an observed scan after continuously running are not claimed to be the exact transition scan.
- The first calibration pause overshot the first SF scan: S2 entry 40920, SF observed at 41498; counters 9/2/42 → 9/2/43. Evidence: `04_Validation/screenshots/AI0_X5_calibration_overshoot.jpeg`. This was a procedural observation outside the scored runs, not a PLC test failure. A slower calibration captured the first fault scan exactly; the counter difference between X4b and X5 run 1 is due to the extra abort.
- X2 combined both feeder drops in one cycle. The two individual variations and all seven watchdog tie cases are also covered by the separate official-runtime replay from 21.12.2026 (24/24 subcases; not part of the 13/13 live-row score; run by ChatGPT 6.2 Sol; `04_Validation/traces/AI0_X_checks/first_run_and_replay_21-12/`).
- X3a and X3b stopped at SF immediately; remaining normal-cycle actions were not required once fault occurred.
- Browser tabs/address/bookmarks were removed from the screenshots; all simulation content is retained. A first, shorter live run on 21.12.2026 (counters 5/2/31 → 8/2/36) is kept in `04_Validation/traces/AI0_X_checks/first_run_and_replay_21-12/` (`results_AI0_X_live_crosscheck.csv`); this run continues from its final counters 8/2/36. The live Watch timer/memory values read at the stated scans are recorded in the accompanying data files. They are not necessarily in the visible scrolled portion of each screenshot.
- Final after X7: S0, ReadyLamp, counters 10/2/49. The subsequent F-02 and F-03 diagnostics were separate from these checks; the final paused session returned to S0 with standard inputs, ReadyLamp and counters 11/2/50.

## Further defect analysis

F-02 and F-03 were observed directly in additional scan-level diagnostics after the scored runs. See `05_AI/16_AI0_Defect_Analysis_AP06.md` together with the live scan excerpts, runtime evidence and screenshots. No PLC logic was corrected or changed.
