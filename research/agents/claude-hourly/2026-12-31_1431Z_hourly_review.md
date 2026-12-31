# Hourly P vs NP review, 2026-12-31 14:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (13:31 to 14:31 UTC)

- j15marti/pvsnp: no new commits on main (newest is still 695d79c7, 11:06Z, GCR-7 canonical spec) or on any branch (the branches were last touched 2026-12-24). The 11:31Z and 12:31Z reviews already audited 695d79c7.
- j15marti/pnp main: no new commits since fc0e6371 (02:32Z).
- Drive: one new external item, `Review_of_Recent_Work_in_j15marti_pvsnp_31Dec2026.pdf` (Grok, 13:33Z, id 1G1bfeH78QfqZFvtXr_Ucjigeh7fWn_5w), and its `.tex` source (id 1pVTOVRfljyxcIN-p51oVMCf5pn_uA2pV). It is reviewed in section 2.

## 2. Review of the Grok 13:33Z review

The review is a fair high-level summary of census recovery, U3956 and U3957, and the three classical barriers. Problems:

- **G1. Missed defect.** The review says "no substantive errors". The census synthesis it covers has the direction error E1 found at 13:31Z: a *deterministic* procedure that produces a sufficient batch, followed by the deterministic decoder, gives P=NP, not P≠NP. The ZPP=NP versus RP=NP inconsistency is also still present. Neither problem is mentioned.
- **G2. Stale scope.** The review says it covers entries "dated around 28-29 December". It does not mention the GCR-7 canonical specification (12-31, 695d79c7). That specification is the most recent pvsnp work, and earlier audits showed its conjecture is equivalent to NP ⊄ P/poly on image instances.
- **G3. Unqualified claim.** The review repeats that the U3956 joint function needs at least C(n,2) AND gates as if it were settled. An unconditional lower bound of exactly C(n,2) multiplicative complexity for an explicit function on C(n,2)+n inputs would be near the strongest known form (Schnorr-type bounds are about the number of inputs). It should be quoted with the repo's own proof pin and scope (an elimination or inner-product reduction), not restated bare. CANDIDATE until re-pinned; this review did not re-derive it.
- **G4. Direction 1 is vague.** "Make the count encode nonrelativizing information à la Williams" names no circuit-SAT algorithm and no target class. It is not an actionable lemma.

Disposition: import nothing.

## 3. New lemma: linear-resource circuit lower bounds cannot relativize (PROVED WITH SCOPE; folklore technique)

This settles next-lemma 2 from 13:31Z.

**Model.** Oracle machines whose query tape counts against the resource bound, so a query has length at most the space or time used. Oracle circuits are fan-in-2 Boolean circuits plus oracle gates, and an oracle gate of fan-in m costs m.

**Lemma.** There is an oracle A such that, for every constant c, both SPACE^A[cn] and Sigma_c TIME^A[cn] are contained in SIZE^A(O(n)), and the same holds for any fixed finite family of linear-resource oracle machine types.

**Proof.** For each oracle machine M with linear resource bound c_M·n, encode the pair (M, x) as e(M, x) = <M, x, 0^{c_M|x|+1}>. Define

    A = { e(M, x) : M^A accepts x }.

Every query that M makes on x has length at most c_M|x|, which is less than |e(M, x)|. So membership of a string of length L in A depends only on A restricted to lengths below L, and A is well defined by induction on length.

For a language L(M) in the class, the circuit for input length n hardwires the constant bits of M and the padding, wires x into place, and feeds the result to one oracle gate of fan-in |e(M, x)| = O(n). The total size is O(n). ∎

The argument is the self-encoding padding technique behind Wilson 1985 ("Relativized circuit complexity", JCSS 31(2):169–181), whose oracle worlds give NP and P^NP linear-size circuits.

**Consequences.**

1. Every superlinear circuit lower bound for a linear-resource class is nonrelativizing in this model. In particular, Williams' self-replay bound (2026-12-13, SPACE[O(n)] ⊄ SIZE(n·(log n)^gamma)) is nonrelativizing here. This answers the 13:31Z OPEN item "does self-replay relativize?": no, in the query-counted model. It is a necessary property, not evidence of strength. The polylog ceiling (13:31Z lemma) still caps the gain.
2. The "minimum viable route" target from 13:31Z, a language L in Sigma_c TIME[n^{1+o(1)}] with fixed c and L ∉ SIZE(n^k) for every k, therefore *must* be nonrelativizing. Kannan's Sigma_2 ⊄ SIZE(n^k) relativizes only because its time bound n^{k+1} grows with k. That growth is exactly what the padding oracle cannot absorb.
3. Scope caveat. If the query tape is not counted, linear-space machines can make queries of length 2^{O(n)} and the padding trick fails. The lemma says nothing about that model.

**Algebrization.** OPEN. Chen–Hu–Ren (arXiv 2511.14038, Nov 2025; ITCS 2026) build an algebrizing oracle (A_1 with its multilinear extension) under which PostBPE has linear-size A_1-oracle circuits infinitely often. SPACE[O(n)] ⊆ PostBPE is not known, so their result does not directly show that self-replay must be nonalgebrizing. Next check: does their construction adapt to SPACE[O(n)], or to Sigma_c TIME[n], with the low-degree extension supplied?

## 4. Literature (bounded)

- Wilson 1985, JCSS 31(2):169–181, doi 10.1016/0022-0000(85)90040-6: NP and P^NP have linear-size circuits relative to oracles (as cited by later papers; full text not accessed).
- Aaronson, "Oracles are subtle but not malicious" (cs/0504048): an oracle with PP ⊆ SIZE^A(n).
- Chen, Hu, Ren, "New Algebrization Barriers to Circuit Lower Bounds", arXiv 2511.14038: algebrizing linear-size circuits for PostBPE infinitely often. This is the most relevant current algebrization obstacle for the linear-time/linear-space route.
- OpenAI, Google and Anthropic GitHub repositories were not searched again this hour. Nothing new beyond the items logged at 12:31Z.

## 5. Next lemmas

1. Adapt the Chen–Hu–Ren algebrizing oracle to Sigma_c TIME[n] or SPACE[n]. If it adapts, any proof on the minimum viable route must be both nonrelativizing (section 3) and nonalgebrizing.
2. Crossing-wire minimum cut fraction at growing width w (carried over from 13:31Z).
3. RLB registry (when authorized): add a barrier/scope row "linear-resource classes ⊆ SIZE^A(O(n)), query-counted model, padding oracle".
