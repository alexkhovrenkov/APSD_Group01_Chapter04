# AI0 engineering review (E2)

| Item | Value |
|---|---|
| Reviewed | `05_AI/02_AI0_Raw_Response.md` (AI0, Claude Opus 5.5, 21.12.2026 13:45–13:49) |
| Against | `02_Specification/APSD-PLC-Specification.pdf` (spec-v1.0), `01_Assembly/APSD-Quality-Characteristics-Matrix.pdf`, `05_AI/03_Input_Specification/Frozen_Test_Suite.csv` |
| Reviewed by | Julissa Barahona and Alexei Khovrenkov |
| Date | 21.12.2026 |
| Approval | AP-04 in `13_Human_Approval_Log.csv` |

Rules (EVALUATION.md E.2):
- AI0 is reviewed against the frozen requirements **before** it is entered in LadderLab.
- The raw response is never edited. Every translation or correction goes into `06_Translation_Revision_Log.csv`.
- If AI0 cannot be implemented, that is recorded here as a failure and not repaired silently.

Verdict codes for the tables: **OK** (meets the requirement), **DEV** (deviates; finding needed), **N/A** (with reason).

---

## 1. LadderLab checks requested by AI0 (section 9, A1–A4)

AI0 says one failed check would invalidate the design. Run these in a scratch project (not H0) and save a screenshot for each.

| # | AI0 assumption | How to check | Result | Evidence | Checked by |
|---|---|---|---|---|---|
| A1 | Rungs run top to bottom; a coil's new value is visible to later rungs in the same scan | AI0's test: rung `StartPB → (A)`, then `A → (B)`; press StartPB and run one scan (F10). A and B must turn on in the same scan | PASS: A and B TRUE in the same scan (2030 → 2031) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A1_ScanOrder.jpeg` | Julissa Barahona |
| A2 | A timer output can be used as a contact (e.g. `WatchLoad.Q`) | Put a contact `T1.Q` on a rung. Note: the C1 trial already did this (`T1.Q → Lamp5`, `04_Validation/platform_checks/C1_trial.md`) | PASS: `T1.Q` contact drove Lamp1 (PT 100 ms, scan 2735) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A2_TimerContact.jpeg` | Julissa Barahona |
| A3 | A rung can hold 7 parallel branches, 7 series contacts, and branches in the middle | Build one rung with 7 parallel branches and one with 7 series contacts plus a mid-rung branch | PASS, incl. extended check of the N27 shape (7 branches × 2 contacts) and the N35 shape (series contact + 7-branch group), 5/5 | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A3_SevenParallelBranches.jpeg`, `04_Validation/screenshots/AI0_A3_SevenSeriesWithMidBranch.jpeg`, `04_Validation/screenshots/AI0_A3_Step01`–`Step05`; `04_Validation/platform_checks/AI0_A3_N27_N35_Extended.json` | Julissa Barahona |
| A4 | BOOL tags without an initial value start FALSE; S0 can be set to start TRUE | Create a tag with no initial value and one with initial TRUE; STOP → RUN and read them in Watch | PASS: TestFalse FALSE, S0 TRUE after STOP → RUN (scan 2030) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A4_Initialization.jpeg` | Julissa Barahona |

## 2. Compatibility of what AI0 uses

The platform column comes from `05_LadderLab_Compatibility.csv`. After this review, copy the "AI0 uses" and "Translation needed" answers into that file's AI0 columns.

| AI0 uses | Where in AI0 | Supported in LadderLab? | Translation needed? |
|---|---|---|---|
| NO and NC contacts | all rungs | VERIFIED (compatibility checklist) | |
| Plain coils only, each written by one rung | all rungs | VERIFIED | |
| Latches and edges built from plain contacts (no SET/RESET, no P contact) | N02–N08, N22–N24, N71, N87, N88, N96 | Uses verified elements | |
| Parallel branches, up to 7, some mid-rung | N20, N27, N35, N53, N82, N86 | Yes (check A3 PASS, incl. N27 and N35 shapes) | |
| TON with `.Q` used as a contact | N09–N17, N25–N27 | Yes (check A2 PASS) | |
| CTU with R = FirstScan, PV = 9999, CV read as INT | N83–N85 | VERIFIED (CTU) | |
| Initial value TRUE for S0 | tag table | Yes (check A4 PASS) | |
| Output format: text only, no `ladderlab-project` JSON | section 9, Limitations | — | The team enters AI0 by hand; log every entry choice |

## 3. AI0 against the requirements

