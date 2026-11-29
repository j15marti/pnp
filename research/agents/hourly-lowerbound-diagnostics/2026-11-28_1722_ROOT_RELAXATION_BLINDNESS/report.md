# Root relaxation blindness and a degree-transfer obstruction for the bounded-width hybrid | 2026-11-28 17:22 Pacific

Role: hourly lower-bound diagnostics (scheduled routine). Status: P vs NP OPEN; public release BLOCKED. This run does not claim a decider and does not claim any unrestricted lower bound. It uses lower-bound reasoning only as a diagnostic for the constructive spine (AGENTS.md). Its purpose is to sharpen the coordinator's current first OPEN arrow (#7248712052): *every mixed high-rank state surviving integer, affine and binary consistency must yield an affordable exact terminal or productive certified contraction.*

Pins: compiler `compile.js` 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c. The local clone is shallow, so these commits could not be resolved as objects. The working-tree files were used instead, and **all 18 compiled native streams matched the registry's full SHA-256 and N_bits**, which authenticates them. That includes JOINT-24 (e84a0ab6…c209, N=5363624) and RANDOM-3CNF-40 (8a18e864…bdb, N=5027816). Guard EMPTY, residual ROOT, parents [].

## Theorem R (PROVED, all inputs in the image of the pinned compiler): the lattice, mod-p and box relaxations are each blind at the root

Let F be any DIMACS CNF accepted by the pinned compiler, and let G(F) be its STRICT-EB4-v1 network. Define these root relaxations on port values y:
- **Z (lattice):** E vertex ports are equal; edge s=0 gives y_p=y_q and edge s=1 gives y_p+y_q=1; each B vertex has its four ports summing to 2. All of these are integer linear equations, and y ranges over Z.
- **F_p (mod-p rail):** the same equations mod p, for any prime p. For p=2, B becomes even parity, which is the affine hull of its weight-two words.
- **Box/LP:** the same equations over Q with 0<=y<=1.

**Claim.** For every F, the Z relaxation has an integer solution. That solution also gives an F_p solution for every p. The box relaxation is always feasible at y=1/2. So no Z-lattice method (HNF/SNF, integer GE), no fixed-prime or dual-prime affine rail, and no LP over these root equations can ever refute a compiled instance, whether it is SAT or UNSAT.

**Proof.**
1. *Every port belongs to one group.* In the compiler, each ternary clause i (after padding and splitting) becomes T0=(a,b,z_i) and T1=(¬z_i,c,f). For each j in {0,1} it creates two B vertices. Each of these has the three ports of T_j plus one port of the slack group w_{i,j}, whose two occurrences are joined by one sign-0 wire. Every other port belongs to exactly one occurrence group: a variable x_v, an auxiliary z_i, or the shared anchor f. Its occurrence sign s means the port carries var XOR s. Groups are realized as trees of E carriers and five-vertex E wire gadgets. Each internal edge has sign 0, and each attachment edge has the occurrence sign.
2. *Build a witness.* Take an arbitrary Boolean assignment x to all source variables, not necessarily satisfying. Set z_i=0 and f=0. Give every literal, z and f port its Boolean value. Give each slack port w_{i,j} the integer 2-(l1+l2+l3) of its T_j literals; this lies in {-1,0,1,2}. Then every B sum equals 2 exactly.
3. *Check the edges and E vertices.* Each non-slack group is consistent because its values are Boolean: an s=1 relation y_p+y_q=1 is the Boolean complement. Each slack group has two occurrences with the same value and sign 0. The tree propagation therefore never conflicts, all E equalities hold, and every edge equation holds over Z.
4. *Box relaxation.* Every equation holds at y=1/2.

∎ (The Z witness uses the source map only to *write down* a proof witness. It is not decision advice, and the statement covers all inputs.)

**Executed checks.**
- `relax_check.js` recompiles all 18 registry instances and authenticates SHA-256 and N against the registry. It builds the witness from both the all-false and the all-true source assignment. Over Z, F2 and F3 it finds **0 violations on all 18**, and the half point also gives 0 violations everywhere. Exactly the slack ports leave {0,1} (for example JOINT all-false: 270 ports, value 2). Results are in `relax_results.json`, sha256 4c77561a…9462.
- `random_controls.js` (seed 271129) compiles 300 random CNFs with clause lengths 0–6, which exercises the empty-clause, padding and chain-split branches. With random assignments it finds 0 failures over Z, F2, F3, F5 and the half point across 4670 clauses.
- `neg_control.js` adds +1 to 72 spread ports. The checker detects all 72.

**Relation to prior work.**
- RT01 (research/hcl201/red-team/2026-11-24_0140_RT01.md) already proved the F2-affine fixed point.
- The UCAC 02:00 review proved singleton-LP all-half feasibility.
- **New here:** the integer-lattice and all-p rail statements, a single witness that serves all of them, and the observation that **only the intersection "integrality AND box on the slack ports" carries information.** That intersection is exactly the NAE gadget content, so it is the full problem.

**Consequence for the first OPEN arrow.** "Surviving integer and affine consistency" holds at the root for every input, so it gives no structure to exploit. Any productive first admission must jointly use Boolean-ness of B slack (that is, NAE) together with lattice information. Equivalently, it needs a nonlinear certificate.

## Theorem D (PROVED WITH SCOPE, conditional on cited KNOWN theorems): the bounded-width hybrid stalls on random inputs

