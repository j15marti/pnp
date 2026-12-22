# pnp hourly 2026-12-22 0731Z — MIN-1: HC56 reduces to a printer hypothesis H_print (V ⇒ H_print ⇒ P≠NP; ¬H_print ⇒ E ⊄ ACC0)

**Status: P vs NP is OPEN. This note claims no resolution.** MIN-1 is PROVED WITH SCOPE. It is a short elementary argument with no independent review yet. It is a conditional implication, not a new lower bound, so the RLB registry is unchanged.

## Intake
- **pvsnp:** HEAD is still 7775faf (HC56, 2026-12-21 21:07 −0800). Since the last run there is nothing new. I re-read HC56, CL40–CL44 and "Incoming values".
- **HC56 audit, done by hand:** I re-derived every numerical step:
  - Theorem 1: the Bernstein bound, the capped minimax, and the Cauchy–Schwarz bound √(M/(mR)) ≤ ε/4.
  - The bit count: RH/M < 1/24 + 1/2048.
  - Lemma 2: the Chernoff step e^{−B/112} with mean 7B/2 against q = 13B/4, and the Hoeffding step e^{−qε²/32}.
  - Theorem 3: the AND/OR amplification. The errors are e^{−4} and ≤ exp(−e^{3.8}); the paper's exp(−e²) is loose but valid. The majority step gives D-error ≤ 15/(16t), so the circuit passes ≥ 1/16 of tests.
  - Proposition 4: the bound (1−12ε)/13 > ε/2.
  - §5: q/M ≤ 13/48 and h₂(0.3) < 0.9.
  
  I found no errors. The repository's check.py passes all 675 parameter checks.
- **Literature and repositories:**
  - No 2026 improvement to the easy-witness or ACC frontier was found. The frontier is still Murray–Williams NQP ⊄ ACC0 and Chen's TR22-183 alternative proof.
  - google-deepmind/formal-conjectures has only Lean statements and nothing applicable.
  - Press reports describe a superlinear Boolean circuit lower bound for element distinctness, said to be hidden in OpenAI's matrix-multiplication preprint. It is only a logarithmic factor above linear and is not verified. It was not imported.

## Theorem MIN-1
Fix the HC56 language, verifier and budgets I and II. Call a length n **hard** if it is a YES length and no proof circuit within either budget beats soundness n^{-10}. U3519 gives infinitely many hard lengths for each fixed index j.

**H_print:** no canonical printer (deterministic time 2^{O(n)}, prints π_n or skips, skips every NO length, prints infinitely often) has all but finitely many of its printing lengths hard, for any fixed budget index.

Then:
(a) V ⇒ H_print.
(b) H_print ⇒ P≠NP.
(c) ¬H_print ⇒ for each (d, m0), some L' ∈ E is infinitely often not computed by ACC0[d+14, m0] circuits of size 2^{N^{3/A}}, where N is the input length. In particular E ⊄ ACC0, which is open for composite m0.

## Proof
**(a)** Take any printer. V gives infinitely many printing lengths where the passing probability is at least exp(−Bε²/64). At each such length, HC56 Lemma 2 and the minimax and amplification steps of Theorem 3 build a proof circuit within budget that passes ≥ 1/16 > n^{-10} of tests. So that length is not hard, and the printer is not eventually hard.

**(b)** This is exactly the second half of HC56 Theorem 3. Under P=NP, the record printer (prefix search plus the hardness index, all NP tests on 2^n-padded instances) is canonical. Its printing lengths are the records, and records have unbounded hardness index. So eventually every printing length is hard for each fixed budget, contradicting H_print. That proof uses V only to rule out this printer.

**(c)** Let P be an eventually-hard printer and define L' = {(n, a) : P prints at n and π_n(a) = 1}. L' is in E: run P once. Suppose L' had a small circuit at the relevant input length. Hardwiring n gives a circuit that computes π_n exactly, and it passes every test. That contradicts hardness at every printing length past the finite exceptions. ∎

## What this changes
1. **Minimal premise.** HC56's separation route uses V only through H_print. H_print is weaker than V and still has the DICH-1 dichotomy. It also removes DICH-1's gap between exact fit and approximate pass: the negation is now stated at the same soundness threshold that Theorem 3 uses.
2. **Self-reference under a marked P=NP collapse (current directive).** Under P=NP, ¬H_print is witnessed by HC56's own diagonal record printer. H_print just says "the printer built in the P=NP branch cannot exist". Theorem 3 is therefore the contrapositive of the padding construction P=NP ⇒ (E-time search for exponential-length witnesses). Sampling, minimax and certificates add no leverage beyond deriving H_print from V.
3. **Strength.** Proving H_print means showing that no deterministic E-time algorithm can find infinitely many soundness-hard YES lengths of one fixed NTIME(2^n) diagonal language and print their canonical proofs. That is a uniform lower bound for exponential-time search. It implies P≠NP by padding, and refuting it implies E ⊄ ACC0. So neither direction is cheap, consistent with the known theorem "P≠NP or E ⊄ ACC0".

## First open arrow
Prove H_print directly. That needs an argument that E-time printers cannot select hard lengths, and it must not first prove E ⊄ ACC0 or a hierarchy-only fact that relativizes. HC56's oracle test, with an EXPSPACE oracle, already shows that the V route relativizes in the fixed-verifier convention, so any proof of H_print must use non-relativizing properties of the ordinary verifier.

## Next lemma
Decide whether H_print is strictly weaker than V on canonical printers. One option is a printer whose printing lengths have soundness-beating circuits but pass probability below the threshold, because the circuits are far from π_n. The fixed-verifier proximity structure of the PCP (decoding a near-pass to π_n) may collapse the two notions. Proving that would show V ⇔ H_print.

## Cost ledger
Discovery: I re-derived 11 lemma inequalities by hand and replayed HC56 check.py (675 checks). Verification: none independent. No SAT instances were touched, so there are no N, hash or guard charges.
