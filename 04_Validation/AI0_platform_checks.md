# AI0 LadderLab compatibility checks (E2, A1–A4)

**Date:** 21 December 2026

**Simulator:** LadderLab, I/O Trainer — [https://mohammadrezaconstructor.github.io/ladderlab/](https://mohammadrezaconstructor.github.io/ladderlab/)

**Scan period:** 10 ms

**Execution:** Julissa Barahona ran the checks in LadderLab. She asked ChatGPT 6.2 Sol for guidance on the steps to follow, so that no detail would be missed, and to refine the wording of this file while keeping her observations (AI-use disclosure #13).

**Scope:** Four independent scratch projects; no changes to H0, AI0's raw response or the frozen requirements. Inputs were changed using the Watch value controls, not forced output coils. The simulator scan counter is cumulative across project imports.

**Screenshots:** simulator-window captures, cropped on 21.12.2026 to the LadderLab window (browser tabs and bookmarks removed). The simulator content is unaltered.

| # | Result | Observed behavior | Evidence |
| --- | --- | --- | --- |
| A1 | PASS | At scan 2030, StartPB, A and B were FALSE. Set StartPB TRUE and execute one Single scan (F10). At scan 2031, A and B were both TRUE; the downstream rung read the newly written A within the same scan. | `screenshots/AI0_A1_ScanOrder.jpeg` (scan 2031) |
| A2 | PASS | A TON with PT = T#100ms was enabled by Switch1. At scan 2735, T1.IN = TRUE, T1.ET = T#100ms, T1.Q = TRUE and Lamp1 = TRUE. The T1.Q contact operated the output. The original C1 trial independently established functionality with a 2 s timer. | `screenshots/AI0_A2_TimerContact.jpeg` (scan 2735) |
| A3 | PASS | Rung 1 contained seven parallel NO branches; with only Switch7 TRUE, ParallelOK = TRUE and SeriesOK = FALSE (scan 2736). Rung 2 had seven serial positions with Switch4 OR Switch8 in the middle; with Switch1–3, Switch5–8 TRUE and Switch4 FALSE, both outputs turned TRUE (scan 2737). In a previous run, switching Switch8 FALSE while Switch4 remained FALSE caused SeriesOK to turn FALSE and ParallelOK to remain TRUE (scan 426; observed in Watch, no screenshot). | `screenshots/AI0_A3_SevenParallelBranches.jpeg` (scan 2736); `screenshots/AI0_A3_SevenSeriesWithMidBranch.jpeg` (scan 2737) |
| A4 | PASS | The unspecified internal BOOL TestFalse initialized FALSE and S0 with initial value TRUE initialized TRUE. Both values were changed to their opposites during RUN, then STOP → RUN restored the specified/default values. After restart, TestFalse = FALSE, S0 = TRUE, Lamp1 = FALSE, Lamp2 = TRUE (scan 2030). | `screenshots/AI0_A4_Initialization.jpeg` (scan 2030; shows the state after restart) |

**Summary:** 4/4 compatibility assumptions passed in LadderLab. These are isolated platform checks, not a validation of AI0's full assembly logic or the frozen functional test suite. No AI0 functional-test pass result or human approval is inferred.

**Coverage note (A3):** the test used parallel branches with one contact each. AI0 also uses parallel branches with two or more contacts in series in each branch (N27 with seven branches, N32, N34) and a seven-branch group after a series contact (N35). These forms were not tested separately.
