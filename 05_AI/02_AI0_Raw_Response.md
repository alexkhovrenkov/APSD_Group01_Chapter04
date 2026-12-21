I'll build AI0 as a document: tag table, every rung drawn with its Boolean, timing, traceability, and a desk-check against your frozen tests.

# AI0: Ladder Diagram proposal for the assembly and inspection cell

AI0 is a 96-rung program. I traced it by hand against all 23 frozen test rows and predict that every row passes, but I have not run it in LadderLab. Do the four checks in section 9 before you enter it, because one failed check would invalidate the design.

It uses only NO/NC contacts, plain coils, TON and CTU. Your constraints don't list set/reset coils or edge contacts, so I built latches and edges from plain contacts. Each coil is written by exactly one rung.

**Notation**
- `| X |` is an NO contact, `|/X|` an NC contact, and `( X )` a coil.
- Rungs are numbered N01–N96 to avoid confusion with your rules R01–R10.
- Boolean lines use the symbols from spec section 5: P, B, C, U, V, L, T, H, X, F. FR means FaultRequest.

## 1. Tag table

**Inputs (BOOL)**

| Address | Tag | Address | Tag |
|---|---|---|---|
| %IX0.0 | PermitOK (P) | %IX0.7 | HomeClear (H) |
| %IX0.1 | BasePresent (B) | %IX1.0 | StartPB |
| %IX0.2 | LatheReady (U) | %IX1.1 | StopPB (X, active TRUE) |
| %IX0.3 | SteppeReady (V) | %IX1.2 | ResetPB |
| %IX0.4 | ClampFB (C) | %IX1.3 | PassPB |
| %IX0.5 | LatheSeated (L) | %IX1.4 | FailPB |
| %IX0.6 | SteppeSeated (T) | %IX1.5 | ExitPB |

**Outputs (BOOL)**

| Address | Tag | Address | Tag |
|---|---|---|---|
| %QX0.0 | FeedBase | %QX0.5 | GoodRoute |
| %QX0.1 | ClampCmd | %QX0.6 | RejectRoute |
| %QX0.2 | InsertLathe | %QX0.7 | Alarm |
| %QX0.3 | InsertSteppe | %QX1.0 | ReadyLamp |
| %QX0.4 | InspectCmd | %QX1.1 | BusyLamp |

**Internal tags (no address)**

Tags marked * are AI0 helpers that are not in the spec.

| Tags | Type | Initial | Purpose |
|---|---|---|---|
| S0 | BOOL | TRUE | Ready state |
| S1–S7, SF | BOOL | FALSE | Other states |
| NextS0–NextS7, NextSF | BOOL | FALSE | Calculated next state |
| InitDone*, FirstScan* | BOOL | FALSE | First-scan detection |
| StartEdge*, ResetEdge*, PassEdge*, FailEdge*, ExitEdge*, LatheSeatEdge*, SteppeSeatEdge* | BOOL | FALSE | Rising edges |
| PrevStart, PrevReset, PrevPass, PrevFail, PrevExit, PrevLatheSeat, PrevSteppeSeat | BOOL | FALSE (see A4) | Previous input values |
| RunPermission, ClearCell, ActiveCycle* (A), ValidDecision | BOOL | FALSE | Shared conditions |
| LatheSeen, SteppeSeen, ExitSeen | BOOL | FALSE | Fresh-feedback memories |
| LatheDone, SteppeDone | BOOL | FALSE | Insertion complete |
| FaultTimeout* (W), FaultFeedback* (J), FaultEarlySeat* (K), FaultEntry* (I), FaultQuality* (Q) | BOOL | FALSE | Fault groups |
| LostBase*, LostClamp*, LostSeat* | BOOL | FALSE | Parts of J |
| FaultRequest, AbortEvent, FaultLatched (F) | BOOL | FALSE | Fault handling |
| Ready, StartOK, ResetOK, ResetAccept* | BOOL | FALSE | Start and reset |
| TrS1S2*, TrS2S3*, TrS3S4*, TrS4S5*, TrS5S6*, TrS6S7* | BOOL | FALSE | Normal transitions |
| InspectOK*, PassEvent, FailEvent, ValidPass, ValidFail | BOOL | FALSE | Quality decision |
| ExitOK* (E), CompleteGood, CompleteReject | BOOL | FALSE | Completion |
| OutPermit* (G), MemClear* | BOOL | FALSE | Output permission, memory clear |

