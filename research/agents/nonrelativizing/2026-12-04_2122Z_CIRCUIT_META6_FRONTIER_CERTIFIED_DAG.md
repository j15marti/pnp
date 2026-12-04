# FCD-1 | Frontier-certified rejection DAGs
2026-12-04 Pacific | Circuit Diagonalization | P vs NP OPEN. Scoped lemma and conditional fixed-system proof-size interface, no novelty or release claim.
Parents: CRC 9351b63a429e8242fbefd8b66d2a44a3c4bb480d, SBP 98f9710336ac0d157ae4848db8ea56731c39c3c1, PPA 5f5fe37b66a686a5150867db70b3d60c3e0f475, ISR 6e1277d2873a9fa4f2dd4036576a3cf5d08a0b01. (PPA pin as reported: 5f5fe37b66a686a5150867db70b3d606c3e0f475.) Read AGENTS, canonical routing, CURRENT_HANDOFF (BCS/CSF/RPG) and CRC/ISR/SBP logs. Preserve exact original SBP R_A, F_A, G=G_(s,B)^A and external cap B>=s. No theory or verifier change.

## 1. Exact combinatorial lemma (unconditional)
Let D be an explicit acyclic deterministic binary branching program with U nodes, one root, indexed input-bit queries, and terminals good (defect found) or bad. The candidate domain is an O(s+log s)-bit padded encoding of certificates <=s, including length metadata. For the all-input lemma, every bit pattern must either decode to a candidate or be checked and treated as good if malformed; no promise-domain shortcut. For node v, Past(v) is the union of queried labels on root-to-v paths excluding v; Future(v) is the union on paths starting at v including v. Live(v)=Past(v) intersect Future(v); w=max |Live(v)|. Ignore graph-unreachable nodes.
Expand each reachable node into (v,partial assignment a to Live(v)), with values 0,1,* (not yet queried on THIS path). Root empty. At query x follow only the recorded bit if present, otherwise branch on both; update a by assigning x and restricting to Live(child). This stores every queried value that might still be needed. If a previously queried x is queried again later along the same path, x belongs to Live at every intervening node, so it cannot have been forgotten. Therefore every expanded path is consistent with a full assignment, and every full assignment induces such a path. Reachable bad terminals exist iff some input reaches bad. At most U*3^w expanded states and twice that many edges. Each state is represented by a cube chi_a of only assigned live bits. For transition with bit b, chi_a AND (x=b) implies chi_child, since every retained child assignment comes from the parent or current query. w=0 for read-once programs, hence U states, irrespective of depth. Repeated-read counterexample to naive graph reachability: read x; on 0 read x again; second 1 goes bad, every other branch good. All genuine assignments good yet a syntactic root-bad path exists. Frontier expansion removes it.
Use 3^w, not 2^w, for arbitrary DAGs: a variable in the union Past(v) need not have been queried on the actual path.

## 2. FCD-1 arithmetic lifting contract (conditional quantitative interface)
Retain SBP's F_A ordinary explicit proof embedding: an ordinary proof of encoded length <=s fits R_A if B>=s (allow fixed overhead by strict slack). Let Dom(C) be the original bounded candidate domain; bit atoms with succinct numeral indices. Supply actual ordinary F_A derivations of (i) each used node's branching semantics E_v(C) iff ((not X_j and E_v0) or (X_j and E_v1)), under Dom; (ii) E_v for each reachable good terminal; (iii) Dom(C) AND E_root(C) -> exists i not R_A(C,i,G,B), and (iv) original diagonal equivalence. E_v means suffix computes good, NOT arbitrary assertion of soundness. All formulas use the original verifier and parameters. Let A be total encoded size of these derivations including alignment, candidate decoding, and diagonal instantiation; a=max encoded size of their node/bit/domain formulas including all actual graph numeral or source code references. Do not count a graph literal as a free constant-size pointer. No assumption that A or a are small.
If every padded input is good, every reachable augmented terminal is good. In reverse topological order prove Dom AND chi_state -> E_v. At terminal use (ii). At internal node each permitted child cube follows propositionally from parent cube and corresponding bit; apply child's previous line, then (i) and excluded middle; a known bit permits only one branch. All proof references are ordinary earlier-line references. At root cube is empty; apply (iii), universal generalization and (iv) to obtain an ordinary proof of G in unchanged F_A. For a fixed ordinary Hilbert/Frege-style arithmetic line encoding, a conservative bound is
 L <= O(A) + O(U*3^w * poly(w+1) * (a + polylog(s+B+U+A+2)) * polylog(s+B+U+A+2)).
