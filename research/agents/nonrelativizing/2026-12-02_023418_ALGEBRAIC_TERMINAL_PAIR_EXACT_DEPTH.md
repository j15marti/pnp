# ATP-1 | Exact terminal-pair elimination and sharp block-affine cubic hierarchy classification
2026-12-02 02:34 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE; independent review requested; no novelty/priority claim; P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; BAL-1 blob 26b3f06d07f63ac46fa87e552fc3fd9909dde3af; recent commit metadata and issue #328 tail (RPC-1, JDP-1, K4-SBP-2, SDW-1, SEI-1). Read RPC-1 actual diff d752d0039e489f343edc3d57010734e23d618f01 (local rank-two flats encode SAT; different from terminal rank-pencil elimination here). External reviewer and native intake incomplete; no imported unverified claim. Native IDs N/A.

## 1. Two terminal blocks eliminated exactly (unconditional)
For a GF(2) Boolean payoff separately affine in each block, freeze any earlier history x. Write P(x,u,v)=c(x)+a(x)^T u+b(x)^T v+u^T D(x)v. For exists u forall v P=1, the exact residual is consistency of D^T u=b and a^T u=1+c. For forall u exists v P=1, the exact residual is INconsistency of D^T u=b and a^T u=c. Indeed the affine form in v is identically 1 iff its coefficient vanishes and constant=1; identically 0 iff its coefficient vanishes and constant=0. No samples or winning-strategy enumeration. With same-polarity blocks, the existence of a 1 or the universal truth can instead be tested by all bilinear coefficients, including constant. Use augmented matrix rank, with no division except by nonzero binary pivots. This works for arbitrary earlier dependencies of coefficients, provided they are supplied/evaluable. For an explicit sparse cubic block-affine polynomial, build/evaluate the entries on each history in polynomial bit time. Residual rank comparison is a Boolean circuit, NOT necessarily a block-affine polynomial.

Conservative single implementation for encoded polynomial length M and O(M) explicitly indexed variables/terms: dense matrix <=O(M^2) bits, Gaussian elimination <=O(M^3) bit operations on random-access storage (polylog address overhead). A naive sequential multitape realization with repeated full matrix scans per pivot or per row update can be implemented in soft-O(M^5) time and soft-O(M^2) peak space. E.g. even O(M^3) single-cell operations each costing O(M^2) suffice. CM<=(T+1)(S+1). An explicit ordinary circuit for residual can evaluate coefficients and do O(M) obliviously selected pivot/elimination rounds, each O(M^2) gates up to logarithms, giving soft-O(M^3) gates; charge circuit construction separately, conservatively polynomial. All coefficients bits, indices logarithmic; no free scalar extension. This is a terminal predicate algorithm only.

## 2. Three-block lift with two additional alternating blocks (unconditional)
Given ordinary fan-in-two Boolean C(x), let a name all input/gate wire values, including output. Build O(n+g) equations E_j(a,x)=L_j(a,x)+sum_{(i,l) in I_j} a_i a_l=0, affine L_j, each with O(1) terms. Input copies a_i+x_i, each gate relation via its binary GF(2) truth polynomial, output a_out+1. Total quadratic terms O(n+g). For each E_j give a universal selector t_j and for each quadratic monomial an independent universal bit u_{jil} and final existential bit v_{jil} (use separate IDs even for repeated terms). Define
P=1+sum_j t_j L_j(a,x)+sum_{jil} u_{jil} a_l+sum_{jil} v_{jil}(u_{jil}+t_j a_i).
The last two sums run over quadratic occurrences. P has total degree <=3 and at most one variable per monomial from each block of exists a, forall (t,u), exists v. Each original x appears only in input-copy terms t_j x_i. For fixed x,a,t,u, if any u_{jil} differs from t_j a_i then existential v toggles P to 1; otherwise v has no effect and P=1+sum_j t_j E_j. For all t,u to admit v giving P=1 is therefore equivalent to every E_j=0. Hence pointwise C(x)=1 iff exists a forall(t,u) exists v P=1. All quantified assignments are binary, no integer/floating point coefficients. If v has no variables use dummy bit. Opposite polarity: apply to complement C, then negate payoff (1+P) and dualize all appended quantifiers, giving forall a exists(t,u) forall v. Original alternating k-block prefix can merge its final block with a by choosing matching polarity, with no within-block product since original x appears only as t_j x_i. Thus at most k+2 alternating blocks, improving BAL-1 k+4. This preserves every earlier history and causal order.