**Timers (TON)**

| Timer | IN | PT | Timer | IN | PT |
|---|---|---|---|---|---|
| WatchLoad | S1 | T#10s | WatchRelease | S6 | T#5s |
| WatchClamp | S2 | T#5s | WatchRoute | S7 | T#10s |
| WatchLathe | S3 | T#8s | DwellLathe | S3 | T#2s |
| WatchSteppe | S4 | T#8s | DwellSteppe | S4 | T#2s |
| WatchInspect | S5 | T#15s | | | |

**Counters (CTU)**

| Counter | CU | R | PV | Used value |
|---|---|---|---|---|
| GoodCount | CompleteGood | FirstScan | 9999 | CV (INT) |
| RejectCount | CompleteReject | FirstScan | 9999 | CV (INT) |
| AbortCount | AbortEvent | FirstScan | 9999 | CV (INT) |

The counters' Q outputs are unused. A fault reset never touches a counter.

## 2. Scan order

| Step | Rungs | Action |
|---|---|---|
| 1 | – | LadderLab reads the inputs |
| 2 | N01–N17 | Detect edges, update timers |
| 3 | N18–N36 | Calculate conditions and faults from the old state |
| 4 | N37–N71 | Calculate events and next state, then commit the state once |
| 5 | N72–N82 | Write each output once from the committed state |
| 6 | N83–N96 | Count, clear or store decisions, save previous inputs |

- **One state per scan:** N53–N61 read only the old state. S0–SF change only in N62–N70, so no state can be skipped.
- **Fault priority:** every normal transition out of S1–S7 contains ¬FaultRequest. A timeout that coincides with a completion signal therefore goes to SF.
- **Same-scan stop:** the scan that samples Stop or permit loss also switches the process outputs OFF and the Alarm ON.
- **Count before clear:** the counters (N83–N85) run before the decision is cleared (N86–N88).

## 3. Ladder Diagram: edges and timers

```
N01  FirstScan = ¬InitDone
|--|/InitDone|--------------------------------------( FirstScan )--|

N02  StartEdge = StartPB ∧ ¬PrevStart ∧ InitDone
|--| StartPB |--|/PrevStart|--| InitDone |----------( StartEdge )--|

N03  ResetEdge = ResetPB ∧ ¬PrevReset ∧ InitDone
|--| ResetPB |--|/PrevReset|--| InitDone |----------( ResetEdge )--|

N04  PassEdge = PassPB ∧ ¬PrevPass ∧ InitDone
|--| PassPB |--|/PrevPass|--| InitDone |-------------( PassEdge )--|

N05  FailEdge = FailPB ∧ ¬PrevFail ∧ InitDone
|--| FailPB |--|/PrevFail|--| InitDone |-------------( FailEdge )--|

N06  ExitEdge = ExitPB ∧ ¬PrevExit ∧ InitDone
|--| ExitPB |--|/PrevExit|--| InitDone |-------------( ExitEdge )--|

N07  LatheSeatEdge = L ∧ ¬PrevLatheSeat ∧ InitDone
|--| LatheSeated |--|/PrevLatheSeat|--| InitDone |--( LatheSeatEdge )--|

N08  SteppeSeatEdge = T ∧ ¬PrevSteppeSeat ∧ InitDone
|--| SteppeSeated |--|/PrevSteppeSeat|--| InitDone |--( SteppeSeatEdge )--|

N09  |--| S1 |--[ TON WatchLoad     IN  PT=T#10s ]--|
N10  |--| S2 |--[ TON WatchClamp    IN  PT=T#5s  ]--|
N11  |--| S3 |--[ TON WatchLathe    IN  PT=T#8s  ]--|
N12  |--| S4 |--[ TON WatchSteppe   IN  PT=T#8s  ]--|
N13  |--| S5 |--[ TON WatchInspect  IN  PT=T#15s ]--|
N14  |--| S6 |--[ TON WatchRelease  IN  PT=T#5s  ]--|
N15  |--| S7 |--[ TON WatchRoute    IN  PT=T#10s ]--|
N16  |--| S3 |--[ TON DwellLathe    IN  PT=T#2s  ]--|
N17  |--| S4 |--[ TON DwellSteppe   IN  PT=T#2s  ]--|
```

