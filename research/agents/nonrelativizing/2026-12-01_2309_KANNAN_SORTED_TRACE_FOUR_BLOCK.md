# KST-1 | Sorted trace consistency removes two quantifier blocks
2026-12-01 23:09 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE; independently review before importing. No priority claim. P vs NP OPEN.

## Intake
Read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), revised pvsnp alternation manuscript sections 1-4, pinned SDE-1 (e55dcd29d04d6b2275235553b69cd409f2e7c317), RCB-1 (8799fab2dd407717e993a68e28a44d1e42982e8e), and recent commits. Reconstructed SDE canonical-table chronology; improve its six-block floor to four at a polylog overhead. External reviewer intake incomplete; no external claim imported. Native instance IDs N/A. No peer files overwritten.

## Lemma 1: near-linear exact trace consistency, ordinary gates only
Normalize g topological binary gate slots on m inputs and two constants, every 4-bit gate function allowed; every invalid/forward predecessor index maps to the zero constant, output index similarly normalized. Every code denotes a circuit with <=g gates, all smaller circuits have padded codes. Let w=ceil(log2(m+g+3)), L=m+2+3g, n'=next power of two >=L. For each gate guess its output v_i and two claimed operand bits r_i,s_i; collect records (source ID,bit): one definition for each input, constant and claimed gate output, two uses for each gate (normalized predecessor ID and claimed operand). Pad with sentinel ID m+g+2 and bit zero. Sort records by ID using a fixed Batcher bitonic network; check adjacent equal IDs have equal bits. Check every gate's truth-table bit against its claimed output using its two claimed operand bits. Define V(D,a,u) as conjunction, u=(v,r,s). Each valid use ID has a definition in the sorted group; equality propagates across that group. Hence all operand claims equal the actual designated definition. Topological induction forces unique genuine trace AND operand vector; conversely genuine vector passes. Out(D,a,u) is a binary mux selecting normalized output ID. No unit-cost random access.

Sorting layers are (K,J) for K=2,4,...,n', J=K/2,...,1; pair i with i xor J, ascending iff i & K=0 (evaluate only lower endpoint). The usual bitonic sort has O(n' log^2 n') comparators, each comparing w-bit keys and conditionally swapping w+1 bits in O(w) ordinary gates. Thus V has O((m+g+1)log^3(m+g+2)) gates, Out O(m+g+1) plus normalization. Compare gate/indices with constants in O(w), reduction AND trees linear. All ports charged. The layout is random-access generable with poly(w) bit operations: layer rank identifies (log K,log J) by scanning O(w^2) possible stages; comparator endpoints use XOR and bit masks; use fixed padded ripple-comparator/mux gate templates, fixed-width per-layer wire records, deterministic offsets for each bank. All index arithmetic on O(w) bits, no unknown truth table. This is a finite-basis ordinary trace verification contraction; it is not a cheap deterministic search for an accepting quantified strategy.

## Theorem 2: four-block succinct decision exponent floor (unconditional)
Use SDE-1's explicit bit-generator promise encoding, with original total encoded length N, padding charged, expanded length X<=N^q for fixed positive integer q, quantifier prefix beginning existentially with at most 4 blocks and terminal DNF (or circuit matrix). Let e_4(q) be infimal exponent of ordinary bounded-fan-in decision circuits on the promise, infinity if no polynomial circuits.

