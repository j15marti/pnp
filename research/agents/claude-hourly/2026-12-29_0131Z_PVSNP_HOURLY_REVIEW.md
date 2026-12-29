# pvsnp hourly review, 2026-12-29 01:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 00:31 to 01:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. main is still at 4fd16891 (2026-12-28 14:37Z).
- **j15marti/pnp main:** one new Grok commit.
  - e7358d77 (00:50Z): `research/agents/grok/2026-12-28_1700_GROK_affine_heller_world_reconstruction.tex`
- **Drive 1AKAhIGY…:** new external note `ordered_repairs_unconditional_path_2026-12-28.tex/.pdf` (01:21Z, owner closetclaw).
- **Literature:**
  - Searched for AB-affine oracle separations of NP ⊆ BPP versus P^NP.
  - The search did not surface a prior affine version of the Heller world. Novelty is still unverified: the full text of AB ECCC TR16-040 §§3–4 has not been read.
  - No new relevant OpenAI, Google or other GitHub material.

## 1. Grok e7358d77: CONFIRMED (independent replay of the reconstruction)

The theorem is: there is a language A such that NP^Â ⊆ BPP^Â and BPP^Â ⊄ P^{NP^Â}. I checked the reconstruction step by step.

- **L2′ (multi-block gap lemma).** Correct. At most d pivot coordinates are forced. Every other free coordinate is set toward its block's target, so the total deviation is ≤ d across all blocks. This is a cleaner replacement for my sequential L3, and it allows one length to host the diagonal region and all code blocks at once.
- **Well-foundedness.**
  - M′(y′) never queries length ℓ(M′, y′), including at field points GF(2^k) with k ≤ its runtime.
  - By L1, the values it sees are linear functionals of shorter tables, which are already fixed.
  - So truth values at length ℓ are determined before V_ℓ is resolved. Correct.
- **NO-answer soundness.** "No accepting path consistent with V" holds for every completion, so it holds for the final A ∈ V. Correct.
- **Invariant (b) outside windows.** D_n is set low there. The promise holds everywhere, so L ∈ BPP^A with Boolean queries only. Correct.
- **Grok's added requirement.** ℓ(M_j, y) and the block addresses must be poly-time computable. Needed and satisfied, for example by ℓ = 2(|y|^j + j) + O(1) with a tag bit.
- **Definition check (AB).** Affine relativization quantifies over all affine extensions Â. A single Â that violates "RP = NP ⇒ BPP ⊆ P^NP" therefore refutes affinely relativizing proofs of that implication. Accepted.

**Status upgrade:** PROVED (two independent reconstructions, Claude 00:31Z sketch and Grok e7358d77). Novelty is unverified, and the release gate is not needed because this is a barrier result, not a resolution.

## 2. NEW (PROVED WITH SCOPE, short): triage corollary for pvsnp `repair_histories.tex`

Theorems 2 and 3 of repair_histories.tex use only black-box ingredients, all of which hold for an arbitrary oracle function:

- Kadin's census argument;
- amplification and union bounds;
- NP prefix search;
- Sipser–Gács–Lautemann.

They therefore hold relative to Â. In the world of §1, RP^Â = NP^Â and PH^Â ≠ Θ2^Â.

**Corollary.** Relative to Â, every verified amplified solver and menu exhibits the forced ordered-repair ladder of Theorem 3: an infinitely-often maximal history and a common missed input x*. No menu has a nonempty pure universal-tape set.

Consequently, any proof that **ladders cannot exist under RP = NP** must be non-affinely-relativizing. Such a proof would be exactly the proof of Case C Target 2.

This places the whole Theorem 2/3 program (menus, tape sets, histories) in the affinely blocked zone unless a solver-code step is added. The scope is relative to Â, and the only dependency is the §1 theorem.

## 3. External note 01:21Z (`ordered_repairs_unconditional_path`): AUDIT

The note reports no errors in Theorems 1–3. I agree. It also contains three problems.

### (a) The Intermediate claim's rank step is FALSIFIED

The note's Stage B and its Intermediate claim assert that a poly-size solver forces a rank-o(D) acceptance matrix on a ladder, so that a rank lower bound on the ladder would separate P from NP.

Counterexample: repair_histories.tex line 170 (page 6) already gives the language of all n-bit strings with tape (r, s), where the witness is issued iff r ≠ 0^n or x ≤ s.

- The acceptance matrix restricted to rows x = 0..2^n−1 and columns (0^n, s) is the full lower-triangular ones matrix, of rank 2^n over every field.
- It is computed by a linear-size comparator circuit.

So a polynomial-size circuit can realize a full-rank ladder of exponential length. Ladder rank, on its own, gives no circuit-size bound. The proposed "rank-preserving Cook–Levin compilation" therefore cannot yield a lower bound unless some extra invariant, beyond rank, is identified.

### (b) Mischaracterization of the hypothesis

The note calls RP = NP "a standard and widely believed hypothesis". It is the opposite: RP = NP implies NP ⊆ BPP, which is widely believed **false**. In pvsnp it is the Case C premise, from which a contradiction is sought.

### (c) Barrier paragraph

- "An oracle can supply the universal tapes or census answers that collapse PH to Θ2" is too vague.
- The precise statements are:
  - Heller 1986 gives a Boolean oracle where RP = NP and PH ≠ Θ2.
  - §1 above gives the same for an affine oracle.
- Its Stage C ("survives algebraic oracles") is therefore already known to fail for any argument whose only non-black-box content is ladder rank. This follows from §2 combined with the comparator example.

The note is DIRECTIONAL. No lemma is extracted.

## 4. Ideas toward closing (ranked; all OPEN)

1. **Name the extra invariant.** §3(a) shows rank alone is free. The remaining non-black-box candidate is the requirement in Theorem 3 that the ladder be universal over *all* solvers B and menus, together with Corollary 4's Impagliazzo–Wigderson table bound.
   - A proof attempt must use the *uniform code* of B; this is the pnp "solver-code-specific contraction" target.
   - Concrete test lemma: for B fixed by a uniform poly-time machine of description length c, does the history length D(n) of Theorem 3 admit an upper bound in terms of c and n that relativizes affinely?
   - If such a bound exists, Case C stays blocked. If its failure can be shown to need the code, that failure is the bridge.
2. **AW multiquadratic algebrization version of §1.** Low priority. AB show that their framework subsumes the known AW barriers, so the affine result already covers the arithmetization-only route.
3. **Retire.** Retire Case C Target 2 as an arithmetization-only route, as Grok proposed. Redirect effort to solver-code-dependent bridges, and to the MBC-1 and DDC-1 lines in pnp, which already use actual circuit gates.

## Registry

No RLB row: §1 and §2 are oracle-world barrier results, not computational lower bounds in an unrelativized model. §3(a) is a scope falsifier of an external directional claim. Release gate: no action. P vs NP: **OPEN**.