## 4. Ladder Diagram: conditions and faults (old state)

```
N18  RunPermission = P ∧ ¬X ∧ ¬F
|--| PermitOK |--|/StopPB|--|/FaultLatched|------( RunPermission )--|

N19  ClearCell = H ∧ ¬B ∧ ¬C ∧ ¬L ∧ ¬T
|--| HomeClear |--|/BasePresent|--|/ClampFB|--|/LatheSeated|--|/SteppeSeated|--( ClearCell )--|

N20  ActiveCycle = S1 ∨ S2 ∨ S3 ∨ S4 ∨ S5 ∨ S6 ∨ S7
|--+--| S1 |--+----------------------------------( ActiveCycle )--|
   +--| S2 |--+
   +--| S3 |--+
   +--| S4 |--+
   +--| S5 |--+
   +--| S6 |--+
   +--| S7 |--+

N21  ValidDecision = (ValidPass ∧ ¬ValidFail) ∨ (ValidFail ∧ ¬ValidPass)
|--+--| ValidPass |--|/ValidFail|--+-------------( ValidDecision )--|
   +--| ValidFail |--|/ValidPass|--+

N22  LatheSeen = S3 ∧ L ∧ (LatheSeatEdge ∨ LatheSeen)
|--| S3 |--| LatheSeated |--+--| LatheSeatEdge |--+--( LatheSeen )--|
                            +--| LatheSeen |------+

N23  SteppeSeen = S4 ∧ T ∧ (SteppeSeatEdge ∨ SteppeSeen)
|--| S4 |--| SteppeSeated |--+--| SteppeSeatEdge |--+--( SteppeSeen )--|
                             +--| SteppeSeen |------+

N24  ExitSeen = S7 ∧ (ExitEdge ∨ ExitSeen)
|--| S7 |--+--| ExitEdge |--+--------------------( ExitSeen )--|
           +--| ExitSeen |--+

N25  LatheDone = S3 ∧ LatheSeen ∧ L ∧ DwellLathe.Q
|--| S3 |--| LatheSeen |--| LatheSeated |--| DwellLathe.Q |--( LatheDone )--|

N26  SteppeDone = S4 ∧ SteppeSeen ∧ T ∧ DwellSteppe.Q
|--| S4 |--| SteppeSeen |--| SteppeSeated |--| DwellSteppe.Q |--( SteppeDone )--|

N27  FaultTimeout (W)
|--+--| S1 |--| WatchLoad.Q |-----+--------------( FaultTimeout )--|
   +--| S2 |--| WatchClamp.Q |----+
   +--| S3 |--| WatchLathe.Q |----+
   +--| S4 |--| WatchSteppe.Q |---+
   +--| S5 |--| WatchInspect.Q |--+
   +--| S6 |--| WatchRelease.Q |--+
   +--| S7 |--| WatchRoute.Q |----+

N28  LostBase = (S2 ∨ S3 ∨ S4 ∨ S5) ∧ ¬B
|--+--| S2 |--+--|/BasePresent|------------------( LostBase )--|
   +--| S3 |--+
   +--| S4 |--+
   +--| S5 |--+

N29  LostClamp = (S3 ∨ S4 ∨ S5) ∧ ¬C
|--+--| S3 |--+--|/ClampFB|----------------------( LostClamp )--|
   +--| S4 |--+
   +--| S5 |--+

N30  LostSeat = ((S4 ∨ S5) ∧ ¬L) ∨ (S5 ∧ ¬T)
|--+--| S4 |--|/LatheSeated|---+-----------------( LostSeat )--|
   +--| S5 |--|/LatheSeated|---+
   +--| S5 |--|/SteppeSeated|--+

N31  FaultFeedback (J) = LostBase ∨ LostClamp ∨ LostSeat
|--+--| LostBase |---+---------------------------( FaultFeedback )--|
   +--| LostClamp |--+
   +--| LostSeat |---+

N32  FaultEarlySeat (K) = ((S1 ∨ S2) ∧ L) ∨ ((S1 ∨ S2 ∨ S3) ∧ T)
|--+--| S1 |--| LatheSeated |---+----------------( FaultEarlySeat )--|
   +--| S2 |--| LatheSeated |---+
   +--| S1 |--| SteppeSeated |--+
   +--| S2 |--| SteppeSeated |--+
   +--| S3 |--| SteppeSeated |--+

N33  FaultEntry (I) = (S2 ∧ B ∧ C ∧ (¬U ∨ L)) ∨ (LatheDone ∧ (¬V ∨ T))
|--+--| S2 |--| BasePresent |--| ClampFB |--|/LatheReady|---+--( FaultEntry )--|
   +--| S2 |--| BasePresent |--| ClampFB |--| LatheSeated |--+
   +--| LatheDone |--|/SteppeReady|--------------------------+
   +--| LatheDone |--| SteppeSeated |------------------------+

N34  FaultQuality (Q) = (S5 ∧ PassPB ∧ FailPB) ∨ (ValidPass ∧ ValidFail)
                        ∨ ((S6 ∨ S7) ∧ ¬ValidDecision)
|--+--| S5 |--| PassPB |--| FailPB |--+----------( FaultQuality )--|
   +--| ValidPass |--| ValidFail |----+
   +--| S6 |--|/ValidDecision|--------+
   +--| S7 |--|/ValidDecision|--------+

N35  FaultRequest = A ∧ (X ∨ ¬P ∨ W ∨ J ∨ K ∨ I ∨ Q)
|--| ActiveCycle |--+--| StopPB |----------+-----( FaultRequest )--|
                    +--|/PermitOK|---------+
                    +--| FaultTimeout |----+
                    +--| FaultFeedback |---+
                    +--| FaultEarlySeat |--+
                    +--| FaultEntry |------+
                    +--| FaultQuality |----+

N36  AbortEvent = A ∧ FR
|--| ActiveCycle |--| FaultRequest |-------------( AbortEvent )--|
```

