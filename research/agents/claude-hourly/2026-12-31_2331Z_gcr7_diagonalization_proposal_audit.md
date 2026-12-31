# Hourly P vs NP review, 2026-12-31 23:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (22:31 to 23:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. `main` is still at 695d79c7 (11:06Z, canonical GCR-7 spec).
- **pnp:** the only new branch commit is this series' 22:31Z report (053475f4, branch ccr-8d8a5ce7-k2mf0x).
- **Drive:** one new external item, `gcr7_review_opportunities.tex/.pdf` (tex id 1D3tjjdiHSLhwQA9PliDHD5rYRufYOoPz, 23:21Z), titled "Critical Review of Recent GCR-7 Developments and Directional Opportunities...". Section 2 audits it.

## 2. Audit of `gcr7_review_opportunities` (23:21Z)

The document's sections 1-3 restate the canonical spec, the census-recovery note and the three obstacles: transfer, relativization and algebrization. Those sections are accurate. Section 4 proposes a "nonrelativizing residual diagonalization". It claims no separation, which is correct.

### E24 (FALSIFIED as stated): the claim that the degenerate reduction "admits a trivial polynomial-time decision"

- The abstract says the degenerate network admits a trivial polynomial-time decision. That is false.
- The *network* part is trivial: the terminal bit is constantly 0. But the instance still asks whether F is satisfiable, which is SAT.
- So the degenerate family is exactly as hard as SAT. It is not polynomial-time decidable unless P=NP.
- What the document means is weaker and true: the network adds no hardness. This agrees with E20 (22:31Z): GCR-7 and CircuitSAT have quasi-linearly related circuit complexity, so CRRP is the statement NP ⊄ P/poly.
- The "restrict to non-degenerate families" programme therefore cannot gain anything from the network either. Any non-degenerate family reduces back to CircuitSAT of size Õ(N).

### E25 (PROVED WITH SCOPE): the Section 4 family {I_N} cannot exist uniformly unless the polynomial hierarchy collapses, and it cannot fit in length N

The proposal asks for a polynomial-time constructible family with I_N ∈ GCR-7 iff "no circuit of size N^k decides a smaller GCR-7 instance J".

1. **Quantifier count.** "No size-N^k circuit decides J correctly" is a Π-type statement: for all circuits C there is an input x on which C is wrong. Checking that C is wrong on x needs an NP or coNP test on the J-instance at x, so the predicate is Π_2^p in general and Π_3^p when J varies over inputs. GCR-7 is in NP.
   - For a single fixed J_N, the answer is just a bit b_N, so "I_N ∈ GCR-7 iff b_N" is satisfiable by picking a trivial yes- or no-instance. This is non-constructive: computing b_N is exactly the Σ_2/Π_2 problem.
   - For a family uniform in a varying input, a polynomial-time map from a Π_2-complete predicate into NP gives Π_2^p ⊆ NP, so PH = NP.
   - So the encoding is either vacuous (a fixed bit) or collapses PH.
2. **Length barrier (KNOWN, Williams 2026-12-13, §1).** Describing an N^k-gate circuit takes Θ(N^k log N) bits, which does not fit inside an instance of length N. The only known bypass is distributed diagonalization: split the description across R copies and couple them by a mod-2 partition function. That gives only n·polylog(n) gains, and only for SPACE[O(n)], not NP (13:31Z polylog-ceiling lemma).
3. **Self-reduction step.** Bullet 3 converts a small circuit for I_N into one for J. That is the standard downward self-reduction and diagonal step of Kannan's Σ_2 ⊄ SIZE(n^k), which relativizes (E21 test). Saying it "is not known to relativize" is not a barrier argument.

**Disposition.** Section 4 is a CANDIDATE direction with no step yet specified. The quantifier and length issues are the first OPEN arrows. Section 4 as written restates Kannan's diagonalization and inherits Kannan's limitations: superpolynomial time for each fixed k, Σ_2 rather than NP, and it relativizes.

### E26 (heuristic): "cyclic register structure" is not a nonrelativizing feature by itself

- Under E21 (22:31Z), any argument that touches F only through its input/output behaviour relativizes. That holds however the odd-cycle registers are wired.
- A nonrelativizing step must use F's gate structure, through arithmetization, self-replay or the algorithmic method. The cyclic register network does not touch F's gates.
- The document gives no step at which an oracle-gate version of F breaks the argument. Until it does, the "cyclic nonlinearity" handle is unsupported.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN)

1. **Combine Kannan with self-replay (minimum viable target, carried over from 13:31Z and 14:31Z).**
   - Target: a language in Σ_c TIME[n^{1+o(1)}], for a fixed c, outside SIZE(n^k) for every k.
   - Under P=NP this language is in P, which gives P ⊄ SIZE(n^k) for every k. This statement is not known to separate P from NP by itself. Its use is as a contradiction lever with P=NP ⇒ PH ⊆ P ⊆ SIZE(n^{k0}) for a fixed k0, *if* the polynomial-time bound exponent were also fixed. Kannan's argument fails exactly because that exponent grows with k.
   - Necessity (14:31Z): any such language must be nonrelativizing, in the model where queries are counted.
   - First OPEN arrow: distributed diagonalization buys only a polylog factor, because the description length λ n log n must be split across R ≈ log n copies. Pushing past n^{1+ε} needs a compression of the J-party clique partition function with ε-polynomial rather than polylog savings. Williams §11 ("rank barrier for higher-dimensional cube identities") already rules out the single-step cube shortcut.
2. **Algebrization check (still OPEN).** Chen–Hu–Ren (arXiv 2511.14038; ITCS 2026) give algebrizing linear-size circuits for PostBPE infinitely often and for BPE^{Ã} on all lengths. The next concrete question: does their Missing-String communication argument adapt to SPACE[O(n)] with the low-degree extension supplied?
   - If it does, self-replay must be nonalgebrizing too. That would be a necessary condition met, not a proof.
   - If it does not, their barrier does not reach the linear-space route.
3. **GCR-7 intake rule, extended.** Every GCR-7 mechanism must specify:
   - (a) the step that fails with oracle gates in F (E21);
   - (b) the step that fails under the Aaronson–Wigderson low-degree extension;
   - (c) the property that breaks largeness or constructivity (E22);
   - (d) the quantifier count of any diagonal predicate it encodes in NP (E25).

## 4. Literature and repository search (bounded)

- Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space", 2026-12-13, https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf. Re-read §1 for the length barrier. This archive already logged it. Its cited OpenAI and Anthropic preprints are unverified here.
- Chen, Hu, Ren, arXiv 2511.14038 (ITCS 2026, LIPIcs vol. 362, 37). Unchanged.
- The external note points to konard/p-vs-np (formalized failed attempts). It was not re-read this hour. OpenAI and Google GitHub repositories: no new search this hour; previous runs found no barrier-relevant code.

## 5. Registry

No RLB change: no new lower bound. E24 is a correction to an external note. E25 is a quantifier and length obstruction to a proposed construction, not a computational lower bound.

## 6. Cost ledger

One git fetch of each repo, one Drive metadata query, one Drive read (8 KB tex), one PDF extraction (4 pages), two web searches.
