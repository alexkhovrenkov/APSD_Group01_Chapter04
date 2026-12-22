# AI0-R1: Corrections for F-02 and F-03

Both deviations come from the same cause in AI0. The seen-memories and the watchdog timers are evaluated before the state is committed, so they act on the state from the previous scan. AI0-R1 fixes this by revising 15 rungs (one only moves) and adding 8. The I/O map, states, timer presets, counters and all other rungs are unchanged.

I have not run AI0-R1 in LadderLab. The predicted traces in section 6 are hand-traced from your measurements.

## 1. Problems to send for E3 (updated)

| Finding | Confirmed behavior | Evidence |
|---|---|---|
| F-02 | LatheSeen clears one scan late after abortion. | Scans 44290–44291 |
| F-02 | ExitSeen clears one scan late after completion. | Scans 45355–45356 |
| F-03 | Feedback arriving at the nominal 5.000 s clamp deadline is accepted instead of causing a fault. | Scan 44795 |
| F-03 | Clamp watchdog triggers at 5.010 s rather than 5.000 s. | Scans 42002–42003 |
| F-03 | The replay shows the same +10 ms delay in all seven watchdogs. | `F03_watchdog_boundaries.csv`, all 7 rows (delta_ms = 10) |

## 2. Root causes

**F-02.** N22–N24 calculate LatheSeen, SteppeSeen and ExitSeen from the old state at the start of the scan. At that point AbortEvent, CompleteGood and MemClear have not been calculated yet. MemClear (N86) clears only ValidPass and ValidFail. The seen-memories therefore stay TRUE through the abort or completion scan. They clear on the next scan, when the old state is no longer S3 or S7.

**F-03.** Each watchdog TON is enabled by its state, but the state is committed at N62–N70, after the timer rungs (N09–N15). On the entry scan the timer still sees the old state, so its first enabled call (ET = 0) happens one scan after entry. Your trace confirms this. S2 is entered at scan 44295, and at scan 44795 (5000 ms in the state) ET is 4990.

AI0 section 7 actually predicted this 10 ms delay and treated it as acceptable. That was wrong. Section 2 of the spec gives timeouts priority over a completion that arrives at the same time, so the fault must occur at the preset itself.

## 3. Corrections overview

| Finding | Correction | Rungs |
|---|---|---|
| F-02 | Split each seen-memory into a scan-local value, used by the decisions in the same scan, and a stored memory written after the commit and cleared by MemClear | N22–N26, N48 revised; N88a–N88c new |
| F-03 | Enable each watchdog on the scan that enters its state, using the normal transition condition before fault priority | N09–N15 revised and moved; N26a–N26e new; N37–N38 moved (logic unchanged) |

## 4. Revised rungs: F-02

`*` marks AI0-R1 helper tags that are not in the spec. Here S3, S4 and S7 in N88a–N88c are the committed states, because they run after N62–N70.

```
N22  LatheSeenNow* = S3 ∧ L ∧ (LatheSeatEdge ∨ LatheSeen)          [coil was LatheSeen]
|--| S3 |--| LatheSeated |--+--| LatheSeatEdge |--+--( LatheSeenNow )--|
                            +--| LatheSeen |------+

N23  SteppeSeenNow* = S4 ∧ T ∧ (SteppeSeatEdge ∨ SteppeSeen)       [coil was SteppeSeen]
|--| S4 |--| SteppeSeated |--+--| SteppeSeatEdge |--+--( SteppeSeenNow )--|
                             +--| SteppeSeen |------+

N24  ExitSeenNow* = S7 ∧ (ExitEdge ∨ ExitSeen)                     [coil was ExitSeen]
|--| S7 |--+--| ExitEdge |--+--------------------( ExitSeenNow )--|
           +--| ExitSeen |--+

N25  LatheDone = S3 ∧ LatheSeenNow ∧ L ∧ DwellLathe.Q
|--| S3 |--| LatheSeenNow |--| LatheSeated |--| DwellLathe.Q |--( LatheDone )--|

N26  SteppeDone = S4 ∧ SteppeSeenNow ∧ T ∧ DwellSteppe.Q
|--| S4 |--| SteppeSeenNow |--| SteppeSeated |--| DwellSteppe.Q |--( SteppeDone )--|

N48  ExitOK (E) = S7 ∧ RunPermission ∧ ¬FR ∧ (ExitSeenNow ∨ ExitPB↑) ∧ ClearCell
|--| S7 |--| RunPermission |--|/FaultRequest|--+--| ExitSeenNow |--+--| ClearCell |--( ExitOK )--|
                                               +--| ExitEdge |-----+

N88a  LatheSeen = LatheSeenNow ∧ S3 ∧ ¬MemClear                      (new, after N88)
|--| LatheSeenNow |--| S3 |--|/MemClear|----------( LatheSeen )--|

N88b  SteppeSeen = SteppeSeenNow ∧ S4 ∧ ¬MemClear                    (new)
|--| SteppeSeenNow |--| S4 |--|/MemClear|---------( SteppeSeen )--|

N88c  ExitSeen = ExitSeenNow ∧ S7 ∧ ¬MemClear                        (new)
|--| ExitSeenNow |--| S7 |--|/MemClear|-----------( ExitSeen )--|
```

