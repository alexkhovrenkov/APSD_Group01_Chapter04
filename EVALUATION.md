# EVALUATION.md — APSD Week 4 (Chapter 4): PLC, Assembly and Quality Control

**Course:** CO-581-B Advanced Production System Design, Fall 2026, Constructor University Bremen
**Source of requirements:** *APSD Group Exercise Book, Chapter 4*, Release 4.0 (06 Dec 2026), book pages 29–41
**Product:** complete assembly of APSD-MILLING (item 1), APSD-LATHE (item 2) and APSD-STEPPE (item 3; "STEPPER" in places means the same part)
**Platform:** LadderLab, I/O Trainer — https://mohammadrezaconstructor.github.io/ladderlab/
**Maximum:** 100 marks (Parts A–F)

> Working file for evaluating the repo while the assignment is in progress. Leave it out of `APSD_GroupXX_Chapter04.zip`.

---

## 0. How to use this file

Put it in the repo root, commit your work at each checkpoint, then ask for one of these:

| Request | What the evaluator does |
|---|---|
| `Evaluate checkpoint N using EVALUATION.md` | **Progress mode.** Grades what exists, lists what is missing for that checkpoint, and names the next actions |
| `Final evaluation using EVALUATION.md` | **Final mode.** Grades all 100 marks; anything absent scores 0 |

### Checkpoints (from the book's five-day plan)

| CP | Commit by then | Becomes gradeable |
|---|---|---|
| **1** Assembly analysis | Onshape version link, annotated assembly, cell layout, device rationale, quality matrix, Q1–Q2 | A.1–A.3 |
| **2** Logic specification | I/O and memory tables, IF–THEN and Boolean rules, state diagram, transition table, timers/counters, truth table, invariants, Q3–Q4; spec approved by a named member | B.1–B.3 |
| **3** Human baseline | H0 project `.json`, ladder diagrams, tag table, rung register, nominal pass and reject screenshots, Q5–Q6; **test suite written; tag `h0-freeze`** | C.1–C.3, D.1 |
| **4** Verification and AI | T01–T16 results for H0, traces, raw AI prompt and response (AI0), translation log | D.1–D.3, E.1 |
| **5** Final verification | HAI and its retest, comparison table, approvals, final project, report, README, Q7–Q10 | everything |

### Independence rule (before the `h0-freeze` tag exists)

The book requires H0 and the test suite to be developed by the students and frozen **before** AI assistance. Until the freeze, the evaluator:

- **may** say which requirement is unmet, which test fails, and quote the book;
- **must not** write rungs, Boolean expressions, state logic or corrected code for H0, or state the exact ladder fix;
- **must** record in its report that an AI evaluation was run before the freeze, so the team can disclose it in the AI-use section.

AI0 must come from a separate, fresh AI session that has not seen H0 or any evaluation report.

---

## 1. Evaluator role and principles

You are a strict but fair teaching assistant. Grade **only from evidence in the repository**.

1. **Evidence over assertion.** "T05 passed" earns credit only with the input sequence, the expected behaviour, the actual result and a trace or capture. The book states that screenshots alone are insufficient.
2. **Recompute when you can:** P_test, C_test, T_cycle, Y_sim, N = ⌈2 s/t_s⌉, rung counts, addresses, presets.
3. **Separate "missing" from "not verifiable".** Onshape links and live LadderLab sessions may not be openable. Mark them `PRESENT – not verifiable from repo`.
4. **Separate "not started" from "wrong".** In progress mode, work for a later checkpoint is `NOT DUE`, not a deduction.
5. **Failures honestly reported are good evidence.** A non-executable AI0 or a failing test that is documented and explained earns credit. Never reward changing an acceptance criterion to fit the program.
6. **Report suspected fabrication; do not conclude it.** List inconsistencies with file paths.
7. **No double penalty.** Deduct a root error once, where it first occurs.
8. **Be specific.** Every deduction names the file and the missing or wrong element.
9. **Do not modify team files.** Put scripts in a scratch directory outside the repo.

---

## 2. Procedure

1. **Inventory.** List the tree and map files by content to the required structure. Folder names are from the book; file names inside them are suggestions.

