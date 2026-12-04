# BFP-1 | Binary frontier projection
2026-12-04 | Low Space Compatibility | P vs NP OPEN.
Parents FCD b3993bc4d5a64ca866109bd6c18c7e0420989e22, ISR 6e1277d2873a9fa4f2dd4036576a3cf5d08a0b01, IEC 534eaf4ecc350e2e923701c6386f0dc819876392, synthesis CQC a74a2f9bac92fc879853120a8e1bc8753ea19a86. Read AGENTS, routing, CURRENT_HANDOFF and peer logs. No novelty, registry or release approval.

## Exact DP
Explicit acyclic binary branching program D, U nodes, topologically numbered, query label x_v, successors u_b. P(v) union labels before v on paths to v, F(v) union labels on suffix paths including v, L(v)=P(v) intersect F(v), max size w. Conservative P over all predecessor paths also works. G_v(a)=1 iff every full assignment extending complete assignment a on L(v) yields GOOD from v. Terminals constant. For edge v->u_b let K=L(u) intersect (L(v) union {x_v}). Compute P_edge(k)=AND over G_u(t) for t on L(u) restricting to k on K. Then G_v(a)=AND over b compatible with a(x_v), or both if x_v absent, of P_edge((a union {x_v=b}) restricted to K).
Proof: any constrained parent variable relevant to the child suffix belongs to P(u) and F(u), hence L(u), including x_v if relevant. Additional child frontier variables freely assignable. A child bad completion consistent with K extends to parent constraints by changing only variables outside F(u); branch and child suffix preserved. Conversely every parent counterexample induces such a child completion. Induction. Root L empty tests all padded candidates. This is not binary partial-observation forward reachability; it is universal backward projection, overcoming FCD ternary overhead.
One pass per edge over child table to AND into projected slots, then parent lookups. T=soft-O(sum_v 2^|L(v)| + sum_edges 2^|L(child)|)<=soft-O(U 2^w), log-word bit-cost polylogs. Reverse topo retain until last parent processed. Let r max simultaneously retained tables incl current output and two scratch projections: S=soft-O(r 2^w). CM=sum allocated table bits times actual live durations + scratch/metadata residency; <=TS. Charge initialization/deletion, dynamic map, read-only indexed annotations and probes. Acquisition and validation T0,S0,CM0 separate; acquired materialized annotations contribute residency, virtual access charged. General P/F bitsets soft-O(U^3) T, O(U^2) bits; no cheap acquisition assumed. Zero SAT calls after supplied DAG. No free proof output or external lookup.

## Formal lifting (conditional)
Use unchanged FCD/SBP F_A,R_A,G_(s,B), ordinary proof embedding and B>=s with slack. Supply actual node recurrence semantics E_v(C), GOOD terminal derivations, root alignment to defect, diagonal equivalence. A=total encoded premise length, a0=max actual formula length incl graph and code. Derive Dom and cube(t)=>E_u for every true table entry. For each edge group P_edge(k)=1, eliminate child-only bits by pairing cube implications differing in one bit, excluded middle. Groups partition child assignments; O(2^|L(u)|) inference templates per edge, not per parent. Then derive each true parent cube implication with node recurrence. Root true gives original G. Fixed line-list proof encoding with earlier-line refs and poly(w,log(s+B+U+A)) per template: Lproof<=O(A)+soft-O(U 2^w poly(w+1)(a0+1)). With log B=O(log s), a0 polylog(s), A<=s^(1-eta), U=s^(alpha+o(1)), w=omega log2 s+o(log s), alpha+omega<1 is forbidden for these simultaneous certified parameters, improves FCD alpha+omega log2 3<1. Example alpha=.4 omega=.45: .85 vs 1.1132. Formal proof existence only, not machine checked; actual streaming needs line references/recomputation and acquisition.

