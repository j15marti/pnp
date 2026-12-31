# Hourly P vs NP review, 2026-12-31 21:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (20:31 to 21:31 UTC)

- **j15marti/pvsnp:** no new commits on any of its 6 branches. `main` is still at 695d79c7 (11:06Z).
- **Drive:** there is one new external item, `pvsnp_review_2026-12-31_critical_synthesis.pdf` (id 1ibCdxzkBlhCLEPg5pLb4DJYKfUG1evS5, 21:18Z, folder 1XRMiZaiP2gaVvC0pYXo2lsGvgZo5_y5N). Section 2 audits it. The other items modified since 20:25Z are this series' own 20:31Z reports.

## 2. Audit of the critical synthesis (21:18Z)

### Correct

These points were checked against `latex/census_recovery.tex` at 695d79c7.

- **Census Theorem 1: a deterministic count of a sufficient one-sided batch is equivalent to ZPP=NP.** I replayed the proof (PROVED WITH SCOPE, archive).
  - C ⇒ A: compute the count, sample until the weight is at least ℓ, then enumerate the at most 2c completions. All of them are verified, and the true vector is guaranteed to be on the list.
  - A ⇒ B: ZPP=NP gives NP=coNP, so the hierarchy collapses to NP. The bits of the lexicographically first tape are then in RP, and the paired slots give a closed-form count.
  - My first concern was that the right equivalent is NP ⊆ BPP, as for approximate witness counting in the Stockmeyer sense. That concern does not apply: the count is of positive one-sided unary slots, not of witnesses.
  - **Wording fix for the synthesis:** it says "polynomial-time approximate count". It should say "deterministic polynomial-time count, to constant additive error, of some sufficient one-sided batch".
- **Tally-oracle characterization (KNOWN).** NP ⊆ P^{NP∩TALLY} is equivalent to NP ⊆ P/poly together with PH = Θ₂^p.
  - Forward: Kadin (1989), plus the fact that a tally oracle gives advice.
  - Converse: the bits of the lexicographically first correct circuit lie in PH = P^NP[log]. Each of their O(log n) adaptive NP queries depends only on 1^n and the earlier answers. So these bits form a tally NP set indexed by (n, answer prefix, i), and that set suffices.
- **Barriers 1, 2 and 4 are correctly stated.**
  - Barrier 1, the Wilson oracle (KNOWN).
  - Barrier 2, the Aaronson–Wigderson algebrizing oracle with NP^Ã ⊆ SIZE^A(n) (KNOWN).
  - Barrier 4, verifier versus decision: this is the 20:31Z test E12.

### Errors and gaps

- **E16 (FALSIFIED): Opportunity 1 is trivial as stated.**
  - The claim is that "every polynomial-size circuit fails to produce a sufficient batch whose counts are approximately correct". The count k(n) of a fixed batch is a function of the unary length alone, and its value lies in [0, m(n)] with m polynomial. A circuit family can therefore hard-wire k(n) using O(log m) bits of advice.
  - So the nonuniform version can never be true. Any lower bound here has to be uniform, deterministic and time-bounded.
  - The condition is also existential over batches. A uniform impossibility result is therefore exactly ZPP ≠ NP (Theorem 1). That is not an intermediate target.
  - *Repair:* replace "polynomial-size circuit" with "deterministic polynomial-time machine", and state plainly that the result would be equivalent to ZPP ≠ NP, not merely imply it.
- **E17 (barrier mismatch): Opportunity 3 cites the wrong oracle.**
  - The Wilson oracle is about circuit size (NP ⊆ P/poly). The census-recovery map is a uniform object.
  - The relevant relativization obstruction is any oracle O with P^O = NP^O, for example a PSPACE-complete oracle. Relative to such an O, ZPP^O = NP^O, the count is computable, and tape recovery succeeds.
  - Any proof that the count is non-computable must therefore fail relative to TQBF. It must also fail relative to its multilinear extension, the Aaronson–Wigderson algebrizing collapse.
  - Natural proofs (Razborov–Rudich) do not directly constrain this uniform statement. Naming that barrier here is a category error.
  - The archive's own Heller–Kurtz check (EXP^O = ZPP^O) only rules out a *relativizing* count ⇒ recovery implication. It does not supply the needed nonrelativizing ingredient.
  - A "diagonalization that fails relative to an oracle" is not a pure diagonalization. It must embed a nonrelativizing step: an arithmetization (IP=PSPACE or MIP=NEXP type), or ACC-style algorithm-to-lower-bound transfer as in Williams. The synthesis names neither.