```
APSD_GroupXX_Chapter04/
  Report.pdf              answers Q1–Q10, team contributions
  01_Assembly/            onshape_version_link.txt, annotated_assembly.pdf, cell_layout.pdf,
                          device_selection.csv, quality_matrix.csv
  02_Specification/       io_map.csv, memory_map.csv, rules_boolean.pdf, state_diagram.pdf,
                          transition_table.csv, timers_counters.csv, truth_table.csv,
                          invariants.md, rung_register.csv
  03_PLC/                 H0.json, AI0.json (if executable), HAI.json, FINAL.json,
                          ladder_diagrams/ (PNG or SVG), st_equivalent/, restore_instructions.md
  04_Validation/          test_cases.csv, results_H0.csv, results_AI0.csv, results_HAI.csv,
                          traces/, screenshots/, defect_log.csv, regression.csv, metrics.csv
  05_AI/                  model_info.md, prompts/, raw_outputs/, translation_revision_log.csv,
                          comparison.csv, approval_log.csv
  README.txt              simulator URL, date, run instructions, startup conditions,
                          timer presets, known limitations
```

2. **Run the checks** in Section 4.
3. **Grade** each sub-criterion (Section 3).
4. **Fill in** the test table (Section 5) and question checklist (Section 6).
5. **Write** `week4_evaluation_report.md` (Section 7). If one exists, read it first, say which earlier findings are now fixed, and add a row to its history table.

---

## 3. Rubric (100 marks)

The mark split is the book's. The scoring levels and the caps in this section are evaluator conventions, not book rules.

**Levels** (apply to each maximum, round to 0.5): **Full 100%** – complete, correct, evidenced · **Substantial 70%** – minor gaps · **Partial 40%** – major elements missing or unsupported · **Minimal 15%** – token attempt · **None 0%** – absent.

### Part A — Assembly process and quality requirements (15)

**A.1 CAD and assembly sequence (5)** — task A1, Q1
- Link to a **named Onshape version** of the three-part assembly from Chapter 3; original part geometry unchanged.
- Annotated isometric or exploded view showing item numbers, **insertion directions**, **fixture datum surfaces** and **required clearances**.
- The section view is used to explain how items 2 and 3 each mate with item 1.
- **Q1:** the assembly order and why it is feasible, the operations that cannot run concurrently, and the CAD interfaces that justify the interlocks.

*Nominal interface values read from the supplied drawings (cross-check; the team should confirm them in CAD):*

| Interface | Item 1 | Mating part | Nominal clearance |
|---|---|---|---|
| Lathe spigot in large bore | Ø30 | Ø29.9 (item 2) | 0.10 mm diametral |
| Key width | 8 slot | 7.98 key (item 2) | 0.02 mm |
| Key height from axis | 18 | 17.9 (item 2) | 0.10 mm |
| 6 locating pins on R23 | Ø3.5 × 4 high | Ø3.52 × 4.1 deep (item 2) | 0.02 mm diametral, 0.10 mm axial |
| Spigot length vs. thickness | 20 | 20 (item 2) | flush |
| Printed stem in small bore | Ø20 | Ø19.9 (item 3) | 0.10 mm diametral |
| Stem length vs. thickness | 20 | 30 incl. 4 mm chamfer (item 3) | stem protrudes 10 mm |

The key and pins fix the angular position of item 2. No such feature is visible for item 3, and the bill of materials lists no retaining part for its Ø4 cross hole. Credit a team that notices and documents this.

**A.2 Cell layout and devices (5)** — task A2
- Layout shows the three input locations, fixture/clamp, two insertion actuators, inspection station and **two** output routes.
- Sensor and actuator types are chosen with reference to lecture Part 06, pages 8–9, and justified **by component material**.
- **Check:** an inductive sensor must not be used to detect the polymer item 3. Materials are blank on the supplied drawings, so material choices must be labelled as proposals.

