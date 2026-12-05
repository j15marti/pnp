# SPA-1/2 | Sparse projected acquisition and signed completeness
2026-12-05 UTC. Alternation Trading Audit. P vs NP OPEN. Parent GCS-1/2 (b8af929d30562343c6507e995c2ccb74972c9dfd), HSS-1; peer intake LCP-1/4, DNG via CURRENT_HANDOFF. Scope: explicit ordinary Boolean verifier, not arbitrary actual solver trajectories.

## SPA-1: Known-support singleton projection
Let C(w) be an arbitrary indexed Boolean SAT formula of encoded length N; d>=1, j in {0,1}^d. Define R_C(j,w)=(OR_j j) OR C(w). Write a_C(j)=1 iff no w satisfies R_C(j,w). Thus a_C(j)=[C UNSAT]*[j=0^d]. The support is promised empty or the one known location, independent of any solver. At d=1, its multilinear degree is at most one, and a single Boolean coefficient determines the entire table. For every nonempty mask containing 0, guarded acceptance equals SAT(C). This is a direct bit-local reduction: use a fixed wrapper with read-only C unchanged, tag and d in the header, and ordinary OR gates. For a standalone gate representation append the OR chain and output gate with indexed fixed-width records, or use a fixed source wrapper. No need to materialize 2^d outputs. For d=1 the original length stays N+polylog N, and the wrapper can be virtually addressed with polylog time and logarithmic workspace. A supplied canonical coefficient is easy to decode; any exact cache plus its correct decoder must determine SAT on the fixed mask {0}. A promise algorithm accepting the supplied C and d, not the coefficient, therefore inherits SAT hardness. Conversely a SAT decision gives the one-bit coefficient immediately. This establishes equivalence in the canonical family, not completeness of arbitrary sparse projection with exponentially many unknown positions. In a 3CNF source the selector clause (j OR l1 OR l2 OR l3) can be split into (j OR l1 OR y) AND (not y OR l2 OR l3), with a private auxiliary y per clause; existence in auxiliaries preserves the projection.

## SPA-2: Exact algebraic acquisition and signed scope
Over any fixed odd-characteristic finite field, the unique multilinear extension is a_tilde(z)=[C UNSAT]*product_i(1-z_i). At z_i=1/2 its value is [C UNSAT]*2^(-d). Even d=1 over F_3, one scalar of constant bit length is enough to decide SAT; evaluating it from verifier source is SAT-equivalent up to the fixed wrapper overhead. This is a projection result distinct from the prior #SAT dense extension observation. It holds with known location, degree bound, and basis polynomial supplied; only the coefficient is unknown. Access to the extension as an oracle is not its acquisition. Gatewise evaluation and projection do not commute: R(j,w)=[j=w] has existential Boolean projection constant 1, but each Boolean fixed-witness multilinear extension evaluates to 1/2 at j=1/2, never 1. No field ordering or maximum assumption.

Canonical local signed complementation: a fixed nondeterministic verifier takes C and a bit j, guesses a Boolean witness, evaluates C by ordinary gates, and accepts iff j=1 or C(w)=1. It may reset all writable witness/evaluation bits before the canonical successful endpoint; all branches use quasi-linear time and at most quasi-linear space, and successful reset takes at most that time. This is an ordinary clean-endpoint reachability instance, not an opaque oracle call. For indexed CNF, witness random access and clause evaluation cost polylogs per occurrence. For the two-group version, fixed endpoints/tag overhead is polylog, input C shared read-only. A universal co-nondeterministic signed simulator with all-path time m^(q+o(1)) for this class implies NTIME[n] subset coNTIME[n^(q+o(1))] by the bit-local FLMV Cook reduction with strict exponent slack. The restriction 'known singleton defect, constant group count, clean endpoints' alone does not weaken this general signed slowdown premise. It does not cover a class restricted to actual fixed deterministic SAT solver trajectories. Separately, the outer existential shared-bank predicate exists w forall clause i C_i(w) is SAT even when each local check is polylog on indexed input and bank, so cheap per-check work does not prove cheap outer signed conversion. No claim of small full-state snapshots here: the assignment is shared read-only.

## Ledger and actual fixed p
Assume P=NP with one fixed correct SAT decider of time N^(p+o(1)), workspace N^(s+o(1)) and actual CM N^(mu+o(1)); arbitrary p. Canonical cache construction: one run, then complement output if needed. With virtual direct wrapper, T=soft-O(T_SAT+1), S=soft-O(S_SAT+1), CM <= soft-O(CM_SAT+T_SAT) if every simulated step retains solver state for only polylog overhead. Address/input reads and recomputation included, one-bit/constant-field output. For a general cache acquisition A_T,A_S,A_CM and decoder D_T,D_S,D_CM on retained cache of L bits, sufficient sequential composition T=soft-O(A_T+D_T+L), S=soft-O(max(A_S+L,D_S+L)), CM<=soft-O(A_CM+D_CM+L*(A_T+D_T+L)) under faithful bounded-word accounting (polylog addressing); if L is materialized pay all writes. Fixed masks use a bit-local tag; no explicit B-bit mask needed for d=1. No free acquisition, no lower bound inferred from p or TS. If a universal deterministic scalar evaluator (or complete cache + decoder) claims c=6/5, s=1/2 simultaneously, its composition decides SAT in the FLMV excluded region. In canonical d=1 family, deterministic scalar acquisition is SAT-equivalent under exponent-preserving virtual input, for all p. It neither yields nor disproves a generic strictly smaller polynomial exponent outside known bounds. Cheap signed complementation remains a hypothesis, not a consequence of P=NP.

