# AI0 LadderLab compatibility checks (E2, A1–A4)

**Date:** 21 December 2026

**Simulator:** LadderLab, I/O Trainer — [https://mohammadrezaconstructor.github.io/ladderlab/](https://mohammadrezaconstructor.github.io/ladderlab/)

**Scan period:** 10 ms

**Execution:** Julissa Barahona ran the checks in LadderLab. She asked ChatGPT 6.2 Sol for guidance on the steps to follow, so that no detail would be missed, and to refine the wording of this file while keeping her observations (AI-use disclosure #13).

**Scope:** Four independent scratch projects; no changes to H0, AI0's raw response or the frozen requirements. Inputs were changed using the Watch value controls, not forced output coils. The simulator scan counter is cumulative across project imports.

**Screenshots:** simulator-window captures, cropped on 21.12.2026 to the LadderLab window (browser tabs and bookmarks removed). The simulator content is unaltered.

| # | Result | Observed behavior | Evidence |
| --- | --- | --- | --- |
| A1 | PASS | At scan 2030, StartPB, A and B were FALSE. Set StartPB TRUE and execute one Single scan (F10). At scan 2031, A and B were both TRUE; the downstream rung read the newly written A within the same scan. | `04_Validation/screenshots/AI0_A1_ScanOrder.jpeg` (scan 2031) |
| A2 | PASS | A TON with PT = T#100ms was enabled by Switch1. At scan 2735, T1.IN = TRUE, T1.ET = T#100ms, T1.Q = TRUE and Lamp1 = TRUE. The T1.Q contact operated the output. The original C1 trial independently established functionality with a 2 s timer. | `04_Validation/screenshots/AI0_A2_TimerContact.jpeg` (scan 2735) |
| A3 | PASS | Rung 1 contained seven parallel NO branches; with only Switch7 TRUE, ParallelOK = TRUE and SeriesOK = FALSE (scan 2736). Rung 2 had seven serial positions with Switch4 OR Switch8 in the middle; with Switch1–3, Switch5–8 TRUE and Switch4 FALSE, both outputs turned TRUE (scan 2737). In a previous run, switching Switch8 FALSE while Switch4 remained FALSE caused SeriesOK to turn FALSE and ParallelOK to remain TRUE (scan 426; observed in Watch, no screenshot). | `04_Validation/screenshots/AI0_A3_SevenParallelBranches.jpeg` (scan 2736); `04_Validation/screenshots/AI0_A3_SevenSeriesWithMidBranch.jpeg` (scan 2737) |
| A4 | PASS | The unspecified internal BOOL TestFalse initialized FALSE and S0 with initial value TRUE initialized TRUE. Both values were changed to their opposites during RUN, then STOP → RUN restored the specified/default values. After restart, TestFalse = FALSE, S0 = TRUE, Lamp1 = FALSE, Lamp2 = TRUE (scan 2030). | `04_Validation/screenshots/AI0_A4_Initialization.jpeg` (scan 2030; shows the state after restart) |

**Summary:** 4/4 compatibility assumptions passed in LadderLab (A3 including the extended check below). These are isolated platform checks, not a validation of AI0's full assembly logic or the frozen functional test suite. No AI0 functional-test pass result or human approval is inferred.

**Coverage note (A3):** the first A3 test used parallel branches with one contact each. AI0 also uses parallel branches with two or more contacts in series in each branch (N27 with seven branches, N32, N34) and a seven-branch group after a series contact (N35). These forms were tested in the extended check below.

## A3 extended check (N27 and N35 rung shapes)

**Scratch project:** `04_Validation/platform_checks/AI0_A3_N27_N35_Extended.json` (LadderLab sandbox, I/O Trainer, 10 ms). Run by Julissa Barahona on 21 December 2026, with the same ChatGPT 6.2 Sol help as above (step guidance and wording; AI-use disclosure #15).

- Rung 1 (N27 shape): seven parallel branches, each with two normally open contacts in series. Lamp1 = (Switch1 AND Button1) OR ... OR (Switch7 AND Button7).
- Rung 2 (N35 shape): a normally open Switch8 contact in series with a group of seven parallel normally open button contacts. Lamp2 = Switch8 AND (Button1 OR ... OR Button7).

Switch1–8: %IX0.0–%IX0.7; Button1–7: %IX1.0–%IX1.6; Lamp1–2: %QX0.0–%QX0.1. All tags are BOOL.

The initial state had all inputs and outputs FALSE at scan 2737. In each case, the listed inputs were set TRUE using Watch value controls (not force controls), then exactly one full scan was executed using Single scan (F10). All other inputs were FALSE. Between cases, all inputs were reset to FALSE and a full scan confirmed both lamps OFF.

| Step | Reset scan | Test scan | Inputs TRUE | Expected | Observed Lamp1 | Observed Lamp2 | Result | Screenshot |
|---|---:|---:|---|---|---|---|---|---|
| 1 | 2737 | 2738 | Switch3 | Lamp1 OFF | OFF | OFF | PASS | `04_Validation/screenshots/AI0_A3_Step01_Switch3_Only.jpeg` |
| 2 | 2739 | 2740 | Switch3, Button3 | Lamp1 ON | ON | OFF | PASS | `04_Validation/screenshots/AI0_A3_Step02_Switch3_Button3.jpeg` |
| 3 | 2741 | 2742 | Switch3, Button4 | Lamp1 OFF | OFF | OFF | PASS | `04_Validation/screenshots/AI0_A3_Step03_Switch3_Button4.jpeg` |
| 4 | 2743 | 2744 | Button5 | Lamp2 OFF | OFF | OFF | PASS | `04_Validation/screenshots/AI0_A3_Step04_Button5_Only.jpeg` |
| 5 | 2745 | 2746 | Switch8, Button5 | Lamp2 ON | OFF | ON | PASS | `04_Validation/screenshots/AI0_A3_Step05_Switch8_Button5.jpeg` |

The reset scans are not captured; each screenshot shows the test scan. `04_Validation/screenshots/AI0_A3_Step05_Full_Rung2.jpeg` shows all seven branches of rung 2 at scan 2746, because the normal view cuts off the bottom of that rung. Screenshots are cropped to the LadderLab window as above.

**Result: PASS (5/5).** LadderLab evaluated both the N27-like and the N35-like rung shapes correctly. Both contacts in a branch were required, contacts from different branches did not combine, and the series contact before the seven-way group was required. No translation is needed for these branch shapes.

This check completes A3. It is not a functional validation of the full AI0 design.