## 5. Ladder Diagram: events, next state, commit

```
N37  Ready = S0 ∧ RunPermission ∧ ClearCell ∧ U ∧ V
|--| S0 |--| RunPermission |--| ClearCell |--| LatheReady |--| SteppeReady |--( Ready )--|

N38  StartOK = Ready ∧ StartPB↑
|--| Ready |--| StartEdge |----------------------( StartOK )--|

N39  TrS1S2 = S1 ∧ B ∧ ¬FR
|--| S1 |--| BasePresent |--|/FaultRequest|------( TrS1S2 )--|

N40  TrS2S3 = S2 ∧ C ∧ B ∧ U ∧ ¬L ∧ ¬FR
|--| S2 |--| ClampFB |--| BasePresent |--| LatheReady |--|/LatheSeated|--|/FaultRequest|--( TrS2S3 )--|

N41  TrS3S4 = LatheDone ∧ V ∧ ¬T ∧ ¬FR
|--| LatheDone |--| SteppeReady |--|/SteppeSeated|--|/FaultRequest|--( TrS3S4 )--|

N42  TrS4S5 = SteppeDone ∧ ¬FR
|--| SteppeDone |--|/FaultRequest|---------------( TrS4S5 )--|

N43  InspectOK = S5 ∧ RunPermission ∧ B ∧ C ∧ L ∧ T ∧ ¬FR
|--| S5 |--| RunPermission |--| BasePresent |--| ClampFB |--| LatheSeated |--| SteppeSeated |--|/FaultRequest|--( InspectOK )--|

N44  PassEvent = InspectOK ∧ PassPB↑ ∧ ¬FailPB
|--| InspectOK |--| PassEdge |--|/FailPB|--------( PassEvent )--|

N45  FailEvent = InspectOK ∧ FailPB↑ ∧ ¬PassPB
|--| InspectOK |--| FailEdge |--|/PassPB|--------( FailEvent )--|

N46  TrS5S6 = PassEvent ∨ FailEvent
|--+--| PassEvent |--+---------------------------( TrS5S6 )--|
   +--| FailEvent |--+

N47  TrS6S7 = S6 ∧ ¬C ∧ ValidDecision ∧ ¬FR
|--| S6 |--|/ClampFB|--| ValidDecision |--|/FaultRequest|--( TrS6S7 )--|

N48  ExitOK (E) = S7 ∧ RunPermission ∧ ¬FR ∧ (ExitSeen ∨ ExitPB↑) ∧ ClearCell
|--| S7 |--| RunPermission |--|/FaultRequest|--+--| ExitSeen |--+--| ClearCell |--( ExitOK )--|
                                               +--| ExitEdge |--+

N49  CompleteGood = E ∧ ValidPass ∧ ¬ValidFail
|--| ExitOK |--| ValidPass |--|/ValidFail|-------( CompleteGood )--|

N50  CompleteReject = E ∧ ValidFail ∧ ¬ValidPass
|--| ExitOK |--| ValidFail |--|/ValidPass|-------( CompleteReject )--|

N51  ResetOK = P ∧ ¬X ∧ ClearCell ∧ ¬StartPB ∧ ¬PassPB ∧ ¬FailPB ∧ ¬ExitPB
|--| PermitOK |--|/StopPB|--| ClearCell |--|/StartPB|--|/PassPB|--|/FailPB|--|/ExitPB|--( ResetOK )--|

N52  ResetAccept = SF ∧ ResetOK ∧ ResetPB↑
|--| SF |--| ResetOK |--| ResetEdge |------------( ResetAccept )--|

N53  NextS0
|--+--| CompleteGood |-------+-------------------( NextS0 )--|
   +--| CompleteReject |-----+
   +--| ResetAccept |--------+
   +--| FirstScan |----------+
   +--| S0 |--|/StartOK|-----+

N54  NextS1 = StartOK ∨ (S1 ∧ ¬TrS1S2 ∧ ¬FR)
|--+--| StartOK |---------------------------+----( NextS1 )--|
   +--| S1 |--|/TrS1S2|--|/FaultRequest|----+

N55  NextS2 = TrS1S2 ∨ (S2 ∧ ¬TrS2S3 ∧ ¬FR)
|--+--| TrS1S2 |----------------------------+----( NextS2 )--|
   +--| S2 |--|/TrS2S3|--|/FaultRequest|----+

N56  NextS3 = TrS2S3 ∨ (S3 ∧ ¬TrS3S4 ∧ ¬FR)
|--+--| TrS2S3 |----------------------------+----( NextS3 )--|
   +--| S3 |--|/TrS3S4|--|/FaultRequest|----+

N57  NextS4 = TrS3S4 ∨ (S4 ∧ ¬TrS4S5 ∧ ¬FR)
|--+--| TrS3S4 |----------------------------+----( NextS4 )--|
   +--| S4 |--|/TrS4S5|--|/FaultRequest|----+

N58  NextS5 = TrS4S5 ∨ (S5 ∧ ¬TrS5S6 ∧ ¬FR)
|--+--| TrS4S5 |----------------------------+----( NextS5 )--|
   +--| S5 |--|/TrS5S6|--|/FaultRequest|----+

N59  NextS6 = TrS5S6 ∨ (S6 ∧ ¬TrS6S7 ∧ ¬FR)
|--+--| TrS5S6 |----------------------------+----( NextS6 )--|
   +--| S6 |--|/TrS6S7|--|/FaultRequest|----+

N60  NextS7 = TrS6S7 ∨ (S7 ∧ ¬CompleteGood ∧ ¬CompleteReject ∧ ¬FR)
|--+--| TrS6S7 |-----------------------------------------------------+--( NextS7 )--|
   +--| S7 |--|/CompleteGood|--|/CompleteReject|--|/FaultRequest|----+

N61  NextSF = AbortEvent ∨ (SF ∧ ¬ResetAccept)
|--+--| AbortEvent |-----------+-----------------( NextSF )--|
   +--| SF |--|/ResetAccept|---+

N62  |--| NextS0 |--( S0 )--|
N63  |--| NextS1 |--( S1 )--|
N64  |--| NextS2 |--( S2 )--|
N65  |--| NextS3 |--( S3 )--|
N66  |--| NextS4 |--( S4 )--|
N67  |--| NextS5 |--( S5 )--|
N68  |--| NextS6 |--( S6 )--|
N69  |--| NextS7 |--( S7 )--|
N70  |--| NextSF |--( SF )--|

N71  FaultLatched = (AbortEvent ∨ FaultLatched) ∧ ¬ResetAccept
|--+--| AbortEvent |----+--|/ResetAccept|--------( FaultLatched )--|
   +--| FaultLatched |--+
```