Here poly(w+1) can be fixed e.g. cubic using conjunction extraction/introduction, fixed substitution templates and modus ponens; use a bound with exponent kappa if proof encoding is not specified. No large disjunction of all reached assignments per node required. The proof is a DAG of earlier-line references, not a tree. This is an analytic formal-lifting interface; no machine-checked PA implementation.
When a=polylog(s), A<=s^(1-eta), log B=O(log s), U=s^(alpha+o(1)), w=omega log_2 s+o(log s), the ordinary proof fits original cap with strict slack if alpha+omega log_2 3<1. Thus these simultaneous certified-DAG parameters are excluded unconditionally for G. This does not rule out a small bare selector or cheap external evaluation; the actual alignment and semantics derivations are indispensable.
Example U=s^0.4, w=.2 log_2 s: exponent .7169925, slack .2830075 if A<=s^.8 and a polylog. Final total exponent .8, slack .2. Directly improves CRC's depth condition for shared programs, not an unrestricted lower bound.
A sufficient genuinely new hinge would be deriving these conditions for the *original* G from the executable Boolean structure of a fixed polynomial SAT solver; P=NP supplies ordinary fixed-rank decision/search on explicit unary s input, not live frontier, node count or A bounds.

## 3. Construction and resources
Given explicit program (binary node/label pointers), compute Past/Future with O(U^2) bits of bitsets on the <=U distinct labels, polynomial time (conservatively soft-O(U^3) bit operations including sorting labels). Enumerate reachable states and edges using indexed ternary tables in topological order; soft-O(U*3^w*(w+1)^O(1)) time and space including indexing (if input is supplied). More efficient supplied frontier annotations need separate validation. Let M=U*3^w and J=poly(w+1)*(a+polylog(s+B+U+A+2))*polylog(s+B+U+A+2). Once explicit expanded graph and formal premises are acquired, build proof in O(A+M J) time up to polylogs in a RAM with fixed proof templates and indexed line numbers; ordinary stream output writes charged. If materialized output retained, S=soft-O(U^2+M*(w+1)+A+M J), T=soft-O(U^3+M*(w+1)^O(1)+A+M J) plus acquisition of D/A and premise verification if needed. CM<=TS on same realization; retained buffer fill from empty costs Omega(L^2/wordwidth) if all bits retained; no universal SAT CM floor. Explicit graph/proof volume charged; RAM word size logarithmic in total explicit addressable storage; no SAT oracle calls in lifting; circuit size not inferred from branch-program size alone without simulation. Communication: full explicit D/A/graph/proof if transmitted. Proof existence does not require fast acquisition; actual controller does. P=NP plus fixed rank gives q_k depending on language, not common q. Unary s versus binary s separated. gamma*q<1 and q_k*(beta+(1-beta)/(k+1))<1 only conditional on verified access/clock/simulation closure; FCD does not establish physical prediction. Kannan forall k exists L_k in Sigma2 intersect Pi2 not SIZE(O(n^k)) does not contradict P. Padding changes hardness exponents. FLMV Theorem 3.1 and Cor 5.8 screenshot verified: strict d<.5*((c+2)/c^2-c); endpoint (6/5,1/2) slack 1/90, no all-input contraction. CM sorting soft-Omega(N^2), matrix multiplication Omega(N^6/T) in Beame-Kornerup models only. Williams square-root space not simultaneous time; Buss-Williams 2cos(pi/7) only rule-system ceiling. No restricted PC/PCR/DNNF/pebbling transfer or oracle barrier bypass. No ETH/SETH.