**What changes in behavior**
- **Inside a state, nothing changes.** While S3 continues and MemClear is FALSE, the stored LatheSeen equals LatheSeenNow, which is what AI0 stored. LatheDone, the transitions and the faults are unchanged.
- **Same-scan use is kept.** A fresh edge can still be used for the transition in the scan where it arrives (spec 7.1), through the Now value.
- **Abort, completion and reset.** MemClear clears the stored memory in the event scan itself.
- **Leaving the state normally.** The committed-state contact also clears LatheSeen on S3 → S4 and SteppeSeen on S4 → S5 in the transition scan. In AI0 they stayed TRUE for one scan in the next state.
- **Entry to S7.** ExitSeen is still cleared there, as spec 7.1 requires. On the entry scan the old state is S6, so ExitSeenNow and the stored ExitSeen are both FALSE.
- **Feedback lost.** A seating signal lost before completion still clears the memory, because the Now value needs L or T.

## 5. Revised rungs: F-03

ReqSx is the normal transition into Sx without the ¬FaultRequest term.

```
N37  Ready = S0 ∧ RunPermission ∧ ClearCell ∧ U ∧ V                 (moved up, unchanged)
|--| S0 |--| RunPermission |--| ClearCell |--| LatheReady |--| SteppeReady |--( Ready )--|

N38  StartOK = Ready ∧ StartPB↑                                      (moved up, unchanged)
|--| Ready |--| StartEdge |----------------------( StartOK )--|

N26a  ReqS2* = S1 ∧ B
|--| S1 |--| BasePresent |-----------------------( ReqS2 )--|

N26b  ReqS3* = S2 ∧ C ∧ B ∧ U ∧ ¬L
|--| S2 |--| ClampFB |--| BasePresent |--| LatheReady |--|/LatheSeated|--( ReqS3 )--|

N26c  ReqS4* = LatheDone ∧ V ∧ ¬T
|--| LatheDone |--| SteppeReady |--|/SteppeSeated|--( ReqS4 )--|

N26d  ReqS6* = S5 ∧ RunPermission ∧ B ∧ C ∧ L ∧ T ∧ ((PassPB↑ ∧ ¬FailPB) ∨ (FailPB↑ ∧ ¬PassPB))
|--| S5 |--| RunPermission |--| BasePresent |--| ClampFB |--| LatheSeated |--| SteppeSeated |--+--| PassEdge |--|/FailPB|--+--( ReqS6 )--|
                                                                                              +--| FailEdge |--|/PassPB|--+

N26e  ReqS7* = S6 ∧ ¬C ∧ ValidDecision
|--| S6 |--|/ClampFB|--| ValidDecision |---------( ReqS7 )--|

N09  |--+--| S1 |--------+--[ TON WatchLoad     IN  PT=T#10s ]--|
        +--| StartOK |---+
N10  |--+--| S2 |--------+--[ TON WatchClamp    IN  PT=T#5s  ]--|
        +--| ReqS2 |-----+
N11  |--+--| S3 |--------+--[ TON WatchLathe    IN  PT=T#8s  ]--|
        +--| ReqS3 |-----+
N12  |--+--| S4 |--------+--[ TON WatchSteppe   IN  PT=T#8s  ]--|
        +--| ReqS4 |-----+
N13  |--+--| S5 |--------+--[ TON WatchInspect  IN  PT=T#15s ]--|
        +--| SteppeDone |+
N14  |--+--| S6 |--------+--[ TON WatchRelease  IN  PT=T#5s  ]--|
        +--| ReqS6 |-----+
N15  |--+--| S7 |--------+--[ TON WatchRoute    IN  PT=T#10s ]--|
        +--| ReqS7 |-----+
```

