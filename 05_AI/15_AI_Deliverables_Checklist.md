# Part E deliverables checklist — status on 2026-12-21 (H0 frozen and tested)

**Release status: RELEASED FOR SIMULATED DEMONSTRATION (AP-10, 22.12.2026)**: FINAL = HAI (`03_PLC/FINAL.json`), 23/23 PASS live, regression checks 13/13 PASS. Part E approvals AP-04 to AP-10 recorded. Still open outside Part E: report (Q1–Q10) and team contributions. README.txt drafted 22.12.2026.

## 1. Blockers

| # | Blocker | Why it blocks | Status |
|---|---|---|---|
| B1 | H0 LadderLab project in `03_PLC/` | Book 4.8: H0 must be frozen before any AI assistance | RESOLVED: `03_PLC/H0.json` by Mario Enrique Iraheta Lopez and Alexei Khovrenkov |
| B2 | Test suite in `04_Validation/` | Book 4.8: test suite must be frozen with H0 | RESOLVED: `04_Validation/test_cases.csv`, approved (AP-03) |
| B3 | `h0-freeze` git tag | EVALUATION.md 4.4 checks the tag date against the first AI prompt | RESOLVED: annotated tag `h0-freeze` on commit 1338c20, pushed 20.12.2026. Git blob ids at the tag: H0.json c54d083, test_cases.csv f4addff |
| B4 | Approved specification for the E1 prompt | E1 prompt must contain the group's I/O map, sequence, priorities | RESOLVED: `02_Specification/APSD-PLC-Specification.pdf` spec-v1.0 (commit fb9e77f), complete expressions, approved in section 11 |
| B5 | Quality matrix / annotated assembly for the E1 prompt | E1 prompt must contain the assembly or quality matrix | RESOLVED: `01_Assembly/APSD-Quality-Characteristics-Matrix.pdf`, `APSD-Assembly-PLC.pdf`. Proposed limits still need instructor approval. |

## 2. Phase status (master prompt §28)

| Phase | Status |
|---|---|
| 1 Source and project audit | DONE: see `03_Input_Specification/Input_Inventory.csv` |
| 2 Freeze experimental inputs | DONE: tag `h0-freeze`; frozen inputs listed in `03_Input_Specification/Frozen_Requirements.md` |
| 3 Generate AI0 | DONE: 2026-12-21 13:45, Claude Opus 5.5 (Incognito) |
| 4 Engineering review | DONE: `04_AI0_Engineering_Review.md`, AP-04 approved 21.12.2026 |
| 5 Implementation and testing | DONE: `03_PLC/AI0.json` (AP-05); full suite run live on AI0, 23/23 PASS (`04_Validation/results_AI0.csv`); defect analysis approved (AP-06, 22.12.2026) |
| 6 Evidence-based feedback | IN PROGRESS: additional checks X1–X7 live 13/13 PASS (`04_Validation/results_AI0_X_checks.csv`); F-02 and F-03 reproduced live; AP-06 approved 22.12.2026; E3 feedback sent 22.12.2026 10:59 and revised response AI0-R1 saved; team assessment of AI0-R1 (AP-07) pending |
| 7 HAI implementation | PREPARED: correction log rows C-01 to C-07 (`09_Human_Correction_Log.csv`) and `04_Validation/HAI_runsheet.md`; AP-07 approved 22.12.2026 (C-01 to C-06 accepted, C-07 rejected); `03_PLC/HAI.json` built (104 rungs; SHA-256 ce9bca84…), checked by script against AI0 and AI0-R1; AP-08 approved 22.12.2026 |
| 8 Regression testing | DONE: all 23 tests run live on HAI by the team, 23/23 PASS (`04_Validation/results_HAI.csv`); F-02/F-03 regression checks 13/13 PASS (RC-F02a–c, RC-F03b–c live; RC-F03a and W1–W7 by replay) (`results_HAI_regression_checks.csv`); AP-09 approved 22.12.2026 |
| 9 Comparative analysis | DONE: `10_H0_AI0_HAI_Comparison.csv` and `11_Comparative_Analysis.md` (checked by the team 22.12.2026); Q9/Q10 answers written by the team in the report |
| 10 Release and packaging | DONE for Part E: final choice HAI; `03_PLC/FINAL.json` = `HAI.json` (SHA-256 ce9bca84…); AP-10 approved by the team 22.12.2026; README.txt drafted. Report and contributions still open |

## 3. Part E rubric (book Table 4.8 / EVALUATION.md §3)

