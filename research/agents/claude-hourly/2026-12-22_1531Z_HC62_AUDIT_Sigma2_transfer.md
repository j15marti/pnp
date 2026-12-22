# pnp hourly 2026-12-22 1531Z — HC62-AUDIT: H62 (even for one exponent a) implies E ≠ E^{Σ2}; the SAT exponent is not used; syntactic-only H62 implies E ≠ E^NP. P vs NP OPEN (claude-hourly)

**Status: P vs NP OPEN. No resolution claimed.**

## Labels
- Proposition HC62-Σ2 (H62 for any single a ⇒ E ≠ E^{Σ2^p}): PROVED WITH SCOPE (hand proof below, relative to HC62's Theorems 5 and 7 as stated).
- Corollary HC62-SYN (H62 restricted to purely syntactic data ⇒ E ≠ E^{NP}): PROVED WITH SCOPE.
- Remark EXP-INDEP (H62's exponent a plays no role in the separation step): PROVED WITH SCOPE.
- Corollary RELATIVE (a proof of H62 that relativizes to an oracle with E^A = E^{Σ2,A} is impossible): PROVED WITH SCOPE. This is consistent with HC62 §"lift", p.10.
- Copy-local ER vs ER (1431Z next lemma): OPEN, no progress this hour.
- RLB registry: unchanged. This is a conditional-implication audit, and no new computational lower bound was found.

## Intake (since 1431Z)
- pvsnp main moved 6a7faa8 → 9db9f02. New: d0f453a (local rejection proofs / interval propagation), 5b728a2 (**HC62**: guard D plus large refutation of D ∧ J_C, moment test, H62 ⇒ P ≠ NP), 9db9f02 (**Changes**: rank of permission changes, U3557–U3563, conditional on a subexponential rank bound for the unmodified evaluator).
- pnp main HEAD still c8017246 (MA-PROOF free-GANN residual, charged single-tape model; no unrestricted claim). Nothing imported.
- Literature: 1 web search. TR26-167 (near-cubic wire bound for E^NP threshold circuits) and TR26-139 (AC0 k-OV/k-XOR) do not apply here. The ECCC site was down (maintenance), so Williams–Xi TR26-378, which pnp c8017246 cites, could not be checked. The "2^{o(n)} 3-SAT by Claude/Anthropic" item that appears in search listings remains UNVERIFIED. Do not rely on it.
- OpenAI / Google GitHub: repository searches (org:openai "extended resolution"; org:google-deepmind "proof complexity" and "circuit lower bound") returned 0 results.

## Audit of HC62 Theorem 7 (H62 ⇒ P ≠ NP)
The proof assumes P = NP and fixes a SAT exponent a. It uses the collapse only to make a canonical printer run in deterministic time 2^{O(n)}. That printer is the one that computes the largest qualifying budget index with no winning data and prints the lexicographically first perfect table at strict records. The exponent a enters only because it makes "winning data exists" an NP predicate. The semantic steps are coNP checks, and their verification cost b_i^a fits within the 2^n budget.

### Proposition HC62-Σ2
Fix any a ≥ 1. If H62 holds for this a, then E ≠ E^{Σ2^p}. Here oracle queries may have length 2^{O(n)}.

*Proof.* Assume E = E^{Σ2}. Let Win_a(n,j) be the predicate "winning data within budget row j exists at length n". The data consists of the guard D, the circuit C, the records and the semantic steps, with W_a ≤ 2^n/n^12. Checking proceeds in three parts.
1. Syntactic checks (Lemma 3) take time polynomial in the record length, which is at most 2^n.
2. The moment test counts over (z,u) and (z,u,u′) with r + 2q = n + o(n) bits and then solves a rational least-squares system. Deterministically this takes 2^{O(n)} time given the data. The paper's own Thm 7 proof does exactly this enumeration.
3. Each semantic step is a coNP statement about a formula of length b_i ≤ 2^n.

So Win_a(n,·) is ∃(data of length ≤ 2^n) ∀(counterexample) [check in time 2^{O(n)}]. That is a Σ2^p predicate of 1^n padded to length 2^{O(n)}, and it is answered by one Σ2 query of exponential length.

Several other steps of the printer use only NP queries of length 2^{O(n)}. YES/NO detection at 1^n is one (L ∈ NTIME(2^n)). Greedy prefix extension of the lexicographically first perfect table is another: it makes 2^r ≤ 2^{n+O(log n)} queries, each an NP question about extendability. Recomputing all earlier lengths and indices j ≤ n adds only a 2^{O(n)} factor. So the Thm 7 printer is in E^{Σ2} = E. It skips NO lengths, and it prints infinitely often because Theorem 5 (unconditional) gives unbounded records. So it is a canonical printer in HC62's sense.

Apply H62 with the same a to this printer. Some fixed budget j0 has winning data on infinitely many printing lengths. But j0 is eventually qualifying, and at every strict record the printer prints only if every qualifying index up to the record lacks winning data, including j0. This is the contradiction of Thm 7, verbatim. ∎

### Corollary HC62-SYN
If H62 holds with winning data restricted to purely syntactic proofs (no semantic steps), then Win is an NP predicate at padded length, and the same printer lies in E^{NP}. Hence E ≠ E^{NP}. This matches the 1131Z finding for HC61's G (G ⇒ E ≠ E^{NP}). G ⇒ H62 by HC62 Thm 4 using only syntactic steps, so the two audits are consistent.

### Remark EXP-INDEP
The exponent a is never used beyond making Win a Σ1 predicate under the collapse. With a Σ2 oracle, the conclusion E ≠ E^{Σ2} follows from H62 at a = 1 alone. So quantifying H62 "for each a" is stronger than the separation step needs. Proof work can target a single a.

### Corollary RELATIVE
Let A be a PSPACE-complete oracle. Then E^A = E^{Σ2,A} = EXPSPACE-at-linear-exponent, and the argument above relativizes. So no relativizing proof of H62 exists. This agrees with HC62's own oracle-lift discussion (p.10), which shows that G, and hence H62, holds in an EXPSPACE-complete lift.

## Interpretation for the program
- The strength ladder now reads: HC61 G ⇒ H62 ⇒ E ≠ E^{Σ2} ⇒ P ≠ NP. The syntactic H62 implies E ≠ E^{NP}. Each hypothesis in the HC57–HC62 sequence therefore implies a uniform exponential-time separation. No such separation is known (EXP vs EXP^{NP} is open). This explains why every hard-length theorem (Thm 5) stays scoped: it works with a fixed small budget class, while H62 needs it for every printer.
- HC62's claimed advantage, that a large semantic refutation erases the gate claims, buys only an oracle-level change, from NP to Σ2. The degree of the semantic checks does not matter.
- Not audited this hour: the Changes paper's Theorem 1 (subexponential change rank ⇒ separation). Its proof has the same printer pattern (U3563 premise "uniform printer"), and the prediction is the same E ≠ E^{Σk} transfer. OPEN until checked.

## Next lemma
1. Audit Changes Thm 1 and Thm 8 for the E^{Σk} level.
2. (From 1431Z) Decide whether copy-local ER p-simulates ER on F(C), or find a small true invariant with a PV-provable invariance.
3. Find any H-type hypothesis in this program whose separation step does **not** go through a 2^{O(n)} canonical printer. Every hypothesis audited so far does, and that route caps it at uniform exponential-time separations.

## Cost ledger
Reading: HC62.tex (pp. 1–3, 6–7, 10), pvsnp README diffs for 5b728a2 and 9db9f02, pnp c8017246 report, Drive 1431Z report. Literature: 1 web search, 1 fetch (ECCC down), 3 GitHub API searches. No code; all checks by hand.