**Why this is safe**
- **Each ReqSx matches its normal transition.** Every normal transition is its ReqSx with ¬FaultRequest added (N38/StartOK and N42/SteppeDone are used directly). When ReqSx is TRUE, the old state is always left in that scan: to Sx if there is no fault, otherwise to SF.
- **Each timer gets at most one extra call, at ET = 0.** On a normal entry this call falls on the entry scan, so ET counts from the entry. On an abort, the timer of the state that was never entered runs for one call at ET = 0 and resets on the next scan. Your TON exercise showed this reset.
- **No other logic changes.** ReqSx only drives timer inputs. N27 reads each watchdog Q only together with its own state, for example S2 ∧ WatchClamp.Q.
- **Watchdog timing.** With ET = 0 on the entry scan, ET equals the elapsed time in the state. Q becomes TRUE on scan entry + PT/10 ms, before N27 in that scan. Feedback sampled in that scan therefore loses to the fault, through ¬FaultRequest in the transition rungs.
- **Dwell timers are unchanged** (N16, N17). See A13.

## 6. Revised execution order

LadderLab runs rungs top to bottom, so the moved rungs must also move physically in the editor.

| Step | Rungs, top to bottom | Change |
|---|---|---|
| 1 | Input read | – |
| 2 | N01–N08, N16, N17 | Edges, dwell timers (unchanged; now follow N08 directly) |
| 3 | N18, N19, N37, N38 | N37, N38 moved up |
| 3 | N20–N26 | N22–N26 revised |
| 3 | N26a–N26e | New |
| 3 | N09–N15 | Revised, moved here |
| 3 | N27–N36 | Unchanged |
| 4 | N39–N47, N48, N49–N71 | N48 revised |
| 5 | N72–N82 | Unchanged |
| 6 | N83–N88, N88a–N88c, N89–N96 | N88a–N88c new; N96 stays last |

This still follows spec section 10: timers are updated before the fault checks, and faults and events use the old state. Memory is updated after the commit, with the count before the clear.

## 7. Predicted behavior

**F-02 traces (counters as in your trace)**

| Scan | State | Now value | Stored, AI0 | Stored, AI0-R1 |
|---|---|---|---|---|
| 44289 | S3 | LatheSeenNow TRUE | LatheSeen TRUE | LatheSeen TRUE |
| 44290 | SF (AbortEvent, MemClear) | LatheSeenNow TRUE | LatheSeen TRUE | **LatheSeen FALSE** |
| 44291 | SF | LatheSeenNow FALSE | LatheSeen FALSE | LatheSeen FALSE |
| 45354 | S7 | ExitSeenNow FALSE | ExitSeen FALSE | ExitSeen FALSE |
| 45355 | S0 (CompleteGood, MemClear) | ExitSeenNow TRUE | ExitSeen TRUE | **ExitSeen FALSE** |
| 45356 | S0 | ExitSeenNow FALSE | ExitSeen FALSE | ExitSeen FALSE |

GoodCount still reaches 11 at scan 45355, and AbortCount still reaches 50 at scan 44290.

**F-03 clamp traces**

| Run | Scan | Elapsed | ClampFB | ET AI0 → R1 | State AI0 → R1 |
|---|---|---|---|---|---|
| F03 nominal | 44794 | 4990 ms | FALSE | 4980 → 4990 | S2 → S2 |
| F03 nominal | 44795 | 5000 ms | TRUE | 4990 → 5000 (Q TRUE) | S3 → **SF**, Alarm, Abort +1 |
| X5 calibration | 42002 | 5000 ms | FALSE | 4990 → 5000 (Q TRUE) | S2 → **SF** |

**All watchdogs (replay file)**

