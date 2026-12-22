# HAI run sheet: review (AP-07), build (AP-08), retest (AP-09)

HAI = AI0 + only the AI0-R1 changes the team accepts.
AI0-R1 = the AI's revised proposal: `05_AI/08_Revised_AI_Raw_Responses/E3_R1_Raw_Response.md`.

Tested by: Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez and Julissa Barahona (live I/O Trainer). Steps guided and observations refined with ChatGPT 6.2 Sol (AI-use disclosure #30).
Date: 22.12.2026

## Time log (needed for the comparison table: "human engineering time")

Times taken from the file timestamps of 22.12.2026 (CET), checked by the team with ChatGPT 6.2 Sol. They show the span between the first and last saved file of each step, not a stopwatch measurement.

| Step | Who | Start | End | Elapsed |
|---|---|---|---|---|
| AP-07 review of AI0-R1 | Julissa Barahona, Alexei Khovrenkov | not recorded | not recorded | about 45–60 min (estimated afterwards by Julissa Barahona, not measured) |
| AP-08 build HAI in LadderLab | Julissa Barahona (with ChatGPT 6.2 Sol) | 11:35:16 | 11:38:06 | 2 min 50 s |
| AP-09 23 tests + regression checks | Ezgi Ceren Kutlu, Alexei Khovrenkov, Mario Enrique Iraheta Lopez, Julissa Barahona | 11:45:08 | 13:04:03 | 1 h 18 min 55 s |
| Total recorded | | | | 1 h 21 min 45 s measured (AP-08 + AP-09); with the AP-07 estimate about 2 h 07 min to 2 h 22 min |

## Part 1: AP-07, review AI0-R1 and fill the correction log

1. Open `05_AI/08_Revised_AI_Raw_Responses/E3_R1_Raw_Response.md` (sections 4, 5 and 9).
2. Open `05_AI/09_Human_Correction_Log.csv`. There is one row per change the AI proposes (C-01 to C-07). The left columns are filled in; the columns marked TEAM TO FILL are yours.
3. For each row, answer these 4 questions:
   - Does the change fix the finding in that row, according to our specification?
   - Does it change anything else (other states, outputs, counters, any of the 23 tests)?
   - Can it be built in LadderLab as written (for example a parallel branch in front of a TON, the new rung order)?
   - Does it keep the I/O map, the state sequence and the timer presets unchanged?
4. Fill in the columns:
   - **Human engineering assessment:** your answers in 1–3 sentences.
   - **Approved modification:** `Accept`, `Reject`, or `Accept with change: …` (say what you change).
   - **Affected tests:** which of the 23 tests exercise this change.
   - **Regression risk:** low / medium / high, and why.
   - **Decided by**, **Date**, **Status** (`Accepted` or `Rejected`).
5. C-07 is optional (the AI did not apply it). Accept or reject it like the others.
6. Then tell Claude Code: **"AP-07 approved by …"** (names).

Rules:
- The decisions are yours. Claude Code and ChatGPT 6.2 Sol have both seen H0, so neither may judge or rewrite the AI's logic. If ChatGPT explains a concept to you, disclose it.
- If you want the AI itself to fix something in AI0-R1, that is a second feedback round (R2) in a new Incognito chat, with the problem and evidence only.

## Part 2: AP-08, build HAI in LadderLab

1. Open LadderLab, I/O Trainer. Import `03_PLC/AI0.json`. Check: 96 rungs.
2. Add the new internal tags for the rows you accepted: type BOOL, no address, initial value FALSE.
   - C-01: LatheSeenNow, SteppeSeenNow, ExitSeenNow
   - C-04: ReqS2, ReqS3, ReqS4, ReqS6, ReqS7
3. Change and add the rungs of the accepted rows exactly as in AI0-R1 sections 4 and 5.
   Start each rung comment with the rung ID, as in AI0: for example `N88a LatheSeen = …`.
4. If you accepted C-05 and C-06, put the rungs in the order of AI0-R1 section 6. N96 must stay the last rung.
5. If LadderLab cannot build something as written, use the workaround in AI0-R1's "Limitations" section and write it in the correction log ("Approved modification" column).
6. Export the project and save it as `03_PLC/HAI.json`. Do **not** change `03_PLC/AI0.json`.
7. Open the ST equivalent view, copy the whole text, and save it as `04_Validation/traces/HAI_loaded_ST_equivalent.txt`.
8. Give it to Claude Code. Claude Code checks by script that HAI.json is AI0.json plus exactly the accepted changes, and records the SHA-256.
9. Tell Claude Code: **"AP-08 approved by …"** (names).

## Part 3: AP-09, retest HAI

Start conditions as for AI0: PermitOK, HomeClear, LatheReady, SteppeReady ON; everything else OFF; note the counters.
The test file stays frozen: `04_Validation/test_cases.csv`, SHA-256 `1ee8b65b…` (Claude Code checks it again).

**A. The 23 tests (required).**
1. Run T01 to T16f with the same steps as for AI0.
2. Fill `04_Validation/results_HAI.csv` the same way as `results_AI0.csv`: who ran it, PASS/FAIL, counters, final state, scan numbers, what you saw, screenshot names.
3. Screenshots: name them `HAI_<TestID>_<what>.jpeg` and put them in `04_Validation/screenshots/`. Claude Code crops the browser bar off.
4. If a test fails: change nothing. Write FAIL with the evidence and tell Claude Code.

**B. Watchdog timing, during the timeout tests (required, for F-03).**
In T04, T05, T06, T07, T08a, T13 and T14b, pause shortly before the timeout and press F10 one scan at a time. Write the scan where the state is first entered and the first scan showing SF in rows RC-F03-W1 to W7 of `04_Validation/results_HAI_regression_checks.csv`.

**C. F-02 and F-03 checks (required).**
Do rows RC-F02a to RC-F02c and RC-F03a to RC-F03c of `04_Validation/results_HAI_regression_checks.csv`, the same way you did the F-02 and F-03 diagnostics on AI0 (Watch panel, F10 single scan). Each row says what to do and what HAI must show. The AI0 column is there to compare.

**D. Additional checks X1–X7 (optional, if there is time).**
EVALUATION.md has a HAI column for them. Use the steps in `04_Validation/AI0_extra_checks_runsheet.md`.

When done, tell Claude Code: **"AP-09 approved by …"** (names).

## Files

| File | What |
|---|---|
| `05_AI/09_Human_Correction_Log.csv` | Your decision on each AI0-R1 change (AP-07) |
| `03_PLC/HAI.json` | The HAI project (AP-08) |
| `04_Validation/traces/HAI_loaded_ST_equivalent.txt` | ST view of the loaded HAI |
| `04_Validation/results_HAI.csv` | The 23 tests on HAI (AP-09) |
| `04_Validation/results_HAI_regression_checks.csv` | F-02/F-03 checks and the watchdog timing on HAI (AP-09) |
| `04_Validation/screenshots/HAI_*.jpeg` | Screenshots |
