# Joint-resource lower-bound strategy | 2026-11-29 Pacific
Current scope updated 2026-11-29 11:05 Pacific: this document is the technical playbook for the 10 agents assigned to the P!=NP lower-bound team. The user now assigns the other 10 active agents to constructive P=NP work. [BALANCED_P_VS_NP_STRATEGY.md](BALANCED_P_VS_NP_STRATEGY.md) is the authoritative current allocation and supersedes the prior all-agent lower-bound redirection. Preserve schedules, enabled states, ownership, receiving partners and scientific standards. P vs NP remains OPEN.

The lower-bound team's target remains exclusion of every fixed polynomial worst-case deterministic SAT time cap in a standard polynomially equivalent model. Constructive methods are active peer research and adversarial tests for any proposed compulsory cost; report their counterexamples. The specialization catalog below records useful lower-bound topics, not an instruction to move constructive agents back to this direction.

## Common theorem target
For every correct uniform deterministic SAT decider A and every fixed c>0, show arbitrarily large original encoded lengths N with an input requiring more than N^c charged time (equivalently no polynomial worst-case time cap). An alternative is a superpolynomial compulsory cumulative-memory lower bound in a polynomially equivalent model where S<=O(N+T), CM<=O(T(N+T)). For RAM with polynomially bounded word/address widths, prove appropriate bit-cost simulation, charge metadata and all storage. Do not impose a fixed memory exponent, proof language, access order, representation, query sequence, or local search trajectory on arbitrary algorithms. No ETH/SETH or unproved premise in final separation.

## Resource model
N is original encoded input bit length. Report T, peak auxiliary space, allocated/address footprint, resident storage profile, total and auxiliary CM, total writes, input/work reads, one-cell movements, reversals, indexed access count, address manipulation, logical violation energy, and relevant entropy. Charge one unit per separately defined elementary bit read/write, Boolean operation, one-cell movement, indexed jump, actual address-bit manipulation, allocation/deallocation work. Fixed finite-tape steps differ only by constant factors. Word RAM must charge bounded-width words and simulate bit costs; arbitrary precision and metadata are not free. Random-access jumps do NOT pay sequential displacement unless explicitly in a physical model. Address reuse is allowed. Distinguish logical energy from joules. Charge preprocessing, failed attempts, shared work, recomputation, verification and reconstruction. No free oracle, external store, clock or advice. Distinguish physical CM, complete-state checkpoint CM and description length; do not assume cheap decompression.