| Criterion | Marks | Requirement | Status | File |
|---|---|---|---|---|
| E.1 Raw AI proposal | 4 | Model name and date | DONE | `00_AI_Model_Information.txt` (section B) |
| | | H0 and test suite frozen first | DONE | git tag `h0-freeze` (commit 1338c20) |
| | | Prompt contains cell, assembly/quality matrix, I/O, sequence, timers, priorities, simulator constraints | DONE (cell in text; matrix, I/O, sequence, timers, priorities via attached spec and matrix; constraints in text) | `01_Original_AI_Prompt.md` |
| | | Prompt asks for rung-by-rung LD, tag types, Boolean conditions, memory updates, scan order, assumptions, uncertainties | DONE | `01_Original_AI_Prompt.md` |
| | | Unedited response preserved | DONE | `02_AI0_Raw_Response.md` |
| E.2 Evidence-based refinement | 6 | AI0 reviewed before implementation | DONE: review confirmed by Julissa Barahona and Alexei Khovrenkov, AP-04 approved 21.12.2026 (implement with translations) | `04_AI0_Engineering_Review.md` |
| | | Compatibility assessed | PROPOSED: platform column verified; AI0 and translation columns drafted, team to confirm | `05_LadderLab_Compatibility.csv` |
| | | Translations/corrections logged separately | DONE: 98 translations, 0 corrections (confirmed AP-05, 21.12.2026) | `06_Translation_Revision_Log.csv` |
| | | Same test suite on AI0 | DONE: all 23 rows run live in the I/O Trainer, 23/23 PASS (Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez, Julissa Barahona); supplemental replay 23/23 | `04_Validation/results_AI0.csv` |
| | | Actual failing traces fed back; revised output preserved | DONE: F-02 and F-03 with scan numbers and trace CSVs sent 22.12.2026; prompt saved exactly as sent; response saved unedited | `07_Feedback_Prompts/`, `08_Revised_AI_Raw_Responses/` |
| | | Q9: two or more findings with evidence | PENDING (written by the team in the report) | Report |
| E.3 Comparison and approval | 5 | HAI retested on full suite | DONE: 23/23 PASS live (AP-09 approved 22.12.2026) | `04_Validation/` |
| | | Table 4.6 complete, N/A justified | DONE (human time for H0 and AI0 are estimates made afterwards, marked as such) | `10_H0_AI0_HAI_Comparison.csv` |
| | | Four approvals with named student and evidence | DONE: specification AP-01, proposed logic AP-04/AP-05/AP-07/AP-08, simulation results AP-06/AP-09, final release AP-10, each with names and evidence | `13_Human_Approval_Log.csv` |
| | | Q10: evidence-based choice of H0 or HAI; limits outside simulation | PENDING (written by the team in the report; choice: HAI) | Report |

## 4. Missing Part E files (to be created only when real content exists)

`11_Comparative_Analysis.md`.

## 5. Next human actions, in order

1. ~~Complete the specification and record its approval~~: done in spec-v1.0 (commit fb9e77f).
2. ~~Run the C1 trial rung and TON check in LadderLab. Record the scan period, addresses and tag types, and fill in the platform column of `05_LadderLab_Compatibility.csv`~~: done in the group's own trial project (commit 5838c14); see `04_Validation/platform_checks/C1_trial.md`.
3. ~~Build H0 and write the T01–T16 test cases, then tag `h0-freeze`~~: done (tag on commit 1338c20). H0 test results in `04_Validation/results_H0.csv`.
4. Write the final E1 prompt: the cell description, the group's quality matrix, I/O map, state sequence, timer limits, priority rules and the simulator constraints from step 2. Keep it to the AI0 request (rung-by-rung LD, assumptions, uncertainties). Don't use the full master prompt: it also asks for HAI, Q9/Q10 and packaging.
5. Send the prompt in a **fresh** AI session that has not seen H0 or any evaluation report. Copy the prompt and the full response byte-for-byte into `01_Original_AI_Prompt.md` and `02_AI0_Raw_Response.md`, fill in `00_AI_Model_Information.txt` section B, and commit straight away.

## 6. Open points for the instructor (from EVALUATION.md §9)

- Task B3 mentions "the four properties below", but Release 4.0 prints none.
- The drawings give no tolerances for the mating features, so any inspection threshold needs approval.
- ~~Onshape workspace link instead of named version~~: resolved in commit 09ef6e0 (named version `APSD_Group01_Chapter04_final`).
- The quality matrix limits QC2–QC4 are labelled as proposed and still need instructor approval.
