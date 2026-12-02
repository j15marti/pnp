# NDC-1 | Negative-dependency cuts for NP-query compilation
2026-12-02 03:33 Pacific | Parallel Query Compression | PROVED WITH SCOPE, self-checked, independent reconstruction pending. No priority claim. P vs NP OPEN.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised pvsnp manuscript first 180 lines; peer K4-QE-1 ae7074012d1434cb08b0784c94cf0d9a024cbbc5, FSB-1 1b6cc06caabcbe8a51d8186746db657de58a97bf, WBS-1 c4c7d68261184f50d5aa842c619877e9e171303c reviewed. Native/external intake incomplete; no external result imported, native IDs N/A.

## Exact two-round compiler (unconditional)
Supplied acyclic ordinary verifier DAG, original input x length N, J chronological slots, availability a_i(x,z_<i)=exists u_i V_i(x,z_<i,u_i), witness lengths ell_i. Actual transcript t_i=a_i(x,t_<i). Positive edges mean availability nondecreasing in that predecessor at all settings; mark others unsafe, nonedges genuine independence. Let B be a vertex cover of unsafe edges, r=|B|, U=complement. For each b in {0,1}^B fix z_B=b, temporarily drop verifier constraints at B. Feasible interior transcripts satisfy z_i=>V_i(x,z_<i,u_i) for i in U. Chronologically compute t^b with boundary forced and availability used at U. It is feasible; any feasible z has z_U<=t^b_U by induction, since positive interior dependencies preserve availability and boundary values agree. Hence maximum attained.
Round 1: for each b and i in U ask SAT of all interior implications with z_B=b,z_i=1, existentially quantifying all witnesses. Answers are exactly t^b_U. Round 2: for each b and i in B ask availability at t^b; retain candidates whose boundary answers all agree. Actual t survives, and any survivor satisfies all chronological equations, hence equals t. At most 2^r J queries, two adaptive rounds, exact output by supplied ordinary controller. No guessed NO accepted. r=0 one round; r=J only boundary checks.

## One-round source cut (unconditional)
If B contains every unsafe edge tail, impose all YES implications, including B, in round 1. Ask feasibility for each b and feasibility with z_i=1 for each i in U. Lex greatest feasible b equals actual t_B: if a feasible transcript first differs on B by changing 0 to 1, every earlier interior coordinate is <=t by induction because earlier boundary bits agree; all dependencies from U are positive, so that changed boundary YES is unavailable. Contradiction. For actual b, coordinate maxima equal actual t_U. <=2^r(J-r+1) nonadaptive queries. Does not extend to arbitrary endpoint covers: a_0=1,a_1=NOT z_0,B={1}; z=(0,1) feasible with lex larger boundary than actual (1,0). Two-round procedure rejects it.

## Scoped separation from SDW-1
Take r pairs of alternating layers of one boundary vertex and m interior vertices, complete directed edges between adjacent layers, all unknown. B covers every unsafe edge, J=r(m+1). In SDW graph-universal positive additive integer scoring each vertex must outweigh all later layers (all reachable by unknown edges). If later total W', layer size s adds s(1+W'); hence minimum W+1=2^r(m+1)^r. r=floor(log2 m) makes W=2^{Theta(log^2 m)}, while NDC uses <=mJ queries in two rounds. This is a scoped score-range obstruction and constructive escape, not a general query lower bound. Cover search by branching on uncovered edge endpoints costs O(2^r poly(J)); polarity certification charged. Verifier-level fixed-witness monotonicity is sufficient, not necessary for semantic positivity.