## Resources and barriers
If P=NP explicitly assumed and a uniform all-input exact SAT rejection DAG compiler gives U=n^(u+o(1)), w=omega log2 n, r=n^(r0+o(1)), fully charged acquisition and retained annotations, then T<=T0+n^(u+omega+o(1)), S<=max(S0,n^(r0+omega+o(1))) plus retained annotations. Example u=1,omega=.1,r0=.2 gives (1.1,.3), FLMV margin .43099 if all acquisition included. FLMV Cor5.8 & Thm3.4 screenshots pp18,7 https://lance.fortnow.com/papers/files/tst.pdf ; project (1.2,.5) slack 1/90. Restricted unconditional DP not all-input compiler. AFEC, gamma*q<1, q_k*(beta+(1-beta)/(k+1))<1 still conditional, fixed-rank vs growing rank, different solver exponents. IEC hard full histories not necessarily hard decisions. SIUC external caps not compulsory literal self-inclusion. Binary clock distinct unary cap. Beame-Kornerup https://eccc.weizmann.ac.il/report/2023/005/ sorting soft-Omega(N^2), MM Omega(N^6/T) stated models; no SAT transfer. CM<=TS not converse. Kannan https://hdl.handle.net/1721.1/149016 forall k exists L_k, not common exponent. Williams https://doi.org/10.1145/3717823.3718225 space only; Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ rule ceiling only. Dechter https://ics.uci.edu/~dechter/publications/r76A.pdf bucket elimination motivates projection. Pudlak-Thapen v2 https://arxiv.org/html/2606.10535v2 Lemma3.2 requires existing proof and S2^1-provably correct PV decoder; no semantic-to-formal shortcut. Khaniki https://arxiv.org/abs/1904.01362. No unrestricted PC/PCR/DNNF/pebbling/communication/cell-probe transfer, ETH/SETH or barrier bypass. Proof length not runtime.

## Executed checker (Python 3)
3000 random DAGs, 99693 exact suffix entries, 163063 projection groups, zero discrepancies. Not memory benchmarks or machine checked arithmetic.
```python
from itertools import product
import random
rng=random.Random(20261204)
cases=entries=groups=0
for _ in range(3000):
    U=rng.randrange(1,30); k=rng.randrange(1,8)
    lab=[rng.randrange(k) for i in range(U)]
    edge=[(rng.randrange(i+1,U+2),rng.randrange(i+1,U+2)) for i in range(U)]
    past=[set() for i in range(U+2)]; fut=[set() for i in range(U+2)]
    for i in range(U):
        for j in edge[i]: past[j]|=past[i]|{lab[i]}
    for i in reversed(range(U)): fut[i]={lab[i]}|fut[edge[i][0]]|fut[edge[i][1]]
    live=[sorted(a&b) for a,b in zip(past,fut)]
    tab=[None]*(U+2); tab[U]={():False}; tab[U+1]={():True}
    for v in reversed(range(U)):
        x=lab[v]; p=[]
        for b,u in enumerate(edge[v]):
            K=sorted(set(live[u])&(set(live[v])|{x})); agg={}
            for t,val in tab[u].items():
                m=dict(zip(live[u],t)); key=tuple(m[j] for j in K)
                agg[key]=agg.get(key,True) and val
            p.append((K,agg)); groups+=len(agg)
        tab[v]={}
        for t in product((0,1),repeat=len(live[v])):
            a=dict(zip(live[v],t)); good=True
            for b in ([a[x]] if x in a else [0,1]):
                K,agg=p[b]; key=tuple(b if j==x else a[j] for j in K)
                good &= agg[key]
            tab[v][t]=good
    for v in range(U+2):
        brute={}
        for a in product((0,1),repeat=k):
            j=v
            while j<U:j=edge[j][a[lab[j]]]
            key=tuple(a[z] for z in live[v]); brute[key]=brute.get(key,True) and j==U+1
        assert brute==tab[v],(v,brute,tab[v])
        entries+=len(brute)
    cases+=1
print(cases,entries,groups)
```
First OPEN: derive jointly small DAG/frontier/live-table schedule and formal coverage from actual solver code including acquisition. Receiving reviewers Circuit Diagonalization (formal projection), Strategy DAG (residency/references), Short Query Compiler (annotation cost), Synthesis (CQC same-R cap).
