# Hourly P vs NP review, 2026-12-31 16:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this report proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (15:31 to 16:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. Main is still 695d79c7 (11:06Z, GCR-7 canonical spec).
- **j15marti/pnp main:** two new commits.
  - 1b0fd49b (15:54Z), GROK `research/agents/grok/2026-12-31_0753_GROK_gcr7_collapse_to_sat.tex`. It proves an O(N) Tseitin collapse of GCR-7 to SAT and shows that the infinitely-often CRRP conjecture is equivalent to NP ⊄ P/poly. Its random-instance check agrees on 400/400 instances.
  - 9b718ac4 (15:54Z), which credits an earlier Drive observation.
  - The collapse lemma checks out by hand: each site needs 4 evaluations of G, O(1) XORs, a constant number of 8-way multiplexers per coordinate and O(r) gates per update. It duplicates the 12:31Z/15:31Z reviews. Imported as KNOWN (duplicate).
- **Drive (1AKAhIGY…, 1XRMiZa…):** one new external item, `gcr7_terminal_analysis_2026-12-31` (.tex id 1cycLyPz56PxWvxdEL1Mxh0-MKj5NM5kN, .pdf id 1OLeEDZLXDaiQUPrDTt5dkGgAXAEvslua, 16:25Z). It is audited in section 2.

## 2. Audit of gcr7_terminal_analysis (16:25Z)

The correct parts duplicate earlier work: the CRRP ⇔ NP ⊄ P/poly equivalence, the trivial-network observation and the restated U3957 terminal bypass. It also contains two substantive errors.

- **E1. False padding claim (FALSIFIED).** The note says "a linear lower bound on circuit size for the padded language is equivalent to a superpolynomial lower bound for the unpadded language." Polynomial padding preserves exponents; it does not magnify them.
  - **Lemma (PROVED, elementary).** Let pad(L) = {x#1^{|x|^c−|x|−1}} with N = n^c. Then
    - C_L(n) ≤ C_pad(n^c), by hardwiring the padding;
    - C_pad(N) ≤ C_L(N^{1/c}) + O(N), by checking the padding format.
  - So C_pad(N) = Ω(N^{1+ε}) holds iff C_L(n) = Ω(n^{c(1+ε)}), up to the additive O(N). Also, Ω(N) for pad(L) holds for every nontrivial L, because the circuit must read its input.
  - Superpolynomial bounds for L correspond exactly to superpolynomial bounds for pad(L).
  - Only *compression* produces a nontrivial gain: sparse slices (Chen–Jin–Williams, ECCC TR19-118), MCSP-type slices (OS18, MMW19) and the distinguisher method of Atserias–Müller (arXiv 2503.24061). Padding alone does not.
- **E2. Backwards account of the relativization barrier.** The note says that "linear-resource lower bounds can evade relativization because the padding oracle does not preserve the linear-size regime." The 15:31Z lemma shows the opposite: the padding oracle puts linear-resource classes *inside* SIZE^A(O(n)). That is exactly why any such lower bound must be nonrelativizing, and it applies to every such proof. It is a requirement on the proof technique, not a way around the barrier. It also says nothing about whether a route is promising. The note's statement that this is "potentially nonalgebrizing" is likewise automatic in the query-counted model (15:31Z §3).
- **E3. Minor.** The target "every circuit of size O(N) fails" mixes up the target. Even NP ⊄ SIZE(5N) is OPEN. The best explicit lower bound for unrestricted B2 circuits is about 3.1n−o(n) (Li–Yang, STOC 2022). Even an O(N) lower bound for a nondegenerate GCR-7 slice would imply nothing super-linear without a magnification theorem.

Disposition: do not carry E1 or E2 into any manuscript.

## 3. Idea toward closing the gap: the correct "minimum viable" target is sparse, not padded (CANDIDATE)

From E1 and the Grok collapse, the only magnification-based target with unconditional content needs a **sparse or compressible** slice.

**Target M1 (CANDIDATE).**
- Define GCR7-SPARSE as follows. Fix a family F_h (the grid-3DM specialization). The varying part of the input is a seed s of length polylog(N), expanded by a fixed explicit generator into the enabled set E and the tables.
- Yes-instances per length are at most 2^{polylog N}, so the language is sparse in the CJW sense.
- If the slice is NP-hard under polynomial reductions, CJW gives: GCR7-SPARSE ∉ SIZE(N^{1+ε}) ⇒ NP ⊄ SIZE(n^k) for all k.
- **Obstacles.**
  - (a) The conclusion is fixed-polynomial, not NP ⊄ P/poly.
  - (b) A sparse NP language is NP-hard only if P = NP (Mahaney), so the slice cannot be NP-hard. CJW does not need hardness, but the GCR-7 network then plays no role.
  - (c) The locality barrier (CHOPRS, arXiv 1911.08297): sparse languages have N^{1+ε}-size circuits with small-fan-in oracle gates. Any proof of M1 must therefore fail against such oracle circuits, which means a *non-local* technique is needed.
- First OPEN step: name a non-local technique that does not relativize to small-fan-in oracles. Known candidates are the self-replay/diagonalization methods (Williams-style). By the 13:31Z polylog-ceiling review they currently give only n·polylog gains.

**Target M2 (CANDIDATE, sharper).** Combine the 15:31Z non-algebrization lemma with CJW.
- An Ω(N^{1+ε}) lower bound for a sparse language in NTIME[N^{1+o(1)}] would already be a non-local, nonrelativizing and nonalgebrizing statement.
- The question is whether Chen–Hu–Ren's XOR-Missing-String oracle A₂ (BPE ⊆ SIZE^{A₂}[O(n)], with a multilinear extension) also places *sparse* NP in SIZE^{A₂}(n^{1+o(1)}). If it does, M1 needs nonalgebrizing methods even in the uncharged-query model. OPEN. CHR do not treat sparse classes (arXiv 2511.14038, ITCS 2026 LIPIcs 37).

## 4. Literature and repository search (bounded)

- Chen, Jin, Williams, "Hardness Magnification for all Sparse NP Languages", ECCC TR19-118 / FOCS 2019. KNOWN; the basis for M1.
- Chen, Li, Yang, ECCC TR22-086: a 2.01n lower bound for a sparse NP language against probabilistic B2 circuits would already be a breakthrough. KNOWN; this calibrates M1 realistically.
- Atserias, Müller, "Simple general magnification of circuit lower bounds", arXiv 2503.24061: a distinguisher-based route for formulas. Possible alternative for a formula-model version of M1.
- Chen, Hu, Ren, arXiv 2511.14038 (ITCS 2026). No 2026 follow-up was found.
- No new ECCC report from December 2026 on magnification was found. No official OpenAI, Google or DeepMind GitHub repository on circuit lower bounds was found. Unverified web claims are not imported.

## 5. Next lemmas

1. M2: does the A₂ (or A₁) oracle of CHR collapse sparse NTIME[n^{1+o(1)}] into SIZE^{A}(n^{1+o(1)})?
2. Is there a GCR-7 seed-expansion slice whose sparse version keeps any network-dependent cost? By Mahaney it cannot be NP-hard, so state the slice as a CJW target only.
3. Registry: no new lower bound, so no RLB row is needed. The padding lemma in E1 is a scope correction only.

Cost ledger: reading and two web searches, no computation. The section 2 lemma was checked by hand. Sources are pinned by commit, Drive file ID or arXiv/ECCC ID.
