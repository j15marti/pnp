# 1. Semantic tetrahedral specification

**PROVED WITH SCOPE / model definition.** A semantic tetrahedron is a four-port relation with labels p in F2^2, a partition of the ports into exposed, pinned, hidden and connected ports, and explicit orientation/sign metadata. A primitive mask R is encoded by a 16-bit integer: bit w is one iff the Boolean word w is permitted, with port i (zero-indexed) equal to bit i of w. Relations of smaller arity use the corresponding smaller masks. Charge annotations are necessary invariants, not a substitute for an exact relation.

## 1.1 Base types

| Type | Relation | Integer spin charge Q | Configurations |
|---|---|---|---:|
| E4 | All four equal | +4 or -4 | 2 |
| B4 | Weight exactly 2 | 0 | 6 |
| P4 | Even parity | +4, 0, -4 | 8 |
| O4 | Odd parity | +2 or -2 | 8 |
| C4+ | Weight exactly 1 | +2 | 4 |
| C4- | Weight exactly 3 | -2 | 4 |

Spin j_i=1-2x_i; Q=sum j_i. A signed wire requires x_i XOR x_j=s_e. Given signs epsilon_i at ports, J_i=epsilon_i j_i. Choose epsilon_j=-(-1)^s_e epsilon_i so J_i+J_j=0. Summing over a region cancels internal flux exactly. Retain cap contributions if the physical four-port charge is used rather than the charge of exposed network ports.

A pin is a restriction, existential cap is projection, universal cap is intersection over both values, and an internal seam is an equality or complement join. These operations are not interchangeable. A fixed-charge mask may cease to have one fixed charge after existential projection; retain the cap charge or branch by its value. For a single independently universal hidden bit of a fixed parity or modulo-three mask, the projected universal relation is empty: the two lifts differ by exactly one unit of weight. This is a scoped local fact, not a QBF reduction or a general quantified lower bound.

For B4 with r free ports, h existentially hidden ports and c pinned ones, the admissible open weight is max(0,2-c-h) through min(r,2-c). Pinning fourth port to 1 gives exact-one on the other three; pinning it to 0 gives exact-two; hiding it gives NAE. Hiding the fourth E4 port gives ternary equality.

## 1.2 Native planar cubic monotone 1-in-3-SAT embedding

Use a capped E4 at each variable vertex (three incident network bits equal), and a B4 at each clause vertex (fourth port pinned to 1). Join original incidence edges by equality. This is a linear number of constant-size local gadgets and preserves the original planar embedding as a port network. The capped vertices are not a closed, strictly four-regular EB4 graph; caps are part of this enlarged model.

Orient original edges variable to clause. On a region, complement outgoing cut ports at variable endpoints and leave incoming cut ports at clause endpoints unchanged. Opposite copies of a seam have XOR 1. If a region has c clauses, d+ outgoing ports and w selected internal variables, then weight of its oriented boundary word is d+ + c - 3w. Thus every feasible boundary word has residue (d+ + c) mod 3. A closed component requires its number of clauses divisible by 3. The condition is necessary, not sufficient.

## 1.3 Affine orientation and multisign

All even four-port words have the unique representation x(p)=a+lambda dot p over F2, with a a bit and lambda a two-bit vector. E4 is lambda=0; B4 is lambda!=0; P4 leaves lambda free. A signed wire between p and q yields a_v+a_w+lambda_v dot p+lambda_w dot q=s_e. A port permutation induces an affine coordinate permutation of F2^2. Do not discard phase or actual label identities. Odd words require an offset to an even word before applying the affine chart.

A uniquely specified affine transport loop lambda -> M lambda+t requires (I-M)lambda=t. Composition of specified affine maps is tractable; choosing maps from nonlinear masks is not automatically tractable.

## 1.4 Exact contraction and physical-style potential

For relations R_A(a,h), R_B(h',b), impose h XOR h'=s and existentially project internal h,h'. Retain the exact output mask and witness lifts. For a general region use Boolean tensor contraction, OR over internal configurations and AND over factors. Every accepted external word has a lift and every original feasible word projects.

Define H=sum of local mask violation indicators plus signed wire violation indicators. Its global minimum is zero iff the network is feasible. On native original variables, H=sum_C (sum_{i in C} x_i-1)^2 has the same zero condition. H is a mathematical objective, not energy in joules. Positive local minima are not UNSAT certificates, and small changes in H do not prove a lower bound on unrestricted computation.

## 1.5 Resource accounting

For explicit hub alphabets q_e, frontier capacity B(F)=sum_{e in F} log2(q_e). Enumerating all joint frontier states costs at most 2^B(F) times the local arithmetic factor; join accounting must include the union of both child frontiers. For a supplied, charged decomposition the total bound is a polynomial overhead times the sum of exponential local join costs, not the product when independent composition is certified. Logarithmic effective width suffices for polynomial time; polylogarithmic width can yield quasipolynomial time. A large explicit rank or state count is not an unrestricted time lower bound.

Track actual time, peak live bits S, cumulative memory CM=sum_t S_t, probes, transfer and normalized charged energy. Count acquisition, failed probes, guards, identities, arithmetic, representation sizes, table generation and reconstruction in the original encoded N. A free nonuniform compiler may be discussed only in its own circuit lower-bound lane, with one representation covering all inputs of a length; it cannot supply per-input answers free of charge. Uniform hierarchy lower bounds require charged acquisition and a model-preserving reduction.

## 1.6 Vector-valued syndrome charges (Round 3)

**PROVED WITH SCOPE / analytical extension, 2026-11-30 Pacific.** In addition to the scalar occupancy, mod-three and parity charges, attach binary vector labels a_{v,i} in F2^m to the Boolean ports. A port transports a_{v,i} x_{v,i}; its local boundary syndrome is Sigma_v = XOR_i a_{v,i} x_{v,i}. The syndrome dimension m and label encodings are charged, not treated as constant. A general global condition Ax=b is represented by tagging each original logical coordinate exactly once with its column of A, or by an explicitly verified equivalent distribution of labels and offsets. Do not double-count the copies of an original coordinate.

For equally labeled seam copies with x_A XOR x_B=s_e, their combined contribution is s_e a_e. Hence contraction of a region cancels equal seams and adds a fixed correction for complemented seams:

    Sigma_boundary = XOR_v Sigma_v XOR XOR_internal_seams (s_e a_e).

This identity concerns boundary flux. For an additional prescribed global syndrome of internal choices, retain a separate accumulated syndrome label: internal contributions cannot simply be discarded. An exact region signature is a relation on (boundary word, accumulated syndrome), with witness lifts. Pinning shifts the syndrome target by the pinned contribution; existential elimination projects only variables whose contributions have been retained or correctly absorbed.

Semantic syndrome types: source (fixed target/offset), transport (specified linear or affine map), splitter (sum of channel contributions), annihilator (equal vectors cancel over F2), and obstruction (a target excluded by an exact support or a necessary affine hull). These are algebraic operations, not assumed physical forces. Arbitrary selectable transport maps remain nonlinear.

See [ROUND3_SYNDROME_CHARGES.md](ROUND3_SYNDROME_CHARGES.md) for exact flow-cycle extraction, distributed syndrome gluing, resource accounting and the proposed stress tests. The ordinary guard-flow terminal of Round 2 does not automatically solve arbitrary syndrome-constrained flow. No universal constructive closure is claimed.
