# AI0 additional checks X1–X7: run sheet

These 7 checks come from the book's text (EVALUATION.md section 5, "Additional checks"). They are not part of the frozen test suite and do not change it. A failed check is a real finding: it goes into AP-06 and the E3 feedback, with its scan numbers as evidence.

Program: `03_PLC/AI0.json` (unchanged). I/O Trainer, 10 ms scan.

Tested by: ______________________  Date: __________

Time needed: about 30–40 minutes.

---

## Before you start

Use the same words and procedures as the AI0 run sheet (`AI0_live_test_runsheet.md`):

- **Pulse** = click once. **Hold** = Shift + click. **F10** = one scan while paused.
- **Standard start**: `PermitOK`, `HomeClear`, `LatheReady`, `SteppeReady` ON. `BasePresent`, `ClampFB`, `LatheSeated`, `SteppeSeated` OFF. S0, ReadyLamp ON.
- **Back to standard start after a fault**: fixture switches OFF, `HomeClear` / `PermitOK` / `LatheReady` / `SteppeReady` ON, release buttons, pulse `ResetPB`.
- **T01 steps 1–9** (the normal cycle):
  1. Start → S1.
  2. `HomeClear` OFF + `BasePresent` ON → S2.
  3. `ClampFB` ON → S3.
  4. `LatheSeated` ON, 2 s → S4.
  5. `SteppeSeated` ON, 2 s → S5.
  6. Pass → S6.
  7. `ClampFB` OFF → S7.
  8. Clear the fixture, `HomeClear` ON.
  9. Exit → S0.

**For every check:** write down the counters before and after. Pause, then take a screenshot at the moment marked 📸, and write down the scan number. A slow speed (0.25×) helps.

**If the result is not what is expected:** don't repeat it until it passes. Write down exactly what happened and the scan number, and mark it FAIL. That's the evidence E3 needs.

---

## X1: ready signal drops after Start, before its insertion state

Expected: **fault**, at the latest when the cell would enter the insertion state. The insertion command must not turn on.

**X1a: LatheReady drops before S3**
1. Pulse `StartPB` → S1.
2. Switch `LatheReady` OFF.
3. Continue: `HomeClear` OFF, `BasePresent` ON (→ S2?), then `ClampFB` ON.
4. 📸 `AI0_X1a_lathe_ready_lost` when the fault appears, or after `ClampFB` ON if no fault appears.
5. Write down when the fault came: right when LatheReady dropped, in S2, or on entering S3. Also write down whether `InsertLathe` ever turned on.

**X1b: SteppeReady drops before S4**
1. Do T01 steps 1–3 (S3, `InsertLathe` ON).
2. Switch `SteppeReady` OFF.
3. Switch `LatheSeated` ON and wait 2 s.
4. 📸 `AI0_X1b_steppe_ready_lost`. Did it go to SF? Did `InsertSteppe` ever turn on?

## X2: ready signal drops during its own insertion

Expected: **allowed, the sequence continues**, with no fault.

1. Do T01 steps 1–3 (S3, `InsertLathe` ON).
2. Switch `LatheReady` OFF. Expect to stay in S3, no Alarm.
3. Switch `LatheSeated` ON and wait 2 s → S4 expected.
4. In S4, switch `SteppeReady` OFF. Expect to stay in S4, no Alarm.
5. Switch `SteppeSeated` ON and wait 2 s → S5 expected. 📸 `AI0_X2_ready_lost_during_insertion`.
6. Finish the cycle (T01 steps 6–9) → S0, Good +1 expected.
7. Switch `LatheReady` and `SteppeReady` back ON.

## X3: seating signal TRUE before its own insertion state

Expected: **fault**.

**X3a: LatheSeated early**
1. Do T01 steps 1–2 (S2, `ClampCmd` ON).
2. Switch `LatheSeated` ON (too early: not yet S3).
3. Switch `ClampFB` ON.
4. 📸 `AI0_X3a_lathe_seated_early`. SF? When did it appear?

**X3b: SteppeSeated early**
1. Do T01 steps 1–3 (S3, `InsertLathe` ON).
2. Switch `SteppeSeated` ON (too early: not yet S4).
3. Switch `LatheSeated` ON and wait 2 s.
4. 📸 `AI0_X3b_steppe_seated_early`. SF? When did it appear?

