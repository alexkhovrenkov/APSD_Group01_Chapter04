We want to develop a PLC-controlled assembly and quality inspection cell in LadderLab using the I/O Trainer. The cell will receive three manufactured components: a milled component, a turned component and a 3D-printed component.
The system must assemble these components sequentially, inspect the completed assembly and route the product based on the inspection result. The cell must process only one product at a time, and quality inspection must not be bypassed. We need an independent Ladder Diagram proposal, designated AI0, based exclusively on the provided engineering requirements.
Make sure to follow our assembly and quality requirements to determine when a product should be accepted or rejected (`APSD-Quality-Characteristics-Matrix.pdf`). Use the defined I/O map, state sequence, timers, interlocks, priority rules and fault recovery conditions (`APSD-PLC-Specification.pdf`). The proposed Ladder Diagram must be compatible with LadderLab and the simulator constraints provided below. If something is unclear, explicitly state and identify your assumptions. Do not invent unsupported instructions or simulator functionalities. The solution will be evaluated using our predefined test cases and acceptance criteria (`Frozen_Test_Suite.csv`), which must not be modified.
Simulator constraints:

* LadderLab, I/O Trainer, scan cycle 10 ms. Timers count in steps of the scan time.
* Tag types: BOOL, INT, TON (IN, PT, Q, ET), CTU (CU, R, PV, Q, CV).
* Trainer addresses: switches %IX0.0–%IX0.7, push buttons %IX1.0–%IX1.7, lamps %QX0.0–%QX1.7. Internal tags have no address.
* Project files are saved as `ladderlab-project` JSON.

Generate an independent PLC Ladder Diagram that includes:

* A complete tag table with data types and addresses where applicable.
* A rung-by-rung Ladder Diagram representation.
* Boolean conditions for each rung.
* State transitions and internal memory updates.
* Timer and counter configurations.
* An explanation of PLC scan order.
* Traceability between rung groups and engineering requirements.
* Explicit assumptions, uncertainties and simulator limitations.