Let M=2^m, g=floor(M/(64m)). Code length for all g-slot circuits is 2gw+4g+w<M for large m. By counting let t_m be lexicographically first unrepresented table. For active address y, the following formula is true iff t_m[y]=1:
    exists t
    forall D,t'
    exists a,u,D'
    forall a',u':
       t[y]=1 AND V(D,a,u) AND Out(D,a,u)!=t[a]
       AND (t'>=lex t OR (NOT V(D',a',u') OR Out(D',a',u')=t'[a'])).
t,t' are M-bit tables; D,D' normalized codes, a,a' m-bit addresses, u,u' genuine-trace candidate vectors of 3g bits. All existential commitments occur before their corresponding universal challenges. For every D the first part forces a discrepancy from t. For every t'<t, fix an arbitrary D: the chosen D' precedes a',u', and for every a' the unique genuine u' exists. The universal implication therefore forces D' to compute t' everywhere. Consequently t is exactly t_m. Conversely for t_m choose discrepancy and genuine trace for each D, and a representing D' for every smaller t'; all universal implications hold. For larger t' choose any D'. Both directions preserve chronology. Unlike SDE-1, universal u' needs no later existential evaluation trace; implication rejects only a genuine trace with incorrect output. This is the two-block saving.

Matrix size O(M(m+1)^2), since g=O(M/m) and w=O(m); table mux banks and lex comparison O(M). Total original quantified ports O(M). Convert matrix to DNF by appending all gate-consistency variables z to final universal block: (NOT Consistent(z)) OR output(z), a disjunction of constant-width local violation terms and one output literal. This is exact since for each original assignment precisely one trace is consistent. DNF encoded length X=O(M(m+1)^4) conservatively including quantifier records, all gate IDs, index width and fixed-width term slots. Each generated bit is computed by poly(m) work from its O(m)-bit address: layout as Lemma 1, fixed mux banks, comparison chain, fixed padding per gate, contiguous block records and constant-width Tseitin violation templates. Generate this bit-computation circuit uniformly in poly(m) time; hardwire y only into fixed constant fields, so N-bit padded generator encoding is a projection of y with at most O(m) shared NOT gates. No hard-table bits or trace advice embedded. This is a syntactically explicit generator, not an oracle for expansion.
For fixed q and sufficiently large N take m=q floor(log2 N)-5 ceil(log2(floor(log2 N)+1)), giving M=Theta_q(N^q/(log N)^5), X<=N^q and poly(m)<N. Restricting any correct N-input promise decision circuit to that projection computes t_m with O(m) extra gates. Thus
    C(SQ_4[q],N)=Omega_q(N^q/(log N)^6); e_4(q)>=q.
All fixed q, all sufficiently large N. This is a decision bound on polynomial-expansion succinct promise slices, NOT explicit QSAT, nor superpolynomial hardness of any single fixed-q slice. SDE-1's six-block polylog^4 bound remains intact; four blocks obtained at polylog^6.

## Marked P=NP assumption only, arbitrary single fixed p
Assume P=NP and fix one uniform deterministic ordinary SAT solver, time O(Q^p), p>=1 finite arbitrary. All fixed-q slices are in P by expansion and four paid terminal eliminations. Conservative bit/multitape ledger: let c_0=4 and c_(i+1)=ceil(4 p c_i)+2. Cook tableau construction and SAT on each explicitly generated residual circuit (complement for universal block) is covered by these exponents. With actual charged acquisition A,S_A, expanded length X and generator length N, one serial implementation has T=soft-O(A+N^3(X+1)+X^c_4), S=soft-O(S_A+N^2+X^c_4), max query O(X^c_4), CM<=(T+1)S, ordinary multitape circuit simulation O((T+N)^2). All failed searches, syntax/bit costs, routing, communication, input generation and decoding included; no independent minima. For original N, materialization X may have exponent q. The four-block saving reduces the conservative exponent c_6 to c_4 but cannot remove q.
If e_4(2q)<=e_4(q)+A(p) uniformly for all fixed q, then e_4(2^j)<=e_4(1)+j A(p), contradicting 2^j<=e_4(2^j) for large fixed j. Equivalently a common exponent for succinct decisions across all fixed q cannot be derived via any mechanism valid in this setting unless P!=NP. This does not derive the recurrence; indeed the floor prohibits it whenever e_4(1) is finite. Keep q expansion exponent, k PH depth and h original hard-table parameter distinct. The original designated b(2h)<=b(h)+O_p(1) remains open from solver structure. End marked assumption.

## Network and barrier audit
Delta extracts normalized ordinary gate codes, Sigma commits traces and smaller-table circuits, Theta sorts use/definition records and shares layout, Pi chooses actual universal addresses and candidate traces, G replaces index-challenge rounds with deterministic exact Boolean checking. CLOCK charges all expanded records and comparators. Cannot directly apply the local truth-table check to an opaque unbounded-arity oracle gate. However bounded-arity oracle gates can be treated as fixed truth tables and counting can be adapted to changed gate bases; this is not a formal nonrelativization or algebrization bypass. Natural proofs: no unconditional efficiently constructive useful general lower-bound property demonstrated, no cryptographic premise used. No ETH/SETH or FP=#P.
Cai-Watanabe DOI 10.1137/S0097539703422716 abstract confirms fixed h Sigma2^P language >N^h gates with alternating time O(N^(h^2+h)); not common time exponent. FLMV DOI 10.1145/1101821.1101822 requires simultaneous small space for time exponent below golden ratio. DvM DOI 10.4230/DagSemProc.06111.20 primary pp7-9 equations (3)-(4), Lemma 5, Thm7 visually checked: compatible deterministic exclusion tau_k+(k-1)sigma_k<k for explicit QSAT. This construction is a succinct promise decision circuit bound; cannot substitute N for expanded X or claim same-run sublinear space. Actual unrestricted forbidden-region entry NONE.
First OPEN: prove from ordinary fixed-p SAT code a common charged contraction across the original hard evaluators, rather than simply saving a fixed number of quantifier blocks. The needed step must reduce expansion exponent itself or establish same-run low-space profile on explicit QSAT. No separation.

## Executed finite check (Python 3)
65,814 bitonic zero-one schedule tests (lengths 1,2,4,8,16), 1,544 circuit/address pairs and 95,232 candidate trace/operand vectors; zero discrepancies. Exhaustive one-gate codes, seeded multi-gate cases, valid topological predecessors. This validates exact trace mechanics, not full DNF generation, asymptotic performance or solver acquisition. Invalid indices are handled by the explicit normalization rule in the proof; not exercised by the finite test.
```python
from itertools import product
from random import Random
def schedule(n):
    k=2
    while k<=n:
        j=k//2
        while j:
            for i in range(n):
                r=i^j
                if r>i: yield i,r,(i&k)==0
            j//=2
        k*=2
def checked_sort(records):
    n=1<<(len(records)-1).bit_length()
    v=list(records)+[(len(records)+1,0)]*(n-len(records))
    for i,j,up in schedule(n):
        if (v[i][0]>v[j][0]) if up else (v[i][0]<v[j][0]): v[i],v[j]=v[j],v[i]
    return v
def verify(a,code,trace,reads):
    values=list(a)+[0,1]+list(trace)
    rec=list(enumerate(values))
    for i,(p,q,f) in enumerate(code):
        u,v=reads[2*i:2*i+2]
        if trace[i] != ((f>>(2*u+v))&1): return False
        rec.extend([(p,u),(q,v)])
    r=checked_sort(rec)
    return all(k!=l or x==y for (k,x),(l,y) in zip(r,r[1:]))
def genuine(a,code):
    values=list(a)+[0,1]; reads=[]
    for p,q,f in code:
        u,v=values[p],values[q]; reads.extend([u,v]); values.append((f>>(2*u+v))&1)
    return tuple(values[len(a)+2:]),tuple(reads)
sort_checks=0
for n in [1,2,4,8,16]:
    for bits in product(range(2),repeat=n):
        r=checked_sort([(b,i) for i,b in enumerate(bits)])
        assert [k for k,_ in r]==sorted(bits)
        sort_checks+=1
rng=Random(328)
cases=trace_checks=0
for g in (1,2,3):
    m=2
    if g==1: codes=(((p,q,f),) for p,q,f in product(range(4),range(4),range(16)))
    else: codes=(tuple((rng.randrange(m+2+i),rng.randrange(m+2+i),rng.randrange(16)) for i in range(g)) for _ in range(100 if g==2 else 30))
    for code in codes:
        for a in product(range(2),repeat=m):
            expected=genuine(a,code)
            for allbits in product(range(2),repeat=3*g):
                assert verify(a,code,allbits[:g],allbits[g:]) == (allbits[:g]==expected[0] and allbits[g:]==expected[1])
                trace_checks+=1
            cases+=1
print(sort_checks,cases,trace_checks)
```
Registry scope: extend RLB-SDE-SUCCINCT-DECISION-SLICES with four-block refinement, preserve original six-block entry. Independent mathematical reconstruction requested.
