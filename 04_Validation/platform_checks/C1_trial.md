# C1 — Trial rung and TON check

Book task C1 (Chapter 4): open LadderLab with the I/O Trainer, create a group project, build a trial rung with a switch and lamp, then a TON and its Q contact, confirm the runtime, tag types and I/O addresses, and clear the trial logic before the assignment.

## Setup

| Item | Value |
|---|---|
| Project | `APSD_Group01_C1_Trial` (own sandbox project, not a built-in lesson) |
| File | `04_Validation/platform_checks/C1_trial.json` (format `ladderlab-project`, version 1) |
| Machine | I/O Trainer |
| Scan cycle time | 10 ms |
| Run by | Alexei Khovrenkov, 2026-12-21 (commit 5838c14) |

## Trial logic

| Rung | Logic | Purpose |
|---|---|---|
| 1 | `Switch1` (%IX0.0, NO) → `Lamp1` (%QX0.0, coil) | Switch and lamp |
| 2 | `Switch2` (%IX0.1, NO) → `T1` TON, PT `T#2s` | Timer |
| 3 | `T1.Q` (NO) → `Lamp5` (%QX0.4, coil) | Q contact of the TON |

## Observations

Screenshots in `04_Validation/screenshots/`. The scan number and time are those shown in each screenshot.

| Screenshot | Scan / time | Observed |
|---|---|---|
| `C1_project_0_switch_lamp.jpeg` | 507 / 72.8 s | Switch1 TRUE, Lamp1 on (%QX0.0) |
| `C1_project_2_done.jpeg` | 1233 / 192.4 s | T1.IN TRUE, ET `T#2s`, T1.Q TRUE, Lamp5 on (%QX0.4) |
| `C1_project_3_reset.jpeg` | 1277 / 192.8 s | Switch2 off: T1.IN FALSE, T1.Q FALSE, ET `T#0ms`, Lamp5 off |
| `C1_project_1_running.jpeg` | 1297 / 193.0 s | Switch2 on again: T1.IN TRUE, ET `T#190ms`, T1.Q FALSE |

The table is in time order. `C1_project_1_running` was taken after the reset, during a second timer run. The file numbers follow the timer phases (running, done, reset), not the order the screenshots were taken.

## Results

- **Runtime:** the scan cycle is 10 ms (project setting and the "cycle 10 ms" header). This matches the timer: T1 was reset at scan 1277 and showed ET 190 ms at scan 1297, which is about 19 scans × 10 ms.
- **TON:** Q is FALSE while ET < PT, TRUE once ET reaches PT (`T#2s`), and FALSE with ET 0 as soon as IN goes FALSE. The exact scan where Q first became TRUE was not recorded.
- **Tag types:** switches, buttons and lamps are BOOL; potentiometers and displays are INT; T1 is TON with members IN, PT, Q and ET. The TON tag has no address.
- **I/O addresses:** the trainer's fixed map is switches %IX0.0–%IX0.7, push buttons %IX1.0–%IX1.7, lamps %QX0.0–%QX1.7, potentiometers %IW0–%IW1 and displays %QW0–%QW1. %IX0.0 → %QX0.0 and %IX0.1 → TON → %QX0.4 behaved as wired.
- **Tools used:** the scan debugger (pause between scans, Step, single scan), the Watch panel and the Tags table.

## Trial logic removed

The trial was kept in its own project file. H0 (`03_PLC/H0.json`) contains none of the trial tags (`Switch1`, `Switch2`, `Lamp1`, `Lamp5`, `T1`) or rungs.

## Note

The first C1 check (`C1_timer_1_running`, `C1_timer_2_done`, `C1_timer_3_reset`, commit 8c71a36) was done in LadderLab's built-in "On-delay timer TON" lesson, not in a group project. It is kept as supporting evidence; this project trial replaces it as the C1 record.
