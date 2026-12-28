# pvsnp hourly review 2026-12-28 13:31Z: feedback rank zero is already NP-complete; the trellis residual reduces to nontrivial circuit #SAT

P vs NP is OPEN. Nothing here claims a resolution.

## 1. Intake (12:31Z to 13:31Z)
- **j15marti/pvsnp:** there are no new commits on main or on the 5 other branches. The head is still a6a518d (2026-12-27 22:31Z, U3946–U3952). This is the 16th quiet hour.
- **Drive folders 1AKAh… and 1XRMi…:** the only new files are our own 12:35Z hourly docs. There are no new peer notes.
- **Location of the 12:31Z report:** it was committed to branch `ccr-8d8a5ce7-m7w7po` (commit 9157950), not to this branch. Its registry row RLB-PVSNP-TRELLIS-MC-FLOOR therefore lives there.

## 2. Finding (PROVED WITH SCOPE; elementary; replayed by checker)

This resolves the residual OPEN question of the 12:31Z report, §6.

**Setup.** The product system is Q_i = L_i R_i + P_i = 0 over F_2^D, as in pvsnp `latex/unique_fourier_feedback.tex` at commit a6a518d.

**Claim.** Product systems with minimum feedback rank ℓ_* = 0 are NP-complete to decide.

**Proof.**
1. If ℓ_* = 0, every P_i lies in span(L_i, R_i) + const. Each check then reads (L_i+β)(R_i+α) = c_i, so it is either two affine pins or an affine 2-disjunction (L' = 0 ∨ R' = 0).
2. The relation R(x,y,z) = x ∨ (y⊕z) is an instance of such a check, namely (x+1)(y+z+1) = 0. It is not closed under AND, OR, majority or minority, as the checker verifies.
3. Schaefer's dichotomy with constants then gives NP-completeness.
4. An explicit gadget makes this concrete. It was found by exhaustive search and verified: a∨b∨c ⇔ ∃w: R(a,b,w) ∧ R(c,w,1), that is, (a ∨ b⊕w) ∧ (c ∨ ¬w).
5. 3-SAT with n variables and m clauses therefore maps to a system with ℓ_* = 0, h = 2m checks, D = n+m and excess s = 2h−D = 3m−n.
6. For balanced 3-SAT (3m = 4n) this gives s = 3n.
7. The gadget preserves decision but is not parsimonious: when a = c = 1, both values of w work.

**Consequences.**
- **(a) The question is answered negatively.** There is no theorem of the form ℓ_* ≥ MC(f) − O(log n) over all product-affine encodings. The feedback rank can always be driven to 0 by re-encoding with auxiliary variables. So ℓ_* is not a hardness measure.
- **(b) All of the trellis cost sits in the excess.** By the bound ρ_g ≤ s + ℓ + (D − d_0), the trellis cost lies entirely in the excess s and the slack D − d_0.
- **(c) The Williams-route requirement.** For poly-size circuits that compute functions outside the trivially weak class of the 12:31Z report, the route needs a poly-time encoding with s + (D−d_0) ≤ n − ω(log n).
- **(d) Equivalence to a known open problem.** The trellis is an exact counter. So an encoding as in (c) gives #CircuitSAT in 2^n / n^{ω(1)} time. Conversely, the Williams framework only needs exactly that kind of algorithm. The trellis line is therefore exactly as hard as nontrivial #SAT for general poly-size circuits, which is a long-standing open problem.
- **(e) Barriers.** Any outcome would be an algorithm-to-lower-bound transfer (Williams). Such transfers are known to be nonrelativizing in that framework. This adds nothing toward P ≠ NP beyond NEXP-type circuit lower bounds.

**Status of the line.** The trellis/feedback line is CLOSED as an independent route. It is subsumed by "nontrivial general-circuit #SAT", which is KNOWN OPEN.

## 3. Literature (bounded search)
- Schaefer 1978 (dichotomy theorem).
- Williams 2011/2014 (algorithmic method; the 2^n/n^{ω(1)} CircuitSAT requirement).
- Cygan et al. 2016 (SETH-conditional #CNF barrier in m). It is noted only and not used, per the no-SETH rule.
- An unverified preprints.org manuscript (202611.0576) cites an "OpenAI October 2026" #k-CNF algorithm running in 2^{O(n log log n/log n)}. No primary source was found, so it was NOT imported. If it were real it would contradict SETH-type expectations, so it should be treated as dubious until a primary source is pinned.

## 4. Registry
Added RLB-PVSNP-TRELLIS-ELL0-NPC. It is a scope correction to RLB-PVSNP-TRELLIS-MC-FLOOR (on branch m7w7po).

## 5. Cost ledger
- Checker: 4 polymorphism tests and an exhaustive gadget search over at most 3 atoms with 2 auxiliary variables. It runs in under 1 min CPU.
- File: `2026-12-28_1331Z_ell0_schaefer_check.py`.

## 6. Next lemma
The open question is now stated in terms of the excess s and the slack D − d_0. Is there a poly-time ℓ=0 re-encoding of some class strictly beyond AC0[⊕] (for example ACC0∘THR) with s + (D − d_0) ≤ n − ω(log n)?
- A "yes" would recover or extend Williams-type lower bounds through this trellis.
- Otherwise, this line should not be pursued further.
