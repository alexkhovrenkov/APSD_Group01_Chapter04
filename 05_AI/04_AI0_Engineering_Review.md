# AI0 engineering review (E2)

| Item | Value |
|---|---|
| Reviewed | `05_AI/02_AI0_Raw_Response.md` (AI0, Claude Opus 5.5, 21.12.2026 13:45–13:49) |
| Against | `02_Specification/APSD-PLC-Specification.pdf` (spec-v1.0), `01_Assembly/APSD-Quality-Characteristics-Matrix.pdf`, `05_AI/03_Input_Specification/Frozen_Test_Suite.csv` |
| Reviewed by | Julissa Barahona and Alexei Khovrenkov (sections 3–5 and 7 confirmed 21.12.2026; section 2 translation entries still proposed) |
| Date | 21.12.2026 |
| Approval | AP-04 in `13_Human_Approval_Log.csv`: approved 21.12.2026 (implement with translations) |
| Drafting | Sections 2–5 and 7 drafted by ChatGPT 6.2 Sol at Julissa Barahona's request (AI-use disclosure #18) and checked against the spec by Claude Code (#19). Julissa and Alexei confirmed the verdicts, decisions and findings of sections 3–5 and 7 without changes on 21.12.2026 (reported to Claude Code by Julissa Barahona). |

Rules (EVALUATION.md E.2):
- AI0 is reviewed against the frozen requirements **before** it is entered in LadderLab.
- The raw response is never edited. Every translation or correction goes into `06_Translation_Revision_Log.csv`.
- If AI0 cannot be implemented, that is recorded here as a failure and not repaired silently.

Verdict codes for the tables: **OK** (meets the requirement), **DEV** (deviates; finding needed), **N/A** (with reason).

---

## 1. LadderLab checks requested by AI0 (section 9, A1–A4)

