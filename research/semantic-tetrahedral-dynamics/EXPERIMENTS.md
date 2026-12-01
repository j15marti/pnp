# 3. Executed audit, November 30, 2026 (Pacific)

Source: audit.js. Exact results: audit_results.json. Seed 20261130. All assertions passed. The same audit function was executed before committing the source. The finite search is not a runtime benchmark of a universal solver.

## 3.1 Complete local catalogues

Counts by minimum number of hub states q, including the empty relation:

| Sector | q=0 | q=1 | q=2 | q=3 | q=4 |
|---|---:|---:|---:|---:|---:|
| Mod 3, all splits | 1 | 43 | 59 | 23 | 0 |
| Mod 3, planar splits | 1 | 34 | 57 | 31 | 3 |
| Even parity, all splits | 1 | 38 | 125 | 92 | 0 |
| Even parity, planar splits | 1 | 28 | 109 | 100 | 18 |
| Odd parity, all splits | 1 | 38 | 125 | 92 | 0 |
| Odd parity, planar splits | 1 | 28 | 109 | 100 | 18 |

The exact analytical parity-exception criterion in THEOREMS.md was checked against every fixed-parity mask, not only the rank-four cases. The JSON lists all exceptional words and their three ranks, as well as whether the full relation is affine.

## 3.2 Exact contraction tests

Both pairwise enumeration and an independently structured output-fiber enumeration evaluate every tested join. Every nonempty result is checked against the corresponding charge law.

| Local family | Joins | Distinct output masks | Output requires four states in both designated planar partitions |
|---|---:|---:|---:|
| Mod 3, 4+4 ports, 2 complement seams | 15,876 | 126 | 14 |
| Mod 3, 3+3 ports, 1 complement seam | 324 | 75 | 0 |
| Parity, 4+4 ports, 2 seams, all signs | 1,044,484 | 511 | 6,272 |
| Parity, 3+3 ports, 1 seam, all signs | 1,922 | 199 | 0 |

Total: 1,062,606 exact joins. For parity, the family includes both parity residues and one common empty mask (511 four-port masks, not 512). For abstract joins the output ports are ordered by concatenation of the exterior sides; physical planarity of a particular connection must be independently authenticated. The counts describe ordered inputs and seam signs, not distinct native graphs.

Additional tests: 17,312 single-port cap-fiber checks (pin 0, pin 1, existential union, universal intersection); 500 random two-seam chains with 2-6 vertices, 8,000 output fibers compared with direct enumeration of all internal edge words.

## 3.3 Native planar source controls

For even n, use the simple cubic bipartite prism with variables x_i and clauses c_i=(x_{i-1},x_i,x_{i+1}) modulo n. Draw the alternating vertices on concentric polygons, with the same-index edges as spokes. The solver enumerates every four-edge bond (two connected shores), obtains the cyclic port order using the planar rotation system, and exhaustively evaluates both local boundary signatures. The oriented charge law is checked.

| Original variables n | Four-edge bonds | Regions | Nonempty signatures | Both planar splits require 4 states |
|---:|---:|---:|---:|---:|
| 6 | 27 | 54 | 54 | 0 |
| 8 | 44 | 88 | 88 | 0 |
| 10 | 65 | 130 | 130 | 0 |
| 12 | 90 | 180 | 180 | 0 |
| Total | 226 | 452 | 452 | 0 |

For this family, subtracting consecutive equations gives x_i=x_{i+3}; source SAT iff 3 divides n. Thus n=6,12 are SAT and n=8,10 UNSAT. All their tested local signatures are nonempty even on the globally UNSAT sources. Local nonemptiness is not a global compatibility theorem. The absence of planar four-state exceptions on these four graphs is finite evidence only; the prisms have narrow geometry and are not worst-case controls.

## 3.4 Next experiments

Prioritize (i) enumeration of native four-port regions from more varied planar cubic bipartite graphs, including broad-sheet families and 3-connected controls; (ii) actual realization or rigorous exclusion of the three special mod-three masks; (iii) guard-count scaling after equality, affine and matching saturation; (iv) all larger-region contraction choices with encoded interface cost; (v) quantify max frontier capacity versus total distributed exponential work, using the original N; (vi) independent reference solvers and SAT/UNSAT neighbors. If native exceptions occur, preserve the exact region, embedding, port order, masks, witness/refutation evidence and code; do not interpret them as an unrestricted time lower bound.

No universal polynomial bound or asymptotic hardness is inferred from the finite tests. No independent formal proof-assistant verification is claimed.

