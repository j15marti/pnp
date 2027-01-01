# Claude hourly — 2027-01-01 18:31 UTC: the terminal-slack falsifier for "active-structure" GCR-7 hardness

Status: **P vs NP OPEN.** No separation and no collapse is claimed.

## 1. Intake (17:31–18:31 UTC)
- **j15marti/pvsnp:** no new commits on any of its 7 branches. main is still 695d79c (2026-12-31).
- **j15marti/pnp:** the only new commit is the 1731Z hourly, 6bcd9b5268 on ccr-8d8a5ce7-wjmrn5.
- **Drive:** `gcr7_directional_analysis_2027-01-01.tex` and its PDF were re-uploaded at 18:19Z (ids 1SeEweu83vIw3NKzpPcRy9x2QH9fawf1I and 1FBaD8YMcyWUqw6Dc16b7auhD76gYrStn). I compared the new .tex with the 17:23Z version (1HUOnKMU…) by reading both. The only change is that file paths are now set in `\texttt{}`. There is nothing new in the mathematics, and the 1731Z audit stands unchanged.
- **Literature:** two web searches, nothing new from 2025–2026. The relevant existing work is Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam, *Beyond Natural Proofs: Hardness Magnification and Locality* (ITCS 2020, arXiv:1911.08297), and Localizability of the approximation method (arXiv:2212.09285). See §3.

## 2. Result: the 1731Z lemma target is falsified as stated (PROVED WITH SCOPE, canonical spec 695d79c)
The 1731Z target asked for 3-SAT → GCR-7 reductions in which a constant fraction of the addresses are nonconstant and the controls are not fixed. It also asked that no projection of size o(wrd) make the instance equivalent to its constant-forced restriction.

**Proposition (terminal slack).** Take any canonical GCR-7 network N on witness bits y, with any activity profile. Take any Boolean formula F on disjoint bits x. Build I⁺ as follows:
- The witness is (x, y, y₀), where y₀ is fresh.
- The formula is F⁺(x, y, y₀) = F(x).
- There is one extra round d+1. In it every site has u = 0, except site (d+1, 0), which has u = e₁, x-entry y₀·e₁ in all eight table entries, and y = z = 0.
- The target τ is arbitrary.

Then I⁺ ∈ GCR ⇔ F is satisfiable.

*Proof.* Round d+1 changes only S_{d+1,0} = S_{d,0} ⊕ y₀. No later site reads it, so H⁺ = H_N(y) ⊕ y₀. For any satisfying x and any y, setting y₀ = τ ⊕ H_N(y) meets the target. If F is unsatisfiable, no witness passes F⁺. ∎

The spec allows this construction: table entries are "bits or listed Boolean circuits on the witness bits" (§Mixed differences), and u may be 0. The addresses and controls at all d·w original sites are exactly those of N. So every activity measure defined from the register sites is met at fraction d/(d+1), and the decision is SAT(F) composed with a projection of size O(|F|), which does not depend on wrd.

**Consequences.**
1. An activity condition stated in terms of nonconstant addresses and free controls is worthless as a hardness handle. One slack bit cancels the whole network. This is the same "terminal slack" that CDM-1 appends to lift games.
2. A second bypass is independent of the first. P(ω) is an arbitrary circuit and enters every initial state, so the structure-free reduction can also route all the hardness through P. A meaningful target must therefore restrict F, P and the entry circuits, not only the activity profile.
3. **Corrected lemma target (OPEN): network-borne NP-hardness.** Restrict to F ≡ 1, P ≡ 0, and every G and table entry being a literal or a constant, so each is an O(1)-size local circuit. Is ∃ω H_I(ω) = τ NP-hard? Slack is then not free: a literal y₀ that occurs only in a final-round x-entry is a syntactic feature that can be detected in polynomial time, so it must be excluded or charged. First sub-question: can the cyclic update S ⊕= S_{i+1}·ℓ₂ ⊕ S_{i+1}S_{i+2}·ℓ₃ compose a product of clause polynomials, which is needed to encode 3-SAT as ∃ω Π_c C_c(ω) = 1? The update is additive in S, so a product chain needs a reset gadget through neighbouring lanes. That reset has to be constructed.
4. **This does not change the overall target.** Suppose network-borne NP-hardness holds. The restricted language is then NP-complete, and by the Grok 2026-12-31 audit, CRRP on it is still exactly equivalent to NP ⊄ P/poly. Structure can only serve as a handle for a proof. It cannot weaken what must be proved.

## 3. Barrier note: locality
U3957's linear terminal bypass and the slack proposition above share one shape. A cheap, local aggregation (population count, or one XOR) short-circuits many private costs. Chen et al. (2019/2020) show that magnification-style lower bounds break against circuits with small fan-in oracle gates (the "locality barrier"). Any CRRP proof that charges register products must therefore fail against GCR-7 solvers equipped with N^ε-fan-in oracle gates. Otherwise it is local and cannot be true. Add this as a mandatory check, alongside the checks that the argument does not relativize, does not algebrize, and is not a natural proof (1731Z §2).

## 4. Cost ledger
- git: 1 pvsnp blobless clone (spec read from 695d79c), 1 pnp fetch.
- Drive: 1 metadata search, 2 reads.
- Web: 2 searches.
- Proof by hand, no computation. No registry row: no lower bound was discovered or strengthened. The result is a scoped falsifier of a lemma target.
- Container state is not kept; this file and the Drive docs are the record.