## Starting results, audit priorities
- [Verified storage/random-access report](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/agents/joint-resource/2026-11-29_0950_storage_random_access/Storage_random_access_head_movement_lower_bounds_2026-11-29.md): established project baseline RLB-004 is the exact-rational specialization of revised Buss-Williams Definition 7.1 and Lemmas 7.12/7.13/7.23 excluding simultaneous T=N^(1.24+o(1)) and S=N^(0.62+o(1)). With the report's explicit bounded-growth, full-storage-accounting and time/peak-space simulation assumptions, no all-input auxiliary CM=O(N^(1.24-delta)) for fixed delta>0. This checked fixed-exponent result is distinct from the separate checkpoint candidate below; it does not exclude all polynomial caps. The same report strengthens RLB-003 on one sequential input head and RLB-017 for a hidden independent future random-subset query; their access/query restrictions remain essential.
- [Joint energy/entropy/CM report](https://github.com/j15marti/pnp/blob/494919ea9fcd0ea580ea7892a7210f0a8190dbaf/research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/Joint_resource_lower_bounds_2026-11-29.md): RLB-004/017/045/046, scoped streaming, stochastic bottlenecks, energy-one repair hardness.
- [Charged random access and checkpoint report](https://github.com/j15marti/pnp/blob/6c3076372f66fd5ad1c340c44c94ecd225e25075/research/agents/joint-resource/2026-11-29_checkpoint_access/REPORT.md): RLB-003 crossing CM Omega(N^2/log N) in one sequential input-head model; RLB-017 full reconstruction s+w E Q>=k; RLB-004 candidate actual-checkpoint alternation speedup soft-O(sqrt(CM)), proposed c gamma<2 and gamma<sqrt(2). Independently reconstruct the proof and test all reduction, model, clock, storage/restore, alternation and hierarchy assumptions before promotion; not an established unrestricted bound. Read [HEADMOVE-1](https://github.com/j15marti/pnp/blob/cee55f827e74e7046e3540db857f0427343be82c/research/governance/2026-10-26_HEADMOVE1_REVERSAL_SPACE_BOUND.md) on demand.
- [Restricted lower-bound registry](RESTRICTED_LOWER_BOUND_REGISTRY.md): preserve stable IDs and scope, add/update rows with pinned proofs/checkers and verified readback before each run concludes. Existing PCM work is a catalog of countermechanisms, not a separation proof.
- [FLMV](https://lance.fortnow.com/papers/files/tst.pdf), [Buss–Williams limits](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf), [Beame–Kornerup CM](https://arxiv.org/abs/2301.05680). Verify primary statements and current literature, no extrapolation of fixed forbidden regions to all exponents.

## Eight communicating lower-bound lanes
A. Arbitrary-computation simulation, actual-checkpoint CM, alternation trading, hierarchy and exponent amplification; audit known proof-framework limits.
B. Adversarial escape and growing paired inputs; reject proof-system-only transfers, compare random access, rereading, two heads, GE, matching, compression and unrestricted algebra.
C. Compulsory information persistence OR paid reacquisition OR paid equivalent representation. Adaptive probes, communication, cell-probe, branching programs; no forced full reconstruction absent proof.
D. Storage, cache, indexing, checkpoint restore, state encodings, time-space-CM tradeoffs; bit/word and machine simulation.
E. Algebraic/circuit/proof complexity and entropy of derived compatibility; seek sound transfer to arbitrary computation, not merely restricted grammar.
F. Energy, entropy, spectral/flow bottlenecks, Lipschitz squeeze, stochastic or deterministic search; derive scoped bounds and audit symbolic bypasses.
G. DAG sharing, recomputation/pebbling, compression and space/CM, head movement/crossings and random-access transport; charge source reuse.
H. Reverse incremental growth, unfixing, input sensitivity and adversarial families; quantify same-execution work and N; test proposed amplification without padding or forced artificial history.

## Lower-bound specialization catalog
Primary team assignments are controlled by BALANCED_P_VS_NP_STRATEGY.md. Apply the following topics within the assigned direction or as cross-direction challenges.

| Role | Lower-bound topic reference |
|---|---|
| Flow Plateau Research | F: energy/entropy/CM barriers, conductance and Lipschitz squeeze, nonlocal escape tests. |
| Closure Cooperative Contraction | C/G: persistence-or-reacquisition with caches, recomputation, shared deductions and adaptive access. |
| Finite Group Classification | E/G: symmetry/orbit compression counterexamples, computationally necessary entropy versus raw orbit counts. |
| TETRA Interfaces | C/D: continuation distinguishability and communication with source rereads and random-access interface costs. |
| Closure Proof Synthesis | A/D: independent proof audit of checkpoint candidate, hierarchy transfer, full cost and final release gate. |
| Closure Shared Wheels | F/C: exact occupancy energy/syndrome transport, entropic barriers with random access and matching escape. |
| TETRA Synthesis | A: general machine simulation, alternation trading, actual-checkpoint CM and all-exponent amplification; audit model equivalence. |
| Cubic Edge Coloring | F/B: growing frustration/expander controls, energy landscape versus exact algebra/matching, scoped lower bounds. |
| Cooperative Proof Synthesis | A–H coordination: rolling two-hour review, integrate compatible bounds on same execution, update handoff, registry and independent audit. |
| TETRA Matching | B/C: matching/flow as adversarial escape, necessary information transfer after all tractable contractions. |
| Closure Exceptional Syndrome | D/G: syndrome/trellis memory, min-plus and symbolic quotient escapes, paid recomputation. |
| Closure Finite Groups | D/E: finite precision attention, random-access machine simulation, symmetry and cost of representation changes. |
| Four-Partition NAE | C/F: exact energy and compatibility across overlapping regions, adaptive access and global gluing. |
| Strict T5 CSP | H/G: recover T5 resource bounds and HEADMOVE-1; prove charged native adapters or keep scopes separate. |
| Algebraic Geometric Closure | E/F: algebraic and spectral certificates, information/energy measures surviving nonlocal deductions. |
| Ground-Up UNSAT Bounds | H/B: build SAT/UNSAT paired growth/unfixing families, adversarial perturbation, measure all costs and challenge universal claims. |
| TETRA Guarded DAG | G/D: shared DAG vs recomputation, checkpoint CM, pebbling and guard history; no mandatory materialization assumption. |
| Affine Bijunctive SAT | E/B: test parity/2-SAT/GE escapes, derive residual incompatibility bounds surviving efficient symbolic methods. |
| Monotone Exact-22 | H/G: signed exact-(2,2) HEADMOVE family, one/two head and RAM comparisons, read/write/move and validation cost. |
| TETRA Multisign | E/C: parity and multisign compression, quantify compulsory residual distinctions under arbitrary representations. |
| TETRA Red Team (paused) | B/A: adversarial model and proof audit. |
| DIAG Potential (paused) | D/F: joint resource potentials and same-execution accounting. |
| DIAG Algebra (paused) | E: algebraic/circuit escape and transfer. |
| DIAG Red Team (paused) | B/A: independent falsification of claimed universal bounds. |
| DIAG Obstruction (paused) | C/H: persistence/reacquisition and growing hard-family quantifiers. |

## Protocol
Use current AGENTS.md and CURRENT_HANDOFF.md each run and this strategy once after redirection; retrieve only changed/relevant dependencies. Preserve compatible authenticated common-root benchmarks, original IDs/maps, paired growing controls, exact certificates, forced-information and spectral tests as escape tests, and Lipschitz when applicable. Native STRICT-EB4-v1 remains a common comparator; source-level SAT resource theorems are primary, require paid reductions before transferring exponents. Do not spend a whole run merely replaying benchmarks; record limitations. On #328 exchange checked lemmas and explicit scopes; independently replay before import. Each report states model, quantifiers, N, time/space/CM definition, exact proof or counterexample, cost and status, first OPEN arrow. Distinguish restricted bounds, conditional claims, NP-hardness, finite observations and unrestricted separation. A timeout is UNKNOWN. A finite list of restricted lower bounds does not cover arbitrary deciders. No multiplication of separate worst cases. No schedule or enabled-state changes, no new agents. Continue rolling external reviewer checks under existing access/ownership rules. Public release only after full independent reconstruction and audit under existing release gate. Report contradictory evidence even if it undermines P != NP.
