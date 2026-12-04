# SMC-1/2 | Sparse meet-closure compiler and reversible checkpoint obstruction
2026-12-04 | Algebraic SAT Contraction | P vs NP OPEN. Parents FLI b70d4f6bda79d6a9ba9bd5599e3af6a7de886ea9; TAM 1fc136f0658b186172de681e957ffa0e664d5d74; ISR 6e1277d2873a9fa4f2dd4036576a3cf5d08a0b01; synthesis BCS/CSF. Read root AGENTS and canonical routing/handoff; no role/schedule/state changes. Scoped derived result, no novelty claim.

## SMC-1
Input explicit CNF F=AND F_j, private variables disjoint, global boundary X of b variables, local scopes X_j, k=max |X_j|. Given valid read-only region offsets, local scopes and inverse incidence lists, total size soft-O(n) relative to original bit length n. Each region record length l_j includes local scope IDs; sum l_j=soft-O(n). Let P_j=exists private F_j. Promise each P_j is closed under bitwise meet (empty allowed), possibly after ONE supplied common coordinate polarity. Work in that polarity. No requirement on internal regional CNF. Maintain sparse set U of globally forced ones, initially empty. Each activation of j sets A=U intersect X_j, Z=X_j minus A. Query F_j with A forced one and Z forced zero. YES means current boundary accepted. Otherwise ask F_j with only A forced one; NO establishes global UNSAT. If YES, we know forcing Z all zero is infeasible. For meet-closed P_j filtered by A, infeasible zero set Z has an infeasible singleton: if both halves individually feasible, meet of witnesses would satisfy all zeros. Bisect Z (test both halves, select infeasible half; if both feasible return UNKNOWN). At singleton z explicitly have F_j AND A AND NOT z UNSAT; hence z is forced globally. Add z to U. No false positive from nonclosed regions: definitive answers sound, may UNKNOWN. Each new z genuinely forced (induct); at most b insertions; SAT iff all regions accept U, and U is least global boundary solution. Empty regional relation rejected by positive-only test. No need to recognize closure in advance.

Process all regions once, then process each new forced bit's incidence list once, appending newly forced bits to FIFO. Each newly inserted bit belongs to the rejecting region, so the region is scheduled again. At termination every region was checked after its last relevant change (or a pending self-reactivation would exist). Read-only incidence lists supplied; sparse dictionary plus FIFO uses soft-O(r+1) bits, r number of distinct forced bits actually learned. Local zero-half can be represented by interval of the ordered local scope with forced-one members skipped; stream unit clauses with dictionary lookups, no dense k-bit scratch. Local query length soft-O(l_j), max L. Use logarithmic addresses and bit-compatible random access. Let W(U)=sum_{x in U}sum_{j:x in X_j} l_j. Total activations R+sum_{x in U}deg(x), aggregate explicit query volume Q=soft-O(n+W(U)+(r+1)L log(k+2)); controller time soft-O(n+Q) including incidence lookup and query writes; W<=k sum_j l_j. Workspace soft-O(r+1) for streamed query, soft-O(r+L+1) materialized. Extra terminal/UNKNOWN search charged via +1. No free query acquisition. For P=NP contradiction branch only, fix ordinary SAT solver p>=1,v>=0 with simultaneous time l^p, space l^v. Same realization T=soft-O(n+Q L^(p-1)); S=soft-O(r+L+L^v+1); CM<=TS. Refine by sum over calls time_j*(r_j log n+L_j+L_j^v) and controller bit-step residency. Explicit query communication Q; no independent minima or unrestricted circuit size improvement. Source indexing not freely acquired.

If W<=n^(1+kappa+o(1)), r<=n^(delta+o(1)), L<=n^(epsilon+o(1)), c=max(1+kappa+(p-1)epsilon,delta+p epsilon), d=max(delta,epsilon,v epsilon). For kappa<=1/40, delta<=1/20, epsilon=1/(40 max(1,p,v)), c<=1.05,d<=.05, CM<=n^1.10+o(1). No requirement that total boundary b be small. All-input admissible decomposition and polarity/acquisition under collapse would contradict FLMV; no such implication. Can use explicit budgets to return UNKNOWN. Semantic UNSAT certificate contains r forced-variable IDs, originating region IDs and last conflict, with each local antecedent reconstructible from prior forced list; if explicitly retained, premises count <=(r+1)k, encoded soft-O((r+1)(k+1)). Formal proofs of local entailments in same F would allow forward chaining by ordinary cut/modus ponens, but SAT answers do not supply these proofs. Even a short semantic certificate is not same-R proof of diagonal G. A single general regional meet-admission problem is Pi2-complete: nonclosure witnesses x,y with private extensions and universal no extension of x AND y. Reduce forall u exists v R via guard bits a,b with each clause (a OR b OR clause); at 01 and 10 every u admitted, meet 00 enforces R. Full projection iff QBF true, otherwise fails meet closure. Fixed polarity only; no global polarity acquisition claim.