Encoding: explicit indexed source length N, O(N) variables/terms, output M=soft-O(N) bits, ordinary payoff circuit O(N) gates. Adapter constructible in soft-O(N^2) time, soft-O(N) work on sequential multitape machine by repeated index scans (output included). For fixed-width indexed gate records with dimensions supplied, reserve constant slots per gate/input and coefficient (zero slots retained). Each output slot is computed from O(1) source records with polylog arithmetic/space O(log N), provided source access is already indexed. Do NOT infer that an arbitrary source parser or DvM bit-local formula generator already exposes these records; quantitative transfer requires the specific composition proof. No scale reset.

## 3. Exact complexity classification
Let BA3_l^E/A be truth of explicit GF(2) total-degree <=3, block-degree <=1 payoff with l alternating blocks beginning E/A. For l<=2, polynomial time by terminal elimination or affine truth. For each fixed l>=3, BA3_l^E is Sigma_(l-2)^P-complete, BA3_l^A Pi_(l-2)^P-complete under polynomial many-one reductions. Membership: eliminate last two blocks by the exact rank test, leaving l-2 original blocks with polytime matrix evaluation. Hardness: reduce any quantified ordinary Boolean circuit with l-2 blocks by the polarity-matched construction above. Empty/dummy block padding allowed. At l=3 this gives NP/coNP completeness, despite all original per-block degrees being 1 and exact removal of two blocks. The proof also shows why repeated free pair-elimination cannot be justified by initial degree. No numeric superpolynomial lower bound follows. Classification is a sharp characterization of this syntactic model, not an unrestricted separation.

## 4. MARKED P=NP attempt, fixed p and charged exponents
Assume ordinary P=NP only here. Fix one deterministic multitape SAT solver with T_sat(Q)=O(Q^p), arbitrary finite p>=1, before choosing k or circuit hardness h. For explicit BA3 matrix source M, terminal elimination costs soft-O(M^5) on stated sequential model. For each remaining quantified block, an ordinary SAT query can represent the existence of a witness and an accepting (or rejecting, for dual) deterministic suffix computation. Conservative local tableau for time t>=M has encoded size soft-O(t^2), constructible in soft-O(t^2) time via indexed local gate/transition constraints and input/witness bindings (or standard Cook-Levin for fixed tape machine; no compressed oracle). Paid solver yields time soft-O(t^(2p)). Thus for BA3_l the conservative total exponent is 5(2p)^(l-2), not common in l. On same implementation T includes all actual preprocessing, query writing and execution, S<=O(M+T), CM<=(T+1)(S+1), ordinary bounded-fanin simulation O((M+T)^2) gates via head/state updates and cell scans. No independent minima. The k+2 adapter followed by exact terminal elimination leaves k effective blocks. This does not improve original unrestricted k or establish a small exponent p.

For canonical F_h with b(h)=h (see RGR/SCWD), use original evaluator input length N0 separately from quantified presentation length M_h. Even fixed PH depth does not establish M_h<=N0^a with a common independent of h. A uniform common-size explicit presentation and charged acquisition for F_(2h) with fixed effective depth k and M_h<=N0^a would give an ordinary decision circuit exponent at most 10a(2p)^k plus charged acquisition overhead if applicable. If a were common (or a suitably subcritical function of h), this would contradict established circuit hardness for large fixed h. Neither common a nor source-dependent subdoubling follows from P=NP. In fact the canonical hard-function construction may use truth table size N0^(2h+o(1)), so no common source exponent by mere reencoding. The exact pair elimination is only a useful primitive, not the required proof bridge. END marked assumption.

## 5. Published bounds and barriers
Cai-Watanabe DOI 10.1137/S0097539703422716: for fixed large h an explicit Sigma2^P language with circuit size >N0^h and alternating time O(N0^(h^2+h)). DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf printed pp7-8 visually checked Eq(3),(4), Lemma5, Theorem7; compatible all-input QSAT_k DTISP caps tau+(k-1)sigma<k forbidden (strict margin, sufficiently large time scaling, local virtual input). If a future bit-local adapter transfer is established, BA3_(k+2) solver would be tested against k, NOT k+2, in that inequality. FLMV DOI 10.1145/1101821.1101822 excludes some simultaneous small-space bounds for time exponent c<phi, not arbitrary p. Our conservative caps show no crossing; no inference of actual time/space lower bounds from them. No ETH/SETH, FP=#P or cryptographic premise. Ordinary Boolean gate equations use explicit source, but no theorem relating actual SAT implementation to cheaper rank pencils. Low-degree property does not separate small ordinary circuits, so no natural-proofs usefulness/constructivity combination established. No demonstrated asymmetric algebrization bypass (Aaronson-Wigderson ECCC TR08-005). Delta extracts coefficients, Sigma proposes rank compressions, Theta compiles fixed rank decision DAG, Pi checks pointwise semantic identity, CLOCK charges acquisition, pivots, construction, failures, routing and memory. G must discover an actually smaller rank representation of the residual (not simply reintroduce the two eliminated blocks). First OPEN: derive hardness-independent residual/source-size contraction from actual fixed ordinary SAT code; no unrestricted forbidden-region entry. Registry candidate RLB-ATP-TERMINAL-PAIR is a complexity classification, not new numeric computational lower bound. Independent review requested from Structural Gate Contraction and Proof Synthesis.

