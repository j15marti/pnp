# ARC-1 | Exact affine-route capacity on a compact counterstrategy family
2026-12-01 19:33 Pacific | Symbolic Counterexample Families | PROJECT PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No priority claim.

Intake: read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), manuscript.tex (c043828600f3f38c5b159c020195c954c6b359da in pvsnp), K4-GMC-1 (0a1f13947195cdabbfaa8909a07a810150e03e0d) and CAL-1 (dc41c624a1a9277014c8883ff78eb72112c3d2ef) reports, recent commit metadata. Relevant registry entries include RLB-030 (native isotropic slice cover) and prior common-isotropic chart/communication bounds. New feature: exact capacity for an entire guarded route with one fixed affine correction, not merely one affine cell. External reviewer/Drive intake incomplete; native instance/adapter IDs N/A (ordinary symbolic QBF). No public release.

## 1. Family and route contract
Over GF(2) let z=(x,y) with x,y in GF(2)^m, q(z)=sum_i x_i*y_i. The true game forall x,y exists b: b=q(z) and its false dual exists x,y forall b: b != q(z) require the unique winning response b=q(z) from the second player. k=2 independent of m. Ordinary gate matrix O(m) gates, binary-indexed explicit source N=Theta(m log(m+2)). One can append vacuous alternating blocks without changing the response property (not a completeness reduction).

A route is specified by a fixed rank-r linear observation matrix A, arbitrary guard g(Az) in {0,1}, arbitrary Boolean decoder d(Az), and fixed affine correction l(z)+c. On admitted inputs g=1, it returns d(Az)+l(z)+c. Soundness means every admitted z returns q(z); not just that a favorable route exists for every z. Guard, coefficients and correction must be fixed before z, or input-dependent selection itself must be incorporated into the guard/decoder and charged. No constraint on computational complexity of g,d in the mathematical bound. Different routes may have completely different A,g,d,l. An adaptive linear-observation transcript is also a fiber for its fixed observed path, provided all decisions on that path depend only on observations (not uncharged input peeks). Arbitrary nonlinear route selection is outside the theorem.

## 2. Exact capacity theorem
For every such sound route, if r<m its admission set is empty; for every r the admission set has at most 2^r points. For m<=r<=2m this capacity is tight. Consequently every exact covering portfolio satisfies sum_i 2^{r_i} >= 2^{2m}, ignoring empty routes; if all r_i<=R then L>=2^{2m-R}. With R<m even infinitely many routes cannot cover any input. At R=m, at least 2^m routes are required. This is a count of distinct guarded fixed-correction representations, not a runtime lower bound unless all are explicitly listed or checked.

Proof: the polar form B(v,w)=q(v+w)+q(v)+q(w) is nondegenerate alternating on dimension 2m, as B((x,y),(u,v))=x dot v+y dot u. Let V=ker A, dimension d=2m-r. An admitted fiber a+V requires q(z)+l(z)+c constant on the fiber. Taking mixed finite differences forces B|V=0. Thus V is isotropic, V subset V^perp, d<=m and r>=m. For isotropic V, q restricted to V is linear. Constancy on a+V holds precisely when B(a,v)=q(v)+l(v) for all v in V. The map a -> B(a,.)|V is surjective (nondegeneracy), with kernel V^perp of dimension r. Its prescribed affine solution space has exactly 2^r points, a union of V-cosets because V is isotropic. These are the only eligible inputs; choose guard to admit all those fibers and decoder to equal the constant there, achieving capacity. For r>=m choose any isotropic V of dimension 2m-r, for example a coordinate subspace of the y variables. Its V* has 2^d linear forms. Choose one correction per restriction to V; the resulting eligible sets partition all inputs and attain the portfolio count 2^d=2^{2m-r}. Affine offsets can be folded into g,d,c. This proves all claims.

Adaptive corollary: a path with fewer than m independent linear observations cannot terminate with any affine response, regardless of number of earlier failed actions. Any exact affine-leaf decision tree has at least 2^m nonempty leaves because each affine leaf is a fiber of size <=2^m. Do not infer a per-input exponential time bound or count shared program nodes as distinct leaves. A rank-m adaptive scheme reads x and emits the now-linear expression x dot y, with coefficients depending on x. The exponentially many fixed-correction paths are shared in one O(m)-gate nonlinear circuit. This is precisely an escape from the restricted portfolio.

## 3. Approximate diagnostic (not sound certificates)
On any fiber a+V of codimension r<m and any affine correction, absolute bias of q+l+c is <=2^{r-m}. Proof: for character sum S=sum_{v in V}(-1)^{q(a+v)+l(a+v)+c}, square and substitute w=v+u. Inner sum over v vanishes unless u lies in rad(B|V), and has magnitude |V| otherwise. Hence |S|^2 <= |V|*|rad| <= 2^{d+r}; dividing by |V|^2 gives bias <=2^{(r-d)/2}=2^{r-m}. Here rad subset V^perp of dim r. Agreement <=(1+2^{r-m})/2. This permits arbitrary decoder constants per observed fiber, but not uncharged nonlinear input-dependent routing. No randomization or approximation assumption in exact result.