AI0's own traceability is in its section 8. The team checks each line against the specification and records its verdict.

| Requirement | Spec section | AI0 rungs (from AI0 section 8) | Verdict | Notes |
|---|---|---|---|---|
| I/O map: all inputs and outputs, addresses, BOOL | 1 | tag table | | |
| States S0–S7, SF; one state active per scan | 3, 4, 7.1 | N53–N70 | | |
| R01 Start | 2, 5.4 | N02, N18, N19, N37, N38, N54 | | |
| R02 Loading | 2, 5.4 | N39, N55, N73 | | |
| R03 Clamping | 2, 5.4 | N33, N40, N56, N74 | | |
| R04 First insertion (incl. 2 s dwell) | 2, 5.4 | N16, N22, N25, N33, N41, N75 | | |
| R05 Second insertion (incl. 2 s dwell) | 2, 5.4 | N17, N23, N26, N42, N76 | | |
| R06 Inspection, fresh decision only | 2, 5.4 | N04, N05, N43–N46, N77, N87, N88 | | |
| R07 Release | 2, 5.4 | N21, N47, N78, N79 | | |
| R08 Routing and exit | 2, 5.4 | N06, N24, N48–N50, N83, N84 | | |
| R09 Fault: timeouts, Stop, permit loss, lost feedback, conflict | 2, 5.4, 6.2 | N09–N15, N27–N36, N61, N71, N72, N80, N85 | | |
| R10 Reset (denied while occupied, no automatic restart) | 2, 5.4, 6.3 | N03, N51, N52, N71 | | |
| Timer presets as in spec table 7.2 | 7.2 | N09–N17 | | |
| Fault priority over normal transitions | 4 (priority column), 6.2 | N39–N47 (¬FaultRequest) | | |
| Interlocks I1–I9 | 9 | AI0 section 8 "Invariants" | | |
| Counters: one increment per completion event | 8.1 | N49, N50, N83–N85 | | |
| Scan order | 10.2 | AI0 section 2 | | |
| Quality matrix: PASS only if QC1–QC4 conform | matrix | N44, N45 | | |

## 4. AI0's interpretations of the spec (section 9, A5–A9)

| # | AI0 interpretation | Team decision (accept / reject / change) | Reason |
|---|---|---|---|
| A5 | Dwell runs from entry into S3/S4, not from seating | | |
| A6 | Edges blocked on the first scan | | |
| A7 | ¬FaultRequest added to PassEvent and FailEvent | | |
| A8 | ReadyLamp uses the committed S0 | | |
| A9 | Counter PV = 9999; counters reset on the first scan | | |

AI0 also reads the test-suite states "S7P / S7F" (T14a, T14b) as S7 with ValidPass / ValidFail. Team decision: _PENDING_

## 5. Gaps AI0 raised for the team

| Gap raised by AI0 | Team decision |
|---|---|
| QC1–QC4 have no PLC inputs; only the operator's PASS/FAIL button | |
| A missing part is aborted, not rejected | |
| Aborted parts have no defined destination | |
| Part sensors are not monitored in S6 and S7 | |
| An early Exit press in S7 is remembered | |
| PASS and FAIL in different scans can miss the conflict fault | |

## 6. Limits of the prompt that shaped AI0

Facts for the review and for Q9:
- The simulator constraints in the prompt did not list SET/RESET coils or edge contacts. AI0 therefore built all latches and edges from plain contacts (AI0 introduction).
- LadderLab does support SET and RESET coils (verified in `05_LadderLab_Compatibility.csv`), but the prompt did not say so. The rising-edge contact is untested in LadderLab, so AI0's plain-contact edges avoid an unverified element.
- The prompt gave no example of the `ladderlab-project` JSON format. AI0 therefore delivered text only and offered to write JSON if given an example (AI0 section 9, Limitations).

## 7. Findings

One row per defect, risk or deviation found in sections 1–6. These feed Q9 and the feedback prompts (E3).

| ID | Finding | Section / rung | Evidence | Severity (critical / major / minor) | Action |
|---|---|---|---|---|---|
| F-01 | | | | | |

## 8. Decision

- [ ] AI0 can be implemented as written
- [ ] AI0 can be implemented with translations (each one logged in `06_Translation_Revision_Log.csv`)
- [ ] AI0 cannot be implemented (record why; still test what can be tested)

AI0's prediction that all 23 tests pass is a desk-check only. It counts only after the tests in `04_Validation/results_AI0.csv`.

Decision: _PENDING_ Decided by: _PENDING_ Date: _PENDING_ (record as AP-04)