## MARKED contradiction assumption
Assume ordinary P=NP only here, fix one uniform ordinary multitape SAT solver T_sat(Q)=O(Q^p), arbitrary finite p>=1 before h,k. L complete encoded verifier/controller DAG, including address and state wiring, copied gates when operands differ. Q=soft-O(N+L+J+sum ell_i+1), Tseitin query length. No common witness assumed. A actual acquisition/discovery, sign/cover verification, all failures, communication and preprocessing. q=max(2,p). Conservative serial ordinary bit-tape T<=A+soft-O(2^r(J+1)Q^q), all query construction/scans, rejected candidates and decoding included. S<=O(N+T), CM<=(T+1)(S+1), gates O((N+T)log(N+T)) via Pippenger-Fischer DOI 10.1145/322123.322138. One candidate at a time for serial execution; logical rounds not free physical parallelism.
r<=delta log2 N+O_h(1), J<=N^(v+o(1)), Q<=N^(lambda+o(1)), A<=N^(a+o(1)) imply D=max(1,a,delta+v+q lambda). A uniform sound F_(2h) implementation with D<2h contradicts canonical b(h)=h. SCWD robust partial coverage likewise <2/floor(2h log2 N) by two defaults. Example p=4,h=30,delta=1,v=3,lambda=7,a=5 gives D=32<60, hypothetical only. First OPEN: derive these source, witness and acquisition caps from actual ordinary SAT solver, with common exponents independent of h. Small cover does not bound aggregate witness/source size. END MARKED ASSUMPTION.

## Audit
Cai-Watanabe DOI 10.1137/S0097539703422716 fixed-h Sigma2 circuit hardness >N^h with alternating time O(N^(h^2+h)), distinct from canonical family. FLMV DOI 10.1145/1101821.1101822 excludes specified simultaneous time/space profiles, not arbitrary p. DvM DOI 10.4230/DagSemProc.06111.20 pp7-9 Eq(3)-(4), Lemma5, Thm7 visually inspected; compatible all-input deterministic QSAT_k excludes tau+(k-1)sigma<k. NDC gives no sublinear-space cap or unrestricted QSAT compiler. Actual forbidden-region entry NONE. Semantic induction relativizes with matching oracle predicates; no natural-proofs or algebrization bypass established (Aaronson-Wigderson TR08-005). No ETH/SETH, FP=#P, or cryptographic premise. Delta extracts DAG, Sigma finds cut, Theta compiles shared conjunctions, Pi validates boundary, G must derive common source and witness caps, CLOCK charges all branches.

## Executed finite verification
128 exhaustive 3-slot truth-table controllers, 788 valid cover tests, 450 seeded larger controllers (4..7 slots), 807 source-cut tests (subset), 39 layered exact weight checks, zero discrepancies. Full local checker SHA256 d4b1294981112b131d77275519830152511e8efa59e08df5950fff49ceccd768. Finite enumeration tests transcript semantics, not SAT performance. Compact exhaustive reproduction:
```python
from itertools import product
def a(T,i,z): return (T[i]>>sum(z[j]<<j for j in range(i)))&1
def bits(n): return product((0,1),repeat=n)
tests=source_tests=0
for T in product(*(range(1<<(1<<i)) for i in range(3))):
    t=[]
    for i in range(3): t.append(a(T,i,t))
    t=tuple(t)
    E=[(j,i) for i in range(3) for j in range(i)
       if any((T[i]>>u)&1 and not ((T[i]>>(u|(1<<j)))&1)
              for u in range(1<<i) if not (u&(1<<j)))]
    for mask in range(8):
        B=[i for i in range(3) if mask>>i&1]
        U=[i for i in range(3) if not(mask>>i&1)]
        if not all(i in B or j in B for i,j in E): continue
        src=all(i in B for i,j in E)
        survivors=[]; patterns=[]
        for b in bits(len(B)):
            Z=[z for z in bits(3) if tuple(z[i] for i in B)==b
               and all(not z[i] or a(T,i,z) for i in U)]
            mx=tuple(int(any(z[i] for z in Z)) for i in range(3))
            assert mx in Z and all(mx[i]==a(T,i,mx) for i in U)
            if all(mx[i]==a(T,i,mx) for i in B): survivors.append(mx)
            if src:
                F=[z for z in Z if all(not z[i] or a(T,i,z) for i in B)]
                if F: patterns.append((b,tuple(int(any(z[i] for z in F)) for i in range(3))))
        assert survivors==[t]
        if src: assert max(patterns)[1]==t
        tests+=1; source_tests+=src
print(tests,source_tests)
```
Registry candidate RLB-NDC-LAYERED-SCORE: scoped universal additive score-range obstruction W=2^r(m+1)^r-1, two-round escape 2^r J. Registry replacement pending due to concurrent large shared file; submit on #328.