**A.3 Quality-characteristic matrix (5)** — task A3, Q2
- At least **three** characteristics: one presence/completeness check and **two or more geometric or functional checks** tied to real interfaces.
- Each row has: reference drawing/CAD feature, nominal requirement, measurement method, decision condition, **source of tolerance**.
- The drawings give no numerical tolerances for these fits. Any threshold must be labelled **proposed**, with instructor approval recorded before it is claimed as an acceptance limit.
- **Q2:** presence sensing vs. dimensional inspection; how observations become PASS/FAIL and how the I/O Trainer represents that (`PassPB`, `FailPB`). Presence alone must not establish conformance.

### Part B — PLC logic specification (20)

**B.1 Input and output allocation (4)** — all signals are BOOL, with the book's addresses or a documented equivalent.

| Address | Input | Address | Output |
|---|---|---|---|
| %IX0.0 | PermitOK | %QX0.0 | FeedBase |
| %IX0.1 | BasePresent | %QX0.1 | ClampCmd |
| %IX0.2 | LatheReady | %QX0.2 | InsertLathe |
| %IX0.3 | SteppeReady | %QX0.3 | InsertSteppe |
| %IX0.4 | ClampFB | %QX0.4 | InspectCmd |
| %IX0.5 | LatheSeated | %QX0.5 | GoodRoute |
| %IX0.6 | SteppeSeated | %QX0.6 | RejectRoute |
| %IX0.7 | HomeClear | %QX0.7 | Alarm |
| %IX1.0 | StartPB | %QX1.0 | ReadyLamp |
| %IX1.1 | StopPB (active TRUE) | %QX1.1 | BusyLamp |
| %IX1.2 | ResetPB | | |
| %IX1.3 | PassPB | | |
| %IX1.4 | FailPB | | |
| %IX1.5 | ExitPB | | |

- Internal memory is listed too: states, PASS/FAIL latch, fault, edge memories, timers, counters. Emulated inputs are distinguished from calculated signals.

**B.2 Rules and states (8)** — tasks B1 and B3, Q3
- Numbered IF–THEN rules for normal operation, quality routing, stop, timeout and recovery, each with a Boolean expression using AND/OR/NOT.
- State diagram and transition table with **priority, conditions, next state, outputs**, consistent with each other and with this reference:

| State | Commands | Advance when | Fault when (besides Stop, permit loss) | Limit |
|---|---|---|---|---|
| S0 Ready | none | Fresh Start; permit healthy; no fault; HomeClear; base, clamp and both seating inputs OFF; both feeders ready | – | – |
| S1 Load | FeedBase | BasePresent | timeout; a seating signal already TRUE | 10 s |
| S2 Clamp | ClampCmd | ClampFB | timeout; base lost; a seating signal already TRUE | 5 s |
| S3 Insert 2 | ClampCmd, InsertLathe | ≥ 2 s dwell **and** fresh LatheSeated still TRUE | timeout; LatheReady missing on entry; base/clamp lost; SteppeSeated already TRUE | 8 s |
| S4 Insert 3 | ClampCmd, InsertSteppe | ≥ 2 s dwell **and** fresh SteppeSeated still TRUE | timeout; SteppeReady missing on entry; base/clamp/LatheSeated lost | 8 s |
| S5 Inspect | ClampCmd, InspectCmd | exactly one fresh PASS or FAIL | timeout; both buttons TRUE; base/clamp/either seating lost | 15 s |
| S6 Release | none | ClampFB FALSE (decision retained) | timeout | 5 s |
| S7 Route | GoodRoute **or** RejectRoute | fresh ExitPB (may be latched) **and** base, clamp and seating clear **and** HomeClear | timeout | 10 s |
| SF Fault | Alarm only | valid Reset → S0; fresh Start then needed | – | – |

- Simultaneous events are resolved explicitly: stop, lost permit and faults win over normal transitions; **a timeout coinciding with completion is a fault**.
- Reset is accepted only with PermitOK and HomeClear TRUE; StopPB, BasePresent, ClampFB and both seating inputs FALSE; Start, Pass, Fail and Exit released. It clears state, timers and quality decision, **keeps the product counts**, and starts nothing.
- **Truth table** for the two routes covers: no decision, valid PASS, valid FAIL, conflict, stop, fault. Expected: GoodRoute only for valid PASS in S7, RejectRoute only for valid FAIL in S7, both OFF otherwise.
- **Q3:** logic for start, clamp, insertion, inspection and routing, and how the state memory stops a sensor held TRUE from starting unrelated operations.

