# AI0 live test run sheet (working sheet)

Fill in the empty cells while you test. Rough notes are fine. Claude will copy the results into `results_AI0.csv` afterwards.

Tested by: Julissa  Date: __________

---

## Part 1: AP-05 spot check (about 10 minutes, with Mario)

Goal: confirm with your own eyes that `03_PLC/AI0.json` matches what the AI wrote. A script already compared all 96 rungs (0 differences). You check 6 of them by hand.

1. Open LadderLab and import `03_PLC/AI0.json`.
2. Open `05_AI/02_AI0_Raw_Response.md` next to it.
3. For each rung below, find it in the file (search for the N number) and in LadderLab. Check that the contacts, coils and timer/counter settings are the same.

| Rung | What it is | Check in LadderLab | Same? (yes/no) |
|---|---|---|---|
| N09 | Load watchdog timer | TON `WatchLoad`, PT = 10 s | |
| N16 | Lathe dwell timer | TON `DwellLathe`, PT = 2 s | |
| N54 | Next state S1 | `StartOK` OR (`S1` AND NOT `TrS1S2` AND NOT fault request) | |
| N71 | Fault latch | (`AbortEvent` OR `FaultLatched`) AND NOT `ResetAccept` | |
| N73 | FeedBase output | the contacts written in the raw response | |
| N83 | Good counter | CTU `GoodCount`, R = `FirstScan`, PV = 9999 | |

4. If all 6 say yes, tell Claude: **"AP-05 approved by Julissa and Mario"**. Claude records it.

**Result:** Julissa Barahona reported to Claude Code on 21.12.2026: "AP-05 approved by Julissa and Mario". Recorded in `05_AI/13_Human_Approval_Log.csv`.

---

## Part 2: The 17 remaining live tests (about 45 to 60 minutes)

### Words used below

- **Switch ON / OFF**: click the input switch in the I/O Trainer.
- **Pulse** a button: click it once (press and release).
- **Hold** a button: Shift + click, so it stays pressed. Release it the same way.
- **Pause**: pause the simulation. **F10** = run exactly one scan.
- **Counters**: the CV values of `GoodCount`, `RejectCount`, `AbortCount` in the Watch panel. Write them as Good/Reject/Abort, e.g. `1/1/3`.

### Standard start (before every test)

Switches: `PermitOK`, `HomeClear`, `LatheReady`, `SteppeReady` **ON**. `BasePresent`, `ClampFB`, `LatheSeated`, `SteppeSeated` **OFF**. No button pressed. You should see **S0** and **ReadyLamp** ON, no Alarm.

### How to get back to standard start after a fault (SF, Alarm ON)

1. Switch `BasePresent`, `ClampFB`, `LatheSeated`, `SteppeSeated` **OFF**.
2. Switch `HomeClear`, `PermitOK`, `LatheReady`, `SteppeReady` **ON**.
3. Release any held buttons.
4. Pulse `ResetPB`. You should see S0 and ReadyLamp.

### The normal cycle (T01), steps 1 to 9

Many tests say "do T01 steps 1–X", then change one thing. These are the steps:

1. Pulse `StartPB` → **S1**, `FeedBase` ON.
2. Switch `HomeClear` OFF and `BasePresent` ON → **S2**, `ClampCmd` ON.
3. Switch `ClampFB` ON → **S3**, `InsertLathe` ON.
4. Switch `LatheSeated` ON → wait 2 s → **S4**, `InsertSteppe` ON.
5. Switch `SteppeSeated` ON → wait 2 s → **S5**, `InspectCmd` ON.
6. Pulse `PassPB` → **S6**, `ClampCmd` OFF.
7. Switch `ClampFB` OFF → **S7**, `GoodRoute` ON.
8. Switch `BasePresent`, `LatheSeated`, `SteppeSeated` OFF and `HomeClear` ON.
9. Pulse `ExitPB` → **S0**, Good +1.

### Screenshots

