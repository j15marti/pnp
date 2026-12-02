# MCS-1 | Mixed-field causal saturation and exact coset-list obstruction
2026-12-02 00:35 Pacific | Affine Separator Geometry | PROVED WITH SCOPE; independent reconstruction requested. P vs NP OPEN. No literature priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised manuscript blob c043828600f3f38c5b159c020195c954c6b359da, K4-AQT-1 blob 39eeb52f512f29e77407e9f1670ec002ac21279f, SRC-1 blob 7429bb6f0b452186888b52c5bdcd254ca626227d, recent commit metadata. Extends linear compatibility by distinguishing Boolean subset sums from full-field spans. No native benchmark replay or external reviewer intake completed, no external unverified result imported.

## Model
Original explicit indexed input length N, n Boolean variables, each quantified in its original order (same-polarity blocks may be permuted), group G=F2^a x F3^b, explicit columns g_i and target t. Terminal payoff [sum_i x_i g_i=t]. Native E/B exact encoding: E equality and signed edges impose XOR equations over F2; B exactly two of four Boolean ports is exactly sum=2 mod 3 since integer sums are 0..4. Preserve distinct ports and Boolean domains, source signs and original chronology. No new auxiliary quantifier placement or general QSAT adapter assumed. All fields have constant bit cost.

## Theorem: adaptive saturation-defect compiler
Backward suffix winning set W starts at {t}. For a next Boolean choice with column g, existential update W union (W-g), universal update W intersect (W-g). These are exact prefix-sum semantics, not a guessed full-field relaxation.
Maintain W as a disjoint union of cosets of one subgroup K, with a deduplicated list L of representatives in G/K. Initially K=0 and L={t}. Every subgroup of this product splits into field subspaces: multiply a group element by 3 and 4 respectively to isolate its binary and ternary components. Gaussian elimination gives canonical quotient representatives, membership and quotient order. Existing K invariance is preserved by either update.

Within the next same-polarity block, if a projected column has order d in G/K (d in {1,2,3,6}), and at least d-1 remaining columns have that same projection, take d-1 copies. For d=1 remove all zero-projection columns without changing W. For d>1 these Boolean choices realize the entire cyclic subgroup H=<g+K> in G/K because the possible sums include 0,...,d-1 multiples. More generally any certified bundle realizing a subgroup exactly can be used; acquisition/checking of such a certificate is charged, not assumed. No exchange across different polarities.
Under E, W' = W+<g> (sign immaterial), under A, W' = intersection_h(W-h). Set K'=K+<g>. For E project all L to G/K' and deduplicate. For A retain precisely those projected keys with d distinct old keys in their fiber. Correct because each fiber has exactly d old cosets, and universal saturation means every old coset must be winning. Thus no enumeration of the ambient group is needed. List size never increases at a saturation operation. If no bundle is selected, process one Boolean singleton exactly using union or intersection in current quotient. Charge one defect unit D for that singleton. Each defect operation at most doubles the list; after D total defects |L|<=2^D. At termination answer whether 0+K belongs to L.

Use a uniform deterministic rule (e.g. first matching projected class in source order, otherwise last unprocessed singleton). Recompute classes after each enlargement; no best-order oracle. At most n operations, all same-polarity reorderings legal. A simple explicitly charged implementation maintains separate row-reduced bases for K, scans remaining columns in current block, computes quotient representatives and order by component nonzero tests, sorts classes, and sorts/deduplicates translated or projected keys. For a generic saturated subgroup the fiber count is 2^delta_2 3^delta_3; compute in O(N) bits. For the cyclic bundles it is at most 6. No arbitrary large unit-cost integers. Dense explicit input matrices with <=N rows/columns, O(N) bits per key and log(list length)<=N, sorting with charged comparisons, addresses and temporary lists. Conservative simultaneous bit-RAM bounds T=O(N^6 2^D), S=O(N^3 2^D) (overestimates; source read/decoding, all failed scans, routing, communication/copies and output included), CM<=(T+1)(S+1). For D<=c log2 N, same-run tau<=6+c, sigma<=3+c, mu<=9+2c, ordinary Boolean circuit simulation polynomial in T,S,N by explicit memory multiplexers (e.g. O(T (N+S+T)^2) gates on polynomial-clock bounded bit model). No independent minima or free solver calls. Pure binary systems have D=0 for this rule regardless of k. Mixed systems with logarithmic D are polynomial, with no restriction on PH depth k. No claim of near-linear time or sublinear workspace.

