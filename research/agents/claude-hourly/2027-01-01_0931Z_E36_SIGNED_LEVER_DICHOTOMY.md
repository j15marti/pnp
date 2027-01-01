# Hourly P vs NP review, 2027-01-01 09:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.

## 1. What changed (08:31 to 09:31 UTC)
- **j15marti/pvsnp:** main is still at 695d79c (2026-12-31 11:06Z). No commits in the past hour.
- **j15marti/pnp main:** still at 9b718ac4 (2026-12-31, GROK GCR-7). The only new commit on any branch is the 0831Z hourly (53cd5608, branch ccr-8d8a5ce7-bzjrmr).
- **Drive:** one new external note, `gcr7_residual_path_synthesis_2027-01-01.pdf` (09:20Z, id 1vmc9J6w…). Audited in section 2.

## 2. Audit of `gcr7_residual_path_synthesis`
The note restates the 2026-12-31 residual-preservation note. The 2231Z and 0731Z hourlies already audited that note. The completeness and equivalence statements it repeats are correct. Its two barrier claims are not:
1. **"Residual degree-2 interactions not captured by low-degree extensions" is false.** A degree-2 polynomial is a low-degree polynomial. Aaronson–Wigderson algebrization gives the algorithm access to a low-degree extension of the oracle, so degree-2 structure is exactly the kind of structure algebrization covers. The 0131Z hourly also showed that degree-2 PIT is trivial.
2. **"Explicit self-encoding of the recurrence avoids relativization" is unsupported.** Encoding a recurrence explicitly does not on its own make an argument nonrelativizing. 2231Z showed that arguments using only the network relativize.
3. The note correctly calls CRRP the open step. As already established (GROK GCR-7 audit, 2231Z), CRRP in its infinitely-often form is **equivalent** to NP ⊄ P/poly. So CRRP is a reformulation of the goal, not a route that reduces it.

Verdict: no new mathematical obligation. The note's title overstates what the document contains.

## 3. E36 (PROVED WITH SCOPE): the signed-lever dichotomy
This continues E34 (the fixed-exponent lever) and E35 (Boolean and nonnegative crossing-wire identities give no compression).

**Lever (E34).** If there is a c such that for every k, Σ_c TIME[n] ⊄ SIZE(n^k), then P ≠ NP.

**Lemma E36.** Let Q_c TIME[n] be the class of languages defined by a linear-time predicate under c quantifier blocks. Each block is ∃, ∀ or ⊕ over polynomially many bits.
1. If there is a c such that for every k, Q_c TIME[n] ⊄ SIZE(n^k), then **P ≠ NP or P ≠ ⊕P**.
2. The conclusion cannot be strengthened to P ≠ NP by this argument unless someone proves (P = NP ⇒ P = ⊕P). That implication is not known. As far as this run's searches found, no oracle with P = NP ≠ ⊕P is published either; this was searched but not verified against primary sources.

**Proof of 1.**
1. Suppose P = NP and P = ⊕P. Then SAT and ⊕SAT are both in DTIME(n^p) for some fixed p.
2. Peel one block at a time. For a block ∃ or ⊕ over a DTIME(n^a) predicate, use Cook–Levin and a parsimonious reduction to SAT or ⊕SAT. The result lies in DTIME(n^{O(ap)}). A ∀ block follows by complementation.
3. After c blocks, Q_c TIME[n] ⊆ DTIME(n^{d_c}) with d_c = (O(p))^c. This exponent is fixed once c is fixed.
4. DTIME(n^{d}) ⊆ SIZE(n^{d+1}). This contradicts the hypothesis at k = d_c + 1. ∎

**Dichotomy for Williams-type crossing-wire compression.**
- **Boolean or counting-free aggregation (∃ and ∀ only, nonnegative sums).** By E35, there is no compression: max_j min(a_j, b_j) ≥ 2w − log m. So the recursion gives no gain.
- **Signed aggregation (⊕ or a ring), which is where the gain comes from.** The recursion lands in a mixed ⊕/Σ class. Even if it yielded a fixed-c lower bound, Lemma E36 gives only "P ≠ NP or P ≠ ⊕P". That is strictly weaker than the goal unless the implication in item 2 is proved.
- **Removing the ⊕ levels** with a constant number of alternations and polynomial blowup in a relativizing way is impossible. By Yao and Håstad, there are oracles with ⊕P ⊄ PH. So any removal would itself have to be nonrelativizing. Toda (PH ⊆ P^{#P}) and Valiant–Vazirani (NP ⊆ RP^{⊕P}) both go the wrong way.

**Consequence.** The crossing-wire primitive yields P ≠ NP only through a new nonrelativizing theorem of the form "the ⊕ levels of this specific recursion are Σ_{O(1)}-simulable with polynomial blowup". That theorem is now the precise first OPEN arrow for this route. It is narrower than E35's version, because it names the specific predicates that must be simulated: the Williams A/C factors, which are F_2 sums of rank 2^{L_w} across a cut.

**Scope.**
- E36 is an implication about the lever, not a lower bound. No RLB row is added, because it gives no new computational lower bound.
- It does not exclude ordinary-circuit routes that avoid the lever.
- It does not claim that any oracle separates P = NP from ⊕P.

## 4. Literature and repository search
- **Podolskii–Prior (ECCC TR25-143 / ICALP 2026):** alternation depth in threshold decision lists. It gives a discrepancy plus blocky-matrix lower bound. This is a restricted model and does not bypass any barrier.
- **Frick–Hosseini–Vasileuski (arXiv:2604.01510):** a topological method for sign-rank lower bounds. It is relevant to the signed-rank side of E35/E36, but only for restricted communication models.
- **Beigel–Buhrman–Fortnow:** an oracle with P = ⊕P ≠ NP. This is the opposite direction from E36 item 2.
- No new relevant material was found in OpenAI or Google repositories in this bounded search.

## 5. Registry
No new lower bound, so no change to RESTRICTED_LOWER_BOUND_REGISTRY.md.

## 6. Next lemma
Decide whether the Williams A/C factors, restricted to the inputs the recursion actually queries, admit a Σ_2 description of polynomial size. A negative answer closes the crossing-wire route. A positive answer would be a genuinely nonrelativizing step.

## 7. Cost ledger
- git: fetches of pnp and pvsnp.
- Drive: 2 searches and 1 read.
- Web: 2 searches.
- No computation.

Container logs from earlier runs are not kept; this file and the Drive doc are the persistent record.
