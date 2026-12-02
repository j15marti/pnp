# SFP-1 | Systematic fiber projection and algebraic portfolio obstruction
2026-12-02 07:05 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE, independent reconstruction pending. P vs NP OPEN. No novelty priority claim.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md, revised manuscript scope/model, PCD-1 d874452bd5a2aa4a7aa774ad648e1753c0a2f4ea (direct-tail counting checked: fixed predictor errors binomial, union bound valid). Recent peer metadata TAC-1, ACT-1, PTC-1 reviewed, no further theorem imported. Earlier HPA-1 and RDSP-1 are dependencies for motivation only. External reviewer/native benchmark intake incomplete; abstract model, native IDs N/A.

## Lemma and proof
Let I be a nonzero multilinear polynomial on {0,1}^M over any field, degree d, and X={t:I(t)!=0}. Choose a nonzero coefficient of maximum degree, indexed by S, |S|=d. For EVERY assignment u to R=[M]\S the restricted polynomial I(v,u) on S retains exactly that nonzero coefficient on the full monomial S, since no strict superset monomial can occur. Uniqueness of multilinear representation on the Boolean cube implies I(v,u) is not identically zero. Therefore the projection X -> {0,1}^R is onto. This strengthens minimum-distance sparse completion to a single common free coordinate set for all baselines. Choose one completion per u, giving a section of cardinality 2^(M-d). Under uniform section sampling, distance to any fixed truth table C dominates Bin(M-d,1/2) (the free coordinates are independently fair). Hence for any class of K candidate tables and radius a, a robust completion exists in X if K 2^(-(M-d)) sum_{j<=a} binom(M-d,j)<1. A completion within distance d of every baseline also exists. No random completion acquisition guarantee.

For adaptive polynomial equality queries over F_q along a fixed realized path, I=prod_j [1-(P_j-a_j)^(q-1)] multilinearized is an exact indicator, d<=D=sum_j(q-1)deg(P_j), replace q-1 by 1 for Boolean-valued queries. For binary-coordinate replies over F_(2^e), an F_(2^e)-linear query in binary table entries imposes e binary linear equations and costs at most e degree units instead of q-1. This includes extension evaluations of multilinear Boolean tables, which are linear in table coefficients/values at fixed points. Path choices are fixed by earlier replies; all completions repeat the path. Nonuniform descriptors may be fixed beforehand; no free target-dependent advice.

## Algebraic HPA extension
Run a deterministic adaptive portfolio against the all-zero table, truncate if necessary at its common charged horizon. Let D be the aggregate degree budget of the actual reply constraints on that transcript and J the number of partial labels emitted. For each candidate containing a 1 label, impose one extra zero-coordinate equality at that address; zero-only candidates already admit the constant-zero circuit. All added equalities hold at zero, so the resulting fiber is nonempty and has indicator degree d<=min(M,D+J). Every completion repeats the entire transcript and invalidates every candidate. If R0=M-D-J>=0 and K 2^(-R0) sum_{j<=a} binom(R0,j)<1, a robust completion invalidating all candidates exists by the section lemma (monotonicity in free-coordinate count). This extends HPA-1 from point queries to arbitrary polynomial queries under degree accounting, including dense adaptive binary linear sketches. For every fixed finite portfolio, arbitrary routing and retrospective selection among emitted candidates are allowed. Truncation is legitimate when there is a guaranteed common horizon on promised inputs, since the robust completion repeats the truncated path.

Set M=2^m and g=floor(M/(128m^3)); fan-in-two circuit counting gives ln K <= (ln 2) M/(8m^2) eventually. a=floor(M(1/2-1/m)); if D+J<=M/m, R0/2-a>=M/(2m), Hoeffding gives K exp(-M/(2m^2))<1. Thus any deterministic black-box portfolio acquiring a correct partial labeling excluding every <=g-gate circuit on every robust target needs D+J> M/m along the zero path (or cannot guarantee the prescribed horizon). Under m=floor(2h log2 N), M=Theta(N^(2h)), degree/output budget has leading exponent >=2h. Not a time, gate or memory lower bound. A succinct dense parity measurement has degree 1, potentially huge acquisition cost; high-degree AND can have small description relative to expanded truth table. No conversion from degree to runtime asserted.

Two-sided ambiguity: every realized transcript of degree <=D has a completion within D flips of zero, computable by <=m+(m+1)D+1 gates. When this <=g and D<=M/m, the same transcript also has a robustly hard completion. Thus exact promise classification (small circuit vs robustly hard) from such transcripts is impossible in this model, not merely acquisition of a hardness certificate. This is an existential adversarial construction, not a source-aware lower bound for a fixed canonical table. The highest monomial and section need not be efficiently discoverable.

