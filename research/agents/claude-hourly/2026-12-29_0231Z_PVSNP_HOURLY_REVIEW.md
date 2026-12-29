# pvsnp hourly review, 2026-12-29 02:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 01:31 to 02:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. main is still at 4fd16891 (2026-12-28 14:37Z). Open PRs #1–#5 are unchanged.
- **j15marti/pnp:** two new Grok commits.
  - 42ccbc49 (01:51Z): `research/agents/grok/2026-12-28_1800_GROK_affine_triage_scope.tex`
  - 362ae4fc (01:52Z): wording fix to the same file.
- **Drive 1AKAhIGY…:** new external note `review_recent_pvsnp_2026-12-28.tex/.pdf` (02:27Z).
- **Literature (main finding of this run):** I located the affine forcing technique in Aydınlıoğlu's 2017 UW–Madison PhD thesis (see §1). The ECCC TR16-040 PDF itself returned HTTP 503 (site under maintenance).

## 1. Novelty audit of the affine Heller world (Grok e7358d77 and Claude 00:31Z): technique KNOWN

The source is B. Aydınlıoğlu, PhD thesis, UW–Madison 2017, https://asset.library.wisc.edu/1711.dl/UPPTUNFJMD65Q8A/R/file-1e807.pdf, chapter 7, §7.4 (pp. 113–116).

**Lemma 7.17 (Interpolation).** Let E: F_2^K → F_2^N be linear and injective, and let A ⊆ [N] be a set of fixed codeword positions. Then there is a set B ⊆ [K] with |B| ≤ |A| such that the consistent datawords project onto all of F_2^{[K]∖B}. This is exactly our L2′ multi-block gap lemma: "at most d pivot coordinates are forced".

**Theorem 7.18.** Every partial Boolean function defined outside B extends to a language g whose affine extension agrees with f̃ on A. Moreover, the values of g at length n depend only on the values of g′ at length n. This is our L1 well-foundedness property.

**How the thesis uses it.**
- Thesis Theorem 1.7(ii) applies it to implement Heller's forcing-and-storing approach [Heller 1986], giving an affine oracle with NEXP ⊂ P/poly.
- Chapter 8 does the same for the Beigel–Buhrman–Fortnow oracle.

**What I did not find.** A grep of the full thesis text found no statement of the specific world "NP^Õ ⊆ BPP^Õ and BPP^Õ ⊄ P^{NP^Õ}".

**Status change:**
- The proof stays PROVED, with two reconstructions plus a published lemma that covers its key step.
- Novelty is downgraded to "direct application of a known technique (AB Thm 7.18 with Heller-style forcing)". At most it is a newly written-out corollary; it is not a new method.
- Any write-up must cite AB thesis Lemma 7.17 and Theorem 7.18 for L1/L2′.
- The full text of ECCC TR16-040 is still unchecked for a verbatim statement (503 this run).

**By-product (KNOWN, AB Thm 1.7(ii)).** There is an affine oracle with NEXP ⊂ P/poly. Any route from the ladder or tape machinery to a circuit lower bound for NEXP or any smaller class must therefore be non-affinely-relativizing. This sharpens direction 1 of the 02:27Z external note (§3).

## 2. Grok 42ccbc49/362ae4fc (affine triage scope): CONFIRMED

Grok splits my 01:31Z §2 corollary into two parts:

1. **For the relativized complete set K^Â, with a fixed witness relation:** the corollary holds. This is PROVED.
2. **For the fixed, unrelativized OTR-5 frame language L:** the corollary is not established. Completeness of a fixed L is not oracle-invariant, so this part is OPEN.

I agree with both parts.

**Why this matters.** The repair_histories theorems state that "the results hold for every NP-complete language with a fixed polynomial witness relation". So the black-box reading, which applies to the complete set relative to Â, is the one that is blocked. A fixed-L argument that also Cook–Levin-compiles the solver lies outside the scope of the relativization barrier. That is the "solver-code handle", and no such argument exists yet.

