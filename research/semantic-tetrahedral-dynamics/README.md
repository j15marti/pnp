# Semantic Tetrahedral Constraint Dynamics (STCD)

Research track opened 2026-11-30 (Pacific), continuing HCL-186/197/199 and the planar cubic exact-one proof program.

**Status: exact local classification and executed finite audits; universal polynomial closure OPEN. P versus NP OPEN.** No ETH, SETH or assumed separation is used in structural mathematics. P=NP may be assumed temporarily only in a separately identified contradiction argument.

## Files

- [MODEL.md](MODEL.md): four labeled ports, charges, orientation, exact caps, transport, native embedding, energy and resource accounting.
- [THEOREMS.md](THEOREMS.md): analytical classification of planar four-state exceptions, exact contractions, guarded affine terminal and limitations.
- [EXPERIMENTS.md](EXPERIMENTS.md): executed audit and next research targets.
- [audit.js](audit.js): complete dependency-free Node.js audit.
- [audit_results.json](audit_results.json): actual executed results, including all exceptional masks.

Run from this directory:

```sh
node audit.js > replay.json
diff -u audit_results.json replay.json
```

The same audit function was executed before committing its source. Reference enumeration is deliberately exhaustive; it is a correctness test, not a general polynomial SAT solver. The native prism tests are narrow controls, not a random sample of all planar cubic incidence graphs.

## Principal result

Every fixed-modulo-three or fixed-parity four-port Boolean relation has an exact hub factorization of at most three states under some two-plus-two partition. Only three of the 126 mod-three masks require four states under both planar partitions. They consist of a purely affine two-channel crossover, or that crossover with one of two exceptional states. The corresponding even-parity catalogue contains 18 planar four-state exceptions; all have an affine two-channel core plus an optional affine branch of at most two states.

A native planar graph need not realize every abstract mask. Exhaustive four-edge-bond tests on the four prism controls found no planar four-state signature, but the abstract two-seam joins can produce them. Prove or refute universal native realizability/avoidance and classify the global compatibility of the exceptional branches.

## Sources and cross-track scope

- HCL-186: duplicate wheels, tetrahedral count hubs and exact normalization.
- HCL-197: tetravalent normalization and multisign DAG; HCL-199: joint interfaces and syndrome composition.
- User-supplied November 25 planar seam-interface and November 26 geometric charge-transport manuscripts: native modular conservation, exact cycle signatures and interface limitations.
- User-supplied November 30 affine-cover and semantic-elimination manuscripts: rank-two affine avoidance and exact quantified elimination.
- Moore and Robson, *Hard Tiling Problems with Simple Tiles*, https://arxiv.org/abs/math/0003039 (native source NP-completeness).
- Markov and Shi, *Simulating Quantum Computation by Contracting Tensor Networks*, https://arxiv.org/abs/quant-ph/0511069 (related contraction-width framework).

This folder is a research addition, not a public proof release. It does not change agent schedules, roles, main proof claims, or previous source files.

## Subsequent rounds

- [Round 2: affine guard-flow](ROUND2_AFFINE_GUARD_FLOW.md): local matroid splitting, native tests and adaptive separator stress cases.
- [Round 3: syndrome charges](ROUND3_SYNDROME_CHARGES.md): vector conservation, exact flow-cycle affine hull, tagged compatibility and distributed syndrome interfaces. Analytical results; new syndrome-aware tests pending.
