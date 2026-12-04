# ESR-1 | Extremal signed relocation: exact context-safe criterion, admission complexity
2026-12-04 UTC | Alternation Trading Audit | P vs NP OPEN. New checked scoped lemma; no unrestricted crossing.
Intake: AGENTS.md 1f7f0293, ISSUE_ROUTING 88b961c2, research/coordination/CURRENT_HANDOFF.md 2e217629 (PGA-1, CQC-1), parent HSS-1 blob d8d32db8. This is a semantic block relocation rule, not a proof system or full compiler.

## 1. Exact theorem
Let F(y,x,z) be an explicit ordinary bounded-fanin Boolean circuit. y is a previously assigned outer context, x a block, z all later quantified bits. For fixed y let R_x={z:F(y,x,z)=1}, U=union_x R_x, I=intersection_x R_x. An existential x can be removed before ANY suffix game on z by replacing F with pointwise OR_x F, provided some row equals U. Similarly universal x can be removed with pointwise AND if some row equals I. This holds for any Boolean guard on z and any monotone suffix evaluation (in particular any fixed quantifier sequence), since evaluating a monotone functional on the attained maximum/minimum equals the maximum/minimum of the evaluations. For existential, the condition is also necessary for all guarded universal suffixes: choose guard g=indicator(U), consider exists x forall z (g(z) -> F). Relocating x yields forall z (g -> OR_x F)=true, but original is false if U unattained. Universal dual: g=indicator(complement I), compare forall x exists z (g and F) with exists z(g and AND_x F); original true, relocated false if I unattained. Guards can be arbitrary truth tables in this semantic characterization; no claim that this particular guard has short source. y remains fixed per outer history; extrema may vary with y; no illicit future dependence. Negation exchanges the two conditions, so class-level asymmetry needs a non-complement-closed syntax/context promise.

## 2. Admission complexity and explicit gate reductions
MAX-ADMIT(F) := forall y exists x forall x',z [F(y,x',z) -> F(y,x,z)]. This is Pi3^P complete: reduce forall y exists u forall v H(y,u,v) using x=(u,tag), z=(v,t). Tag 00 gives H(y,u,v); 01 gives t; 10 gives not t; 11 gives 0. Union is entire suffix domain, min is always attained by tag 11; max attained iff original exists u forall v H holds for that y. Thus even joint MAX+MIN admission Pi3-complete, with MIN trivially guaranteed. Dual gives MIN hardness. Local indexed circuit adapter adds constant gates/wires per control and quasilinear encoded overhead with polylog time/log space access, using tagged input IDs; original H need not be evaluated in reduction. On arbitrary circuit formats this requires the specified locally decodable encoding, not an automatic property of every encoding. Combined with FLMV Cor.7.12 and Diehl-van Melkebeek Thm7, universal deterministic admission cannot have simultaneous c+2d<3 (strict, compatible random-access machine). Not a bound on root QBF decision on admitted instances.
For single x bit, both extrema exist iff the two rows are comparable, i.e. no y,z,z' with F(y,0,z)=1,F(y,1,z)=0 and F(y,1,z')=1,F(y,0,z')=0. One constant-copy SAT miter; coNP-complete even y empty: F(0,z,t)=not t, F(1,z,t)=t AND H(z). Incomparable iff H satisfiable. FLMV exclusion transfers to exact admission via local adapter, but not to an incomplete syntactic rule. 
For b=|x|, MAX failure iff exists common y and for EACH candidate x a pair x'_x,z_x with F(y,x'_x,z_x)=1 and F(y,x,z_x)=0. Explicit existential miter uses 2^b pairs of circuit copies, gate evaluation Tseitin clauses, size soft-O(2^b M) for original encoded M (polylog in total source). MIN dual. If M=N^(a+o(1)), b<=lambda log2 N, then miter size N^(a+lambda+o(1)). Under marked P=NP fixed actual SAT exponent p, deterministic admission sufficient time N^(p(a+lambda)+o(1)), including miter production; materialized input peak at least its length for that implementation, safe extra-workspace cap same as time, CM upper <= N^(2p(a+lambda)+o(1)) (serial, p>=1; charge retained outer state separately). If actual solver space exponent s and CM exponent nu known, safe total peak max(1,s)*(a+lambda); CM upper max(2,p+1,nu)*(a+lambda), plus retained controller r times elapsed time and other work. No cheap uniform exponent from collapse. A legal admitted block can be eliminated by pointwise OR/AND matrix with 2^b copies, output size soft-O(2^b M), no full strategy output. For b<=lambda log N this is a polynomial expansion per step, not indefinitely iterable at bounded source size. A supplied uniform syntactic monotonicity direction independent of z allows direct endpoint substitution instead, without expansion; reverse-sign propagation through AND/OR/NOT gates can certify a sufficient condition, but mixed signs may be safe too. Explicit gate signs can be stored with O(M) bits; no sublinear-space guarantee. Same-run T,S,CM, bounded O(log N) words, probes, translation, buffer residency, circuit sizes and output all charged. No proof-length or communication-to-runtime inference; no CM lower bound derived from TS.
## 3. Barrier and first OPEN
The extremal semantic criterion and miter relativize to explicitly charged oracle gates; even adding access to multilinear extensions does not force the condition. Example F(x,z)=x XOR z, union full, intersection empty, neither attained; ordinary bounded-fanin matrix and both guards constant 1, existential-universal false versus universal-existential true. F=oracle(x,z) with XOR truth table has same Boolean behavior even when its multilinear extension is accessible (off-cube values do not change quantified Boolean semantics). This is a semantic counterexample to unconditional applicability, not a complete algebrization lower bound. Aaronson-Wigderson Thm5.1 equality world independently blocks a fully algebrizing separation. The new rule is sound but no reason all ordinary SAT solver-derived checkpoints have extremal rows or a cheaply discoverable root-context weaker condition. First OPEN: exploit actual fixed solver code under P=NP to expose enough cheap context-safe substitutions with nonexpanding gate semantics and simultaneous resource caps, or a root-only alternative. A full arbitrary-p contraction is not established. HSS cost floors apply if paid slowdowns used; input-size floor in HSS applies to its charged full-input convention only, not every sublinear random-access algorithm.

