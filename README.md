# P vs NP Research Repository

Canonical research log for the current LSPV / RMV program.

## Status
**P vs NP remains open.** No report should be interpreted as a proof unless every load-bearing implication is explicitly proved and independently verified.

## Constructive proof spine: planar defect transport (November 30, 2026)

**Status: proved with scope; universal closure open.** This research lane seeks an unconditional polynomial-time algorithm for native planar cubic monotone 1-in-3-SAT. It does not assume ETH, SETH, or P = NP.

**Primary manuscript:** [Planar Defect Transport and Dynamic Distributed Tetrahedral Wheels](research/semantic-tetrahedral-dynamics/PLANAR_DEFECT_TRANSPORT_PROOF_2026-11-30.tex) (LaTeX source).

| Result | Scope |
| --- | --- |
| Connected exchange localization | For a packing with coverage defect $D$, a satisfying completion, if one exists, needs at most $D/3$ nontrivial exchange components. Neutral components may be reversed. |
| Rainbow-orphan conservation | Selected rainbow candidates $q$ and orphan packing hubs $o$ obey $q-o=D/3$. |
| Fixed missing-port transport | With rainbow and orphan selections fixed, uniform missing-port owners admit an exact integral-flow terminal. |
| Rectangular transition absorption | A selectable-port owner with exact active relation $R_p=I_p\times J_p$ and a witness replacement for every pair admits a common capacity-one flow channel. |
| Polynomial-credit closure criterion | A polynomially acquired hereditary reduction with polynomial representation sizes and strictly decreasing aggregate credit would give a polynomial-time solver. |

**Remaining proof obligation:** establish the universal productive planar exchange conjecture, including nonrectangular port transitions, rainbow/orphan compatibility, and polynomial discovery of productive moves. Small coverage defect alone does not bound exchange size or cycle rank.

The required aggregate credit inequality is

$
\sum_i m_i^c \leq m^c-1,
$

for a fixed exponent $c$, with all branch, acquisition, interface, and witness-reconstruction costs charged in the original input length. The conditional closure theorem is proved in the manuscript; universal attainment of its hypotheses is not.

### Assigned defect-transport research tracks

The four complementary research assignments were configured on hourly schedules, staggered at 15-minute intervals (Pacific Time).

| Hourly slot | Track | Research objective |
| --- | --- | --- |
| :00 | Defect geometry closure | Planar exchange cuts, rainbow/orphan bounds, balanced semantic separators |
| :15 | Dynamic port transport | Nonrectangular transition masks, exact matching and flow gadgets, movable ports |
| :30 | Multihub syndrome closure | Shared wheels, affine absorption, punctured domains, tagged matching and exact interfaces |
| :45 | Exchange proof red team | Certified counterexamples, native stress tests, branch accounting and independent proof audits |

Assigned report directory: `research/semantic-tetrahedral-dynamics/defect-transport-agents/`. Tracks should exchange polynomially checkable deductions and preserve source identities, exact compatibility, and witness lifts. Record failed attempts and distinguish analytical proofs, computational evidence, and open conjectures. Schedules are research assignments, not evidence of proof closure.

Related research: [Round 2: affine charge guards and flow localization](research/semantic-tetrahedral-dynamics/ROUND2_AFFINE_GUARD_FLOW.md).

## Structure
- `research/semantic-tetrahedral-dynamics/` — tetrahedral masks, dynamic distributed wheels, syndrome charges and planar defect transport
- `research/main/` — synthesis snapshots / shortest surviving proof spine
- `research/agents/lspv-1/` — exact SU/vMS/RMV encoder structure
- `research/agents/lspv-2/` — product-span / separator / quadratic-rank work
- `research/agents/lspv-3/` — reconstruction / quantifiers / exponent accounting
- `research/agents/lspv-4/` — hostile red-team work
- `research/agents/lspv-5/` — optional non-MAIN synthesis-agent reports
- `research/agents/grok/` — BOOL / computational explorer reports
- `research/agents/claude/` — independent verification
- `research/agents/claude/world-ledger/` — P vs NP world ledger: statements classified across Impagliazzo's five worlds (reference resource; see its `README.md`)
- `research/explorations/battery-mana/` — ratchet / battery / mana work
- `research/explorations/sequential-tape/` — primitive-trace / tape transport work
- `research/governance/` — agent-instruction changes / rollback records
- `research/retired/` — archived retired routes

## Format
New research reports are UTF-8 XeLaTeX-compatible `.tex` files. Every report should include exact quantifiers, literature reviewed, experiments, hostile controls, barrier audits, strict proof-status labels, missing implications, and one concrete next target.

Blank placeholder reports are not successful runs. If a write fails, record the failure in the automation result rather than committing an empty file.

## Initial migration
The initial migration contains the latest verified MAIN synthesis, latest verified LSPV-1 through LSPV-4 reports, current GROK/CLAUDE material, and the battery/tape investigations. Blank Google Drive print failures were intentionally excluded.


## Living progress document

The project maintains one living LaTeX status document at **repository-root `main.tex`**. This path is permanent and is the Overleaf/CI entry point. Timestamped files under `research/main/` remain historical snapshots.


For Overleaf, set the Main document to repository-root `main.tex`. The living document is pdfLaTeX-compatible.