## 6. Ladder Diagram: outputs, counters, memory

```
N72  OutPermit (G) = P ∧ ¬X ∧ ¬F ∧ ¬FR
|--| PermitOK |--|/StopPB|--|/FaultLatched|--|/FaultRequest|--( OutPermit )--|

N73  FeedBase = G ∧ S1 ∧ ¬B
|--| OutPermit |--| S1 |--|/BasePresent|---------( FeedBase )--|

N74  ClampCmd = G ∧ (S2 ∨ S3 ∨ S4 ∨ S5) ∧ B
|--| OutPermit |--+--| S2 |--+--| BasePresent |--( ClampCmd )--|
                  +--| S3 |--+
                  +--| S4 |--+
                  +--| S5 |--+

N75  InsertLathe = G ∧ S3 ∧ B ∧ C
|--| OutPermit |--| S3 |--| BasePresent |--| ClampFB |--( InsertLathe )--|

N76  InsertSteppe = G ∧ S4 ∧ B ∧ C ∧ L
|--| OutPermit |--| S4 |--| BasePresent |--| ClampFB |--| LatheSeated |--( InsertSteppe )--|

N77  InspectCmd = G ∧ S5 ∧ B ∧ C ∧ L ∧ T
|--| OutPermit |--| S5 |--| BasePresent |--| ClampFB |--| LatheSeated |--| SteppeSeated |--( InspectCmd )--|

N78  GoodRoute = G ∧ S7 ∧ ¬C ∧ ValidPass ∧ ¬ValidFail
|--| OutPermit |--| S7 |--|/ClampFB|--| ValidPass |--|/ValidFail|--( GoodRoute )--|

N79  RejectRoute = G ∧ S7 ∧ ¬C ∧ ValidFail ∧ ¬ValidPass
|--| OutPermit |--| S7 |--|/ClampFB|--| ValidFail |--|/ValidPass|--( RejectRoute )--|

N80  Alarm = F
|--| FaultLatched |------------------------------( Alarm )--|

N81  ReadyLamp = G ∧ S0 ∧ ClearCell ∧ U ∧ V      (committed S0)
|--| OutPermit |--| S0 |--| ClearCell |--| LatheReady |--| SteppeReady |--( ReadyLamp )--|

N82  BusyLamp = S1 ∨ S2 ∨ S3 ∨ S4 ∨ S5 ∨ S6 ∨ S7 (committed states)
|--+--| S1 |--+----------------------------------( BusyLamp )--|
   +--| S2 |--+
   +--| S3 |--+
   +--| S4 |--+
   +--| S5 |--+
   +--| S6 |--+
   +--| S7 |--+

N83  |--| CompleteGood |----[ CTU GoodCount    CU  R=FirstScan  PV=9999 ]--|
N84  |--| CompleteReject |--[ CTU RejectCount  CU  R=FirstScan  PV=9999 ]--|
N85  |--| AbortEvent |------[ CTU AbortCount   CU  R=FirstScan  PV=9999 ]--|

N86  MemClear
|--+--| StartOK |---------+----------------------( MemClear )--|
   +--| CompleteGood |----+
   +--| CompleteReject |--+
   +--| AbortEvent |------+
   +--| ResetAccept |-----+
   +--| FirstScan |-------+

N87  ValidPass = (PassEvent ∨ ValidPass) ∧ ¬MemClear
|--+--| PassEvent |--+--|/MemClear|--------------( ValidPass )--|
   +--| ValidPass |--+

N88  ValidFail = (FailEvent ∨ ValidFail) ∧ ¬MemClear
|--+--| FailEvent |--+--|/MemClear|--------------( ValidFail )--|
   +--| ValidFail |--+

N89  |--| StartPB |-------( PrevStart )--|
N90  |--| ResetPB |-------( PrevReset )--|
N91  |--| PassPB |--------( PrevPass )--|
N92  |--| FailPB |--------( PrevFail )--|
N93  |--| ExitPB |--------( PrevExit )--|
N94  |--| LatheSeated |---( PrevLatheSeat )--|
N95  |--| SteppeSeated |--( PrevSteppeSeat )--|

N96  InitDone = FirstScan ∨ InitDone             (must be the last rung)
|--+--| FirstScan |--+---------------------------( InitDone )--|
   +--| InitDone |---+
```