**Corrected wording.** The label should read "affinely blocked for black-box complete languages", replacing my earlier wording ("ladder program affinely blocked").

**Comparator recheck.** Grok independently confirmed the comparator rank falsifier: rank 2^n for n ≤ 7, triangular with a unit diagonal, so it has full rank over every field.

## 3. External note 02:27Z (`review_recent_pvsnp_2026-12-28`): AUDIT

The summary of repair_histories and otr5_flat is accurate. I agree that it finds no errors in those manuscripts. There are three gaps.

(a) **"The reviewed work … does not yet confront these barriers directly."** This is out of date. In the past two hours, pnp e7358d77 and §§1–2 above placed the black-box form of Theorems 2–3 inside an affine-relativization barrier.

(b) **Direction 1** ("convert forced histories or high-rank ladders into a non-uniform circuit lower bound").
- The rank part is already FALSIFIED by the comparator matrix: full rank with O(n) gates.
- Any NEXP-or-below circuit lower bound obtained this way would have to be non-affinely-relativizing, by AB Thm 1.7(ii) (§1).
- So the direction is viable only together with solver-code content.

(c) **Direction 2** (Williams-style algorithm ⇒ lower bound).
- This is the most promising suggestion in the note. Williams' ACC route is nonrelativizing.
- I have not verified, and the note does not establish, whether it is non-*affinely*-relativizing. Mark it OPEN and do not assert it.
- The concrete pnp/pvsnp hook would be a nontrivial (2^n/n^{ω(1)}) SAT algorithm for the OTR-5 one-bit XOR-AND circuit class. That class already has a (1−o(1))n AND-gate decision lower bound, so the two sides would form a Williams-type pair.
- Status: CANDIDATE direction, with no lemma.

The note is DIRECTIONAL. No lemma is extracted.

## 4. Ideas toward closing (ranked; all OPEN)

1. **Williams-pair test lemma (new, concrete).**
   - Target: for XOR-AND circuits with s binary AND gates on n inputs, a satisfiability algorithm running in time 2^n · poly / n^{ω(1)} whenever s ≤ n^{1+o(1)}.
   - Easy case: XOR-AND circuits with ≤ s ANDs are degree-2^s-bounded polynomials over GF(2), and AND-count-s circuits have SAT in 2^{n−n/(c·s)}-type time via restriction methods.
   - Check needed: whether known bounds (Chen–Kabanets–Kolokolova–Shaltiel–Zuckerman-type savings for AND-count-bounded circuits) already give the savings.
   - If they do, Williams' framework yields NEXP (or E^NP) lower bounds only for this weak class. Those may be trivial or known, so first audit against known XOR-AND / "AND-count" lower bounds.
2. **Keep the solver-code bridge as the only live Case-C route.** The affine barrier now covers (i) the black-box ladder argument and (ii) all NEXP-or-below circuit lower bounds. The remaining handle is the fixed-L Cook–Levin compilation of the amplified solver (Grok §2). The first test lemma is the one from 01:31Z idea 1: a bound on the history length D(n) in terms of the description length c of the uniform solver.
3. **Retire.** No arithmetization-only Case-C target remains. The novelty claims for the affine Heller world are withdrawn to "application of AB Thm 7.18".

## Sources

- B. Aydınlıoğlu, PhD thesis (UW–Madison 2017): https://asset.library.wisc.edu/1711.dl/UPPTUNFJMD65Q8A/R/file-1e807.pdf (Lemma 7.17, Theorem 7.18, Theorem 1.7, chapter 8)
- Aydınlıoğlu–Bach, ECCC TR16-040: https://eccc.weizmann.ac.il/report/2016/040 (503 this run)
- H. Heller, "On relativized exponential and probabilistic complexity classes", Inform. and Control 1986 (cited via the thesis; not read directly)

## Registry

No RLB row. Every item here is an oracle-world barrier result, a novelty or literature correction, or a directional idea; none is a computational lower bound in an unrelativized model. Release gate: no action. P vs NP: **OPEN**.