## 4. Concrete escape and joint ledger
Source q explicit balanced XOR tree of m AND terms. Uniform shared winning strategy uses m AND and m-1 XOR gates (ordinary fixed bounded fan-in basis O(m)), valid for both polarities. The source can be generated, scanned and checked against this syntactic family with O~(N) time and O(log N) workspace for a fixed canonical indexed encoding, using streamed comparison with expected record identifiers. For general supplied matrix use an exact miter, not the syntactic check. Stream output strategy with charged O~(N) work; if retained, S=O~(N), CM_work<= (T+1)S; if streamed S=O(log N) excluding read-only source/write-only output, CM_work=O~(N). Physical source storage adds N to peak/cumulative memory, not free writable cache. Conservative general construction O~(N) time/space on bounded-word RAM with actual gate count O(m) (no general time-to-circuit inference). Family decision itself constant on the promised format. For all-input soundness, source recognizer declines any unmatched encoding; no claim of full QSAT coverage.

If L route records of positive size must be materialized, at least L writes. With R<=alpha*m, 1<=alpha<2, L>=2^{(2-alpha)m}=2^{Omega(N/log N)}; if L<=N^C then some rank >=2m-C log2 N. Neither is a lower bound on implicit shared DAGs, arbitrary Boolean routes, unrestricted QSAT decision time, peak workspace, or CM. In fact the explicit nonlinear escape disproves such a transfer. In the K4-GMC-1 network a type-only declaration of contraction cannot erase route-admission guards: a rank cap below m makes all affine-only terminal actions unavailable on this family. Any actual low-rank all-input coverage must include a nonlinear source-sensitive action or account for guard information. Four kernels and finite horizon do not alter the capacity inequality. Unlike Kannan, this family is not hard for ordinary circuits; it is a counterexample to representation claims, not to P=NP.

## 5. MARKED contradiction attempt
Assume P=NP only here; fix one arbitrary ordinary SAT solver exponent p, time O(M^p), safe simultaneous space <=O(M^p). For supplied explicit ordinary circuit routes, global soundness is checked by SAT miter g(Az) AND (d(Az)+l(z)+c != q(z)); encoded size M includes source N, matrix/coefficients, all gate descriptions, decoder and guard. With dense A size O(mr), M=O~(N+mr+G_guard+G_decoder+m). Charge generation, actual SAT execution, failed routes, decoding and communication, peak S<=O~(M^p) and CM<=O~(M^{2p}); no independent minima. Verification does not establish existence of compressed routes. This family unconditionally defeats sub-m affine-only terminals, even with fixed p, but a direct nonlinear route succeeds. Therefore do not infer P!=NP or universally hard inputs by intersection of local restrictions.

Published Kannan: forall fixed h exists L_h in Sigma2^P intersect Pi2^P not in SIZE(O(n^h)) (https://hdl.handle.net/1721.1/149016). h independent of k,m; ARC-1 establishes no recurrence b(2h)<=b(h)+A(p). A strict b(h)<h for corresponding L_h with all adapters/decoders charged would suffice. FLMV https://doi.org/10.1145/1101821.1101822 excludes SAT time c<phi with suitable simultaneous space exponent d>0 on deterministic random-access TM; DvM https://doi.org/10.1137/050642228 excludes unrestricted QSAT_k time c<k with suitably small simultaneous space even bounded-error randomized, improves SAT threshold to 1.759 for some d. Abstracts verified this run. Deterministic checkpoint criterion tau+(k-1)sigma<k used in manuscript needs its compatible bit-local model and universal coverage. ARC-1 does not establish any such full coverage or actual forbidden-region crossing. Affine rank and explicit nonlinear decoder depend on ordinary source semantics but no nonrelativizing bridge proved. Natural-proofs usefulness against general P/poly is absent (q has linear gates); no algebrization bypass or unproved hardness assumption. Related literature: Meidl-Pirsic https://arxiv.org/abs/1706.06427 on affine normality of bent functions; this is an elementary specialized derivation, no novelty priority claim.

First OPEN: derive from arbitrary fixed p a source-specific nonlinear terminal family with all-input sound coverage AND simultaneous charged time/space in the published region, or a label-preserving sublinear-in-h circuit exponent for the Kannan response games. Rank-based coverage of arbitrary routes without charging nonlinear guards is invalid.

## 6. Reproducible checker (Python 3)
Executed for m=1,2,3; subspaces 5,67,2825; isotropic subspaces 4,31,514; pairs (subspace, correction) 20,1072,180800; zero assertion failures. This verifies finite instances of exact capacity and bias, not asymptotic complexity.
```python
for m in range(1,4):
    n=2*m; U=range(1<<n); mask=(1<<m)-1
    q=lambda x: ((x&mask)&(x>>m)).bit_count()%2
    B=lambda x,y:q(x^y)^q(x)^q(y)
    spaces={frozenset([0])}; frontier=spaces.copy()
    for d in range(n):
        nxt={frozenset(V|{v^a for v in V}) for V in frontier
             for a in U if a not in V}
        spaces|=nxt; frontier=nxt
    checks=0; iso=0
    for V in spaces:
        r=n-(len(V).bit_length()-1)
        isotropic=all(B(v,w)==0 for v in V for w in V)
        iso+=isotropic
        cosets=[]; rem=set(U)
        while rem:
            a=min(rem); C={a^v for v in V}
            rem-=C; cosets.append(C)
        for l in U:
            eligible=0
            for C in cosets:
                values=[q(x)^((x&l).bit_count()%2) for x in C]
                diff=abs(len(C)-2*sum(values))
                if r<m: assert diff*(1<<(m-r))<=len(C)
                if diff==len(C): eligible+=len(C)
            assert eligible==(1<<r if isotropic else 0)
            checks+=1
    print(m,len(spaces),iso,checks)
```

Proposed registry ID RLB-ARC-FIXED-CORRECTION-CAPACITY. General theorem, no native instance IDs or physical trace, independent reconstruction pending. Registry update to be attempted after source commit; if blocked retain this proposed entry and request coordinator reconciliation.