| State | Watchdog | Entry scan | First fault AI0 | First fault R1 | Elapsed R1 | Nominal case R1 |
|---|---|---|---|---|---|---|
| S1 | WatchLoad | 2 | 1003 | 1002 | 10000 ms | SF |
| S2 | WatchClamp | 4 | 505 | 504 | 5000 ms | SF |
| S3 | WatchLathe | 5 | 806 | 805 | 8000 ms | SF |
| S4 | WatchSteppe | 206 | 1007 | 1006 | 8000 ms | SF |
| S5 | WatchInspect | 407 | 1908 | 1907 | 15000 ms | SF |
| S6 | WatchRelease | 408 | 909 | 908 | 5000 ms | SF |
| S7 | WatchRoute | 410 | 1411 | 1410 | 10000 ms | SF |

Predicted delta_ms is 0 and strict_deadline_fault_met is true for all seven.

**Side effects**
- **The latest accepted feedback is now PT − 10 ms**, for example 4990 ms for the clamp. Feedback at exactly the preset now gives SF and Abort +1, as the tie rule in spec section 2 requires.
- **Frozen tests:** I predict the same verdicts for all 23 rows. Only the timing evidence changes: the timeouts in T04–T07, T08a, T13 and T14b now occur exactly at the preset.
- **T08b:** the release watchdog now expires 5.000 s after S6 entry instead of 5.010 s. The earlier advice still applies: capture the evidence before it expires.
- **T01:** the dwell timing is unchanged.

**Retest:** run the 23 frozen tests, the X5 boundary set and the F-02 traces again. Add one new boundary per watchdog: feedback at PT − 10 ms must still advance the state. This shows that the correction does not trigger the fault too early.

## 8. Tag table and traceability changes

**New internal tags** (BOOL, no address, initial FALSE): LatheSeenNow\*, SteppeSeenNow\*, ExitSeenNow\*, ReqS2\*, ReqS3\*, ReqS4\*, ReqS6\*, ReqS7\*. LatheSeen, SteppeSeen and ExitSeen keep their meaning as stored memories. The program now has 104 rungs.

| Rule | Rungs revised in AI0-R1 |
|---|---|
| R01 Start | N09 (WatchLoad enabled by StartOK); N37–N38 moved |
| R04 First insertion | N22, N25, N88a |
| R05 Second insertion | N23, N26, N88b |
| R08 Routing | N24, N48, N88c |
| R09 Fault (watchdogs) | N09–N15, N26a–N26e |
| Spec 7.1 memory clear | N86 (unchanged) now also clears N88a–N88c |

## 9. New assumptions, uncertainties and limitations

| # | Assumption | Basis or consequence |
|---|---|---|
| A10 | TON: ET = 0 on the first enabled call, +10 ms per call, Q TRUE in the call where ET reaches PT; ET and Q reset after one call with IN FALSE | Your trace at scan 42003 (ET 5000, Q TRUE) and the TON exercise. If Q actually turned TRUE one call later, the fault would still be 10 ms late; the boundary retest will show this. |
| A11 | Deadlines are counted in scans: PT / 10 ms intervals after the entry scan | The simulator constraint "timers count in steps of the scan time" |
| A12 | Feedback sampled in the deadline scan counts as "at the same time", so the fault wins; feedback at PT − 10 ms is in time | Spec section 2 tie rule and your F-03 finding |
| A13 | Dwell timers are left unchanged and still complete after 2.010 s | This meets "at least 2 seconds" (R04, R05) and was not part of the findings. If you want exactly 2.000 s, add ReqS3 to N16 and ReqS4 to N17. |
| A14 | "Cleared" refers to the stored tag at the end of the event scan | LatheSeenNow, SteppeSeenNow and ExitSeenNow are recalculated every scan and do not latch. They will show TRUE in the abort or completion scan, so record LatheSeen and ExitSeen as evidence, not the Now tags. |
| A15 | SteppeSeen had the same defect | Corrected by inspection, because its rung had the same structure as LatheSeen's. Your traces did not show it. |

**Limitations**
- **Rung order matters.** N37, N38 and N09–N15 must be moved in the editor. If LadderLab cannot reorder rungs, delete them and enter them again at the positions in section 6, then export the `ladderlab-project` again.
- **TON input branches.** If a TON IN cannot take a parallel branch, drive a helper coil such as WatchClampIn in the rung directly above the timer and use that coil as IN.
- **No project file.** I still cannot produce the `ladderlab-project` JSON, because its structure wasn't in your material.
- **Not run.** AI0-R1 has not been run in LadderLab, and the predictions in section 7 are hand-traced.

I couldn't save this as a doc in an Incognito chat, so copy this reply to keep it.