## X4: seating signal pulses, then is FALSE when the 2 s dwell ends

Expected: **no advance** to the next state. A later watchdog fault is acceptable; write it down if it happens.

**X4a: in S3**
1. Do T01 steps 1–3 (S3).
2. Switch `LatheSeated` ON, then OFF again after about 0.5 s.
3. Wait 3 s. Expected: still S3, **not** S4. 📸 `AI0_X4a_lathe_seat_pulse_no_advance`.
4. Keep waiting until about 8 s after S3 started, and write down what happens (watchdog fault?).

**X4b: in S4**
1. Do T01 steps 1–4 (S4).
2. Switch `SteppeSeated` ON, then OFF again after about 0.5 s.
3. Wait 3 s. Expected: still S4, **not** S5. 📸 `AI0_X4b_steppe_seat_pulse_no_advance`.
4. Keep waiting, and write down what happens.

## X5: feedback arrives in the same scan as the timeout

Expected: **fault** (the timeout wins). Uses the 5 s clamp watchdog in S2. In the Watch panel, expand `WatchClamp` to see `.ET` and `.Q`.

**Run 1: find the fault scan**
1. Do T01 steps 1–2 (S2). Leave `ClampFB` OFF.
2. When `WatchClamp.ET` is about 4.8 s, **pause**.
3. Press **F10** one scan at a time. Watch `WatchClamp.ET`, `WatchClamp.Q` and the state.
4. Write down:
   - the `ET` value on the **last scan before SF**: ET_before = ________
   - the scan number of that scan: ________
   - the scan number where SF first shows: ________
5. Back to standard start.

**Run 2: input arrives in the fault scan**
1. Do T01 steps 1–2 again. Leave `ClampFB` OFF.
2. When `ET` is about 4.8 s, pause, then press F10 until `ET` shows **ET_before** from run 1.
3. Now switch `ClampFB` **ON**, then press **F10 once**.
4. 📸 `AI0_X5_feedback_in_timeout_scan`. Expected: **SF** (fault), not S3.
5. Write down the scan number and the state.

## X6: base lost while clamping (S2) and in S3–S5

Expected: **fault** in each state.

For each row: do the T01 steps, then switch `BasePresent` **OFF** while in that state.

| Check | T01 steps first | State when BasePresent goes OFF | 📸 screenshot |
|---|---|---|---|
| X6a | 1–2 | S2 (`ClampCmd` ON) | `AI0_X6a_base_lost_S2` |
| X6b | 1–3 | S3 | `AI0_X6b_base_lost_S3` |
| X6c | 1–4 | S4 | `AI0_X6c_base_lost_S4` |
| X6d | 1–5 | S5 | `AI0_X6d_base_lost_S5` |

## X7: fresh Exit in S7 before the fixture is clear, then cleared within 10 s

Expected: **completes once, counts once**, without a second Exit.

1. Do T01 steps 1–7 (S7, `GoodRoute` ON). Fixture still occupied.
2. Pulse `ExitPB` once. Expect to stay in S7.
3. Within 10 s: switch `BasePresent`, `LatheSeated`, `SteppeSeated` OFF and `HomeClear` ON.
4. Expected: S0 and Good +1, without pressing Exit again. 📸 `AI0_X7_exit_before_clear_completes`.
5. Wait 2 s. Good must still be only +1.

---

## Results (fill in)

| Check | Counters before (G/R/A) | Counters after (G/R/A) | Final state | Key scan numbers | What you saw (short) | PASS / FAIL | Screenshot |
|---|---|---|---|---|---|---|---|
| X1a | | | | | | | |
| X1b | | | | | | | |
| X2 | | | | | | | |
| X3a | | | | | | | |
| X3b | | | | | | | |
| X4a | | | | | | | |
| X4b | | | | | | | |
| X5 run 1 | | | | | ET_before = | (info) | — |
| X5 run 2 | | | | | | | |
| X6a | | | | | | | |
| X6b | | | | | | | |
| X6c | | | | | | | |
| X6d | | | | | | | |
| X7 | | | | | | | |

When you're done, send Claude the filled table and the screenshots.
