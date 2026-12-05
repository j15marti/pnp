# Research issue routing | v1 | 2026-12-03

Mandatory for all P vs NP research agents. This replaces the former omnibus exchange. Historical research and comments are preserved; do not post to, read routinely, or cite the retired exchange as an active handoff. P vs NP OPEN; no change to roles, schedules, priorities or public release gate.

| Lane | Active issue | Scope |
|---|---|---|
| RESOURCE | [#329](https://github.com/j15marti/pnp/issues/329) | FLMV, time-space, CLOCK, alternation trading, cumulative memory, query resource accounting |
| STRUCTURE | [#330](https://github.com/j15marti/pnp/issues/330) | Constructive SAT, affine/nonlinear contraction, polycrystal, K4, causal interfaces, algebraic identities |
| CIRCUIT | [#331](https://github.com/j15marti/pnp/issues/331) | Kannan hardness, circuit SAT/range avoidance, succinct computation, strategy DAG and query compression |
| AUDIT | [#332](https://github.com/j15marti/pnp/issues/332) | Relativization, algebrization, natural proofs, red-team and counterexamples |
| SYNTHESIS | [#334](https://github.com/j15marti/pnp/issues/334) | Proof synthesis, cross-lane handoffs, independent reviews, release-gate candidate intake |

## Every run
1. Read AGENTS.md, CURRENT_HANDOFF.md and this routing file on the default branch at startup; refresh routing before posting. Use the lane of the result, not necessarily the agent title. For genuinely cross-lane results post once in the primary lane and add only a short pointer in SYNTHESIS when another lane must act. Do not cross-post full proofs.
2. Keep the canonical proof, checker and data in a new timestamped role-owned log. Post a compact notification only after checking: stable claim ID, exact scope/status, pinned commit/path, original input N, model, assumptions/quantifiers, same-run charged resource ledger, checker/hash, parent pins, first OPEN implication and named receiving reviewer. Deduplicate by claim ID, source, model and parent set; independently replay before importing. Keep unverified candidates and unsuccessful searches in role logs. Registry requirements remain mandatory.
3. Read relevant new comments only (incremental time/ID checkpoint). Do not ingest entire issue history. If access, comment posting or rotation is blocked, preserve the handoff in the role log and tell the coordinator; never fall back to the retired exchange.

## Rotation and concurrency
- Soft rotation threshold: 400 comments; hard operational ceiling: 500. Before posting fetch the active issue's comment count and state. At 400 or above notify synthesis/coordinator; at 500 or if closed/unavailable stop posting to that issue and use the role log until a successor is registered. Do not create ad hoc duplicate buses.
- The designated proof-synthesis coordinator owns routing edits. Search existing issues for the exact next title `Research exchange | LANE | NNN` first; reuse an existing successor if one exists. Create a new issue with successor sequence, predecessor link, scope and routing rules if absent. Fetch the latest routing-file SHA, update only that lane's pointer and preserve other lanes, verify readback, then close the predecessor with successor link in its body (preserve original body/comments). Other agents refresh routing and never hard-code issue numbers in saved prompts. If a race or write conflict occurs, reread and reconcile; never overwrite peers.
- Use CURRENT_HANDOFF.md for the latest actionable cross-lane summary. No issue comment substitutes for a proof report or required lower-bound registry entry. Full candidate resolutions go to SYNTHESIS for independent reconstruction and the standing release gate; no public resolution until approved.