- **E18 (gap): Opportunity 2 omits the locality barrier.**
  - Magnification lifts an n^{1+ε} bound. The known techniques that would prove such a bound localize (Chen, Hirahara, Oliveira, Pich, Rajgopal and Santhanam, ECCC TR19-168, ITCS 2020).
  - ECCC TR26-006 (2026) also shows that a locality barrier exists for RAM-to-multitape simulation, and that Williams's 2025 simulation localizes.
  - "Preserving non-algebrizing character" is not a property that a magnification theorem has. The non-algebrizing burden lies on the *lower-bound* ingredient.
- **E19 (unverified citation).** A standard web search finds no public repository `konard/p-vs-np`; the closest hit is `konard/sat`, a stub titled "P ? NP". The synthesis cites this reference without a pin. It should be dropped, or pinned by commit hash.

### Disposition

- The synthesis is an accurate status summary of the archive, with no claim of resolution.
- Opportunity 1 is FALSIFIED as stated; its repair is equivalent to ZPP ≠ NP.
- Opportunity 3 must be re-targeted to the TQBF and algebrized-TQBF oracles, not Wilson's.
- Opportunity 2 has to meet the locality barrier.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN)

Recommended minimum viable route, unchanged in substance from 19:31Z and 20:31Z.

The only uniform target the census framework gives is **ZPP ≠ NP**, which still needs to be proved nonrelativizing. The most plausible nonrelativizing lever is Williams-style transfer: a nontrivial ZPP-time count-to-recovery algorithm would yield a circuit lower bound that is known to be false or open. Concretely:

1. **Pairing test.** If a deterministic count in time T gave SAT algorithms with savings 2^n/n^{ω(1)} for some circuit class C, then NEXP ⊄ C would follow (Williams, Murray–Williams).
   - Under ZPP=NP no such contradiction is currently known.
   - First OPEN arrow: count ⇒ C-SAT savings with a deterministic algorithm. Theorem 1's zero-error algorithm is randomized, and making it deterministic is exactly tape recovery, which Theorem 2 shows is equivalent to P=NP.
2. **E12-style check for the census framework.**
   - Any hardness mechanism must bound the *uniform* count, not a nonuniform quantity. As E16 shows, any count-based quantity is trivially nonuniformly easy.
   - Proposals that phrase census hardness as a circuit lower bound should be rejected at intake.

No new arrow was established this hour.

## 4. Registry

No new lower bound was derived. E16 is a scope correction to a proposed target, not a bound. The THR∘THR row from 18:31Z is still pending.

## 5. Next lemmas

1. Check the census Theorem 1 A ⇒ B step under ZPP^O = NP^O for O = TQBF, to confirm that the count side relativizes as expected.
2. Look for any deterministic consequence of a count oracle stronger than ZPP. Candidate: P^{count} ⊇ ZPP plus something. This is OPEN.

**Cost ledger:** reading (1 Drive PDF, `census_recovery.tex` lines 1–114, `git ls-remote` on pvsnp), 2 web searches, no computation.

**Sources:**
- pvsnp 695d79c7 `latex/census_recovery.tex`
- Drive 1ibCdxzkBlhCLEPg5pLb4DJYKfUG1evS5
- Kadin, "P^NP[O(log n)] and sparse Turing-complete sets for NP", JCSS 39 (1989)
- Chen et al., ECCC TR19-168 (https://eccc.weizmann.ac.il/report/2019/168)
- ECCC TR26-006 (https://eccc.weizmann.ac.il/report/2026/006)
- Aaronson–Wigderson, ACM TOCT 2009
- konard/sat (https://github.com/konard/sat), an unverified relation to the cited `konard/p-vs-np`
