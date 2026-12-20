# How to fill in `04_Validation/test_cases.csv`

AI-generated guidance (Claude Opus 5.5, 2026-12-20), kept here unedited as a record of the help received. The test content itself (start conditions, steps, expected results) is written by the team. See `14_AI_Use_Disclosure.md`, entry #4.

---

## 1. Ground rules

- **The test list is frozen with H0.** After the `h0-freeze` tag, `test_cases.csv` must not change. H0, AI0 and HAI are all run against exactly this file (book 4.7.2: "Do not alter acceptance criteria to fit a program's output").
- **Write from the specification and the book, not from the program.** The expected result comes from spec v1.0 and book Table 4.5. Don't run H0 first and copy what it does: if H0 has a bug, the test must catch it.
- **A test passes only if every expected condition holds** (book 4.7.3). Write the expectations so that someone else can check each one as yes or no.
- **Results go in a separate file.** `test_cases.csv` holds what *should* happen. What actually happened goes into `results_H0.csv` (and later `results_AI0.csv`, `results_HAI.csv`).
- **The first three columns are the book's text.** Don't change them.

## 2. The columns

| Column | What to write | Tip |
|---|---|---|
| Requirement refs | Spec rules and invariants the test checks, e.g. `R01, R09, I4` | Use the IDs from spec v1.0 sections 2 and 9. It shows traceability (Part F). |
| Initial conditions | Switch positions and state before step 1 | If it's the standard start (section 3 below), write `Standard start` and list only the differences. |
| Initial counters | `GoodCount, RejectCount, AbortCount` before the test | Write `record actual` if it depends on the earlier tests. LadderLab resets all counters on every STOP → RUN. |
| Input steps | Numbered steps, each one input change and the event or time it waits for | Section 4 below. |
| Expected states | Which state is active after each important step, e.g. `S1 after step 1; SF at 10 s after S1 entry` | One state bit TRUE at a time (invariant I8). |
| Expected outputs | Which outputs are ON, and which must **never** come ON | The "never" part is usually the point of a fault test. |
| Expected counters | Change in each counter, e.g. `Good +1, Reject 0, Abort 0` | Aborted cycles count in AbortCount, not RejectCount. |
| Evidence to capture | Which screenshot or timing diagram proves the result | Section 6 below. |

Keep each cell on one line. Separate steps with `; ` and number them: `1. ...; 2. ...`.

## 3. Standard start (book 4.7.1)

PermitOK, HomeClear, LatheReady and SteppeReady TRUE. BasePresent, ClampFB, LatheSeated and SteppeSeated FALSE. All buttons released. PLC in S0, no fault, no stored decision. Counters zero for the first session; record their values afterwards.

## 4. Writing the steps

**Make them event-relative.** Write "when FeedBase comes ON, set BasePresent TRUE", not "at 3 s, set BasePresent TRUE". Then H0, AI0 and HAI get the same feedback relative to their own commands, which the book asks for when comparing cycle times (4.7.3).

**Say how long to wait where time matters.** For dwell and watchdog tests, give the wait as simulation time from the relevant event, e.g. "wait 1 s after InsertLathe ON". For a watchdog test, write the expected fault time relative to **entry into that state**, e.g. "SF 10 s after entering S1". Allow a few scans of tolerance: at 10 ms per scan, one scan is 0.01 s.

**Name the buttons the way they're used.**
- *Pulse* = press and release (one click).
- *Hold* = keep pressed. In LadderLab, Shift+click keeps a pushbutton pressed. Click again to release.
- *Set / clear* = a toggle switch.

**Use the book's nominal sequence** (4.7.1) as the backbone for any test that needs to reach a later state. Then change only the step the test is about. Example of the shape (not a finished row): "1. Pulse StartPB; 2. When FeedBase ON: clear HomeClear, set BasePresent; 3. ..."

**Simulation time, not wall-clock time.** Read `t ... s` and `scan ...` in the LadderLab header. Pause or step (F10 = one whole scan) where you need control.

## 5. Tests that need extra care

| Test | Point to watch |
|---|---|
| T03 | Three parts: Start refused, the feeder restored without anything starting, then a fresh Start that works. |
| T04–T07, T13 | Write the expected fault time (watchdog preset after state entry) and the outputs that must never come ON. |
| T08 | The book asks for two things: no decision from a held PASS (leading to a timeout), and a release followed by a fresh PASS in S5 being accepted. Consider two rows, `T08a` and `T08b`. |
| T10, T11 | The check is at **the first output update after the event**. Step scan by scan (F10) and record the scan number where Stop or Permit loss is sampled. Then check the release: the fault must stay, nothing restarts. |
| T12 | Reset with the cell occupied → refused. Clear the cell → fresh Reset → S0. Nothing starts until a fresh Start. Counters kept. |
| T14 | Two variants (Exit held from before S7; no departure at all). Consider `T14a` and `T14b`. |
| T15 | Two full cycles in a row with Start or Exit held across the boundary. Expect one count each, no repeat operation, no reused decision. |
| T16 | "A state requiring that feedback": the spec lists which ones (6.2 table). Plan one sub-row for each signal and state pair you test, e.g. `T16a`, `T16b`, ... Coverage of more pairs is stronger evidence. |

Splitting a test into a/b sub-rows is fine. The book still counts it as one of the 16 mandatory tests (C_test = executed mandatory tests / 16).

## 6. Evidence

- **File names:** `04_Validation/screenshots/<version>_<test>_<n>_<what>.jpeg`, e.g. `H0_T04_2_SF_alarm.jpeg`. This matches the screenshots already in the repo.
- **What a screenshot must show:** project name (H0), scan number and `t` in the header, the I/O Trainer lamps, and the Watch panel with the relevant state, timer and counter values.
- **Timing diagrams:** the final version needs one nominal and three fault or recovery traces (book 4.7.3). The LadderLab timing view covers at most 60 s, so long tests need more than one capture. Choose the 4 tests now and write `timing diagram` in their evidence column.
- **Screenshots alone are not enough** (book 4.7.3). The row's input steps and expected results are what make them evidence.
- **Never force an output** in the Watch panel to make a test pass.

## 7. Before you tag

1. All 16 rows are complete, and any sub-rows are named.
2. Every expected result can be traced to spec v1.0 or book Table 4.5.
3. Someone other than the author has read the list.
4. Commit `test_cases.csv`, then on `main`:

```
git pull
git tag h0-freeze
git push origin h0-freeze
```

After that, `H0.json` and `test_cases.csv` stay as they are. A later fix to either one is a new version with a log entry.