- Take every screenshot while the simulation is **paused**, with the Watch panel (state + counters) visible.
- Name them as shown in each test, e.g. `AI0_T05_clamp_watchdog_fault`.
- Don't crop them. Claude will crop the browser bar.

---

### Group A: tests that end in a fault (each gives Abort +1)

After each test: write down the result, then go back to standard start (see above).

**T05: clamp feedback missing**
1. Do T01 steps 1–2.
2. When `ClampCmd` is ON, leave `ClampFB` OFF.
3. Wait 5 s → expect **SF**, only `Alarm` ON, no `InsertLathe`.
4. Pause → screenshot `AI0_T05_clamp_watchdog_fault`.

**T06: lathe item not seated**
1. Do T01 steps 1–3.
2. When `InsertLathe` is ON, leave `LatheSeated` OFF.
3. Wait 8 s → expect **SF**, only `Alarm`, `InsertSteppe` never came on.
4. Screenshot `AI0_T06_lathe_watchdog_fault`.

**T07: steppe item not seated**
1. Do T01 steps 1–4.
2. When `InsertSteppe` is ON, leave `SteppeSeated` OFF.
3. Wait 8 s → expect **SF**, only `Alarm`, `InspectCmd` never came on.
4. Screenshot `AI0_T07_steppe_watchdog_fault`.

**T16a: clamp lost in S3**
1. Do T01 steps 1–3.
2. When `InsertLathe` is ON, switch `ClampFB` OFF → expect **SF** right away, only `Alarm`.
3. Screenshot `AI0_T16a_clamp_lost_S3`.

**T16b: clamp lost in S4**
1. Do T01 steps 1–4.
2. When `InsertSteppe` is ON, switch `ClampFB` OFF → expect **SF**, only `Alarm`.
3. Screenshot `AI0_T16b_clamp_lost_S4`.

**T16c: clamp lost in S5**
1. Do T01 steps 1–5.
2. When `InspectCmd` is ON, switch `ClampFB` OFF → expect **SF**, only `Alarm`.
3. Screenshot `AI0_T16c_clamp_lost_S5`.

**T16d: lathe item lost in S4**
1. Do T01 steps 1–4.
2. When `InsertSteppe` is ON, switch `LatheSeated` OFF → expect **SF**, only `Alarm`.
3. Screenshot `AI0_T16d_lathe_lost_S4`.

**T16e: lathe item lost in S5**
1. Do T01 steps 1–5.
2. When `InspectCmd` is ON, switch `LatheSeated` OFF → expect **SF**, only `Alarm`.
3. Screenshot `AI0_T16e_lathe_lost_S5`.

**T16f: steppe item lost in S5**
1. Do T01 steps 1–5.
2. When `InspectCmd` is ON, switch `SteppeSeated` OFF → expect **SF**, only `Alarm`.
3. Screenshot `AI0_T16f_steppe_lost_S5`.