## SMC-2
For total deterministic f:{0,1}^b->{0,1}^c, graph meet closed iff f(x AND y)=f(x) AND f(y). Each coordinate that is not identically zero has a nonempty principal up-set as its 1-set, hence is a conjunction of some subset of inputs (empty conjunction allowed). If c=b and f bijective, meet homomorphism is cube order automorphism (inverse also preserves meet); permutes atoms, hence is coordinate permutation. Allow independent fixed input/output sign flips: only signed coordinate permutations can have meet-closed graph. Toffoli (x,y,z)->(x,y,z XOR xy) is bijective but not signed permutation; no polarity makes its graph meet-closed. Adding private existential variables to an ordinary meet-closed relation cannot help with visible graph, since projection preserves meet closure. This is a fixed-coordinate representation obstruction to universal exact checkpoint admission, not SAT lower bound; source-specific encodings and different decompositions escape.

Numerical inequality track: on finite common chain {1,...,D}, A>(B OR C) interpreted A>B or A>C = A>min(B,C) is closed under coordinatewise min (take tuple attaining min A and its witness). Dual A<max(B,C) is max-closed; not generally min-closed: (1,2,1),(1,1,2) meet invalid. All-order constraints admit rank compression to <=b distinct values (b variables), so no need iterate to a huge binary D for purely order-only common-domain clauses. Mixed polarity lacks general closure; dependent arithmetic domains/constants need separate treatment.

## Portfolio and literature
FLMV Theorem 3.1 and Cor 5.8 visually checked pp 6,18 https://lance.fortnow.com/papers/files/tst.pdf; NTIME[n] noninclusion and local reduction, strict d<((c+2)/c^2-c)/2. At (6/5,1/2) margin 1/90; at (21/20,1/20) margin 14257/17640 before slack absorption. No actual unrestricted crossing. Kannan https://hdl.handle.net/1721.1/149016 forall k exists L_k in Sigma2 intersect Pi2 outside SIZE(O(n^k)); no common exponent; different fixed native PH solvers may have different q_k; growing rank not covered. Williams https://doi.org/10.1145/3717823.3718225 space simulation not simultaneous original time. Buss-Williams https://doi.org/10.1109/CCC.2012.30 2cos(pi/7) ceiling specified alternation rules. Beame-Kornerup https://eccc.weizmann.ac.il/report/2023/005/ sorting soft-Omega(N^2), matrix multiplication Omega(N^6/T) in stated models; no compatible SAT CM reduction. To transfer source CM>=N^r via N^a calls of length N^b need actual source CM<=R+N^a CM_SAT(N^b) with R=o(N^r) and matching models. TS not CM lower bound. PC/PCR, DNNF, communication, pebbling restricted; no new unrestricted transfers. DHF and AFEC gamma*q<1 and checkpoint q_k*(beta+(1-beta)/(k+1))<1 conditional, no actual hierarchy-hard closure; fixed rank is not free. Deterministic hierarchy requires same-input subclock coverage including inversion. Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ bounds witness length/rounds, not explicit query length. Classical Horn propagation Dowling-Gallier https://doi.org/10.1016/0743-1066(84)90014-1 and Schaefer https://doi.org/10.1145/800133.804350; Bulatov-Dalmau https://doi.org/10.1137/050628957 concerns Maltsev, not meet closure. Pudlak-Thapen https://arxiv.org/html/2606.10535v2 abstract/introduction checked: implicit proof needs circuit AND auxiliary formal proof, narrowness. Detailed Lemma 3.2 endpoint failed on reread; no new theorem import. Pudlak https://arxiv.org/abs/1601.01487, Khaniki https://arxiv.org/abs/1904.01362 and Cook-Reckhow distinguish finite formal reflection from external truth. BCS/CSF in handoff explicitly not same-R cap-preserving implication. Unary proof cap input distinct from certificate, no mandatory unary self-inclusion; binary cap not free expansion. No ETH/SETH, no new barrier bypass.