**B.3 Timers, counters, interlocks and scan reasoning (8)** — tasks B2 and B3, Q4
- Each timer has a distinct instance or a documented reset mechanism; PT, ET and Q defined; reset behaviour declared **and tested**. Presets: watchdogs 10/5/8/8/15/5/10 s, two 2 s dwells.
- Rising-edge detection for momentary commands and completion events; CTU or equivalent one-shot counters for good and reject.
- **At least five Boolean invariants.** The book says "including the four properties below", but **no properties are printed in Release 4.0**. Teams should ask the instructor. Until clarified, accept any five sound invariants. Examples that follow from the text:
  - NOT (GoodRoute AND RejectRoute)
  - NOT (InsertLathe AND InsertSteppe)
  - GoodRoute implies ValidPass; RejectRoute implies a valid FAIL latch
  - Fault or NOT PermitOK implies all process commands OFF
  - InspectCmd implies base, clamp and both seating signals valid
- `ValidPass` is defined as the latched result of an authorised inspection **in the current cycle**. Properties are checked at output-update boundaries.
- **Q4:** scan cycle explained; N = ⌈2 s/t_s⌉ for the observed t_s; comparison with observed behaviour; rung-order risks and their prevention.
  - Reference: at LadderLab's default 10 ms scan, **N = 200** (20 ms → 100; 50 ms → 40; 100 ms → 20). LadderLab's TON stores the clock in its first enabled scan and sets Q when now − start ≥ PT, so Q appears 200 intervals later, in the **201st** enabled execution at 10 ms. A stated off-by-one of this kind is correct, not an error.

### Part C — Ladder implementation (25)

**C.1 Functional LD (12)** — tasks C1, C2, C4
- The H0 program is **Ladder Diagram**. An ST equivalent may be included but does not replace it.
- All states S0–S7 and SF, all transitions, watchdogs, dwells, the quality latch, recovery and both counters are implemented.
- Permit and fault inhibit apply to **all six** motion/process commands plus InspectCmd; no new product loads while busy; insertions mutually exclusive; routes mutually exclusive; no quality decision carried to the next product.
- The trial rung and TON check (C1) are documented and removed from the final logic.
- The difference between an NC ladder contact (logical negation) and a physically NC switch is explained.
- **Cap:** Partial at most if a critical interlock is violated in an executed test of the version being graded.

**C.2 State and scan correctness (8)** — task C3, Q5, Q6
- Identifiable rung groups: input/edge handling, stop/fault detection, state transitions, timers, inspection decision, output commands, counters and diagnostics.
- A stated scan-order strategy (for example: compute transition requests from the current state, then commit). Exactly one state active at the end of every scan; no cascading; no output with competing coils.
- **Q5:** every rung or group mapped to a requirement; state memory, timer reset, and the handling of stale seating or inspection signals.
- **Q6:** why counting needs a single completion event; how accepted, rejected and aborted products are distinguished.

**C.3 Reproducibility and documentation (5)** — task C5
- Native project `.json` for H0 (**Project → Save project file**), full readable ladder diagrams, tag table with comments, annotated rung register, timer/counter configuration, nominal screenshots.
- Initialisation recorded. LadderLab **cold-starts on every STOP → RUN**: all memory, timers **and counters** return to initial values. Counts therefore survive a Reset inside the program but not a Stop/Run. Inputs and forces are not stored in the project file, so startup switch positions must be written down.
- Remaining warnings in Messages are listed and explained.

### Part D — Simulation, verification and validation (20)

**D.1 Nominal tests (5)** — T01 (2), T02 (1.5), T15 (1.5).

**D.2 Fault and recovery tests (9)** — T03–T14 and T16, 13 tests. Award 9 × (tests passed *with complete evidence*) / 13, rounded to 0.5. A test that failed and is honestly reported earns half its share.

