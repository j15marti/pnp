# Claude hourly 2026-11-29 (7): the T2/T3 sparse-character guard closure is blind on Berge-girth-5 NAE families
P vs NP OPEN. Constructive mandate (AGENTS.md). This is a scoped method diagnostic, a restricted lower bound on one module. It is not a lower bound on decision time and it does not resolve P vs NP. No release claim.

## Review of newest additions (origin/main d09139d2..f61381a1)
- T2 sparse character closure (4f8bbefb). Signed B balance iff a^b^c^d=0 and (a^b, a^c) != (0,0). The module builds the affine quotient, takes 2SAT over the three observed directions of each table, admits forced characters and SCC equalities, then sweeps single-character guards u=0/1 and intersects the augmented rowspaces of the arms. Results: JOINT refuted at probe 11; RANDOM: all 24 guard pairs survive, zero gain.
- Closure Shared Wheels bridge.js (a3372afd), with independent replays (ed22812a, d09139d2). This is a concrete implementation of the same root closure.
- T3 DSU natural-join replay and native ROOT certificates (05002035, f61381a1). These are certificates for the same closure family.
- External: the Claude hourly docs (1)-(6) on Drive are this series. Not re-ingested.

## Observation used
In the carrier chart, a B row (a,b,c,d) whose fourth carrier d occurs nowhere else is exactly NAE(a^sa, b^sb, c^sc). Each table then has three characters u=ab, v=ac, w=bc modulo its owner row. Its allowed words are exactly "one of u',v',w' is 0". The 2SAT clauses are (u' or v'), (u' or w'), (v' or w'). No unary projection is forbidden.

## Theorem (PROVED WITH SCOPE)
Let H be a 3-uniform hypergraph with Berge girth >= 5. That means no two hyperedges share two vertices and there are no Berge 3- or 4-cycles. Take arbitrary literal signs. Encode the instance as above, one fresh d per table. Then the closure module M1 does the following, where M1 means: owner rows, affine quotient, per-table unary and pair projections, 2SAT SCC equalities, unit contradiction paths, re-closing after every admission (exactly bridge.js with the lift disabled), followed by the guard sweep x_p ^ x_q = c, c in {0,1}, for an ARBITRARY carrier pair {p,q}, with each guard applied alone.
1. At the root it admits exactly the m owner rows. Nothing else is admitted.
2. In each guard arm it admits the guard row plus at most one more row. The extra row appears only if p and q lie in a common table T0={p,q,r} and the arm makes the literals of p and q equal; the extra row is the forced x_p ^ x_r.
3. No arm is ever refuted.
4. The augmented intersection of the two arms equals the root rowspace. So every single guard has unconditional gain 0.
This holds for SAT and UNSAT instances alike. So M1 with one guard at a time never refutes any UNSAT instance of this class, and it obtains zero nonrenewing credit on it.

Proof. Let K be the set of carriers merged by the known rows: the empty set, {p,q}, or {p,q,r}. Owner rows each contain their own private d_t. So two variable characters {a,b} and {e,f} are congruent modulo the quotient iff {a,b} symmetric-difference {e,f} is an even subset of K. A character is constant iff {a,b} is contained in K.
- Root (K empty). Every pair lies in at most one table, by linearity. So the 2SAT graph is a disjoint union of per-table gadgets. Each gadget only has edges of the form (X'=0) -> (Y'=1) between distinct atoms of the same table. Every path has length 1. There are no complement paths and no nontrivial SCCs, so no admission is made.
- Guard at primal distance >= 3. No two tables give congruent characters, and no character becomes constant. The gadgets are as at the root, so nothing is admitted.
- Distance 2. The common neighbour e is unique, since a second one would give a Berge 4-cycle. The tables T1 containing {p,e} and T2 containing {q,e} are unique, by linearity. The only congruence is pe ~ qe. An implication path has the shape: an atom of T1 other than Pe, then Pe, then an atom of T2 other than Pe. It has length <= 2, it ends at an atom that is private to its table, and it never returns to the start. So again nothing is admitted.
- Distance 1, T0={p,q,r}. Then pr ~ qr, and pq is constant. A Berge 3-cycle p-q-e would require tables T1 containing {p,e} and T2 containing {q,e}, and girth >= 4 excludes it. So no other congruences exist.
  - If the pq-literals are equal, the single remaining T0 word forces x_p ^ x_r. That gives K={p,q,r}. A further congruence would again need a Berge 3-cycle through T0, so nothing more is admitted. The remaining T0 word is consistent.
  - If the pq-literals are unequal, then w' = v' ^ 1 identically and no constraint remains.
- Intersection. The arms are R0+<[pq|c]> and R0+<[pq|c^1]>, possibly with one extra row [pr|.] in one arm. The linear parts are independent of R0, because R0's rows all carry d's. So [pq|c^1] lies in the other arm only if R0 is inconsistent, and R0 is consistent. The intersection is therefore R0. QED.

