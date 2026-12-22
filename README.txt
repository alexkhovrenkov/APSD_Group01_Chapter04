APSD Group 01 - Chapter 4: PLC-controlled assembly and quality inspection cell
==============================================================================

Team:        Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez,
             Julissa Barahona
Date:        22.12.2026 (final release, approval AP-10)
Repository:  https://github.com/alexkhovrenkov/APSD_Group01_Chapter04
Simulator:   LadderLab, I/O Trainer
             https://mohammadrezaconstructor.github.io/ladderlab/
             (source: github.com/mohammadrezaconstructor/ladderlab, commit 1d88c77)

The cell receives three parts (milled base, turned part, 3D-printed part),
assembles them one after the other, has the result inspected and routes the
product to GOOD or REJECT. One product at a time; inspection cannot be skipped.


1. WHICH PROGRAM TO RUN
-----------------------
03_PLC/FINAL.json   Final released program (= HAI, byte-identical to
                    03_PLC/HAI.json, SHA-256 ce9bca84001dbd6c9268f7a762a7df51
                    dde4b48d4503addd3529254136379eb4). 104 LD rungs, 118 tags.

Other versions (for the comparison in Part E):
03_PLC/H0.json      Team's own program, frozen before any AI use (git tag
                    h0-freeze). 80 rungs.
03_PLC/AI0.json     First AI proposal, translated to LadderLab without logic
                    changes. 96 rungs.
03_PLC/HAI.json     AI0 + the six corrections accepted by the team. 104 rungs.

All files are LadderLab projects (format "ladderlab-project", scene
"trainer", scan time 10 ms, one LD program "Main").


2. HOW TO RUN IT
----------------
1. Open the simulator URL in a browser.
2. Load 03_PLC/FINAL.json with the "Project" menu in the top bar.
3. Check: machine = I/O Trainer, cycle 10 ms, and the Messages tab says
   "No problems. The program compiles."
4. Press Run. The first scan initializes the program: state S0, all
   counters 0.
5. Set the start-up conditions (section 3).
6. Operate the cell with the trainer switches and push buttons (section 4).
   Shift+click a push button to keep it pressed.
7. Follow states, timers and counters in the Watch panel. To look at single
   scans, press Pause, then Single scan (F10).
   Do not use force (F) in the Watch panel: it overrides the real signal.


3. START-UP CONDITIONS
----------------------
Switches ON:   PermitOK, LatheReady, SteppeReady, HomeClear
Switches OFF:  BasePresent, ClampFB, LatheSeated, SteppeSeated
Buttons:       all released
Expected:      state S0, ReadyLamp ON, all process outputs OFF.
Counters (GoodCount, RejectCount, AbortCount) are reset by the first scan
after Stop -> Run. They are NOT reset by the Reset button.


4. NORMAL CYCLE (test T01)
--------------------------
 1. Press Start (fresh press)               -> S1, FeedBase ON
 2. HomeClear OFF, BasePresent ON           -> S2, ClampCmd ON
 3. ClampFB ON                              -> S3, InsertLathe ON
 4. LatheSeated ON, wait at least 2 s       -> S4, InsertSteppe ON
 5. SteppeSeated ON, wait at least 2 s      -> S5, InspectCmd ON
 6. Press Pass (or Fail), fresh press       -> S6, clamp opens
 7. ClampFB OFF                             -> S7, GoodRoute (or RejectRoute)
 8. BasePresent, LatheSeated, SteppeSeated OFF, HomeClear ON,
    then press Exit                         -> S0, GoodCount (or RejectCount) +1
 9. Restore LatheReady / SteppeReady if you changed them.

Fault and recovery: any timeout, Stop, loss of PermitOK, loss of required
feedback, or Pass and Fail pressed together -> state SF, Alarm ON, all process
outputs OFF, AbortCount +1. The fault stays latched until Reset.
To recover:
  - clear the fixture: BasePresent, ClampFB, LatheSeated, SteppeSeated OFF,
    HomeClear ON
  - PermitOK ON; Stop, Start, Pass, Fail and Exit released
  - press Reset (fresh press)                -> S0
A new cycle needs a fresh Start. Reset is refused while the fixture is
occupied. Counters keep their values.


5. I/O MAP
----------
Inputs (switches)                      Inputs (push buttons)
%IX0.0  PermitOK                       %IX1.0  StartPB
%IX0.1  BasePresent                    %IX1.1  StopPB
%IX0.2  LatheReady                     %IX1.2  ResetPB
%IX0.3  SteppeReady                    %IX1.3  PassPB
%IX0.4  ClampFB                        %IX1.4  FailPB
%IX0.5  LatheSeated                    %IX1.5  ExitPB
%IX0.6  SteppeSeated
%IX0.7  HomeClear

Outputs (lamps)
%QX0.0  FeedBase       %QX0.4  InspectCmd     %QX1.0  ReadyLamp
%QX0.1  ClampCmd       %QX0.5  GoodRoute      %QX1.1  BusyLamp
%QX0.2  InsertLathe    %QX0.6  RejectRoute
%QX0.3  InsertSteppe   %QX0.7  Alarm


6. TIMER AND COUNTER PRESETS
----------------------------
Watchdogs (fault if the state lasts longer):
  S1 load base       WatchLoad      10 s
  S2 clamp           WatchClamp      5 s
  S3 lathe part      WatchLathe      8 s
  S4 printed part    WatchSteppe     8 s
  S5 inspection      WatchInspect   15 s
  S6 release         WatchRelease    5 s
  S7 route / exit    WatchRoute     10 s
Minimum insertion time:
  S3                 DwellLathe      2 s
  S4                 DwellSteppe     2 s
Counters (CTU, PV 9999): GoodCount, RejectCount, AbortCount.
Timers count in 10 ms steps. In FINAL, each watchdog faults exactly at its
preset; the dwell timers complete after 2.010 s.


7. TESTS AND EVIDENCE
---------------------
Frozen test suite:  04_Validation/test_cases.csv (23 rows, T01-T16f;
                    unchanged since h0-freeze)
Results:            04_Validation/results_H0.csv, results_AI0.csv,
                    results_HAI.csv (each 23/23 PASS, run live)
Regression checks:  04_Validation/results_HAI_regression_checks.csv (13/13)
Screenshots/traces: 04_Validation/screenshots/, 04_Validation/traces/
Specification:      02_Specification/APSD-PLC-Specification.pdf,
                    rung_register.csv, tag_table.csv
Assembly:           01_Assembly/
AI part (Part E):   05_AI/ (prompts, raw AI responses, review, translation
                    and correction logs, comparison table, approval log,
                    AI-use disclosure)


8. KNOWN LIMITATIONS
--------------------
- Tested in simulation only. Real sensor delays, contact bounce and a real
  PLC's varying scan time are not represented.
- The PLC does not measure the quality characteristics QC1-QC4. The operator
  enters PASS or FAIL. The limits QC2-QC4 still need instructor approval.
- Aborted parts have no defined destination; the operator clears the fixture
  by hand before Reset.
- Pass and Fail pressed in different scans are not treated as a conflict;
  only both pressed in the same S5 scan cause a fault (as specified).
- The Stop button is a PLC input, not a safety circuit. A real cell needs a
  hardwired emergency stop.
- Not tested: power loss and restart, counter behavior at its limit (9999),
  combined faults, long running sessions.
- LadderLab's timing diagram shows at most 60 s; longer sequences need
  several captures.