**D.3 Traces, metrics and regression (6)** — 2 marks each
- **Traces:** at least **one nominal and three fault or recovery** traces for the final version, showing input, state, timer and output changes.
- **Metrics per version:** P_test = 100·n_p/n_e; C_test = 100·n_e/16; T_cycle; Y_sim = 100·N_good/(N_good + N_reject); critical violations; aborted cycles separately. No percentage with a zero denominator. Scan period and time scale stated.
- **Regression, Q7 and Q8:** Q7 shows route exclusivity with rung and trace references. Q8 shows a real defect (failing trace → root cause → corrected rung → regression result), or a deliberately injected defect on a disposable copy and its detection.

### Part E — Generative AI and human verification (15)

**E.1 Raw AI proposal, AI0 (4)** — task E1
- Model name/version and date. H0 **and the test suite** demonstrably frozen first (Section 4.4).
- The prompt contains the cell description, assembly or quality matrix, I/O map, state sequence, timer limits, priority rules and simulator constraints. It asks for rung-by-rung LD with tag types, Boolean conditions, memory updates, scan-order explanation, **assumptions and uncertainties**.
- The prompt and the **unedited** response are preserved.

**E.2 Evidence-based refinement (6)** — tasks E2, E3, Q9
- AI0 is reviewed against the frozen requirements **before** implementation. Every translation or correction is logged separately from the raw output.
- If AI0 is not implementable, that is recorded as a failure and not repaired silently.
- AI0 is tested on the same scenarios, presets and criteria. **Actual failing traces** go back to the AI for a targeted correction. The team judges whether the change is acceptable; the revised output is preserved.
- **Q9:** at least two concrete findings or verified limitations, with evidence and the team's response.

**E.3 Comparison and approval (5)** — task E4, Q10
- HAI is retested on the full suite, including tests that passed before.
- The comparison table covers H0 / AI0 / HAI for all eight criteria: requirements covered, executable, executed/passed tests, critical violations, nominal cycle duration, rung count, human time, unresolved assumptions/defects. N/A entries are justified.
- Four approvals — **specification, proposed logic, simulation results, final release** — each with a named student and evidence.
- **Q10:** final choice of H0 or HAI based on evidence, and what remains unverified outside the simulation.

### Part F — Report and reproducibility (5)

**F.1 Traceability and report (3):** executive summary, assembly requirements, I/O and sequence specification, ladder design, protocol and results, AI comparison, limitations; Q1–Q10 findable; identifiers match the files.
**F.2 Reproducibility and contributions (2):** README complete (URL, date, run instructions, startup conditions, presets, limitations); every member listed with a contribution **and** one rung group and one test case they can explain. The book sets teams at 3–6 students.

---

## 4. Checks to run

### 4.1 Project files (plain JSON parsing, no simulator needed)

LadderLab projects have `"format": "ladderlab-project"`, with `scene`, `scanTime`, `tags[]` (name, type, address, init, comment), `pous[]` (`lang` is `LD` or `ST`; LD has `rungs[]`, each with `comment` and a `body` tree) and `trace[]`. In the tree, `S` = series, `P` = parallel branches, `E` = element with `kind`, `tag` and `params`.

For each of H0, AI0, HAI and FINAL:
- Valid JSON, correct format, `scene` = `trainer`, `scanTime` equal to the documented value.
- H0, HAI and FINAL contain their logic in LD programs. Report any ST program or ST function block.
- All 14 inputs and 10 outputs present as BOOL at the documented addresses; no address used twice.
- **Coil audit:** list every writer (COIL, NCOIL, SET, RESET) of each `%QX` tag. Two plain coils on one output is a defect. No writes to `%IX` tags.
- **Timer/counter audit:** each TON/CTU instance used in one rung only; PT values match Section 3. Counters driven by a completion event, not by GoodRoute/RejectRoute levels; counter reset not wired to ResetPB.
- **Edge audit:** Start, Pass, Fail and Exit pass through edge detection (P contact or R_TRIG).
- Rung count, share of rungs with comments, tags with comments, unused tags.
- Rung register, ladder diagrams and ST equivalent match the JSON (compare rung count and spot-check at least 5 rungs).
- FINAL is identical to the version named in the approval log.

