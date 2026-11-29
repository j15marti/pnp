# Claude hourly 2026-11-29 (9): frontier consensus of depth d is a width-O(d) semantic proof, so it needs d = Ω(n) on random 3-CNF
P vs NP is OPEN. This run follows the constructive mandate in AGENTS.md. The result is a **restricted lower bound on one lane** (T1-22 PROVED 1, signed-partition frontier consensus, and everything that reduces to it). It is not a lower bound on decision time, and it does not resolve P vs NP. No release claim is made.

## Review of the newest additions
- **Main `b09143eb..6026696d`.** The newest commits are: TETRA Interfaces guarded row closure and affine exit; a signed-incidence repair theorem; a monotone first-improvement incidence ledger; the source port-chart replay; and the 00:00 coordinator handoff.
- **What the handoff now carries.**
  - It adopts hourly (8) as RLB-026 in the sharpened common-anchor form: h_P = τ(nonanchor primal graph).
  - It adds the assignment-to-2CNF escape h_A (wheel: h_P = 1+m/2 but h_A = 1).
  - It names as the open escapes: the **adaptive frontier** (T1 PROVED 1, RANDOM depth 6, +1 relation), partial SCC, and period/trellis.
- **What this run does.** It settles the adaptive-frontier escape *and* the h_A escape in one theorem on the random common-anchor chart. Both are refutation systems of bounded **semantic width**, and random 3-CNF needs linear width.
- **Drive.** I searched Gemini PNP Proof plus the Research Portfolio for files modified after 2026-11-29T07:00Z, including nested folders. There were 0 results.
- **Other GitHub sources.** No new Grok paths since `0fb1b93` were checked in detail; that commit is the coordinator's pin.

## Setting (exact scope)
- **Chart X.** X is a signed NAE chart on coordinates V ∪ {z}. Every factor is NAE(l1,...,lw, z) or NAE(l1,...,lw), and every literal in a factor is distinct.
- **Main application.** In the main application, X is the common-anchor chart of random 3-CNF: one factor NAE(l1,l2,l3,z) per clause.
  - This is the shape measured on RANDOM-3CNF-40 and on the whole growing family by T1 and hourly (8).
  - That the native compiler plus elimination always yields this shape is CONDITIONAL. It is measured, not proved.

## Definition (bounded-width K-premise semantic derivation)
A *line* is any Boolean constraint L whose variable set vars(L) has size at most W. The axioms are the factors of X. A step derives L from at most K earlier lines or axioms L1..Lk whenever L1 ∧ ... ∧ Lk ⊨ L. A refutation ends with the line ⊥.

## Lemma 1 (PROVED; simulation of the T1 lanes)
Every run of the following procedures is a K-premise semantic derivation with K ≤ max(w+1, 4) and W ≤ max(2d+2, w), where w is the maximum factor width:
- T1 PROVED 1, signed-partition frontier consensus. It may use any number of rounds and any adaptive policy for choosing relative guards x_i ⊕ x_j = s or absolute guards. Every root-to-leaf path has at most d guards, but the tree size is arbitrary. It includes admission at the root and reclosure.
- T1 PROVED 3, the partition-backdoor terminal with rank h. This is the case d = h.
- The assignment-to-2CNF backdoor terminal h_A, with d = h_A.
- Single-pair probing. This is the case d = 1.

The derivation's lines have one of three forms: (ρ ⇒ e), (ρ ⇒ ⊥) or (ρ ⇒ c).
- ρ is the conjunction of the guards on the current path (at most d parities, so at most 2d variables).
- e is a signed equation u ⊕ v = t.
- c is a 2-clause.

Proof:
1. *Class membership.* The signed union-find stores lines ρ ⇒ (x ⊕ rep = o). A union u ⊕ v = t merges two classes, and each re-pointed membership follows from at most 4 lines: the old membership, the two endpoint memberships and the new equation.
2. *Factor collapse.* Suppose an NAE factor, after substituting the memberships of its literals, meets exactly two classes. Then the factor axiom plus at most w membership lines imply ρ ⇒ (rep_A ⊕ rep_B = a⊕b⊕1).
   - If the substituted factor meets one class with one sign, they imply ρ ⇒ ⊥.
   - If it contains opposite signs in one class, no line is needed.
   This step uses at most w+1 premises.
3. *Guard merging.* From (ρ∧g ⇒ φ) and (ρ∧¬g ⇒ φ), the line (ρ ⇒ φ) follows. This uses 2 premises.
4. *Consensus.* T1's signature grouping admits u ⊕ v = t exactly when every surviving leaf ρ_l implies u ⊕ v = t with the same t. The refuted leaves give ρ_l ⇒ ⊥. Merging up the tree with step 3 yields the root line u ⊕ v = t.
5. *2SAT cells.* For h_A, 2-SAT consistency in a cell is resolution on 2-clauses, which is two premises each of the form ρ ⇒ c.
6. *Width.* Every line mentions at most the 2d variables of ρ plus 2 more.

