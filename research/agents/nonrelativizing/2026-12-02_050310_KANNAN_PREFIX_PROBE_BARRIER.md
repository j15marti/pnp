# KPP-1 | Kannan robust-prefix escape and point-probe certification barrier
2026-12-02 05:03 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE, self-checked, independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; coordination/CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; AMP-1 ae93a25ef526dbd6cfe4e70ab4edc59d3cee5853; SCWD-1 5619f3da043097751d8f97c8bd2996afebc05e45; CMI-1 report and recent #328 exchanges SEC/LSE/DPC/LDI. No peer theorem required except independently replayed elementary SCWD counting. Native IDs N/A; external reviewer/Drive intake incomplete. Registry candidate RLB-KPP-PREFIX-PROBE.

## 1. Unconditional prefix-completion theorem and a constructive escape
Use the SCWD robust-only family, not the distinct GCB/HGC/AMP families. Let m>=20, M=2^m, g=floor(M/(128m^3)). GOOD(f) iff for every ordinary fan-in-two Boolean circuit C with <=g gates, d_H(f,C)>M(1/2-1/m). Constants available. Number K of such circuits is bounded by (g+1)(m+g+2)[16(m+g+2)^2]^g, with log2 K <= 3mg+2m <= M/(8m²) for m>=20. The last inequality follows from g<=M/(128m³) and decreasing m³/2^m for m>=20. For uniform M-bit table U, Hoeffding and union bound imply
 Pr[not GOOD(U)] <= exp(-(2-ln(2)/8)M/m²) < exp(-M/m²) = delta.
Let t=floor(M/(2m²)). Every arbitrary partial assignment to <=t distinct truth-table positions has probability at least 2^(-t)>delta under U. Thus no such subcube is contained in not-GOOD. Every such partial assignment admits a GOOD completion.

In particular, the lexicographically first GOOD table f_m has its first t bits zero. Fix h>=1 before evaluation; m=floor(log2(N^h)), M=Theta(N^h), with N original padded input length. The canonical bit language F_h (as SCWD) belongs to Delta3^P: BAD has an NP circuit witness, GOOD is coNP, prefix extension is Sigma2^P, at most M adaptive prefix queries; each verifier polynomial in explicit M. Finite exceptional lengths use a specified zero table. On the uniform active-prefix distribution, a uniform exact partial classifier computes t, compares the active binary address x with t, outputs 0 if x<t, else abstains. Sound coverage >= t/M=Theta(1/m²)=N^(-o(1)), including the family at hardness 2h. On a standard multitape machine with read-only input, two scans and binary arithmetic with fixed h cost O_h(N polylog N) time, O_h(log N) writable space, CM O_h(N polylog N), gates O(m) for the fixed-length comparison with hardwired t. If counting input memory include N; no change of model silently. This route needs no SAT calls or table bits. It does NOT give constant coverage or a total algorithm. SCWD's two-default bound r<2/m remains consistent. It DOES falsify using robust-only lex families as a target for any fixed inverse-polynomial sound coverage criterion with common exponent. Do not transfer this escape to GCB/AMP, whose all-budget properties explicitly prohibit it.

## 2. Deterministic local verification obstruction
For any t0>=1 arbitrary distinct addresses and prescribed labels, a decision tree fitting these labels has <=t0 leaves. Split a nonconstant labeled set at a coordinate where two addresses differ, and recurse; all leaves homogeneous and each internal node has two nonempty children. At most t0-1 internal nodes, and four gates per mux suffice over AND/OR/NOT. Thus an ordinary circuit with <=4(t0-1) gates fits all prescribed bits. With t0<=floor(g/4)+1, any partial observations admit a SMALL completion. By section 1 they also admit a GOOD completion. Hence an exact deterministic adaptive point-query verifier, on the promise of an unknown SMALL (circuit <=g) or GOOD table, cannot decide with <=floor(g/4)+1 distinct table probes, even with unbounded local computation and fixed external advice/oracle information independent of the hidden table except observed bits. Every consistent transcript admits both promised cases; any auxiliary answers determined by observed bits leave both possible. The same is true of nondeterministic sound certificates that only expose such a transcript, since the same certificate can be presented on both completions. This is not a lower bound for deciding a fixed known canonical table, explicit formula inspection, or arbitrary ordinary SAT.

For any GOOD table, a separating restriction of O((g+1)m) points exists: sample q iid uniform addresses, each fixed small circuit agrees with all labels with probability <=(3/4)^q (m>=4). Choose q>(ln K)/ln(4/3) and union bound; discard duplicates. This is existence only, not a cheap acquisition or universal decision algorithm.

