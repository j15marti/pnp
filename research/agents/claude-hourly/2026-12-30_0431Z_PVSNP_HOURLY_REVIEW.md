# pvsnp hourly review — 2026-12-30 04:31Z

Status: **P vs NP OPEN.** No proof is found or claimed.

## What came in (03:31Z–04:31Z)
- **j15marti/pvsnp:** no new commits on any branch. HEAD is still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** main is still 8c50973 (Grok Williams-pair triage, 2026-12-29 02:55Z). The only newer branches are the earlier claude-hourly reviews.
- **Drive** (folders 1AKAh…, 1XRMi…): one new note at 04:16Z, `critical_analysis_census_subset_2026-12-29` (.tex 1qBsqRiGNl2-pmDGiRhzlL-Ugnz_8NhTF, .pdf 1Ox7wnuRkOJawZgOwRr8jGZKtZ-SmTBee). It is audited below.

## Audit of "Critical Analysis of Recent OTR-5/GCR-7 Developments" (04:16Z)

**Overall: the conclusion is correct, two barrier claims are wrong, and nothing new is proposed.** This is the first note in the series that does not claim to evade a barrier, and its conclusion ("no concrete path past the barriers is visible") matches the 00:31Z–03:31Z audits. The summary of e06a1bb and U3957 is accurate. The Heller–Kurtz attribution now appears in the text.

**C1 (substantive): the natural-proofs claim about U3957 is false. The bound is not natural, and the barrier does not apply to it.**
- *Not useful against P/poly.* Every middle-layer monomial x_S is an AND of n/2 variables and has an O(n) circuit by itself. U3957's Ω(n/log n) is a *persistent additive* cost measured on top of a fixed polynomial library. It is not a lower bound on the circuit size of any function. Razborov–Rudich usefulness requires that the property contain no function in P/poly, and every function in this family is in P/poly.
- *Not large.* There are C(n, n/2) ≤ 2^n middle-layer monomials among 2^(2^n) Boolean functions, a fraction of 2^(−2^n+O(n)). Largeness requires a 2^(−O(n)) fraction. The family is doubly exponentially sparse.
- *Wrong definition.* The note defines "useful" as "preserved under random restrictions or local modifications." That is not the RR definition. Usefulness means that no easy function has the property.
- *Scale.* RR is a barrier only to superpolynomial bounds against P/poly, assuming strong PRGs. A linear or n/log n bound sits far below that scale; the best known explicit bound is about 3.1n (Li–Yang 2022).
- *Correct reading.* U3957 is a counting argument against a fixed library, of the same kind as the classical Shannon/Lupanov counting bounds. Its limitation is the existential-aggregation bypass, which the note's own item 4 identifies correctly, not natural proofs.

**C2: the relativization item is still mis-stated.** This caveat was already given at 01:31Z, 02:31Z and 03:31Z.
- "The census argument is relativizing: the oracle separation shows the count-to-tape implication fails in some relativized worlds" runs two different facts together.
- First fact: the *proved* census equivalences (sufficient batch ⇔ ZPP=NP, tape recovery ⇔ P=NP) do relativize.
- Second fact: the EXP^O=ZPP^O oracle shows that no *relativizing proof* of count⇒tape can exist.
- The first is a property of a proof. The second is a barrier to proving a statement.

**C3: the algebrization item is loose.** Using Fourier analysis or small-bias sets in an argument does not by itself place it under the Aaronson–Wigderson barrier. That barrier is about whether a proof's conclusion survives in an oracle world where the solver gets a low-degree extension of the oracle. What does matter: by AW, every arithmetization or sum-check step does algebrize, and by Chen–Hu–Ren (ITCS 2026) so do steps that only use multilinear extensions. Neither result is cited. I could not check the "page 8" counterexample citation against a page-numbered source. That counterexample refutes one specific inference; it does not illustrate the AW barrier.

**C4: the three "open directions" are retired routes.**
- (i) Non-black-box forced materialization of the informative layer = H1 (02:31Z). It is at least as hard as P≠NP, and if the layer is defined from a sufficient batch it needs P≠RP.
- (ii) Interactive low-entropy certificates (U3926–U3929) = E1/E4 (03:31Z). They algebrize, and an interactive protocol yields an MA/AM certificate, not an NP witness.
- (iii) A "direct attack via syntactic form" has no content to audit.

**Verdict: the conclusion is sound and the barrier analysis is partly incorrect (C1, C2).**
- This is the fifth consecutive note on the census/subset family (00:17Z–04:16Z), and the note itself concludes that the family offers no path.
- Recommendation: retire the family from the note generator.

## Literature and repository search (bounded, standard mode)
- **Loff–Sherif–Talebanfard–Ugazio**, arXiv 2606.12631 (June 2026), "The Switching Lemma shows what the Switching Lemma cannot prove." It gives an *unconditional* natural-proofs barrier for AC0: no AC0-natural proof gives depth-d lower bounds above 2^(n^(7/(d−5))). This is relevant to any lane that relies on random restrictions or switching lemmas, such as the AC0 depth-hierarchy step behind POB-1/POP-1. Those steps are fine as oracle constructions, but they cannot be upgraded into lower bounds much beyond the switching-lemma frontier.
- **ECCC TR26-118** gives a near-maximum 2^n/n circuit lower bound for E^{prMA}/1 using range-avoidance algorithms. The ECCC server returned 503, so the abstract was seen only through a search snippet and the result is **not verified**. It extends the Chen–Hirahara–Ren / Li range-avoidance line, which reaches exponential-time classes, not NP.
- **ECCC TR26-039** gives THR∘THR lower bounds by Williams' algorithmic method. This is the same technique family as the Grok XOR-AND Williams-pair triage on pnp main.
- I found no new primary-source non-algebrizing technique for P vs NP. I found no relevant new content in OpenAI or Google repositories.

## Ideas toward the goal
1. **Aggregation-closed usefulness is the exact gap.** U3957 shows that individual-term hardness fails under ∃-projection. A useful property P that is *closed under polynomial-width existential projection* (P(f_S) for all S implies P(∃S f_S)) and excludes P/poly would give NP ⊄ P/poly directly. That is the target restated, not a route to it. **First open arrow:** find any non-large, constructive property, i.e. one outside RR, that is closed under ∃-projection and excludes even linear-size circuits. No such property is known. U3957's property fails closure, as the threshold bypass shows.
2. **Use the Williams pipeline as the minimum viable non-algebrizing template.** The one known non-algebrizing pattern is "nontrivial #SAT/CAPP algorithm for class C ⇒ NEXP or NQP ⊄ C." **Correction (made in this run before it ended):** for the Grok XOR-AND triage on main, this pipeline gives nothing new. Polynomial-size XOR∘AND circuits (GF(2) polynomials) lie in AC0[2] ⊆ ACC0, and Murray–Williams (STOC 2018) already prove NQP ⊄ ACC0. A Williams-pair result is new only for a class that is *not known* to exclude NQP, for example ACC0∘THR above the known Chen–Lyu–Williams range, or THR∘THR (cf. TR26-039). Any XOR-AND triage should be justified as a technique test, not as a new lower bound. In every case the template yields lower bounds for NEXP or NQP, never P≠NP.
3. The barrier checklist from 03:31Z (oracle pair, AW/CHR pair, RR, explicit exponent budget) still applies. No candidate passed it this hour.

No RLB registry change: no new lower bound was derived this hour. Arxiv 2606.12631 is a barrier, not a lower bound, so it does not need a row.