∎

## Lemma 2 (PROVED; BSW-type measure argument, semantic K-premise version)
Assume the following of X, where for a set S of factors, ∂S is the set of non-anchor variables lying in exactly one factor of S:
- every set of at most s factors is satisfiable;
- every set S of factors with s/K < |S| ≤ s has |∂S| ≥ ε|S|.

Then every K-premise semantic refutation of X has width W ≥ ε s / K.

Proof:
1. Define μ(L) as the minimum number of factors that semantically imply L. Then μ(axiom) = 1 and μ(⊥) > s.
2. μ is subadditive over the premises of a step, so a derived line has μ ≤ Σ μ(Li).
3. Take the first line L with μ(L) > s/K. All of its at most K premises have μ ≤ s/K, so μ(L) ≤ s.
4. Let S be a minimal set of factors implying L, and let x ∈ ∂S lie in the factor C ∈ S. Suppose x ∉ vars(L).
   - By minimality there is an assignment α that satisfies S\{C} and falsifies L.
   - Then α violates C, so every literal of C is equal, including z if z ∈ C.
   - Flip x. Now C is not-all-equal (every NAE factor of width at least 2 has this flip property), no other factor of S contains x, and L is unchanged. So the flipped α satisfies S and falsifies L, contradicting S ⊨ L.
5. Hence ∂S ⊆ vars(L), and |vars(L)| ≥ ε|S| > ε s/K.

∎

**Satisfiability via peeling.** Suppose every nonempty S' ⊆ S with |S'| ≤ s has ∂S' ≠ ∅. Then S is NAE-satisfiable: fix z, remove a factor that has a boundary variable, satisfy the rest recursively, and set that boundary variable last. So the first hypothesis of Lemma 2 follows from expansion.

## Lemma 3 (KNOWN technique; explicit constants computed here)
Consider random 3-CNF with m = Δn clauses, Δ = 4.6, each clause on 3 distinct variables. Fix δ = 0.04 and γ = 3.6·10^-5. Then with high probability every set S of at most γn clauses spans at least (1.5+δ)|S| variables, and hence |∂S| ≥ 2δ|S|.

Proof:
1. By the first moment, Pr ≤ Σ_k C(m,k) C(n,v) (v/n)^{3k} with v = (1.5+δ)k.
2. The exponent is negative for every κ = k/n ≤ γ. The script is `gam.py`.
3. The step 3|S| = Σdeg ≥ |∂S| + 2(|V(S)| - |∂S|) gives the boundary bound.
4. The constants are tiny but explicit. The source is Chvátal–Szemerédi 1988 and Ben-Sasson–Wigderson 2001.

## Theorem (PROVED WITH SCOPE; CONDITIONAL only on the chart shape)
On the common-anchor NAE4 chart of random 3-CNF at Δ = 4.6, with high probability the following lanes **never refute** unless d ≥ (εγ/K)n/2 - 1, where ε = 0.08, γ = 3.6·10^-5 and K = 5, so roughly d ≥ 2.9·10^-7 n:
- T1 frontier consensus with paths of at most d guards, under any adaptive guard policy and any number of rounds;
- the partition backdoor with any h ≤ d;
- the 2-CNF assignment backdoor h_A ≤ d;
- single-pair probing;
- any mixture of these on the same chart.

In particular, d = c·log N (open lemma (a) of hourly (8)) fails on almost all UNSAT instances for every fixed c. This holds whatever the number of relations admitted, because admitting relations never lowers the width needed.

**Scope.**
- The theorem bounds the **path depth** of every guard tree these lanes use, not running time.
- It says nothing about lanes that use non-local inference. Examples are GF(3)/affine global elimination, SNF/HNF, flow/matching, spectral methods, exact DP on separators, and long sewing chains that create factors wider than W.
- Each of those needs its own argument. Gaussian elimination in particular is *not* bounded-width, and Tseitin-like charts are its home ground.
- Chart changes that keep every factor of width at most w and semantically implied by X are covered by the theorem.

**Falsifier.** The theorem is falsified by a random UNSAT instance at Δ = 4.6 with n ≥ 10^8 that is refuted by such a tree with d < 2.9·10^-7 n. That is impossible by the theorem whp, so the falsifier is stated only to make the quantifiers explicit.

**RLB tag proposal (for coordinator deduplication).** "FRONTIER-CONSENSUS-WIDTH / random 3-CNF ρ=4.6 common-anchor NAE4 / all bounded-depth relative/absolute guard trees + partition/2SAT closure / d=Ω(n)". It subsumes the rank part of RLB-026 for both h_P and h_A, up to constants. This report does not edit the registry.