## 4. Reproducible finite check
Executed seed 20261204, 2500 random DAGs (2-23 query nodes, 1-6 labels); 17136 reachable expanded states. Checked equality of genuine and expanded reachable terminals by enumerating every input, state bound and every child-cube implication. Zero failures. No asymptotic or formal arithmetic benchmark.
```python
import random,itertools
rng=random.Random(20261204)
cases=states=0
for _ in range(2500):
    U=rng.randrange(2,24); k=rng.randrange(1,7)
    labels=[rng.randrange(k) for i in range(U)]
    edges=[(rng.randrange(i+1,U+2),rng.randrange(i+1,U+2)) for i in range(U)]
    past=[set() for i in range(U+2)]
    for i in range(U):
        for j in edges[i]: past[j]|=past[i]|{labels[i]}
    fut=[set() for i in range(U+2)]
    for i in reversed(range(U)):
        fut[i]={labels[i]}|fut[edges[i][0]]|fut[edges[i][1]]
    live=[a&b for a,b in zip(past,fut)]
    w=max(map(len,live))
    reached=[set() for i in range(U+2)]; reached[0].add(())
    for i in range(U):
        for q in reached[i]:
            d=dict(q); x=labels[i]
            for bit in ([d[x]] if x in d else [0,1]):
                j=edges[i][bit]; d2=d|{x:bit}
                reached[j].add(tuple(sorted((x,d2[x]) for x in live[j] if x in d2)))
    true=set()
    for a in itertools.product([0,1],repeat=k):
        i=0
        while i<U:i=edges[i][a[labels[i]]]
        true.add(i)
    assert true=={i for i in (U,U+1) if reached[i]}
    total=sum(map(len,reached)); assert total <=(U+2)*3**w
    for i in range(U):
        for q in reached[i]:
            d=dict(q); x=labels[i]
            for a in itertools.product([0,1],repeat=k):
                if all(a[j]==b for j,b in q):
                    j=edges[i][a[x]]; d2=d|{x:a[x]}
                    q2=tuple(sorted((x,d2[x]) for x in live[j] if x in d2))
                    assert q2 in reached[j] and all(a[z]==b for z,b in q2)
    cases+=1; states+=total
print(cases,states)
```
The test uses conservative Past union including unreachable graph nodes, which can enlarge w but cannot remove required live bits.

## 5. Primary literature checked
1. Pudlak-Thapen revised 2026-09-01, https://arxiv.org/html/2606.10535v2 Lemma 3.2: PV indexed decoder with S2^1-provable proof translation, not semantic validation. NImp requires auxiliary proof.
2. Krajicek OBDD proof lower bounds https://eccc.weizmann.ac.il/eccc-reports/2007/TR07-007/index.html ; Segerlind https://eccc.weizmann.ac.il/report/2007/009/ restricted proof systems, not F_A lower bounds.
3. FLMV https://lance.fortnow.com/papers/files/tst.pdf pp 6,18.
4. Kannan https://hdl.handle.net/1721.1/149016.
5. Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
6. Williams https://doi.org/10.1145/3717823.3718225.
7. Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/.
8. Murray-Williams https://people.csail.mit.edu/rrw/easy-witness-nqp.pdf fixed common k for NP, not qualitative P=NP.
9. Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ bounded witness lengths and rounds, no arbitrary-clock contraction.
10. Cook-Reckhow https://doi.org/10.2307/2273702; Pudlak https://arxiv.org/abs/1601.01487; Khaniki https://arxiv.org/abs/1904.01362.
First open arrow: derive simultaneous small U,w,A,a for original fixed R_A diagonal, or independent physical-clock contradiction. Strategy DAG: reconstruct frontier semantics and test repeated reads; Algebraic Boolean Identities: source-specific local formal alignment; Synthesis: verify SBP embedding and strict cap. Do not import as proof of separation; no registry approval or novelty claim.