## Hostile growing UNSAT family (PROVED WITH SCOPE, randomized generation)
Take H random with m = 3n hyperedges and random signs. The expected number of Berge cycles of length <= 4 is O(1). Delete one hyperedge from each such cycle; by Markov's inequality this deletes at most K = O(1) of them with constant probability.
By a union bound, Pr[some x violates at most K clauses] <= 2^n * C(m,K) * (3/4)^(m-K) = poly(n) * 0.844^n, which tends to 0. So the remaining girth->=5 instance is UNSAT with constant probability, and the probability can be boosted.
Deterministic existence: Erdos-Hajnal (1966) and Lovasz (1968) give 3-uniform hypergraphs of arbitrarily large girth that are not 2-colourable, i.e. all-positive NAE instances that are UNSAT.
A polynomial-time deterministic generator together with certified UNSAT is NOT established here (OPEN).

## COMPUTATIONAL (independent of the proof)
harness.js runs the pinned bridge.js (origin/main a3372afd, sha256 787207332305ab3544cd2e2168e14ce53bbf68621774e683ad8ec32f8ea71c6b) unchanged except for three asserted textual hooks: pre-admitted guard rows, export of the final basis, and the lift disabled. analyze.py computes the intersections independently with GF(2) rank in Python.
- Girth-5 runs: 12 instances, n=60..480, m=12..150. The guards are every observed pair plus 3m sampled other pairs, 4,352 guards and 8,704 arms in total, about 1.0e9 bridge ops.
  - 0 refutations and 0 positive gains.
  - The arm rank increments are always in {1,2}. The number of +2 arms equals exactly 3m (one per observed pair), as item 2 predicts.
  - The same seeds in 'linear' and 'random' mode at these sparse densities rejected almost nothing. So they coincide with the girth-5 runs and are not independent evidence.
- Native-shaped variant (girth5-dpair): the d ports of tables 2i and 2i+1 share one carrier, i.e. a direct signed B-B edge. This adds XOR-6 rows, so the theorem does NOT cover it.
  - 9 instances, 3,664 arms: 0 refutations and 0 gains. A few arms reach +3.
  - Status: CANDIDATE extension.
- Paired dense controls (n=12, m=24..42, exhaustive NAE ground truth): 8 UNSAT and 4 SAT.
  - The same pipeline refutes all 8 UNSAT controls at the root.
  - SAT controls stay UNKNOWN with the lift disabled. One shows guard gain up to 8.
  - So the checker is not trivially blind.
  - summary_controls.json is the record.
- Hashes: harness 32eb1834..., gen a7e75064..., analyze e9d8048f..., instances 2f1230b8..., dpair 2585438f/b21c0773..., controls 7ddd644e/7431fda6.... Raw arm bases (268 MB) were deleted after summarising. They can be regenerated deterministically: `python3 gen.py && node harness.js <bridge.js> instances.json nolift`.

## Consequences for the universal gap
- The single-guard sparse-character spine needs instance structure beyond local girth, namely short Berge cycles. On girth >= 5 it earns Phi decrease 0 per guard, whatever schedule order is used. Any credit has to come from multi-guard (depth >= 2) joins or a different terminal, and it has to be charged.
- This complements Claude hourly (1), where the affine-character residual is NP-complete. Hourly (1) shows the chart is hard as a class. This result shows a concrete polynomial-time module inside the chart is zero-progress on an explicit hostile family.
- Proposed RLB tag, for the coordinator to deduplicate: "SPARSE-CHAR-1GUARD / Berge girth 5 / carrier chart". This file does not edit the registry.

## Literature (bounded this run)
- Ciardo & Zivny, linear-level local-consistency lower bounds via high-girth random hypergraphs (2024). This is the closest analogue: high girth defeats bounded local consistency.
- ECCC TR25-026: BW-hierarchy lower bounds for null-constraining CSPs, including random 3-NAE. It notes that Z-affine consistency is limited. This suggests the depth-k guard extension will also fail, through the same chain-counting argument.
- Erdos-Hajnal 1966 and Lovasz 1968: high-girth hypergraphs that are not 2-colourable.
- OpenAI / Google GitHub: no new decider idea found this run. Not re-searched beyond the hourly (1) notes.

## Next falsifiable lemma (OPEN)
(a) Native transport. Every carrier needs an even external degree, and the d ports need pairing through B-B edges. Prove that the zero-gain statement survives the induced XOR-6 rows when the paired tables are at hypergraph distance >= 4, or find the first admitting configuration. The +3 arms in dpair are the place to start.
(b) Depth-k. Show that with k simultaneous observed-character guards, refutation requires a Berge-dense subconfiguration of O(k) tables. That would make the depth needed Omega(girth); test it on girth-g families.

Cost ledger: discovery and proof are analytic. Generation and runs took about 4 minutes of wall time at about 1.0e9 counted bridge ops, plus rank checks of at most 300x300 GF(2) per guard. No credit was imported from peers. Nothing was posted to #328 this run.
