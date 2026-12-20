# AI-use disclosure — APSD Chapter 4

Every use of a generative AI tool in this chapter is listed here in date order, including uses before the H0 freeze.

| # | Date | Model | Before or after `h0-freeze` | What the AI did | What it did not do | Files affected |
|---|---|---|---|---|---|---|
| 1 | 2026-12-20 | Claude Opus 5.5 (Claude Code) | **Before** (no freeze tag existed) | Read Chapter 4 and EVALUATION.md, audited the empty repo, created Part E templates with no content | Wrote no rungs, Boolean logic, state logic, specification content, test cases or test scripts. Did not generate AI0. | `05_AI/00_AI_Model_Information.txt`, `05_AI/03_Input_Specification/Input_Inventory.csv`, `05_AI/05_LadderLab_Compatibility.csv`, `05_AI/06_Translation_Revision_Log.csv`, `05_AI/09_Human_Correction_Log.csv`, `05_AI/10_H0_AI0_HAI_Comparison.csv`, `05_AI/13_Human_Approval_Log.csv`, `05_AI/14_AI_Use_Disclosure.md`, `05_AI/15_AI_Deliverables_Checklist.md` |
| 2 | 2026-12-20 | Claude Opus 5.5 (Claude app) | **Before** (no freeze tag existed) | Evaluated Parts A and B; drafted the Part A texts; checked the CAD models; combined the specification into one LaTeX file; asked guiding questions for `RunPermission` and `LatheDone`; tested the finished logic by simulation | Other Boolean expressions were written by: **PENDING** (team member name to be filled in) | `01_Assembly/APSD-Assembly-Analysis.pdf` (Part A texts), `02_Specification/APSD-PLC-Specification.pdf` (LaTeX source; v1.0 in commit fb9e77f) |

Use #2 was reported by a team member on 2026-12-20 and was not observed in this repository's AI session. Before submission, the team should check the details of use #2 against the original chat. If the chat can be exported, save it in `05_AI/`.

EVALUATION.md (Section 0) requires any AI evaluation run before the freeze to be disclosed here. Use #1 was an audit with template preparation, not a graded evaluation.

No credentials, API keys or restricted data were given to the AI tool.