## 7. State transitions and timing

| From → to | Decided by | Memory update in the same scan |
|---|---|---|
| S0 → S1 | N38 | Decision cleared |
| S1 → S2 | N39 | – |
| S2 → S3 | N40 | – |
| S3 → S4 | N41 | – |
| S4 → S5 | N42 | – |
| S5 → S6 | N46 | ValidPass or ValidFail stored |
| S6 → S7 | N47 | – |
| S7 → S0 | N49 or N50 | One product count, then decision cleared |
| S1–S7 → SF | N36 | FaultLatched set, abort count +1, decision cleared |
| SF → S0 | N52 | FaultLatched and decision cleared, counters unchanged |

LatheSeen, SteppeSeen and ExitSeen clear one scan after their state ends. Nothing reads them in that scan.

**Timing.** Your TON exercise showed ET = 0 on the first enabled scan. A state is committed after the timers run, so each timeout should act one scan after the ideal time.

| Timer | Ideal intervals | Expected time in state |
|---|---|---|
| Dwell, 2 s | 200 | At least 2.01 s |
| WatchClamp, WatchRelease, 5 s | 500 | 5.01 s |
| WatchLathe, WatchSteppe, 8 s | 800 | 8.01 s |
| WatchLoad, WatchRoute, 10 s | 1000 | 10.01 s |
| WatchInspect, 15 s | 1500 | 15.01 s |

