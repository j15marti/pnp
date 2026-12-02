# GCPQ-1 | Ordinary gate causal period quotient
2026-12-01 20:55 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; conditional acquisition; independent review requested. P vs NP OPEN. No novelty/priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; pvsnp revised manuscript blob c043828600f3f38c5b159c020195c954c6b359da; CIG-1 blob b2f591a20d55bacff1ee9bc3233f81831c2ea9ad and SPES-1 blob 580bce1da8b604982afb328751e9cd343265b41b; recent peer commit metadata through 70e1a5efefb64019d25dfcae91923533d7ea34a3. The handoff already reports affine observation rank; the incremental contribution here is exact maximum deletion under causal affine coordinate changes, an ordinary gate-level extraction bound, and fixed-p discovery of the optimal semantic period space. External reviewer/Drive intake incomplete. No native benchmark IDs; abstract explicit circuit theorem.

## 1. Gate identity
Use a topologically ordered Boolean circuit C(x_1,...,x_n) over XOR, NOT, AND, constants, with g two-input AND gates. Convert any fixed bounded-fan-in basis at constant gate overhead. Replace each AND output by an independent formal symbol z_i. Propagate affine forms in (x,z) through XOR/NOT gates. At AND i each input is l_ij(x)+a_ij(z_<i)+c_ij. Output is l_0(x)+a_0(z)+c_0. Let A have rows the homogeneous primary-input parts of these 2g+1 forms. Then C(x)=F(Ax) for an explicitly evaluable ordinary Boolean DAG F: compute z_i from the indicated two linear observations and earlier z symbols and then the output. Proof by topological induction. In particular ker A is a subspace of exact periods of C, rank(A)<=min(n,2g+1). No truth table expansion. Related known multiplicative-complexity / linearity-dimension work: Calik, Turan, Peralta, https://doi.org/10.1007/s12095-020-00445-z (NIST). The present bound is for zero-derivative periods, not the potentially larger constant-derivative space.