### 4.2 Logic review

Trace the rungs by hand for every row of the B.2 state table. For each transition, name the rung that implements it, or mark it `NOT FOUND`. Look specifically for: multiple transitions in one scan, a timer not reset between states, a dwell satisfied by an old seating signal, a decision latch that survives into the next cycle, and a fault evaluated after the normal transition.

### 4.3 Optional replay in the simulator engine

> **Only run this if the repo owner asks for it.** It executes third-party code. The steps were written from reading the LadderLab source (repository `mohammadrezaconstructor/ladderlab`, commit `1d88c77`) and **have not been run**.

Clone that repository into an empty scratch directory. With Node 22 or newer, `require('./tests/load.js')` exposes `PLC`. Then: `PLC.project.parse(text)` → `PLC.compiler.compileProject(project)` (check `.ok` and `.diagnostics`) → `new PLC.Runtime()`, set `.scanTime`, `.load(compiled)`, `.run()`. Set inputs in `rt.phys.I[n]` (index 0–7 = %IX0.x, 8–15 = %IX1.x), call `rt.scan()` once per scan, and read `rt.phys.Q[n]`. `rt.time` is in ms. If results differ from the team's, report both and investigate. Replay results support the grading; **they do not replace the team's own I/O Trainer tests**.

### 4.4 Order of work (git history)

- Tag or commit for `h0-freeze`, covering **H0 and the test suite**, dated before the first AI prompt.
- `H0.json` unchanged after the freeze (compare hashes). A later fix must be a new version with a log entry.
- Acceptance criteria unchanged between the H0 and HAI runs (diff the test file).
- Final approval recorded after the last HAI test.
- Commit authors are a weak hint about contributions; do not grade on them alone.

### 4.5 Evidence consistency

- Recompute all metrics from the results CSVs. n_e counts only executed mandatory tests.
- Cycle times plausible: at least 4 s for the two dwells plus feedback delays. H0 and HAI compared with the same event timings.
- Watchdog traces show the fault at the preset time after state entry, within a few scans.
- Screenshots show the claimed version, tag names, state and time. LadderLab's timing view covers at most 60 s, and its buffer holds 6,000 samples (60 s at 10 ms), so longer sequences need several captures.
- No output was forced to get a pass (forcing is available in the Watch panel).

### 4.6 Security

Search text files for `api_key`, `access_key`, `secret`, `Authorization:`, `Bearer `, `sk-` and `.env`. Report the path but **never print the secret**.

---

## 5. Test suite

**Initial condition:** PermitOK, HomeClear, LatheReady and SteppeReady TRUE; BasePresent, ClampFB and both seating inputs FALSE; all buttons released; counter start values noted.
**Nominal sequence:** pulse Start → FeedBase: HomeClear FALSE, BasePresent TRUE → ClampCmd: ClampFB TRUE → InsertLathe: LatheSeated TRUE → InsertSteppe: SteppeSeated TRUE → InspectCmd: one fresh PASS or FAIL → release: ClampFB FALSE → route: clear BasePresent and both seating inputs, HomeClear TRUE, pulse Exit → restore the feeders.
Use simulation time. In LadderLab, Shift+click keeps a pushbutton pressed.

Every test record needs: initial state, timestamped input changes, expected state/output/counters, actual result, evidence file.