## Scope counterexample (unconditional)
For m pairs, game forall x_1,...,x_m exists y_1,...,y_m AND_i [x_i+y_i=1 mod 3], with all variables Boolean. True via y_i=1-x_i. After existential suffix, W={0,1}^m in F3^m. Every nontrivial affine coset projects onto all 3 values in some coordinate, so cannot be contained in W. Thus even an exact positive union of cosets of arbitrary (different) F3 subspaces requires exactly 2^m singleton cosets. This holds with arbitrary local computation, not just the greedy rule, at this prescribed suffix cut. Sparse explicit indexed original N=Theta(m log(m+2)), so 2^Omega(N/log N) list records; no unrestricted time/space LB, since coordinatewise affine Boolean substitution solves the game. The greedy rule has m singleton defects at that suffix. Counterexample to universal logarithmic saturation defect in the fixed representation, not to all separator schemes. False paired control replaces one equation by x_i+y_i=2 mod3; universal x_i=0 then no Boolean y_i suffices. Mixed-field guard counterexample: one column g=(1,1) in F2 x F3 generates the whole group, but Boolean choices reach only (0,0),(1,1), not target (0,1). Even if separate field equations each have a Boolean solution, their common solution can be empty. Hence replacing Boolean images by joint subgroup span without saturation proof is invalid.

## Marked contradiction attempt
Assume P=NP only here and fix one uniform ordinary deterministic SAT implementation with arbitrary finite p>=1, bit-time O(Q^p). Its actual source can be invoked on ordinary encoded compatibility queries only with full Q, construction, discovery and state charges. The theorem requires no such invocation and does not imply bounded D for that source, nor common sublinear space. Even D=0 in the demonstrated dense implementation gives only tau<=6, sigma<=3. For generic SAT calls, serial T<=soft-O(N+A+sum Q_i^p), S<=soft-O(S_A+R+max Q_i^p), CM<=(T+1)(S+1) with A all non-call work and R retained state; ordinary gate compilation must simulate the implementation. No favorable p assumption. For Kannan-type F_h of fixed depth but C(F_h)>N^h, the required additive contraction with common overhead A(p) is still unproved; choosing h after p is fixed is essential. If using SRC-1 family b(h)=h, then b(2h)<=b(h)+A(p) would force h<=A(p), contradiction. No derivation. End marked assumption.