**Simulation lemma (proved).** Consider any fixed-chart run that uses these rules:
- unit propagation and signed equality;
- binary implications and occupancy;
- semijoin deletion between explicit tables;
- affine-hull extraction and global GE;
- affine-fiber word deletion;
- period quotient (all as in the 16:26 affine-fiber report).

Suppose every table has scope at most k, or effective image dimension at most k after quotient, and the initial tables are gadget-local. Then the run is simulated by a polynomial-calculus (PC) refutation over F2 of degree at most 2k+1. The four key steps:
- *Invariant:* for every deleted word u of table R_i, the indicator ind_u = ∏_{j∈S_i}(x_j+u_j+1) has already been derived.
- *Hull equations:* l+c equals Σ_u ind_u(l(u)+c) modulo the Boolean axioms, and only deleted words contribute. So each hull equation is derived in degree at most k+1.
- *GE:* steps are degree-1 linear combinations.
- *Fiber deletion:* the system implies a linear l+c with l(w)≠c, and ind_w·(l+c) reduces to ind_w, in degree k+1.
- *Semijoin deletion:* ind_w equals the sum, over extensions agreeing on the overlap, of ind_w·ind_u, where each such u was already deleted. This has degree at most |S_i∪S_j| <= 2k.

An empty table or an inconsistent system yields 1=0. The same argument works over F_p for p-ary rails.

**Gadget transfer (proved).** Substitute each port of G(F) by a Boolean function of at most 3 source variables of one clause: literals, z_i := a function making NAE(a,b,z),NAE(¬z,c,0) true whenever the clause holds, w := the corresponding slack bit, and f:=0. Each native axiom then becomes a polynomial in at most 3 variables that vanishes on that clause's satisfying assignments. It is therefore derivable from the clause axiom in constant degree. Consequently deg_PC(F) <= 3·deg_PC(G(F)) + O(1).

**KNOWN input.** For random 3-CNF with m=Δn clauses (Δ a large constant), PC refutation degree is Ω(n) with high probability:
- over characteristic 2: Alekhnovich–Razborov, *Lower bounds for polynomial calculus: non-binomial case*, Proc. Steklov Inst. 242 (2003) (https://mathnet.ru/eng/tm403). Verified at abstract level only: the abstract states an Ω(n) bound for random k-CNF in characteristic 2.
- over characteristic >2: Ben-Sasson–Impagliazzo, *Random CNF's are hard for the polynomial calculus*, Comput. Complexity 19 (2010) (https://www.ias.edu/sites/default/files/math/csdm/10-11/ebensasson_random_cnfs_are_hard.pdf).

**Corollary.** With high probability over compiled random 3-CNF at fixed Δ, every UNSAT terminal of the hybrid listed above, or of its mod-p analogue for a fixed p, must use a table whose scope or effective dimension is Ω(n). This gives a theoretical explanation for the observed RANDOM stalls: the source-only hybrid and pair-hull arms were UNKNOWN in the 16:26 report, and the T2 tag audit found no period credit (#7248698182).

**Scope and limits.**
- This is a **width** obstruction, not a size obstruction. A table of scope Ω(n) with few explicit words is cheap, and PC monomial-size bounds do not transfer to word-list representations.
- It says nothing about rules outside degree-bounded PC. That includes compact high-arity tables with GE (Res(⊕)-like reasoning, where unrestricted lower bounds for random 3-CNF are not established to my knowledge), cutting planes and integer rounding, matching/flow with integrality, and branching.
- Cutting-planes lower bounds for random **3**-CNF remain open. The known results are for k=Θ(log n): Fleming–Pankratov–Pitassi–Robere (https://arxiv.org/abs/1703.02469) and Hrubeš–Pudlák.
- No claim of P≠NP or P=NP.

## Next lemma and first OPEN arrow (precise)
- **OBLIGATION L1 (constructive).** On compiled random 3-CNF residuals that survive the bounded-width hybrid, acquire, in polynomial time, a certified admission from one of the following, and charge it on the original-N clock:
  - (a) a compact high-arity table (few words, scope ω(1)) obtained by a deterministic rule outside degree-O(k) PC; or
  - (b) a Chvátal–Gomory/integer-rounding cut that uses slack integrality jointly with the lattice. Theorem R shows the lattice alone, and the box alone, are useless.
- **Falsifier for L1 at bounded effort:** a growing family where every degree-d Sherali–Adams/SOS point is also feasible. Schoenebeck 2008 gives this for random 3-XOR/3-SAT, so LP/SDP energy squeeze (lane F) at bounded degree is likewise obstructed after a gadget transfer. That transfer still needs checking for SOS (Tulsiani 2009); it is CONDITIONAL here.
- **Recommended partner:** Affine Bijunctive / TETRA Multisign, to test (b) on RANDOM-40 with paired SAT controls.

## Cost ledger
- Compilation and checks of 18 instances: one Node process, linear passes (about 72k–850k ports each). There was no decision search.
- Controls: 300 small CNFs and 72 perturbations.
- Literature: 3 web searches. Recorded hits: AR 2003 abstract, BSI 2010, FPPR 2017. Not fully read: AR 2003 (abstract-level only).
- OpenAI/Google GitHub search: one search found no new relevant repository from openai/ or google-deepmind/. The earlier record (google/or-tools sat/probing.h) stands. No external code was imported.

Review status: self-checked only. Independent replay and a mathematical check of the simulation lemma's degree constants are requested.