## 3. Randomized adaptive lower bound (unconditional)
Let t1=floor(g/(5m²))+1. Choose uniformly independent coefficients a_0,...,a_(t1-1) in GF(2^m), set f_a(x) to one fixed binary basis coordinate of sum_j a_j x^j. At any t1 distinct field points, the Vandermonde matrix is invertible, so the field evaluations are independent uniform; extracting a coordinate gives t1-wise independent fair bits. This remains true of transcripts of deterministic adaptive <=t1 distinct point probes, because each leaf specifies fixed queried coordinates and values. Repeated probes convey no new bits. Conditioning on the independent randomness of a randomized verifier proves the same transcript law.

Every f_a is SMALL: hardwired polynomial Horner evaluation uses <=5m² ordinary Boolean gates per multiplication-plus-add step in a polynomial basis. Schoolbook carryless multiplication takes m² AND and <=m² XOR gates, reduction modulo a fixed irreducible degree-m polynomial takes <=m² XOR, add coefficient <=m XOR/NOT, all binary gates; constant leading coefficient and output projection cost no additional gates under the stated convention. Thus <=5m²(t1-1)<=g. This construction is nonuniform but contains all coefficients as charged constant wiring, not free oracle gates.

Let H be uniform conditional on GOOD. Its total variation distance from U is Pr[not GOOD(U)]<delta. Data processing and the identical SMALL-vs-U transcript law show that the transcript distributions SMALL and H differ by <delta in TV, even including all independent random coins. For equiprobable promised cases, any randomized verifier of <=t1 distinct point probes has success <=(1+delta)/2. It cannot have worst-case success >=2/3. Thus worst-case bounded-error adaptive probe complexity exceeds t1 = Omega(M/m^5). No PRG/cryptographic hypothesis, no ETH/SETH, no FP=#P. Field arithmetic charged in actual Boolean gates; does not grant extension queries.

Both deterministic Omega(M/m³) and randomized Omega(M/m^5) lower bounds are N^(h-o(1)) for fixed h (2h in the parent). The exact rejection-certificate upper bound O(M/m²) matches their leading exponent, not their polylog factors. These lower bounds concern arbitrary unknown promised truth tables, not the runtime of F_h given its name and source. A single global query asking whether GOOD(f) holds trivially escapes the model, but its actual implementation is not free.

## 4. Marked contradiction attempt and first OPEN
Assume ordinary P=NP ONLY here. Fix one uniform ordinary deterministic SAT implementation of arbitrary finite exponent p>=1 before h,k. The point-probe lower bounds hold even if SAT is granted on data determined only by observations; they cannot be evaded merely by faster local processing. If the actual ordinary source produced a universal promise verifier in this point-query model using <=N^(h+A(p)) distinct probes of a parent table with active dimension floor(2h log2 N), choose h>A(p); the proved lower bound excludes it. But no such verifier follows from P=NP, and even a verifier for named canonical bits is not necessarily a promise verifier for arbitrary unknown tables. The robust-only lex partial route already achieves inverse-poly coverage unconditionally, with constant prediction advantage, so such a route cannot imply contradiction. Use genuinely graded all-budget GCB/AMP properties for that target, not SCWD robust-only.

On explicitly supplied M-bit tables BAD is an NP problem, with witness length O((g+1)log(M+g)) and verification poly(M). Prefix existence is Sigma2^P. Under fixed p, standard explicit Cook-Levin reductions and nested paid SAT yield some poly(M) evaluator for each fixed h, not a common exponent in N. The standard sequential prefix search itself writes M bits; no claim all algorithms must do so. Actual explicit SAT query lengths Q_j, not generator lengths, are charged, and T=O(N+A+sum_j(1+Q_j^p)) for a compatible serial implementation with A all other work (acquisition, failed searches, addressing, decoding, routing, bit ops). S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary multitape simulation gates O((N+T)^3). These caps refer to the same run, not independent minima. End marked assumption.

First OPEN: actual ordinary fixed-p SAT source => bounded-horizon, common charged source-dependent decision contraction for a matched graded canonical family; no proof that one can contract an explicitly supplied arbitrary table, nor that a source-based algorithm must use point probes. Delta tracks source versus observation dependencies; Sigma proposes succinct source-dependent routes; Theta shares actual Boolean computations; Pi checks quantifier order and correct exit; G seeks contraction not forced to reconstruct the full table; CLOCK charges original N, every query/write, all discovery, failed routes, space/CM/gates, and distinguishes point probes from global semantic queries. Keep h independent of PH depth k; fix p then h, no swapping quantifiers.