## 8. Traceability and desk-check

**Rules**

| Rule | Rungs | Main tests |
|---|---|---|
| R01 Start | N02, N18, N19, N37, N38, N54 | T01, T03, T15 |
| R02 Loading | N39, N55, N73 | T01, T04 |
| R03 Clamping | N33, N40, N56, N74 | T01, T05 |
| R04 First insertion | N16, N22, N25, N33, N41, N75 | T01, T06 |
| R05 Second insertion | N17, N23, N26, N42, N76 | T01, T07 |
| R06 Inspection | N04, N05, N43–N46, N77, N87, N88 | T01, T02, T08a, T08b, T09 |
| R07 Release | N21, N47, N78, N79 | T01, T02, T13 |
| R08 Routing | N06, N24, N48–N50, N83, N84 | T01, T02, T14a, T14b, T15 |
| R09 Fault | N09–N15, N27–N36, N61, N71, N72, N80, N85 | T04–T14b, T16a–f |
| R10 Reset | N03, N51, N52, N71 | T12 |

**Invariants**

| Invariant | How AI0 meets it |
|---|---|
| I1, I2, I3 | N78 and N79 need opposite decisions |
| I4 | Every process output contains OutPermit (N72) |
| I5 | N75 needs S3 and N76 needs S4 |
| I6 | N77 contains B, C, L and T |
| I7 | N73 contains S1 and ¬B |
| I8 | N53–N61 produce exactly one next state, committed once |
| I9 | N49 and N50 need opposite decisions |

**Quality matrix**

| Requirement | Implementation |
|---|---|
| PASS = QC1 ∧ QC2 ∧ QC3 ∧ QC4 | The operator checks all four, then presses PassPB (N44) |
| FAIL = any characteristic nonconforming | The operator presses FailPB (N45) |
| Incomplete inspection gives no decision | No button is pressed, so WatchInspect leads to SF with no product count |
| Inspection cannot be bypassed | S7 is reachable only through S5, S6 and a stored decision |

**Predicted test results**