## Reproducible semantic checker
Python 3 code below reconstructs exact regional SAT oracle using truth tables, not physical resource measurements.
```python
from itertools import product
from collections import deque
def closed(P):
    return all(a&b in P for a in P for b in P)
def run(Ps,b):
    inc=[[] for _ in range(b)]
    for j,(xs,P) in enumerate(Ps):
        for x in xs: inc[x].append(j)
    q=deque(); S=set()
    def act(j):
        xs,P=Ps[j]; a=sum(1<<i for i,x in enumerate(xs) if x in S)
        def yes(z):
            return any((u&a)==a and not(u&z) for u in P)
        z=((1<<len(xs))-1)^a
        if yes(z): return
        if not yes(0): return "UNSAT"
        while z.bit_count()>1:
            bits=[1<<i for i in range(len(xs)) if z>>i&1]
            l=sum(bits[:len(bits)//2]); r=z^l
            if not yes(l): z=l
            elif not yes(r): z=r
            else: return "UNKNOWN"
        assert z
        x=xs[z.bit_length()-1]
        assert x not in S
        S.add(x);q.append(x)
    for j in range(len(Ps)):
        r=act(j)
        if r:return r,S
    while q:
        for j in inc[q.popleft()]:
            r=act(j)
            if r:return r,S
    return "SAT",S
sets=[{i for i in range(8) if mask>>i&1} for mask in range(256)]
counts={}; exact=0
for A,B in product(sets,repeat=2):
    r,S=run([((0,1,2),A),((0,1,2),B)],3)
    counts[r]=counts.get(r,0)+1
    assert r=="UNKNOWN" or (r=="SAT")==bool(A&B)
    if r=="SAT":assert sum(1<<x for x in S) in A&B
    if closed(A) and closed(B):
        assert r!="UNKNOWN"; exact+=1
        if r=="SAT":
            least=7
            for v in A&B:least&=v
            assert sum(1<<x for x in S)==least
assert counts=={"UNSAT":3360,"SAT":24688,"UNKNOWN":37488}
assert exact==14884
G={x|((x^(4 if x&3==3 else 0))<<3) for x in range(8)}
assert not any(closed({g^s for g in G}) for s in range(64))
import random
rng=random.Random(20261204)
for _ in range(2500):
    b=rng.randrange(1,8); Ps=[]
    for j in range(rng.randrange(1,9)):
        xs=tuple(sorted(rng.sample(range(b),rng.randrange(0,min(4,b)+1))))
        P={u for u in range(1<<len(xs)) if rng.random()<.35}
        if rng.random()<.5:
            while True:
                Q=P|{a&c for a in P for c in P}
                if Q==P:break
                P=Q
        Ps.append((xs,P))
    def good(z):
        return all(sum(((z>>x)&1)<<i for i,x in enumerate(xs)) in P for xs,P in Ps)
    sat=[z for z in range(1<<b) if good(z)]
    r,S=run(Ps,b)
    assert r=="UNKNOWN" or (r=="SAT")==bool(sat)
    if r=="SAT":
        z=sum(1<<x for x in S)
        assert good(z)
        assert all(z&y==z for y in sat)
    if all(closed(P) for xs,P in Ps):assert r!="UNKNOWN"
print(counts,exact,"2500 overlap tests and 64 Toffoli polarities passed")
```
Executed equivalent instrumented code: 65,536 ordered pairs, 14,884 meet-closed pairs, 2,500 overlapping random instances, 64 Toffoli polarities; no discrepancies. No large SAT benchmarks or machine-checked arithmetic.

## Handoff
Low Space Compatibility / Short Query Compiler: audit sparse dictionary and incidence activation schedule. Strategy DAG / CLOCK: audit reversible checkpoint obstruction under alternate encodings. Synthesis: first OPEN implication is assumption-dependent source-aware decomposition with small weighted changed incidence and sparse closure on all SAT inputs or a properly reduced hard class; separate same-F local entailment proofs and subcap translation. No release claim or registry approval.