AI0 says one failed check would invalidate the design. Julissa Barahona ran these checks in scratch projects (not H0), with ChatGPT 6.2 Sol giving step guidance (AI-use disclosure #13 and #15).

| # | AI0 assumption | How to check | Result | Evidence | Checked by |
|---|---|---|---|---|---|
| A1 | Rungs run top to bottom; a coil's new value is visible to later rungs in the same scan | AI0's test: rung `StartPB → (A)`, then `A → (B)`; press StartPB and run one scan (F10). A and B must turn on in the same scan | PASS: A and B TRUE in the same scan (2030 → 2031) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A1_ScanOrder.jpeg` | Julissa Barahona |
| A2 | A timer output can be used as a contact (e.g. `WatchLoad.Q`) | Put a contact `T1.Q` on a rung. Note: the C1 trial already did this (`T1.Q → Lamp5`, `04_Validation/platform_checks/C1_trial.md`) | PASS: `T1.Q` contact drove Lamp1 (PT 100 ms, scan 2735) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A2_TimerContact.jpeg` | Julissa Barahona |
| A3 | A rung can hold 7 parallel branches, 7 series contacts, and branches in the middle | Build one rung with 7 parallel branches and one with 7 series contacts plus a mid-rung branch | PASS, incl. extended check of the N27 shape (7 branches × 2 contacts) and the N35 shape (series contact + 7-branch group), 5/5 | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A3_SevenParallelBranches.jpeg`, `04_Validation/screenshots/AI0_A3_SevenSeriesWithMidBranch.jpeg`, `04_Validation/screenshots/AI0_A3_Step01`–`Step05`; `04_Validation/platform_checks/AI0_A3_N27_N35_Extended.json` | Julissa Barahona |
| A4 | BOOL tags without an initial value start FALSE; S0 can be set to start TRUE | Create a tag with no initial value and one with initial TRUE; STOP → RUN and read them in Watch | PASS: TestFalse FALSE, S0 TRUE after STOP → RUN (scan 2030) | `04_Validation/platform_checks/AI0_platform_checks.md`; `04_Validation/screenshots/AI0_A4_Initialization.jpeg` | Julissa Barahona |

## 2. Compatibility of what AI0 uses

Proposed compatibility conclusions (team confirmation pending). “No” means no logic substitution identified for the feature; all text rungs still require native entry and verification. Platform evidence is from the existing checklist and A1–A4 checks, not a full AI0 compilation.

| AI0 uses | Where in AI0 | Supported in LadderLab? | Translation needed? |
|---|---|---|---|
| NO and NC contacts | all rungs | VERIFIED (compatibility checklist) | No — direct native contacts. |
| Plain coils only, each written by one rung | all rungs | VERIFIED | No — direct coil; preserve one writer per tag. |
| Latches and edges built from plain contacts (no SET/RESET, no P contact) | N02–N08, N22–N24, N71, N87, N88, N96 | Uses verified elements; A1 confirms same-scan visibility | No — preserve feedback branches, edge memory and order; do not replace with different logic. |
| Parallel branches, up to 7, some mid-rung | N20, N27, N35, N53, N82, N86 | Yes (A3 PASS, including N27 and N35 shapes) | No — preserve full series/parallel grouping. |
| TON with `.Q` used as a contact | N09–N17, N25–N27 | Yes (A2 PASS) | No — enter separate timer instances and exact PT values. |
| CTU with R = FirstScan, PV = 9999, CV read as INT | N83–N85 | CTU verified in checklist; exact AI0 R-pin binding not yet exercised | No substitution identified. Verify R = FirstScan, PV = 9999, CU event and CV during native entry; log any required translation. |
| Initial value TRUE for S0 | tag table | Yes (A4 PASS) | No — explicit S0 initialization TRUE, other state bits FALSE. |
| Output format: text only, no `ladderlab-project` JSON | section 9, Limitations | Text is not an executable project | Yes — faithfully translate N01–N96 and tag table into native LD; log entry choices in `06_Translation_Revision_Log.csv` before testing. Do not silently correct logic. |

## 3. AI0 against the requirements

**Verdicts drafted as a desk check and confirmed by Julissa Barahona and Alexei Khovrenkov on 21.12.2026 without changes. They are not test results.** Section numbers refer to spec-v1.0; Nxx refers to the unchanged AI0 response. The extra memory row separates a literal clearing-timing deviation from the otherwise equivalent transition equations. OK means logical agreement under the stated inputs and verified platform assumptions, not physical validation.

| Requirement | Spec section | AI0 rungs (from AI0 section 8 and review) | Verdict | Notes |
|---|---|---|---|---|
| I/O map: all inputs and outputs, addresses, BOOL | 1 | tag table | OK | All 14 BOOL inputs (%IX0.0–0.7, %IX1.0–1.5) and all 10 BOOL outputs (%QX0.0–0.7, %QX1.0–1.1) match by name/address. StopPB active TRUE. No output assigned to an input address. |
| States S0–S7, SF; one state active per scan | 3, 4, 7.1 | N53–N70 | OK | Initial S0 TRUE, other states FALSE; all Next states calculated before N62–N70 commit. From a valid one-hot state, the advance, hold, fault or reset alternatives are exclusive at completed scan boundaries. |
| R01 Start | 2, 5.1, 5.4 | N02, N18, N19, N37, N38, N54 | OK | Ready requires permit, no Stop/fault, clear cell, both feeders; StartEdge requires a newly sampled press. N89 stores the previous input, so a held or refused Start is not reused (T03, T15). |
| R02 Loading | 2, 5.4, 6.1 | N39, N55, N73 | OK | S1 + BasePresent + no fault advances to S2; FeedBase = G AND S1 AND NOT BasePresent, with N74 clamping after commit. WatchLoad still takes priority (T01, T04). |
| R03 Clamping | 2, 5.4, 6.2 | N33, N40, N56, N74–N75 | OK | S2, closed clamp, base present, turned part available, LatheSeated FALSE and no fault required. N33 faults invalid entry; N32 faults premature seating (T05). |
| R04 First insertion (incl. 2 s dwell) | 2, 5.2, 5.4, 7.2 | N07, N16, N22, N25, N33, N41, N75 | OK | N22 accepts a fresh seating edge only in S3 and clears if feedback is lost; N25 also requires current seating and DwellLathe.Q. N41 requires printed part available and SteppeSeated FALSE; missing availability faults at entry. Dwell starts with S3 per 7.2, not with seating. Memory-clear timing reviewed separately (F-02). |
| R05 Second insertion (incl. 2 s dwell) | 2, 5.2, 5.4, 7.2 | N08, N17, N23, N26, N42, N76 | OK | Fresh SteppeSeatEdge captured only in S4 with current seating and S4 dwell Q; N42 inhibits progression on a fault. N29–N30 maintain clamp and required preceding feedback. Memory-clear timing reviewed separately (F-02). |
| R06 Inspection, fresh decision only | 2, 5.3, 5.4 | N04, N05, N43–N46, N77, N87, N88 | OK | S5 with permission, all required feedback, fresh exclusive PASS/FAIL edge and no FaultRequest. N34 detects simultaneous buttons; N87/N88 store only the accepted decision, cleared on cycle boundary/abort/reset. Held prior PASS is ignored (T08a/b, T09). |
| R07 Release | 2, 5.4, 6.1 | N21, N47, N74, N78, N79 | OK | S6 has no process outputs; N47 requires open clamp, exactly one stored result and no fault. Routes are exclusive and require S7, open clamp, G and the corresponding valid result (T13). |
| R08 Routing and exit | 2, 5.4, 8.1 | N06, N24, N48–N50, N53, N83–N84 | OK | Fresh Exit sampled in S7 is remembered, then completion requires ClearCell, permission and no fault. Exit held from S6 cannot create a fresh edge in S7. Exclusive events increment the respective counter before clearing decision; completion returns S0 (T14a/b, T15). ExitSeen clearing reviewed separately (F-02). |
| R09 Fault: timeouts, Stop, permit loss, lost feedback, conflict | 2, 5.4, 6.2–6.2.1 | N09–N15, N27–N36, N61, N71, N72, N80, N85 | OK | W, J, K, I and Q equations match §6.2.1; N35 gates all by active cycle, N36 is the abort pulse. Fault takes priority before commit, OutPermit goes FALSE, Alarm TRUE and AbortCount increments on the fault scan. Verify actual behavior T04–T14b and T16a–f; exact deadline timing open (F-03). |
| R10 Reset (denied while occupied, no automatic restart) | 2, 5.4, 6.3 | N03, N51, N52, N53, N71, N86 | OK | Requires SF, fresh Reset, permit, Stop released, ClearCell and all other operation buttons released. Clears fault/decision, commits S0; held Start does not restart and ResetAccept is not wired to CTU reset (T12). |
| Timer presets as in spec table 7.2 | 7.2, 10.1 | N09–N17 | OK | Seven distinct watchdogs 10/5/8/8/15/5/10 s and two independent 2 s dwell timers, enabled by corresponding states; inactive states reset TON on their next evaluation. Presets match; timing to first Q is not yet demonstrated in AI0 (F-03). |
| Fault priority over normal transitions | 4, 5.4, 6.2 | N27–N36, N39–N50, N54–N61, N72 | OK | FaultRequest calculated from old state before transition events. N39–N47 and N48 block normal progression/inspection/completion; hold rungs also block on fault, while NextSF receives AbortEvent. Thus a sampled Q timeout simultaneous with completion takes priority. |
| Interlocks I1–I9 | 9 | N53–N70, N72–N79, N49–N50 | OK | I1–I3: exclusive valid-decision route gates; I4: G gates all seven process commands; I5: S3/S4 exclusive; I6: InspectCmd requires B,C,L,T; I7: FeedBase requires S1 and NOT B; I8: next-state snapshot/commit; I9: exclusive completion events. Static trace only. |
| Counters: one increment per completion event | 8.1 | N36, N49–N50, N83–N86 | OK | One-scan completion/abort events feed separate CTUs; no route-level counting or reset on ResetPB. FirstScan initializes counters; PV = 9999 is non-specified (F-08). Native CTU reset binding/retention must be checked. |
| Scan order | 10.2 | AI0 section 2; N01–N96 | OK | Edges/timers before faults, old-state events then next-state snapshot, commit, outputs then counters and stored decision, Prev inputs last except InitDone. Fresh seating/Exit memories are calculated early as §7.1 allows for same-scan transitions. A1 supports the ordering. |
| Quality matrix: PASS only if QC1–QC4 conform | matrix | N43–N45, N77–N79, N87–N88 | OK | Matrix explicitly assigns PASS/FAIL entry to the operator in LadderLab. QC1 3/3 parts, QC2 gap ≤ 0.10 mm, QC3 gap ≤ 0.20 mm, QC4 key engaged and error ≤ 0.1° must all be checked by the operator before PASS; one nonconformance gives FAIL; incomplete inspection gives neither. AI0 does not directly verify measurements (F-04). |
| Cycle memory clearing on completion/abort/reset | 7.1 | N22–N24, N53–N70, N86–N88; AI0 section 7 | DEV | N87/N88 clear decisions in the event scan, but LatheSeen/SteppeSeen/ExitSeen use the old state and have no completion/abort clear gate. They can remain TRUE through that scan’s state commitment and clear next scan. §7.1 explicitly calls for cycle-memory clearing after completion/abortion/reset. No stale memory is consumed in the normal sequence by static trace; verify and document the literal one-scan discrepancy (F-02). |

Summary (confirmed): 18 original requirements are logically aligned on desk review; one additional literal memory-timing deviation (F-02) is recorded separately. No full AI0 rung execution or functional test has yet been performed.

## 4. AI0's interpretations of the spec (section 9, A5–A9)

| # | AI0 interpretation | Team decision (confirmed 21.12.2026) | Reason |
|---|---|---|---|
| A5 | Dwell runs from entry into S3/S4, not from seating | ACCEPT | §5.2 requires fresh current seating AND dwell Q; §7.2 sets DwellLathe IN by S3 and DwellSteppe by S4. Do not change to a post-seating dwell, which would add a requirement. |
| A6 | Edges blocked on the first scan | ACCEPT | §7.1 initializes previous inputs to current inputs to avoid false startup edges. N01–N08 suppress startup edges, N89–N95 sample inputs, N96 enables edges from the second scan; functionally equivalent at startup. |
| A7 | ¬FaultRequest added to PassEvent and FailEvent | ACCEPT | §5.4 specifically discards inspection/normal requests on FaultRequest even though §5.3 omits that term. N43 implements fault priority. |
| A8 | ReadyLamp uses the committed S0 | ACCEPT | §10.2 requires outputs from the committed state. N81 re-evaluates ReadyLamp after state/fault commitment with ClearCell and both feeders. The old-state Ready tag remains correct for deciding StartOK. |
| A9 | Counter PV = 9999; counters reset on the first scan | ACCEPT WITH VERIFICATION | §8.1 specifies zero initialization for the first test session and no fault-reset clearing, but specifies no PV. 9999 is an AI0 choice; Q unused. Verify native PV/CTU behavior, startup reset and retention on ResetPB; do not silently change PV. Record any long-session limit as unresolved (F-08). |

**S7P / S7F:** ACCEPT (confirmed 21.12.2026). T14a/b use this shorthand in expected outputs, whereas §3–4 define only S7. Interpret as S7 with exclusive ValidPass or ValidFail and corresponding route, not additional states. Keep the frozen test CSV unchanged.

## 5. Gaps AI0 raised for the team

| Gap raised by AI0 | Team decision (confirmed 21.12.2026) |
|---|---|
| QC1–QC4 have no PLC inputs; only the operator's PASS/FAIL button | ACCEPT as documented simulation limitation: the matrix expressly requires operator-entered decisions. Operator checks all four characteristics, no decision for incomplete inspection. Actual vision/displacement verification is not demonstrated; never claim automated measurement (F-04). |
| A missing part is aborted, not rejected | ACCEPT the frozen state logic: if a required seating/presence signal is absent, watchdog/feedback fault prevents S5, then AbortCount only. If all required PLC feedback is TRUE but completed inspection identifies a missing/nonconforming component, FailPB routes to reject. Do not modify the matrix or criteria (F-05). |
| Aborted parts have no defined destination | ACCEPT as a scope gap: §6.3 requires ClearCell before reset, but provides no abort-removal actuator or route. An operator must clear the fixture in the simulated recovery test; do not add routing without a new requirement (F-05). |
| Part sensors are not monitored in S6 and S7 | ACCEPT for frozen simulation: §6.2 requires feedback in S2–S5, not S6–S7; part feedback must legitimately disappear on departure. N47/N78–N79 still require open clamp for routing, and N48 ClearCell for counting. No immediate part-loss diagnostic here; route/release watchdogs remain active (F-06). |
| An early Exit press in S7 is remembered | ACCEPT as specified by §5.4 expression E and §7.1 ExitSeen. A fresh edge in S7 may precede clear feedback and completion waits for ClearCell. Held Exit from S6 is not accepted. T14a/b validate held-early/no-departure conditions. Confirmation of actual physical departure depends on the simulated inputs (F-06). |
| PASS and FAIL in different scans can miss the conflict fault | ACCEPT as a frozen-scope limitation, not a deviation: §6.2.1 Q requires both inputs TRUE in the same S5 scan; N34 and N44/N45 enforce this. If the first valid edge sends the cell to S6, a later opposite edge is outside S5. Verify T09 same-scan conflict; any cross-scan conflict window needs a new requirement, not a silent AI0 change (F-07). |

## 6. Limits of the prompt that shaped AI0

Facts for the review and for Q9:
- The simulator constraints in the prompt did not list SET/RESET coils or edge contacts. AI0 therefore built all latches and edges from plain contacts (AI0 introduction).
- LadderLab does support SET and RESET coils (verified in `05_LadderLab_Compatibility.csv`), but the prompt did not say so. The rising-edge contact is untested in LadderLab, so AI0's plain-contact edges avoid an unverified element.
- The prompt gave no example of the `ladderlab-project` JSON format. AI0 therefore delivered text only and offered to write JSON if given an example (AI0 section 9, Limitations).

## 7. Findings

Findings, severities and actions confirmed by Julissa Barahona and Alexei Khovrenkov on 21.12.2026; F-02 accepted as a minor deviation. F-02 is a static specification deviation; other findings are observed response-format/prompt limitations, predicted timing risk, or frozen-model scope limits. These are not executed test failures and cannot be reported as failing traces for E3.

| ID | Finding | Section / rung | Evidence | Severity (critical / major / minor) | Action |
|---|---|---|---|---|---|
| F-01 | AI0 is a textual 96-rung proposal, not an importable LadderLab project. | AI0 §9 Limitations; E2 compatibility | Raw response contains rung diagrams and tag table but no native JSON. A1–A4 show individual capabilities only. | Major (implementation/reproducibility) | Faithfully enter the raw proposal into native LD; record every translation/entry choice in 06_Translation_Revision_Log.csv. Confirm CTU pin binding, compile and run frozen tests. Do not repair design silently if it is not implementable. |
| F-02 | State-local cycle memories clear one scan after leaving state, not in the completion/abort scan. | Spec §7.1; AI0 N22–N24, N53–N70, §7 | Example: old S7 + ExitEdge + ClearCell + valid PASS → N24 sets ExitSeen TRUE, N49 CompleteGood TRUE, N62/N69 commit S0/S7 FALSE, N83 counts, N87 clears ValidPass; no later ExitSeen writer, so ExitSeen stays TRUE until next N24. Likewise N22/N23 can stay TRUE on departure/abort. AI0 §7 acknowledges delayed clearing. | Minor (literal memory-timing deviation; no demonstrated unsafe output) | Preserve raw behavior in AI0. Capture scan-step evidence (e.g. T01/T15 completion and an abort with a seating memory set); confirm with team whether exact clear timing requires HAI correction. Do not invent a failed test or alter the frozen suite. |
| F-03 | TONs evaluate old state; predicted actual state durations are one scan beyond nominal preset. | Spec §4, 7.2, 10.1–10.2; AI0 N09–N17, §7 timing | At entry, timer has already evaluated inactive state; next scan first enabled ET = 0 per documented C1 timer behavior. AI0 predicts dwell 2.01 s and watchdogs 5.01/8.01/10.01/15.01 s at 10 ms. First-Q scan not captured in C1. | Minor (timing-boundary risk; not measured in AI0) | Keep PT unchanged. Measure from state entry to Q/fault and confirm fault wins in the Q scan; report observed duration and scan resolution against the frozen criteria. No assumption of exact deadline compliance or failure before measurement. |
| F-04 | PLC cannot independently measure the four QC conditions; accept/reject depends on correct operator entry. | Quality matrix; spec §1, 5.3; AI0 N43–N45 | I/O map has only PassPB/FailPB and basic seating/presence, not actual gap or rotational measurement inputs. Matrix explicitly assigns operator decision in LadderLab. | Major (scope limitation, not a simulated logic defect) | Follow matrix in operator decisions; T01/T02/T08/T09 verify simulated behavior only. Document actual QC sensing/physical testing as unverified, not silently add inputs. |
| F-05 | Aborted incomplete assembly has no destination; abort differs from inspection reject. | Spec §6.2–6.3, 8.1; AI0 N35–N36, N85 | Required feedback missing leads to SF/AbortCount; routes require S7 and valid inspection. Reset requires cleared fixture. No abort handling actuator in frozen map. | Minor (process/recovery scope) | Accept frozen behavior; manually clear the fixture before reset in simulation (T12). Report unresolved physical handling separately. |
| F-06 | Departure relies on stored fresh Exit plus ClearCell; S6/S7 do not continuously diagnose part loss. | Spec §5.4 E, 6.2, 7.1; AI0 N24, N48–N50 | Early fresh S7 Exit is latched and waits for ClearCell; required-feedback fault table ends at S5. The same logic matches the frozen equations. | Minor (scope/feedback limitation) | Verify T14a/b and T15; retain requirement as written. Do not interpret Exit alone as confirmed departure or infer real-world sensing validation. |
| F-07 | PASS/FAIL conflict is defined only for simultaneous TRUE in S5; sequential opposing presses are not both inspected. | Spec §6.2.1 Q; AI0 N34, N43–N46 | First accepted exclusive edge advances S5→S6. A later opposite edge is outside S5. Both sampled TRUE in S5 produce FaultRequest. | Minor (scope/scan-resolution limitation) | Verify T09 using same-scan buttons; document scan-boundary limitation without changing frozen logic. |
| F-08 | PV = 9999 and first-scan CTU reset are AI0 interpretations, not a specified counter operating range. | Spec §8.1; AI0 N01, N83–N85, A9 | CTU Q unused; FirstScan drives R, not ResetPB. Counter saturation/upper-limit and exact native binding not verified. | Minor (implementation/long-session uncertainty) | Test initial zero, increments and fault-reset retention; record native PV and actual behavior. Do not infer a maximum count or change PV without logged review. |
| F-09 | Prompt omitted the verified ladder-element list and a native JSON example, shaping the output. | Original prompt; Frozen_Requirements.md §2; AI0 introduction and §9 | Prompt lists tag types, addresses and format but not verified SET/RESET or other elements; AI0 uses plain-contact latches/edges. Native JSON format not illustrated. | Minor (prompt/translation limitation) | Assess in Q9; preserve original prompt and raw response. Plain-contact edge implementation matches §5.1 and A1 supports it. If needed, log native format translation separately, not as a hidden logic change. |

## 8. Decision

- [ ] AI0 can be implemented as written
- [x] AI0 can be implemented with translations (each one logged in `06_Translation_Revision_Log.csv`)
- [ ] AI0 cannot be implemented (record why; still test what can be tested)

**Next step:** AI0 is implemented with faithful text-to-native translation, subject to successful native entry/compilation and CTU verification. The original AI0 logic is preserved, including F-02, which is reproduced rather than repaired. Every translation is recorded separately in `06_Translation_Revision_Log.csv`.

AI0's prediction that all 23 tests pass is a desk-check only. It counts only after the tests in `04_Validation/results_AI0.csv`.

Decision: AI0 can be implemented with translations. Preserve the original AI0 logic and record all translations separately in `06_Translation_Revision_Log.csv`. F-02 is accepted as a minor deviation; the remaining findings, the six gaps, interpretations A5–A9 and the requirement verdicts are accepted. Decided by: Julissa Barahona and Alexei Khovrenkov. Date: 21.12.2026 (AP-04; reported to Claude Code by Julissa Barahona, no signature)