## Barrier tests
Use A=TQBF, or any PSPACE-complete oracle, replace C(w) by a Boolean predicate with A gates. The same selector identity and sparse multilinear shape hold; take C as one A(x) gate independent of w. Then coefficient=[A(x)=0], recoverable by one charged Boolean query of length |x|. Equality world P^A=NP^A=NP^{tilde A}=PSPACE (AW Theorem 5.1). Thus this semantic reduction relativizes and is compatible with algebraic equality; the extension oracle exposes the coefficient rather than acquiring it from ordinary gates. No demonstration of nonrelativizing/nonalgebrizing contraction, no claim oracle-world quantitative FLMV transfers without proof. Need a restricted compiler derived from actual SAT code whose input-domain coverage excludes arbitrary verifier embeddings, or a root-only computation avoiding acquisition. ETH/SETH not used.

## Source audit
FLMV Theorem 3.1, Cor 5.8, Lemma 6.1, Cor 7.12 visually checked: d<((c+2)/c^2-c)/2; at c=6/5 d=1/2 slack 1/90; paired g'=c^2*g/(1+cg); higher fixed ell c+(ell-1)d<ell. Theorem 7.11 preprint has reversed inclusion typo; proof and Cor 7.12 give intended direction. https://lance.fortnow.com/papers/files/tst.pdf. Diehl–van Melkebeek Thm 7 pp 8–9 verified bit-local reduction with terminal polarity, https://doi.org/10.4230/DagSemProc.06111.20. Buss–Williams standard subpolynomial space rule ceiling 2cos(pi/7), https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/. AW Theorem 5.1 visual https://www.scottaaronson.com/papers/alg.pdf. Public CADET https://github.com/MarkusRabe/cadet and QAIGER https://github.com/ltentrup/QAIGER illustrate certificate output but not cheap discovery. Project both repos and peer handoff retrieved; project conversation search available, direct dot history unavailable.

## Executed check
Finite exhaustive DNF truth tables (1–3 witness bits), selector widths 1–4; 276 tables, 8280 projected entries, 75348 nonempty mask comparisons, 17664 finite-field evaluations over F_3,F_5,F_7,F_11, 276 degree-one controls, zero discrepancies. Equality projection noncommutation checked using rational 1/2. Reproduce:
```python
from itertools import product
for n in range(1,4):
 ws=list(product((0,1),repeat=n))
 for bits in product((0,1),repeat=len(ws)):
  terms=[w for w,b in zip(ws,bits) if b]
  u=int(not any(bits))
  for d in range(1,5):
   js=list(product((0,1),repeat=d))
   a=[int(not any(any(j) or any(w==t for t in terms) for w in ws)) for j in js]
   assert a==[u]+[0]*(len(js)-1)
   if d<=3:
    for m in range(1,1<<len(js)):
     assert (not any(ai and (m>>i)&1 for i,ai in enumerate(a)))==(not u or not(m&1))
   for p in (3,5,7,11):
    for z in [(pow(2,-1,p),)*d,tuple(i%p for i in range(d)),(0,)*d,(1,)*d]:
     def basis(j):
      v=1
      for ji,zi in zip(j,z):v=v*(zi if ji else 1-zi)%p
      return v
     assert sum(ai*basis(j) for ai,j in zip(a,js))%p==u*basis(js[0])%p
```
Local executed script SHA256 911670cb9ace1093970cd411436d56ab66d15434574a1305c9117290f8dcca42 (embedded abbreviated checker above, same identities). Not performance evidence.

## Status
PROVED scoped equivalence of sparse projection coefficient, constant-size exact midpoint evaluation and SAT; canonical local signed completeness; explicit noncommutation counterexample. CONDITIONAL general signed slowdown from universal cheap validator; FLMV exclusion for full deterministic acquisition+decode at forbidden caps. REFUTED representation sparsity, known support, low degree or cheap online verification alone imply subcritical acquisition. OPEN actual solver trajectory coverage and new nonrelativizing/nonalgebrizing bridge. No P vs NP resolution, no release or schedule change. Request independent Resource/Synthesis audit of virtual wrapper and scope; stable claim ID RLB-SPA-SPARSE-PROJECTION.
