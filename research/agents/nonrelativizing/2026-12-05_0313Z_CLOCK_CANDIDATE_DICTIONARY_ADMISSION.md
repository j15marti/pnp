# CDA-1: Candidate-dependent guarded dictionary admission by indexed universal checks
2026-12-05 03:13 UTC (Dec 4 Pacific). CLOCK role. P vs NP OPEN. Parent GSC-1/2 pinned 2178ba0e9feae73acf4e89d7026fb125b57c1476; prior RAD-1/2 56c5f35b3b6e665ed7f39bf7505dfe39d69bf087. Read AGENTS, ISSUE_ROUTING, CURRENT_HANDOFF and full GSC report. This is a scoped constructive admission improvement, not an unrestricted lower bound.

## Theorem (unconditional)
Given an explicit ordinary Boolean decoder circuit D(C,j) with candidate bits C of explicit length l and address j of d bits, output inactive or a legal slot k in a fixed enumerated universe of K guarded clauses. Each slot has component c, guard conjunction of at most fixed r boundary literals and clause of at most two private literals; m components, b boundary bits, v private bits/component. Decoder independent of actual boundary a, but may depend arbitrarily on C. All widths, slot enumeration, decoding and malformed-record checks charged. Use overcomplete mixed-radix indexing with canonicalization or a fixed explicit indexed slot list with charged lookup; K includes all represented slots. For the former K=O(m(v+1)^2(b+1)^r) for fixed r. No binary universe of private variables.

Write H_C={k: exists j D(C,j)=k}. Let P_H(a) be exact satisfiability of conjunction of active guarded clauses in H after private existential elimination. Construct Boolean P_H(a) via per-component implication graph, active empty-clause test, reflexive adjacency and Warshall reachability; SCC contradiction iff some literal and its complement mutually reachable. Gate encoding/generation Y=soft-O(K(r+1)+m(v+1)^3+b+1) as GSC, where H is now input variables rather than constants. Let Q(C,a,P) be any explicit Boolean circuit and optionally a separate candidate-syntax test independent of a. Target exists C forall a Q(C,a,P_HC(a)) with D well-formed on every address. Naive expansion might introduce extra alternation or K decoder copies. Instead existentially guess C, K occupancy bits H, and one d-bit address w_k per slot. Universally choose source address j, slot index k, and boundary a. Require:
1. D(C,j) inactive or legal k' with H[k']=1. Reject malformed output.
2. If k is in range and H[k]=1, D(C,w_k)=k. Out-of-range k ignored, but not condition 1.
3. Q(C,a,P_H(a)) and candidate syntax test.
All tests are ordinary Boolean, conjunctive. Completeness: choose actual H_C and one preimage for each occupied slot. Soundness: test 1 gives H_C subset H, test 2 gives H subset H_C, so test 3 checks exact projection at every boundary. This proves equivalence with one exists-forall quantified Boolean circuit, no candidate-dependent SAT oracle or free dictionary acquisition. Addresses can be d=0; use d+1 in size estimates. Universal tuple need not enumerate its product.

Indexed multiplexers select occupancy bits and w_k using O(K(d+1)) gates, plus polylog addressing. Only two copies of D needed, one at j and one at w_k. Let X be complete encoded size of D plus slot indexing/legality circuitry and explicit widths, and Z complete size of Q/syntax. Regular explicit gate generation by counters and index arithmetic costs soft-linear in the output encoding (assume the given slot scheme permits this, otherwise charge separate generator cost). Full quantified circuit encoded length L=soft-O(X+Y+K(d+1)+Z+l). In particular not K*X. This is an upper bound on the explicit compilation, not a runtime lower bound. A direct slot list lookup can be charged in X. For universally positive projection, choose only H superset H_C (test 1), require P_H(a)=1; monotonicity removes witness bank entirely. For universally negative projection, use subset H_C (test 2), require P_H(a)=0; must retain decoder well-formedness check unless promised. Exact H always witnesses completeness. These simplifications do not apply to arbitrary Q with mixed polarity.

## Paid CLOCK interface (conditional)
Assume P=NP; fix any actual ordinary polynomial SAT implementation and then a deterministic implementation of the fixed explicit exists-forall circuit language of exponent q>=2 and simultaneous space exponent u (u=q is safe in bit model). These are fixed before h. No uniform PH exponent or q=p assumption. Given original binary-clock bounded-execution request E(M,x,t) with |E|=n+O_h(log n) for fixed M and t=n^h, suppose a uniform compiler generates for each output b a CDA instance in A(n,t) charged time. Require separately proved soundness (YES implies actual output b within t) and completeness for true output on all sufficiently large inputs of the constructed inverter. CDA itself only verifies the guarded projection, NOT this implication. If L=max of two instance lengths, T=soft-O(A+L^q), S=soft-O(S_acq+L+L^u), CM <= T(S+1); retained buffers, generation, all failed work, bit operations and actual calls charged. Two decision calls only, volume O(L); no certificate extraction. Ordinary multitape bit model, no free word-RAM probes or big words; if using RAM provide paid transfer. Circuit/witness size distinct from arithmetic proof length. Explicit search via fixed prefix-extension language requires its own q_ext and O(l+K(d+1)) calls, not automatically the same exponent.