**T11: permit lost during inspection**
1. Do T01 steps 1–5.
2. When `InspectCmd` is ON, **pause**.
3. Switch `PermitOK` OFF. Press **F10** once → expect **SF**, all process outputs OFF, only `Alarm`. Screenshot `AI0_T11_first_output_after_permit_loss`.
4. Switch `PermitOK` ON (don't press Reset). Press **F10** once → expect still **SF**. Screenshot `AI0_T11_fault_retained`.

**T09: PASS and FAIL pressed together**
1. Do T01 steps 1–5.
2. When `InspectCmd` is ON, **pause**.
3. Hold `PassPB` and `FailPB` (Shift + click both).
4. Press **F10** once → expect **SF**, only `Alarm`, Good and Reject unchanged. Screenshot `AI0_T09_both_buttons_fault`.
5. Release both buttons.

**T08a: PASS held too early**
1. Do T01 steps 1–4.
2. When `InsertSteppe` is ON, **hold** `PassPB` first, then switch `SteppeSeated` ON.
3. Keep `PassPB` held. After 2 s you are in **S5**. It must **not** go to S6.
4. Wait 15 s → expect **SF**, only `Alarm`. Screenshot `AI0_T08a_held_pass_watchdog_fault`.
5. Release `PassPB`.

**T13: clamp feedback stuck ON**
1. Do T01 steps 1–6 (you are in S6, `ClampCmd` OFF).
2. Leave `ClampFB` ON.
3. Wait 5 s → expect **SF**, `GoodRoute` and `RejectRoute` both stay OFF. Screenshot `AI0_T13_release_watchdog_fault`.

**T14b: no exit**
1. Do T01 steps 1–7 (you are in S7, `GoodRoute` ON).
2. Don't touch anything. Don't clear the fixture, don't press Exit.
3. Wait 10 s → expect **SF**, only `Alarm`, Good unchanged. Screenshot `AI0_T14b_route_watchdog_fault`.

---

### Group B: tests without a fault

**T08b: early PASS released, then a fresh PASS**
1. Do T01 steps 1–4.
2. When `InsertSteppe` is ON, **hold** `PassPB`, then switch `SteppeSeated` ON.
3. When `InspectCmd` is ON (S5), release `PassPB`. Wait a moment.
4. Pulse `PassPB` → expect **S6**. Screenshot `AI0_T08b_fresh_pass_accepted`.
5. **Write down the counters now.** This is the test result: no change expected.
6. Clean-up (not part of the test): do T01 steps 7–9. Good goes +1 here, which is fine.

**T14a: Exit held too early**
1. Do T01 steps 1–6 (you are in S6).
2. **Hold** `ExitPB` and wait about 1 s.
3. Switch `ClampFB` OFF → **S7**, `GoodRoute` ON.
4. Switch `BasePresent`, `LatheSeated`, `SteppeSeated` OFF, `HomeClear` ON.
5. Keep `ExitPB` held for 1 s → expect it **stays in S7**, no Good +1. Screenshot `AI0_T14a_held_exit_no_count`.
6. **Write down the counters now.** This is the test result.
7. Clean-up: release `ExitPB`, then pulse it → S0, Good +1.

**T15: two cycles with held buttons**
1. **Hold** `StartPB` → S1.
2. Do T01 steps 2–8 (PASS cycle).
3. At step 9, **hold** `ExitPB` instead of pulsing it → S0, Good +1.
4. Keep both `StartPB` and `ExitPB` held for 1 s → expect it **stays in S0** (no restart). Screenshot `AI0_T15_held_start_no_restart`.
5. Release `StartPB`, then pulse it → S1.
6. Do T01 steps 2–5, then pulse **`FailPB`** (not Pass). Switch `ClampFB` OFF → S7, `RejectRoute` ON.
7. Clear the fixture (T01 step 8). `ExitPB` is still held → expect it **stays in S7**. Screenshot `AI0_T15_held_exit_no_count`.
8. Release `ExitPB`, then pulse it → S0, Reject +1. Screenshot `AI0_T15_two_cycles_done`.
9. Total expected: Good +1, Reject +1, Abort 0.

---

## Results (fill in)

| Test | Counters before (G/R/A) | Counters after (G/R/A) | Final state | What you saw (short) | PASS / FAIL | Screenshot names |
|---|---|---|---|---|---|---|
| T05 | | | | | | |
| T06 | | | | | | |
| T07 | | | | | | |
| T16a | | | | | | |
| T16b | | | | | | |
| T16c | | | | | | |
| T16d | | | | | | |
| T16e | | | | | | |
| T16f | | | | | | |
| T11 | | | | | | |
| T09 | | | | | | |
| T08a | | | | | | |
| T13 | | | | | | |
| T14b | | | | | | |
| T08b | | | | | | |
| T14a | | | | | | |
| T15 | | | | | | |

**If something looks wrong:** don't fix anything and don't start over. Take a screenshot, write down what you saw, and mark it FAIL. A FAIL is a real result: it goes to the AI in step E3. That is the point of this part of the assignment.