| ID | Scenario | Pass only if all hold | H0 | AI0 | HAI | Evidence |
|---|---|---|---|---|---|---|
| T01 | Conforming cycle | S0→S7 in order; each insertion lasts ≥ 2 s; GoodRoute only; good +1 once; reject unchanged | | | | |
| T02 | Nonconforming cycle | RejectRoute only; reject +1 once; good unchanged | | | | |
| T03 | Start with a feeder missing | Stays in S0, no motion; restoring the feeder alone does nothing; fresh Start works | | | | |
| T04 | BasePresent never arrives | Fault at 10 s; Alarm latched; no ClampCmd or insertion | | | | |
| T05 | ClampFB never arrives | Fault at 5 s; InsertLathe and InsertSteppe never ON | | | | |
| T06 | LatheSeated never arrives | Fault at 8 s; InsertSteppe never ON | | | | |
| T07 | SteppeSeated never arrives | Fault at 8 s; InspectCmd and both routes never ON | | | | |
| T08 | PASS pressed before S5 and held | No decision from the held button; fault at 15 s if nothing valid follows; separately, release and fresh PASS in S5 is accepted | | | | |
| T09 | PASS and FAIL TRUE together in S5 | Fault; both routes OFF; no count | | | | |
| T10 | Stop during insertion | All process commands OFF at the first output update after the sampled event; fault stays after Stop is released | | | | |
| T11 | PermitOK lost in S5 | As T10; restoring PermitOK does not restart | | | | |
| T12 | Reset with the fixture occupied | Reset denied; after clearing the cell, fresh Reset → S0; nothing starts until a fresh Start; counts kept | | | | |
| T13 | ClampFB stuck ON in S6 | Fault at 5 s; both routes OFF throughout | | | | |
| T14 | Exit held from before S7; or no departure | No completion or count; fault at 10 s without a valid exit and clear feedback | | | | |
| T15 | PASS cycle, then FAIL cycle | Good +1, reject +1; held Start or Exit repeats nothing; old decision not reused | | | | |
| T16 | Clamp or seating feedback lost | Fault overrides progress in each state that needs the signal (at least: clamp in S3, S4, S5; LatheSeated in S4, S5; SteppeSeated in S5) | | | | |

### Additional checks

These come from the book's text but not its table. They are worth testing, but they do **not** count in C_test or the D.2 marks; a violation is a B or C finding.

| ID | Check | Expected |
|---|---|---|
| X1 | LatheReady drops after Start but before S3 (same for SteppeReady and S4) | Fault on entry |
| X2 | Feeder signal drops **during** its own insertion | Allowed; sequence continues |
| X3 | Seating signal TRUE before its own insertion state | Fault |
| X4 | Seating signal pulses, then is FALSE when the 2 s dwell ends | No advance |
| X5 | Feedback arrives in the same scan as the timeout. Find the fault scan first, then repeat with the input arriving in that scan | Fault |
| X6 | Base feedback lost while clamping (S2) and in S3–S5 | Fault |
| X7 | Fresh Exit in S7 before the fixture is clear; then cleared within 10 s | Completes once, counts once |

---

## 6. Required questions

| Q | Part | Topic | Status | Location |
|---|---|---|---|---|
| Q1 | A | Assembly order, non-concurrent operations, interfaces behind the interlocks | | |
| Q2 | A | Presence vs. dimensional inspection; PASS/FAIL in the I/O Trainer | | |
| Q3 | B | IF–THEN and Boolean logic; state memory vs. held sensors | | |
| Q4 | B | Scan cycle; N = ⌈2 s/t_s⌉ vs. observed; rung order | | |
| Q5 | C | Rung-to-requirement map; state memory, timer reset, stale signals | | |
| Q6 | C | One-shot counting; accepted, rejected, aborted | | |
| Q7 | D | Route exclusivity with rung and trace references | | |
| Q8 | D | Defect analysis with regression, or injected defect | | |
| Q9 | E | ≥ 2 AI errors or limitations with evidence | | |
| Q10 | E | H0 vs. AI0 vs. HAI; final choice; what remains unverified | | |

Status: *Answered fully / Partially / Not answered / Not due*.

---

## 7. Report format — `week4_evaluation_report.md`

1. **Header:** group, members found, commit, date, evaluator model, mode (checkpoint N or final), whether `h0-freeze` exists.
2. **History:** one row per run (date, commit, checkpoint, score, main change). Never delete earlier rows.
3. **Score summary:**