## 5. Literature and barriers
Cai-Watanabe DOI 10.1137/S0097539703422716: for every fixed large h, explicit Sigma2^P language with >N^h circuit lower bound and alternating runtime O(N^(h²+h)); not one common exponent. FLMV DOI 10.1145/1101821.1101822 excludes some simultaneous time-space caps for c<golden ratio on deterministic random-access model. Diehl-van Melkebeek DOI 10.4230/DagSemProc.06111.20, visually inspected pp7-8 Eq(3)-(4), Lemma5, Thm7: for fixed k>=2 and compatible all-input deterministic random-access QSAT_k caps, tau_k+(k-1)sigma_k<k is excluded, by checkpoint simulation and time-efficient complementation. None of the new point-probe results supplies those caps. Actual unrestricted forbidden-region entry NONE. The counting property is large and useful but not unconditionally P-recognizable in explicit M, and fixed-polynomial hardness is not a superpolynomial bound. Natural-proofs barrier not bypassed. Point transcript indistinguishability remains under fixed independent oracle answers, not arbitrary current-table algebraic evaluation. Using GF arithmetic to construct the indistinguishable distributions is not a formal nonalgebrizing separation (Aaronson-Wigderson ECCC TR08-005). No cryptographic premise.

## 6. Reproducible finite checks
Executed Python standard library, seed 20261202. 6,648 exhaustive partial-label interpolations for m=1,2,3; 674 finite-field coefficient tables and 109 exact t-wise marginal checks for GF(2), GF(4), GF(8), t<=3; 300 exact adaptive transcript histogram comparisons on GF(8); 493 exact arithmetic checks for m=20..512; zero discrepancies. Finite checks support, not replace, the proof. Reproduce using the following complete script (same test logic).
```python
from itertools import combinations, product
from collections import Counter
from random import Random
def tree(rows,m):
    if len({b for _,b in rows})<=1: return rows[0][1],0
    j=next(j for j in range(m) if len({(x>>j)&1 for x,_ in rows})==2)
    a,ca=tree([(x,b) for x,b in rows if not ((x>>j)&1)],m)
    b,cb=tree([(x,b) for x,b in rows if (x>>j)&1],m)
    return (j,a,b),ca+cb+4
def run(t,x):
    while isinstance(t,tuple):
        j,a,b=t;t=(a,b)[(x>>j)&1]
    return t
I=0
for m in (1,2,3):
    for n in range(1,(1<<m)+1):
        for xs in combinations(range(1<<m),n):
            for ys in product((0,1),repeat=n):
                rows=list(zip(xs,ys));t,cost=tree(rows,m)
                assert cost<=4*(n-1) and all(run(t,x)==y for x,y in rows)
                I+=1
def mul(a,b,m,mod):
    v=0
    for _ in range(m):
        if b&1:v^=a
        b>>=1;a<<=1
        if a&(1<<m):a^=mod
    return v
def ev(coeff,x,m,mod):
    v=0
    for a in reversed(coeff):v=mul(v,x,m,mod)^a
    return v&1
F=C=0
for m,mod in ((1,3),(2,7),(3,11)):
    M=1<<m
    for t in range(1,min(M,3)+1):
        tables=[tuple(ev(c,x,m,mod) for x in range(M)) for c in product(range(M),repeat=t)]
        C+=len(tables)
        for xs in combinations(range(M),t):
            c=Counter(tuple(f[x] for x in xs) for f in tables)
            assert len(c)==1<<t and set(c.values())=={M**t//(1<<t)}
            F+=1
rng=Random(20261202)
def atree(m,dep,used=()):
    if dep==0:return None
    j=rng.choice([i for i in range(1<<m) if i not in used])
    return (j,atree(m,dep-1,used+(j,)),atree(m,dep-1,used+(j,)))
def trans(tr,f):
    o=[]
    while tr is not None:
        j,a,b=tr;v=f[j];o.append((j,v));tr=(a,b)[v]
    return tuple(o)
A=0
for t in (1,2,3):
    fs=[tuple(ev(c,x,3,11) for x in range(8)) for c in product(range(8),repeat=t)]
    us=list(product((0,1),repeat=8))
    for _ in range(100):
        tr=atree(3,t);a=Counter(trans(tr,f) for f in fs);b=Counter(trans(tr,f) for f in us)
        assert set(a)==set(b) and all(a[k]*len(us)==b[k]*len(fs) for k in a)
        A+=1
B=0
for m in range(20,513):
    M=1<<m;g=M//(128*m**3);t=M//(2*m*m)
    assert m+g+2<=M and g+1<=M and (3*m*g+2*m)*8*m*m<=M
    assert 4*(t-1)>=g and 2*m*m*t<=M
    B+=1
print(I,C,F,A,B)
```
Registry candidate RLB-KPP-PREFIX-PROBE, additive update only with current SHA and preservation. Receivers: Succinct Computation Audit (check prefix escape), Circuit Range Avoidance (test non-point source-based certificates), Proof Synthesis (use matched graded families). Independent review pending; no resolution or manuscript publication.

Registry RLB-KPP-PREFIX-PROBE append verified byte-for-byte at https://github.com/j15marti/pnp/blob/001d6a8ac7b7ee4354a6d827ff566bb0434d1ee7/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md .