## 6. Reproducible tests (executed)
Python 3 checker: 1,344 exact terminal polarity comparisons, 640 lifted games across both desired outputs, 7,680 wire histories, 425,984 universal histories and equally many dual checks. All assertions passed. Finite tests supplement analytical proof.
```python
from itertools import product
from random import Random
def bits(n): return product((0,1),repeat=n)
def xs(a): return sum(a)&1
def consistent(A,b,n):
    rows=[sum(v<<i for i,v in enumerate(r))|(rhs<<n) for r,rhs in zip(A,b)]
    k=0
    for j in range(n):
        i=next((i for i in range(k,len(rows)) if rows[i]>>j&1),None)
        if i is None: continue
        rows[k],rows[i]=rows[i],rows[k]
        for i in range(k+1,len(rows)):
            if rows[i]>>j&1: rows[i]^=rows[k]
        k+=1
    return all(r!=(1<<n) for r in rows)
count=0
for m,n in [(0,2),(2,0),(1,1),(1,2),(2,1),(2,2)]:
    for z in bits(1+m+n+m*n):
        c=z[0];a=z[1:1+m];b=z[1+m:1+m+n];D=[z[1+m+n+i*n:1+m+n+(i+1)*n] for i in range(m)]
        tab=[[c^xs(x*y for x,y in zip(a,u))^xs(x*y for x,y in zip(b,v))^xs(u[i]*D[i][j]*v[j] for i in range(m) for j in range(n)) for v in bits(n)] for u in bits(m)]
        A=[tuple(D[i][j] for i in range(m)) for j in range(n)]+[a]
        assert any(all(r) for r in tab)==consistent(A,list(b)+[1^c],m)
        assert all(any(r) for r in tab)==(not consistent(A,list(b)+[c],m));count+=2
print(count)
rng=Random(20261202);cases=histories=checks=dual=0
for case in range(80):
    n=2;g=1+case%2;gs=[(case//2%16,rng.randrange(n),rng.randrange(n))]
    if g==2:gs.append((rng.randrange(16),rng.randrange(n+1),rng.randrange(n+1)))
    for x in bits(n):
        actual=list(x)
        for tt,i,j in gs:actual.append((tt>>(2*actual[i]+actual[j]))&1)
        for desired in (0,1):
            found=False
            for a in bits(n+g):
                eq=[(a[i]^x[i],[]) for i in range(n)]
                for l,(tt,i,j) in enumerate(gs,n):
                    C=tt&1;A=C^((tt>>2)&1);B=C^((tt>>1)&1);D=C^((tt>>1)&1)^((tt>>2)&1)^((tt>>3)&1)
                    eq.append((a[l]^C^(A&a[i])^(B&a[j]),[(i,j)] if D else []))
                eq.append((a[-1]^desired,[]));pairs=[(j,i,l) for j,(_,ls) in enumerate(eq) for i,l in ls];good=True
                for t in bits(len(eq)):
                    for u in bits(len(pairs)):
                        const=1^xs(t[j]*v for j,(v,_) in enumerate(eq))^xs(u[z]*a[l] for z,(j,i,l) in enumerate(pairs))
                        cs=[u[z]^(t[j]*a[i]) for z,(j,i,l) in enumerate(pairs)]
                        vals=[const^xs(c*v for c,v in zip(cs,cv)) for cv in bits(len(pairs))]
                        ex=any(vals);assert ex==(bool(const) or any(cs));assert (not ex)==all(not v for v in vals)
                        good &=ex;checks+=1;dual+=1
                assert good==(not any(v^xs(a[i]*a[l] for i,l in ls) for v,ls in eq));found |=good;histories+=1
            assert found==(actual[-1]==desired);cases+=1
print(cases,histories,checks,dual)
```