## 2. Exact causal elimination and optimality
For ANY Boolean payoff f, let H={d : for every x, f(x)=f(x+d)} over GF(2). H is a linear subspace (composition of translations). Let A be any linear map with kernel H, quotient rank r=n-dim H. The same proof works with any certified subspace H0 of H, using its quotient instead. Select a basis of columns of A greedily from right to left in the original quantifier order. Retained positions J have size r. Every omitted column A_i is a sum of retained later columns, A_i=sum_{j in J,j>i} c_ji A_j. Define y_i=x_i for omitted positions, y_j=x_j+sum_{i omitted,i<j} c_ji x_i for retained positions. This is a causal invertible triangular transformation (each next bit is translated by already known bits); it preserves the quantifier game for ANY prefix, including alternating owners. Also Ax=sum_{j in J} A_j y_j. Hence f(x)=f(x') where x'_j=y_j at retained positions and all omitted positions are 0. Remove the now dummy quantified variables and retain the original order and polarity of the others. This works for a closed QBF game, with either player's strategies transported by the same causal inverse, including arbitrary opponent histories. It does not license mixing free inputs with quantified variables without an additional dependency audit.

Optimality: if an invertible affine coordinate transformation makes f independent of d coordinate variables, the corresponding d independent columns of its inverse linear map are periods. Thus d<=dim H, even without causality. The right-to-left construction achieves equality with causality. Exactly r quantified variables suffice and are necessary in this narrowly defined pointwise affine deletion model. It is NOT a lower bound on deciding the game by other means.

Small-rank route: in original explicit encoded length N, n,g<=O(N). Dense coefficient propagation, elimination, construction of a retained-variable map, and final payoff evaluation all have conservative O(N^6) time, O(N^2) writable bits on a fixed multitape bit machine (scan dense arrays; deliberately loose). Enumerate the 2^r leaves of the retained quantifier game depth first, evaluating original circuit with omitted positions set to 0; no need to materialize F or the whole game tree. T=O((1+2^r)N^6), S=O(N^2), CM<=(T+1)S (or add physical source N to S if counted); this includes preprocessing, failed leaves, routing, decoding and bit work, no SAT calls. An explicit strategy table if requested may take O(2^r N) output bits and must be charged; not part of the decision-only ledger. Ordinary fixed-multitape circuit unroll O((T+N)^2) gates up to polylogs; gate emission separately charged if needed. r<=c log_2 N for fixed c gives a restricted uniform P algorithm independent of quantifier depth; no sublinear-space claim.

## 3. MARKED P=NP conditional optimal acquisition
Assume P=NP only here. Fix one ordinary deterministic multitape SAT implementation with time O(M^p) for encoded query length M, arbitrary fixed p>=1. For a proposed period d, ordinary Boolean miter C(x) XOR C(x+d) is UNSAT iff d is a period. Explicit Tseitin query length O(N log N) and construction is polynomial; all bit operations charged. Starting with H0={0}, ask whether there is a d outside current span H0 with no miter counterexample. Given guessed d, testing membership and the fixed-p miter call takes O(N^R) time where R=max(4,p+1) is a deliberately generous bound (dense scans, formula construction, logs). The existence query is now NP with an explicit deterministic verifier, not a free Sigma2 oracle. Cook tableau for that fixed verifier on original source plus O(N^2) basis/linear constraints has size soft-O(N^(2R)); use uniform local tableau emission, soft-O(N^(2R)) construction. Run SAME SAT solver on outer encoded formula. Use prefix extension over at most n bits of d, O(n^2) total outer SAT calls across at most n successful basis extensions and a final failed existence query. Every successful extension increases rank and the final failure certifies H0=H. Conservative simultaneous acquisition ledger T=soft-O(N^(2+2Rp)), S=soft-O(N^(2Rp)), CM<=(T+1)S, with actual circuit gates and bit lengths charged; add separate decision enumeration cost above. No advice or free oracle answers. Exact period rank therefore becomes polynomially discoverable, NOT necessarily small. The time exponents here depend on p but not k.

## 4. Falsifiers and lower-bound audit
AND of n inputs has a unique accepting assignment, so its only exact period is zero. It has r=n yet n-1 ordinary AND gates and its fully quantified game is easy (true iff all variables are existential). Thus even optimal affine-period acquisition cannot universally produce logarithmic rank or geometric escape. A single arbitrary n-ary oracle gate can compute that same function with zero explicit AND gates: the 2g+1 gate-count bound fails in this model. The quotient identity itself is semantic and relativizes when periods are supplied. Only extraction from explicit bounded-fan-in ordinary gates and the ordinary miter compilation avoid the opaque-gate assumption; this is not yet a nonrelativizing separation.

For a Boolean function on original arity n with exact period quotient r, a nonuniform circuit can compute r linear forms with O(nr) gates and a truth-table evaluator with O(r 2^r+1) gates. Hence any fixed-hardness Kannan language outside SIZE(O(n^h)), h>1, cannot have r<= (h-epsilon) log_2 n eventually for any fixed epsilon>0; on lengths with genuinely super-n^h circuit cost the same inequality fails for all sufficiently large such lengths. This is a representation constraint, not a new general circuit lower bound. Kannan's verified sufficient statement: for every fixed h a language in Sigma2^P lies outside SIZE(O(n^h)); see https://doi.org/10.1016/S0019-9958(82)90382-5 and Cai-Watanabe https://doi.org/10.1137/S0097539703422716. Under the marked P=NP assumption these languages are in P, but their individual exponents can grow with h. A common charged exponent recurrence b(2h)<=b(h)+A(p) would contradict the floor on dyadic h; gate-period contraction supplies no such recurrence. h is circuit hardness in original arity n, k is PH block depth, N is explicit source length, r quotient dimension, g AND count. Do not conflate.

FLMV https://doi.org/10.1145/1101821.1101822 excludes SAT simultaneous time N^c and corresponding small space N^d for c<golden ratio. DvM https://doi.org/10.4230/DagSemProc.06111.20 Eq (3)-(4), Lemma 5, Theorem 7 (visual check PDF pp 7-8): full QSAT_k with compatible bit-local quasilinear reduction and correct terminal polarity excludes tau+(k-1)sigma<k. Our restricted dense workspace exponent 2 and time cap >=6 certify no crossing. The optimal acquisition workspace bound is even larger. No CM-only transfer or independent minima. Actual unrestricted forbidden-region entry NONE.

Natural proofs audit: full period rank is not useful against general polynomial circuits (AND_n falsifier), even if it is easy to test on a truth table. Algebrization audit: GF(2) Boolean identities do not supply an ordinary small gate decomposition of arbitrary low-degree-extension oracle gates. Neither barrier overcome. No ETH/SETH, FP=#P, or cryptographic assumption.

Network: Delta extracts AND skeleton and observation rows, Sigma proposes period directions or uses conditional paid acquisition, Theta performs right-to-left quotient and routes retained game, Pi verifies ordinary miter / exact transformation, G preserves causal pointwise semantics, CLOCK charges all operations. First OPEN: from actual fixed-p ordinary SAT implementation, obtain a decision-specific contraction or a combination of conditional quotients and other nonlinear routes that covers ALL full-QSAT inputs with simultaneously subcritical caps, or proves the Kannan exponent recurrence. Optimal linear symmetry alone cannot do this. No peer-owned files modified; registry integration requested on issue #328 (scoped representation constraint).

## 5. Executed reproducible finite test
The following checker uses explicit enumeration only at tiny n to independently verify the algebra and causal value preservation; it is NOT the polynomial extraction implementation. Python 3. Output: 276 Boolean functions / 2120 prefixes; 500 seeded XOR/AND/NOT circuits / 10966 prefixes; zero assertion failures.

```python
from itertools import product
from random import Random

def periods(f,n):
    return {d for d in range(1<<n) if all(f[x]==f[x^d] for x in range(1<<n))}

def reduce_columns(H,n):
    reps={0:0}; piv=[]; corrections={}
    for i in reversed(range(n)):
        hit=next((mask for v,mask in reps.items() if (v^(1<<i)) in H),None)
        if hit is not None:corrections[i]=hit
        else:
            piv.append(i)
            reps.update({v^(1<<i):mask^(1<<i) for v,mask in list(reps.items())})
    return sorted(piv),corrections

def qval(f,qs):
    a=list(f)
    for i in reversed(range(len(qs))):
        h=1<<i;op=max if qs[i] else min
        a=[op(a[j],a[j+h]) for j in range(h)]
    return a[0]

def check(f,n,H):
    piv,fix=reduce_columns(H,n)
    assert len(piv)==n-(len(H).bit_length()-1)
    for i,v in fix.items():
        assert v%(1<<(i+1))==0 and (v^(1<<i)) in H
    for x in range(1<<n):
        y=x
        for i,v in fix.items():
            if x>>i&1:y^=(1<<i)^v
        assert f[x]==f[y]
        assert all(not(y>>i&1) for i in fix)
    g=[f[sum(((z>>j)&1)<<i for j,i in enumerate(piv))] for z in range(1<<len(piv))]
    for qs in product((0,1),repeat=n):
        assert qval(f,qs)==qval(g,[qs[i] for i in piv])
    return 1<<n

F=G=0
for n in range(1,4):
    for f in product((0,1),repeat=1<<n):
        G+=check(f,n,periods(f,n));F+=1
print('all functions',F,'quantifier comparisons',G)

rng=Random(61202); Q=0
for trial in range(500):
    n=rng.randrange(1,7); gates=[]; vals=[1<<i for i in range(n)]; rows=[]; ands=0
    for _ in range(20):
        a,b=rng.randrange(len(vals)),rng.randrange(len(vals)); op=rng.choice(('xor','and','not'))
        gates.append((op,a,b))
        if op=='xor':vals.append(vals[a]^vals[b])
        elif op=='not':vals.append(vals[a])
        else:
            rows.extend([vals[a]&((1<<n)-1),vals[b]&((1<<n)-1)])
            vals.append(1<<(n+ands));ands+=1
    rows.append(vals[-1]&((1<<n)-1))
    H={d for d in range(1<<n) if all((d&r).bit_count()%2==0 for r in rows)}
    assert n-(len(H).bit_length()-1)<=2*ands+1
    f=[]
    for x in range(1<<n):
        v=[x>>i&1 for i in range(n)]
        for op,a,b in gates:v.append(v[a]^v[b] if op=='xor' else v[a]&v[b] if op=='and' else 1^v[a])
        f.append(v[-1])
    assert H <= periods(f,n)
    Q+=check(f,n,H)
print('random circuits',500,'quantifier comparisons',Q)
```