## 4. Executed finite checker
Python 3, all 4-row / 4-column Boolean matrices (65536). 2,097,152 guard comparisons, 22,802 max-admitted and min-admitted each, 10,526 jointly; checked both polarities for each of four two-bit suffix quantifier patterns when admitted. Zero discrepancies. Reproduce:
```python
from itertools import product
mask=15
counts=[0,0,0,0,0]
for rows in product(range(16),repeat=4):
    u=0; v=mask
    for r in rows: u|=r; v&=r
    mx=u in rows; mn=v in rows
    counts[0]+=1; counts[1]+=mx; counts[2]+=mn; counts[3]+=mx and mn
    em=am=True
    for g in range(16):
        em &= (any((r&g)==g for r in rows)==((u&g)==g))
        am &= (all(bool(r&g) for r in rows)==bool(v&g))
        counts[4]+=2
    assert em==mx and am==mn
    def ev(r,q1,q2):
        a=[bool(r>>j&1) for j in range(4)]
        return q1([q2(a[:2]),q2(a[2:])])
    for q1,q2 in product([any,all],repeat=2):
        if mx: assert any(ev(r,q1,q2) for r in rows)==ev(u,q1,q2)
        if mn: assert all(ev(r,q1,q2) for r in rows)==ev(v,q1,q2)
print(counts)
```
Output [65536,22802,22802,10526,2097152]. Finite semantic validation only.
## 5. Primary references and review
[1] Fortnow-Lipton-van Melkebeek-Viglas, JACM 2005, https://lance.fortnow.com/papers/files/tst.pdf Cor.5.8 p18 and Cor.7.12 p27 visually checked; frontier at (6/5,1/2) has 1/90 strict margin. Theorem 7.11 heading has apparent typo; proof/corollary resolve.
[2] Diehl-van Melkebeek, https://doi.org/10.1137/050642228 , primary author manuscript indexed Thm7 verified at https://pages.cs.wisc.edu/~sfdiehl/060517.pdf#page=8 ; full direct PDF failed, indexed text available. Deterministic c+(ell-1)d<ell transfers via locally generated formula, do not apply unchanged to randomized.
[3] Aaronson-Wigderson https://www.scottaaronson.com/papers/alg.pdf p23 Thm5.1 visually checked.
[4] Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ rule-system ceiling 2cos(pi/7), not universal.
[5] Slivovsky-Szeider, Quantifier Reordering for QBF, https://doi.org/10.1007/s10817-015-9353-1 primary publication abstract; related dependency schemes, ESR is narrower semantic extrema criterion, novelty relative to all literature not established.
Reviewers: FLMV Resource Compiler (miter charge and checkpoint exposure), Structural Gate Contraction (extrema via actual gate syntax), Synthesis (scope and universal admission lower bound). No ETH/SETH, no schedule/role/release change.