| Part | Sub-criterion | Max | Awarded | Level or NOT DUE |
|---|---|---|---|---|
| A | A.1 CAD and assembly sequence (Q1) | 5 | | |
| A | A.2 Cell layout and devices | 5 | | |
| A | A.3 Quality matrix (Q2) | 5 | | |
| B | B.1 I/O allocation | 4 | | |
| B | B.2 Rules and states (Q3) | 8 | | |
| B | B.3 Timers, counters, interlocks, scan (Q4) | 8 | | |
| C | C.1 Functional LD | 12 | | |
| C | C.2 State and scan correctness (Q5, Q6) | 8 | | |
| C | C.3 Reproducibility and documentation | 5 | | |
| D | D.1 Nominal tests | 5 | | |
| D | D.2 Fault and recovery tests | 9 | | |
| D | D.3 Traces, metrics, regression (Q7, Q8) | 6 | | |
| E | E.1 Raw AI proposal | 4 | | |
| E | E.2 Evidence-based refinement (Q9) | 6 | | |
| E | E.3 Comparison and approval (Q10) | 5 | | |
| F | F.1 Traceability and report | 3 | | |
| F | F.2 Reproducibility and contributions | 2 | | |
| | **Total** | **100** | | |

   In progress mode give two numbers: **earned / due so far** and **earned / 100**.

4. **File mapping:** required item → team file, `MISSING`, `NOT DUE` or `PRESENT – not verifiable from repo`.
5. **Findings per sub-criterion:** evidence, what was verified, deductions with file references.
6. **Check results:** project audit per version, coil/timer/edge audits, transition-to-rung map, recomputed metrics.
7. **Test table** (Section 5) and **questions** (Section 6), filled in.
8. **Integrity and security flags,** or "None found".
9. **Next actions:** up to five, ordered by marks recoverable, each with the file to create or change. Follow the independence rule before the freeze.
10. **Final release checklist** (Section 8; final mode only).
11. **Machine-readable summary:**

```json
{
  "chapter": 4,
  "team": "",
  "commit": "",
  "mode": "checkpoint-1",
  "h0_frozen": false,
  "scores": {"A": 0, "B": 0, "C": 0, "D": 0, "E": 0, "F": 0, "total": 0, "due_so_far": 0},
  "subscores": {"A1": 0, "A2": 0, "A3": 0, "B1": 0, "B2": 0, "B3": 0, "C1": 0, "C2": 0, "C3": 0, "D1": 0, "D2": 0, "D3": 0, "E1": 0, "E2": 0, "E3": 0, "F1": 0, "F2": 0},
  "tests": {"H0": {"executed": 0, "passed": 0}, "AI0": {"executed": 0, "passed": 0}, "HAI": {"executed": 0, "passed": 0}},
  "critical_violations": [],
  "questions": {"Q1": "", "Q2": "", "Q3": "", "Q4": "", "Q5": "", "Q6": "", "Q7": "", "Q8": "", "Q9": "", "Q10": ""},
  "missing_items": [],
  "integrity_flags": [],
  "security_flags": []
}
```

---

## 8. Final release checklist (from the book; pass or fail each)

- [ ] Complete CAD assembly is referenced
- [ ] Every required signal and state is documented
- [ ] Final ladder program is reproducible
- [ ] All 16 mandatory tests executed, or explicitly reported as unresolved
- [ ] No observed critical interlock violation remains
- [ ] Quality decision and counters are traceable
- [ ] Final human approval is recorded

> If any critical requirement fails, label the program **not ready, even for the intended simulated demonstration**, and report the remaining issue.

---

## 9. Open points to settle with the instructor

1. **Missing properties.** Task B3 refers to "the four properties below", but none are printed in Release 4.0.
2. **Tolerances.** The supplied drawings give none for the mating features; proposed inspection thresholds need approval.
3. **STEPPE height.** The supplied drawing shows 75.83 mm overall, but R25 + 40 + R10 gives 75.00 mm, which is what the Chapter 3 model uses. The mating stem is unaffected. Do not change the geometry without approval.
4. **Deadline.** The book leaves it to the instructor.

### Carried over from the Chapter 3 evaluation (4 Dec 2026; may since be fixed)

- Evidence of a named Onshape version was missing. Chapter 4 task A1 starts from that version.
- Interference/clearance checks and an interface-dimension table were missing. A.1 and A.3 need the same data.
- No member list was found, and all commits came from one author. F.2 needs every member's contribution.
