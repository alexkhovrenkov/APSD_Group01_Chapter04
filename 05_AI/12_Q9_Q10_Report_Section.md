# Q9 and Q10 — report section

**Draft by Claude Code (AI-use disclosure #33). Q9 is written from the repository evidence. The choice and reasons in Q10 are the team's, given by Julissa Barahona on 22.12.2026. To be checked by the team and approved with AP-10.**

## Q9 — Errors and limitations of the AI, with evidence

**Finding 1 (F-03): every watchdog faulted 10 ms after its preset.**
- *What happened:* AI0 enables each watchdog timer from the state, but the timer rungs run before the new state is committed. Each timer therefore starts one scan late. The AI's own timing section predicted this delay and treated it as acceptable.
- *Evidence:* in the live clamp test, the fault came at 5.010 s instead of 5.000 s (scans 42002–42003), and ClampFB arriving at exactly 5.000 s was accepted (scan 44795, S3 instead of SF). The replay showed the same +10 ms in all seven watchdogs (`04_Validation/traces/AI0_X_checks/F03_watchdog_boundaries.csv`). The frozen tests did not catch it.
- *Team response:* approved as a finding (AP-06) and sent to a new AI session with the scan numbers and trace files (E3). The team accepted the AI's corrections C-04 to C-06 (AP-07). In HAI, all seven watchdogs fault exactly at the preset; live, feedback at 5.000 s now faults (scan 77100) and feedback at 4.990 s is still accepted (scan 77604).

**Finding 2 (F-02): cycle memories cleared one scan late.**
- *What happened:* LatheSeen, SteppeSeen and ExitSeen were calculated from the old state, and MemClear did not clear them. They stayed TRUE on the abort or completion scan, against spec §7.1.
- *Evidence:* LatheSeen TRUE on abort scan 44290, cleared at 44291; ExitSeen TRUE on completion scan 45355, cleared at 45356 (`04_Validation/traces/AI0_X_checks/F02_live_memory_trace_excerpt.csv`).
- *Team response:* sent in the same E3 feedback; corrections C-01 to C-03 accepted. In HAI all three memories are FALSE on the event scan (live scans 51870, 64308, 77881). SteppeSeen had not been observed in AI0; the AI corrected it by inspection, and the team confirmed it live (RC-F02c).

**Limitation 3 (F-01): the AI did not deliver a usable project file.**
- *What happened:* the prompt named the `ladderlab-project` JSON format, but AI0 is a text description of 96 rungs. The revision AI0-R1 also states it cannot produce the project file.
- *Team response:* the team translated AI0 rung by rung into a native project (98 translations, 0 logic corrections; `05_AI/06_Translation_Revision_Log.csv`, AP-05) and checked all 96 rungs against the text by script.

**Further limitations:** the AI did not run either proposal; its predicted traces were hand-traced (stated in AI0-R1). It also proposed an optional dwell-timer change (C-07) that the team rejected as unnecessary. Limitations F-04 to F-09 (operator-entered quality decision, no destination for aborted parts, counter range) are scope limits of the frozen specification, documented in `05_AI/04_AI0_Engineering_Review.md`.

## Q10 — Final choice and what remains unverified

**Choice: HAI** (proposed by Julissa Barahona; team approval AP-10).

**Reasons (team):**
- H0 and HAI both pass all 23 frozen tests, so the suite alone does not decide.
- HAI follows the timing requirements more closely. Its watchdogs fault exactly at the preset, as the specification requires. H0's trace shows the same 10 ms delay that was reported as F-03 for AI0.
- HAI corrects the memory-timing deviation F-02 found in AI0, and the corrections were confirmed live.
- HAI passed all 13 regression checks as well as the 23 frozen tests. This is evidence that the corrections work without breaking other functions.
- H0 is smaller (80 rungs against 104) and simpler, but the team gives more weight to meeting the engineering requirements as closely as possible.

**Evidence:** `05_AI/10_H0_AI0_HAI_Comparison.csv`, `05_AI/11_Comparative_Analysis.md`, `04_Validation/results_HAI.csv`, `04_Validation/results_HAI_regression_checks.csv`.

**What remains unverified outside the simulation:**
- **Real I/O:** sensor delays, contact bounce, signal noise and actuator response times. The simulation switches inputs cleanly within one 10 ms scan.
- **Real PLC timing:** the scan time of a real controller varies and is not exactly 10 ms. Behavior exactly at the deadline depends on it.
- **Quality inspection:** the PLC does not measure QC1–QC4. The operator enters PASS or FAIL (F-04), and the limits QC2–QC4 still need instructor approval.
- **Recovery:** aborted parts have no defined destination (F-05). Power loss and the behavior of memories and counters after a restart were not tested.
- **Safety:** the Stop button is a PLC input, not a safety circuit. A real cell needs a hardwired emergency stop.
- **Long-term operation:** counter behavior at its upper limit (PV 9999, F-08) and long sessions were not tested.
- **Coverage:** the tests cover single faults. Combined faults and timing boundaries other than the clamp were not checked live; the other six watchdog boundaries come from the replay.