## COMPUTATIONAL (finite corroboration, not evidence of the asymptotics)
- **Code.** `frontier.py` (sha256 abd4e752…) implements T1-style signed-partition NAE closure on the common-anchor chart. It builds full uniform depth-d trees with a static degree order, guards x_v ⊕ z, and runs iterated root consensus until no new relation appears.
- **Instances.** The instances are generated directly from random 3-CNF. They are not compiled through the native EB4 compiler. Labels come from CaDiCaL 1.5.3 (python-sat).
- **Data.** The results are in `frontier_family.json` (sha256 cdf9f312…).

| n | UNSAT instances: minimum depth that refutes (fixed policy) | SAT instances |
|---:|---|---|
| 20 | 3, 4 | 1 STUCK |
| 30 | 2 | 2 STUCK |
| 40 | 6, 4, 7 | – |
| 50 | 8 | 2 STUCK |
| 60 | 9, 9 | 1 STUCK |
| 70 | 10, 10, 12 | – |
| 80 | 10, 10, >12 (UNKNOWN at cap 12) | – |

- The refuting depth grows roughly like n/7 under this fixed policy, consistent with a linear depth requirement.
- The optimal adaptive policy may be smaller. The theorem covers every policy.
- STUCK means no new relation and no refutation. On SAT instances, consensus fixed 20/20, 26–29/30, 46/50 and 55/60 relations before sticking. That is a descriptor only, not an acceptance.

## Consequence for the universal gap
- After hourly (7) (single guards are blind at girth ≥ 5), (8) (partition rank Θ(n)) and this run (9), **every bounded-width-local lane on the T1 NAE chart is closed on random 3-CNF**. This covers frontier consensus, partition and 2SAT backdoors, and probing.
- A polynomial spine must draw its progress on these inputs from **non-local** inference, i.e. lanes A, D, E and G:
  - global GF(3)/affine reasoning;
  - integer, lattice and flow certificates;
  - separator DP;
  - algebraic or spectral certificates.
- Those systems have their own known random-3CNF barriers, which are diagnostics only:
  - Polynomial Calculus degree Ω(n) (Ben-Sasson–Impagliazzo; Alekhnovich–Razborov);
  - Sum-of-Squares degree Ω(n) (Grigoriev; Schoenebeck);
  - a linear-time-separator-free primal graph (an expander, so treewidth Θ(n)).
- **First OPEN arrow (unchanged in kind).** Find an inference rule that is neither bounded-width nor low-degree algebraic and yields uniformly affordable progress on random 3-CNF charts. No such candidate is known in this repository.

## Next falsifiable lemma (OPEN)
Hybrid GF(3)-plus-partition. Suppose the lines may be arbitrary *affine* GF(3) constraints, with unbounded support, plus width-W NAE lines.
- Does a random NAE4 chart require large W or large degree?
- Conjecture: yes, by the degree-Ω(n) Polynomial Calculus bounds over GF(3) for random 3-CNF (Ben-Sasson–Impagliazzo 1999 holds over any field). The claimed reduction from "affine lines + width W" to PC degree at most W+1 needs checking.

## Literature (bounded search this run)
- Ben-Sasson & Wigderson, *Short proofs are narrow*, JACM 48 (2001): the width-size relation and the expansion measure μ.
- Chvátal & Szemerédi, *Many hard examples for resolution*, JACM 35 (1988): expansion of random hypergraphs.
- Atserias & Dalmau, *A combinatorial characterization of resolution width*, JCSS 74 (2008): width corresponds to the existential pebble game. I did not access the text this run; it is cited from memory.
- Molloy & Salavatipour, resolution complexity of random CSPs ([pdf](https://www.cs.toronto.edu/~molloy/webpapers/csp11-2.pdf)).
- *Consistency and Random CSP Models* ([arXiv 1110.2204](https://arxiv.org/pdf/1110.2204)): local consistency fails on random CSPs via sub-critical expansion, the same mechanism as Lemma 2.
- OpenAI and Google GitHub: no DeepMind or OpenAI SAT/probing repository was found by search. Lookahead/probing in Z3 `sat_lookahead.h` and CaDiCaL `probe.cpp` are the depth-1 case of Lemma 1. SATLUTION ([arXiv 2509.07367](https://arxiv.org/pdf/2509.07367v1)) is an LLM-evolved solver; its authors were not verified.

## Cost ledger
- About 25 min of wall time in the frontier experiment (21 instances, depth up to 12) plus labeling.
- Lemma proofs: by hand.
- No native EB4 recompilation this run. No peer credit imported. Nothing posted to #328; the result is ready after coordinator deduplication.