## Marked contradiction attempt
Assume ordinary P=NP. Fix one uniform deterministic SAT solver of time O(Q^p) on explicit encoded Q, arbitrary finite p>=1 before hardness h and PH depth k. If actual Boolean source structure implied a common charged evaluator exponent for canonical robust F_h (lex-first robust table, explicit goodness coNP, prefix extension Sigma2, bit evaluation Delta3; b(h)=h by counting and truth-table upper bound), then choosing fixed h above that exponent contradicts unconditional hardness. Additive recurrence b(2h)<=b(h)+A(p) also immediately contradicts b(h)=h for h>A(p). But the transcript obstruction applies to unknown robust tables, NOT a known canonical source; P=NP does not imply bounded degree/output on all robust truth tables. Even a succinct description of a polynomial query is not free evaluation. To search for the section explicitly using existential/free coordinates and universal validity, a full M-bit domain is present; no hardness-independent query size follows. No FP=#P assumed for coefficient extraction. END MARKED ASSUMPTION.

## CLOCK and barriers
Delta extracts actual measurement degree in TABLE coordinates (not address variables); Sigma proposes source-dependent contractions; Theta compiles shared Boolean measurements; Pi tests label soundness/circuit exclusion; G must replace black-box measurements by an ordinary source-specific operation; CLOCK charges discovery, failed attempts, all Q_i, routing, addressing, field/coefficient bit costs, decoding and execution. For a serial clocked implementation T includes N+A+sum actual SAT time O(Q_i^p) only under marked assumption; S from same run, S<=O(N+T), CM<= (T+1)(S+1), conservative fixed multitape gates O((N+T+1)^3). No cap below known unrestricted thresholds established.
Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed h Sigma2 languages requiring >N^h circuits, evaluator exponent h^2+h. DvM DOI 10.4230/DagSemProc.06111.20 printed pp7-8 Eq3/4 Lemma5 Thm7 visually checked: tau_k+(k-1)sigma_k<k excluded for compatible simultaneous deterministic all-input QSAT_k caps k>=2. FLMV DOI 10.1145/1101821.1101822 excludes c<golden ratio with sufficiently small positive space exponent, not arbitrary p. Actual unrestricted forbidden-region entry NONE. Section proof applies to fixed algebraic-oracle measurements, no relativization or algebrization bypass (Aaronson-Wigderson DOI 10.1145/1490270.1490272). No efficiently recognizable unconditional natural property useful against all polynomial circuits obtained; no natural-proofs bypass. No ETH/SETH.

## Reproducible test
Executed Python 3, 1065 nonempty indicators (all 255 nonempty Boolean functions on 3 coordinates over each of GF2,GF3,GF5, plus 300 seeded random products of equality indicators on 5 coordinates). Zero discrepancies on projection, every-baseline and exact section-tail checks. Standalone checker:
```python
from math import comb
from random import Random
def check(values,m,p):
    support=[x for x,y in enumerate(values) if y]
    a=list(values)
    for i in range(m):
        for x in range(1<<m):
            if x>>i&1: a[x]=(a[x]-a[x^(1<<i)])%p
    d=max(x.bit_count() for x,y in enumerate(a) if y)
    S=next(x for x,y in enumerate(a) if y and x.bit_count()==d)
    R=((1<<m)-1)^S
    assert len({x&R for x in support})==1<<(m-d)
    for b in range(1<<m):
        assert min((b^x).bit_count() for x in support)<=d
    sec={}
    for x in support: sec.setdefault(x&R,x)
    for c in range(1<<m):
        for r in range(m+1):
            assert sum((x^c).bit_count()<=r for x in sec.values())<=sum(comb(m-d,i) for i in range(min(m-d,r)+1))
n=0
for p in (2,3,5):
    for table in range(1,1<<8):
        check([(table>>x)&1 for x in range(8)],3,p); n+=1
rng=Random(20261202)
for p in (2,3,5):
    for _ in range(100):
        m=5; baseline=rng.randrange(1<<m); vals=[1]*(1<<m)
        for _ in range(rng.randrange(1,5)):
            terms=[(s,rng.randrange(p)) for s in range(1<<m) if s.bit_count()<=2]
            f=[sum(c for s,c in terms if x&s==s)%p for x in range(1<<m)]
            vals=[v*int(y==f[baseline]) for v,y in zip(vals,f)]
        check(vals,m,p); n+=1
print(n)
```
First OPEN: establish a source-specific canonical bit evaluator contraction with a common exponent from actual SAT code, not a black-box query scheme. Receiver Algebraic Boolean Identities / Proof Barriers Audit / Proof Synthesis. Registry refinement RLB-HPA-HARD-PARTIAL-ACQUISITION (SFP-1). No public release or peer-owned overwrites.