| Test | Deciding rungs | Predicted end | Good / Reject / Abort |
|---|---|---|---|
| T01 | N49, N83 | S0 | +1 / 0 / 0 |
| T02 | N50, N84 | S0 | 0 / +1 / 0 |
| T03 | N37, N38 | S0, then S1 on the fresh Start | 0 / 0 / 0 |
| T04 | N27 (WatchLoad) | SF | 0 / 0 / +1 |
| T05 | N27 (WatchClamp) | SF | 0 / 0 / +1 |
| T06 | N27 (WatchLathe) | SF | 0 / 0 / +1 |
| T07 | N27 (WatchSteppe) | SF | 0 / 0 / +1 |
| T08a | N04, N27 (WatchInspect) | SF | 0 / 0 / +1 |
| T08b | N04, N44 | S6 | 0 / 0 / 0 |
| T09 | N34 | SF | 0 / 0 / +1 |
| T10 | N35, N72 | SF in the same scan | 0 / 0 / +1 |
| T11 | N35, N71 | SF, held after the permit returns | 0 / 0 / +1 |
| T12 | N51, N52 | SF, then S0 with no restart | 0 / 0 / +1 (at the Stop) |
| T13 | N27 (WatchRelease) | SF | 0 / 0 / +1 |
| T14a | N06, N24 | Stays in S7 | 0 / 0 / 0 |
| T14b | N27 (WatchRoute) | SF | 0 / 0 / +1 |
| T15 | N02, N06, N49, N50 | S0 | +1 / +1 / 0 |
| T16a, b, c | N29 | SF | 0 / 0 / +1 each |
| T16d, e, f | N30 | SF | 0 / 0 / +1 each |

**When running the tests**
- **T08b:** it ends in S6, where the 5 s release watchdog is running. Pause or capture evidence before it expires, or AbortCount will rise.
- **T14a:** the 1 s observation must finish within the 10 s routing limit.
- **T14a, T14b:** they expect "S7P or S7F", which the spec does not define. I read these as S7 with ValidPass or S7 with ValidFail.

## 9. Assumptions, uncertainties and limitations

**Check these in LadderLab first**

| # | Assumption | If it is false |
|---|---|---|
| A1 | Rungs run top to bottom, and a coil's new value is visible to later rungs in the same scan | The design does not work as drawn and needs restructuring |
| A2 | Timer outputs can be used as contacts, e.g. `WatchLoad.Q` | Drive a BOOL coil from each TON's Q and use that coil |
| A3 | A rung can hold 7 parallel branches, 7 series contacts, and branches in the middle | Split the rung with helper coils placed directly above it |
| A4 | BOOL tags without a set value start FALSE | Set the initial values manually, with S0 TRUE and all others FALSE |

A quick test for A1: enter `StartPB → (A)` and then `A → (B)`, and execute one scan with F10. A and B must turn ON together.

**Interpretations of the spec**
- **A5, dwell start:** the 2 s dwell runs from entry to S3 or S4, following spec table 7.2, not from the moment of seating.
- **A6, first scan:** edges are blocked on the first scan. This has the same effect as initializing the Prev tags to the current inputs.
- **A7, PassEvent and FailEvent:** I added ¬FaultRequest, because section 5.4 discards inspection requests during a fault but section 5.3 omits it.
- **A8, ReadyLamp:** it uses the committed S0, as section 10.2 requires. The internal Ready tag uses the old S0.
- **A9, counter details:** PV = 9999 is my choice, since the spec gives none. Resetting counters on the first scan is also my reading of "initialized to zero".

**Gaps to decide as a team (AI0 follows the spec as written)**
- **QC1–QC4 have no PLC inputs.** The PLC cannot verify the measurements, only the operator's button.
- **A missing part is normally aborted, not rejected.** Without its seating signal the cycle never reaches S5. A QC1 failure becomes a reject only if the seating sensors are TRUE but the vision system disagrees.
- **Aborted parts have no defined destination.** Someone must remove them before a reset, and they appear only in AbortCount.
- **Part sensors are not monitored in S6 and S7.** Losing a part there raises no immediate fault.
- **An early Exit press in S7 is remembered.** The cycle then completes as soon as the cell clears, as expression E specifies.
- **Near-simultaneous PASS and FAIL can miss the conflict fault.** If they land in different scans, the first one is accepted.

**Limitations**
- **No importable project file:** the `ladderlab-project` JSON structure wasn't in your material, and I did not want to invent it. If you paste a small exported project with one TON and one CTU, I can write AI0 in that format.
- **Simulation only:** Stop and PermitOK are ordinary logic signals here, not a safety function for real equipment.
- **Not saved as a document:** Claude Docs can't be created in an Incognito chat because they stay in your account afterwards. Copy this reply to keep it, or ask again with Incognito off.
