# AI-use disclosure — APSD Chapter 4

Every use of a generative AI tool in this chapter is listed here in date order, including uses before the H0 freeze.

| # | Date | Model | Before or after `h0-freeze` | What the AI did | What it did not do | Files affected |
|---|---|---|---|---|---|---|
| 1 | 2026-12-20 | Claude Opus 5.5 (Claude Code) | **Before** (no freeze tag existed) | Read Chapter 4 and EVALUATION.md, audited the empty repo, created Part E templates with no content | Wrote no rungs, Boolean logic, state logic, specification content, test cases or test scripts. Did not generate AI0. | `05_AI/00_AI_Model_Information.txt`, `05_AI/03_Input_Specification/Input_Inventory.csv`, `05_AI/05_LadderLab_Compatibility.csv`, `05_AI/06_Translation_Revision_Log.csv`, `05_AI/09_Human_Correction_Log.csv`, `05_AI/10_H0_AI0_HAI_Comparison.csv`, `05_AI/13_Human_Approval_Log.csv`, `05_AI/14_AI_Use_Disclosure.md`, `05_AI/15_AI_Deliverables_Checklist.md` |
| 2 | 2026-12-20 | Claude Opus 5.5 (Claude app) | **Before** (no freeze tag existed) | Evaluated Parts A and B; drafted the Part A texts; checked the CAD models; combined the specification into one LaTeX file; asked guiding questions for `RunPermission` and `LatheDone`; tested the finished logic by simulation | Other Boolean expressions were written by: Alexei Khovrenkov | `01_Assembly/APSD-Assembly-Analysis.pdf` (Part A texts), `02_Specification/APSD-PLC-Specification.pdf` (LaTeX source; v1.0 in commit fb9e77f) |

| 3 | 2026-12-20 | Claude Opus 5.5 (Claude Code) | **Before** (no `h0-freeze` tag; H0 at commit ad2448c) | At a team member's request, checked Parts A–C against the book and EVALUATION.md. Covered: completeness of files and questions; a structural audit of `03_PLC/H0.json` (addresses, coil writers, timer presets, edge detection, comments); consistency of `rung_register.csv` and `tag_table.csv` with H0; a hand trace of the H0 rungs against the state table. Reported only which requirements are unmet or missing. | Wrote, changed or suggested no rungs, Boolean expressions or fixes for H0. Did not run H0 in a simulator. | None in H0, spec or docs. `05_AI/14_AI_Use_Disclosure.md` only |
| 4 | 2026-12-20 | Claude Opus 5.5 (Claude Code) | **Before** (no `h0-freeze` tag) | Used as guidance for the test suite. Created a blank `04_Validation/test_cases.csv` whose IDs, scenarios and acceptance criteria are copied from book Table 4.5. Wrote a guide on how to fill it in (`05_AI/guidance/Test_Case_Writing_Guide.md`). | Wrote no initial conditions, input steps or expected results. The test content is written by the team. | `04_Validation/test_cases.csv` (template only), `05_AI/guidance/Test_Case_Writing_Guide.md` |

Use #2 was reported by a team member on 2026-12-20 and was not observed in this repository's AI session. Before submission, the team should check the details of use #2 against the original chat. If the chat can be exported, save it in `05_AI/`.

EVALUATION.md (Section 0) requires any AI evaluation run before the freeze to be disclosed here. Use #1 was an audit with template preparation, not a graded evaluation.

No credentials, API keys or restricted data were given to the AI tool.