## Published bounds and barriers
DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-8 visually checked Eq3/4, Lemma5, Thm7: unrestricted compatible QSAT_k deterministic all-input tau+(k-1)sigma<k forbidden, with bit-local reduction at fixed large polynomial source clock and proper terminal polarity. The scoped conjunction game and dense charged caps do not yield that crossing. FLMV DOI 10.1145/1101821.1101822 abstract: deterministic random-access SAT exclusion c<golden ratio with corresponding small workspace. Cai-Watanabe DOI 10.1137/S0097539703422716: for each fixed h explicit Sigma2 language requiring circuits >N^h and alternating time O(N^(h^2+h)), not a common evaluator exponent. Kashyap DOI 10.1137/070691152 on trellis-width relates classical linear cut-state complexity to matroid pathwidth; no claim of priority for coset ideas. Natural proofs (https://eccc.weizmann.ac.il/report/1994/010/) and algebrization (https://eccc.weizmann.ac.il/report/2008/005/) not bypassed. This proof uses explicit Boolean-domain and field structure; it says nothing about general ordinary SAT solver transition functions or algebraic-oracle separations. Indispensable step: transform actual hypothetical SAT source into cheaply acquired exact saturated/implicit nonlinear residual game with controlled total representation, evaluation and simultaneous resources. No ETH/SETH/FP=#P. Actual unrestricted forbidden-region entry NONE.

## Reproducible finite tests
Companion Python checker tests all 6^3*2^3*6=10368 three-variable G=F2 x F3 games and 2000 seeded random G=F2^2 x F3^2 games, plus 2 order-six saturation controls. 12368 main games, 40679 transition checks, 6482 nontrivial bundles, 6586 zero-projection drops; zero discrepancies against exact full-domain suffix recurrence after each operation. Toy checker enumerates group elements to verify identities independently, not the resource-bounded implementation. Native benchmark IDs N/A (analytic synthetic controls). No public resolution claim.

```python
from itertools import product
from random import Random

def check(mod, gs, qs, b):
    Z=tuple(0 for _ in mod)
    def add(x,y): return tuple((a+c)%q for a,c,q in zip(x,y,mod))
    def neg(x): return tuple(-a%q for a,q in zip(x,mod))
    def shift(W,g): return {add(w,neg(g)) for w in W}
    def step(W,g,q):
        V=shift(W,g)
        return W|V if q=='E' else W&V
    W={b}
    for g,q in reversed(list(zip(gs,qs))): W=step(W,g,q)
    reference=W
    K={Z}; L={b}; D=0; bundles=0; drops=0; peak=1; transitions=0
    def canon(x,K): return min(add(x,k) for k in K)
    def expand(L,K): return {add(x,k) for x in L for k in K}
    i=len(gs)
    W={b}
    while i:
        j=i-1
        while j and qs[j-1]==qs[i-1]: j-=1
        todo=list(gs[j:i]); q=qs[i-1]
        while todo:
            classes={}
            for idx,g in enumerate(todo): classes.setdefault(canon(g,K),[]).append(idx)
            pick=None
            z=canon(Z,K)
            if z in classes: pick=(classes[z],1)
            else:
                for key,ids in classes.items():
                    v=key; order=1
                    while v not in K: v=add(v,key); order+=1
                    if len(ids)>=order-1:
                        pick=(ids[:order-1],order); break
            if pick:
                ids,order=pick; g=todo[ids[0]]
                for idx in ids: W=step(W,todo[idx],q)
                if order==1: drops+=len(ids)
                else:
                    oldK=K; K=set(oldK); v=Z
                    for _ in range(1,order):
                        v=add(v,g); K.update(add(k,v) for k in oldK)
                    counts={}
                    for x in L:
                        y=canon(x,K); counts[y]=counts.get(y,0)+1
                    L={y for y,c in counts.items() if q=='E' or c==order}
                    bundles+=1
                for idx in reversed(ids): todo.pop(idx)
            else:
                g=todo.pop(); W=step(W,g,q); V={canon(add(x,neg(g)),K) for x in L}
                L=L|V if q=='E' else L&V; D+=1
            transitions+=1; peak=max(peak,len(L))
            assert len(L)<=2**D and expand(L,K)==W
        i=j
    assert expand(L,K)==reference
    return transitions,bundles,drops,D,peak

if __name__=='__main__':
    count=steps=bundles=drops=0
    mod=(2,3); G=list(product(range(2),range(3)))
    for gs in product(G,repeat=3):
      for qs in product('EA',repeat=3):
       for b in G:
        t,u,v,_,_=check(mod,gs,qs,b); count+=1; steps+=t; bundles+=u; drops+=v
    rng=Random(328)
    for _ in range(2000):
        mod=(2,2,3,3); G=list(product(*(range(q) for q in mod)))
        gs=rng.choices(G,k=rng.randrange(1,11)); qs=rng.choices('EA',k=len(gs)); b=rng.choice(G)
        t,u,v,_,_=check(mod,gs,qs,b); count+=1; steps+=t; bundles+=u; drops+=v
    for q in 'EA':
        check((2,3),[(1,1)]*5,[q]*5,(0,1))
    print(dict(games=count,transitions=steps,bundles=bundles,zero_drops=drops,discrepancies=0,extra_order6_controls=2))
```