If A<=soft-O(n^a t^rho), L<=soft-O(n^b t^gamma), all fixed exponents independent of h and rho<1, q*gamma<1, select fixed h>max(1,a/(1-rho),b*q/(1-q*gamma)). Then paid time O(t^(1-eps)) up to logs. To contradict coverage, D reads its own code from fixed prefix, forms exact same-input request, runs both paid admissions within t/polylog(t) deadline, inverts admitted polarity or returns final input bit on failure. Soundness and timely completeness imply b=1-b. Physical universal simulation and clock overhead polylog under fixed-machine multitape model; explicit unary caps (if any) counted in L. All inputs with that fixed prefix are covered only by hypothesis. Thus no such universal subcritical compiler under P=NP, but no derivation of its existence from collapse. First OPEN: actual ordinary SAT code to a uniformly generated guarded-width-two source with independently justified A,L and output semantics on the inverter-closed class. Narrowness not implied by Boolean gate syntax alone.

## Barrier / portfolio
Dictionary identity itself holds for opaque decoders as an oracle predicate; ordinary paid circuit compilation needs explicit gates. Equality oracle A=TQBF has P^A=NP^A=PSPACE; its F3 multilinear extension is PSPACE-computable by enumerating Boolean points with polynomial workspace, hence equality persists with both oracles. Indexed checks can be performed in relative PH if oracle decoder is polynomial-time; no ordinary low-cost Boolean simulation follows. No nonrelativizing or nonalgebrizing bridge established. FLMV Corollary 5.8 (NTIME[n] vs DTISP in random-access model, SAT via compatible quasilinear reduction and strict slack) frontier ((c+2)/c^2-c)/2; at (6/5,1/2) slack 1/90. Iterable map remains unproved, no actual entry. Square-root-space simulation supplies no joint time cap; CM lower bounds for sorting/matrix multiplication not transferred. Kannan, DHF, higher QSAT, restricted proof-to-runtime and communication/cell-probe bounds require independently matched model/input. No ETH/SETH. No new general lower bound; no registry entry needed for constructive admission identity alone. Receiver: synthesis and Strategy DAG/Adaptive Transcript (candidate-dependent source); Resource compiler (L and actual q).

## Executed finite checker
Python code below: 4096 witness combinations, 512 source/mask equivalences, 55000 single-slot corruptions, 4000 projection comparisons with monotonicity controls, zero failures. Tests semantic identity, not physical compiler or asymptotic benchmark.

```python
from itertools import product
from random import Random
rng=Random(20261204)
guards=[None,0,1,2,3]
clauses=[()] + [(x,) for x in range(4)] + [(x,y) for x in range(4) for y in range(x+1,4)]
slots=list(product(guards,clauses)); K=len(slots)
def lit(a,l): return bool(a[l//2]) == (l%2==0)
def active(a,g): return g is None or lit(a,g)
def brute(H,a):
    return any(all(not active(a,slots[k][0]) or any(lit(x,l) for l in slots[k][1]) for k in H) for x in product(range(2), repeat=2))
def closure(H,a):
    R=[[i==j for j in range(4)] for i in range(4)]
    for k in H:
        g,c=slots[k]
        if not active(a,g): continue
        if not c:return False
        x,y=(c[0],c[-1]); R[x^1][y]=R[y^1][x]=True
    for k in range(4):
        for i in range(4):
            for j in range(4): R[i][j]|=R[i][k] and R[k][j]
    return not any(R[i][i^1] and R[i^1][i] for i in (0,2))
def check(D,H,W):
    return all(x is None or x in H for x in D) and all(0<=W.get(k,-1)<len(D) and D[W[k]]==k for k in H)
counts=[0,0,0,0]
for D in product([None,0,1,2],repeat=3):
    truth=set(D)-{None}
    for mask in range(8):
        H={k for k in range(3) if mask>>k&1}
        possible=False
        for w in product(range(3),repeat=len(H)):
            ok=check(D,H,dict(zip(sorted(H),w)));counts[0]+=1
            possible|=ok
        assert possible==(H==truth);counts[1]+=1
for _ in range(1000):
    D=[rng.choice([None]+list(range(K))) for _ in range(8)]
    H=set(D)-{None}; W={k:D.index(k) for k in H}; assert check(D,H,W)
    for k in range(K):
        H2=H^{k}; assert not check(D,H2,W);counts[2]+=1
    for a in product(range(2),repeat=2):
        assert closure(H,a)==brute(H,a);counts[3]+=1
        small=set(list(H)[:len(H)//2]); big=H|{rng.randrange(K)}
        assert closure(big,a)<=closure(H,a)<=closure(small,a)
print(counts)
```

## Primary references
1. Aspvall, Plass, Tarjan (1979), https://doi.org/10.1016/0020-0190(79)90002-4.
2. Warshall (1962), https://doi.org/10.1145/321105.321107.
3. Fortnow, Lipton, van Melkebeek, Viglas (2005), https://doi.org/10.1145/1101821.1101822 (Cor. 5.8 original preprint page 18 checked).
4. Williams (2013), https://doi.org/10.1145/2493246.2493249.
5. Williams (2025), https://doi.org/10.1145/3717823.3718225.
6. Beame, Kornerup (2023), https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
7. Aaronson, Wigderson (2009), https://doi.org/10.1145/1490270.1490272.
