# Frozen inputs for AI0, HAI and H0

These are the inputs frozen at git tag `h0-freeze` (commit 1338c20, 20.12.2026 22:34). The same requirements, timer presets and tests apply to H0, AI0 and HAI (book 4.7.2: "Do not alter acceptance criteria to fit a program's output").

The git blob ids below were checked on 21.12.2026 and are identical at `h0-freeze` and at the current commit.

## 1. Requirements and test suite

| Input | File | Revision | Blob |
|---|---|---|---|
| PLC logic specification (I/O map, states, transitions, timers, priorities, outputs, counters, scan order) | `02_Specification/APSD-PLC-Specification.pdf` | spec-v1.0 (commit fb9e77f), approved AP-01 | 2f5dab2 |
| Quality characteristics matrix | `01_Assembly/APSD-Quality-Characteristics-Matrix.pdf` | 20.12.2026; QC limits are proposed and still need instructor approval | 22150c3 |
| Assembly / cell for the PLC | `01_Assembly/APSD-Assembly-PLC.pdf` | 20.12.2026 | a4d9a82 |
| Mandatory test suite T01–T16f | `04_Validation/test_cases.csv`; frozen copy in `Frozen_Test_Suite.csv` (same blob) | at `h0-freeze`, approved AP-03 | f4addff |
| Human baseline H0 (for comparison only) | `03_PLC/H0.json` | at `h0-freeze`, approved AP-02 | c54d083 |

## 2. Simulator constraints (from C1)

Source: `04_Validation/platform_checks/C1_trial.md` and `05_AI/05_LadderLab_Compatibility.csv` (verified by Julissa Barahona, 21.12.2026).

- LadderLab, I/O Trainer, scan cycle 10 ms. Timers count in steps of the scan time.
- Tag types: BOOL, INT, TON (IN, PT, Q, ET), CTU (CU, R, PV, Q, CV).
- Trainer addresses: switches %IX0.0–%IX0.7, push buttons %IX1.0–%IX1.7, lamps %QX0.0–%QX1.7. Internal tags have no address.
- Ladder elements checked: NO and NC contacts, parallel branches, coil, SET and RESET coils, TON, CTU. Negated coil and rising-edge contact not tested.
- Project files are saved as `ladderlab-project` JSON.

## 3. What may go to the AI0 session

The AI0 session must be new and must not have seen H0 or any evaluation report (independence rule).

| May be given to the AI | Must not be given to the AI |
|---|---|
| Specification PDF, quality matrix, assembly/cell PDF, simulator constraints (section 2) | `03_PLC/` (H0.json, ladder diagrams) |
| Test suite (`Frozen_Test_Suite.csv`): team decision, 21.12.2026 | |
| | `02_Specification/rung_register.csv` and `tag_table.csv` (they describe H0's rungs and internal tags) |
| | `04_Validation/` results, traces and screenshots; `EVALUATION.md` |

The team decided on 21.12.2026 to give the AI the test suite (reported to Claude Code by Julissa Barahona). Record each file actually sent under "Attachments sent" in `00_AI_Model_Information.txt` section B.

## 4. What the E1 prompt must contain (book Table 4.8, E.1)

- the cell, the assembly or quality matrix, the I/O map, the state sequence, the timers, the priorities and the simulator constraints
- a request for rung-by-rung LD with tag types, Boolean conditions, memory updates and scan order
- a request to list assumptions and uncertainties

The prompt is written by the team. Save it unchanged in `05_AI/01_Original_AI_Prompt.md` and the full response in `05_AI/02_AI0_Raw_Response.md`.
