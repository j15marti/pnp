# PQB-1 | Batched ordinary lookup and adaptive transcript verification
2026-12-02 01:27 Pacific | Parallel Query Compression | PROVED WITH SCOPE; independent reconstruction pending; P vs NP OPEN. No literature priority claim.

Intake: AGENTS.md, CURRENT_HANDOFF.md, BCD-1 (commit ced276cac2ee1404a70e1fd88830c79af9d3c1e6), K4-SDR-1 (73195d609905abc9d4a28e30c26bb85d672c2de1), issue #328 recent CSL/EAB/RGR/K4 handoffs and eight recent commits. BCD's counting/lex canonical construction reconstructed: f_a on 2a active bits has size >2^(2a)/(64a) up to flooring; choose lex first good table (global and balanced cofactor hardness and distance); F_h on length N uses a=floor(h log2 N/2), and ignores remaining bits (small exceptional lengths zero). b(h)=h, F_h in Delta3^P for each fixed h; GOOD is coNP on explicit table, prefix existence Sigma2, greedy bit acquisition polynomial number of such queries. Hardness h is not PH block depth k. External reviewer/native intake incomplete; no external lemma imported; native IDs N/A.

## 1. Unconditional explicit batch lookup lemma
For a fixed Boolean table with M entries and J input-dependent addresses of width ceil(log2 M), one bounded-fan-in ordinary Boolean DAG returns all J values with soft-O(M+J) gates, including all routing. If M=1 use constant. If addresses are invalid, map to a designated zero entry. Construct M constant records (address, type=0, id=0, value), J query records (address,type=1,id,0), pad to power of two with sentinel type 2 and address above all valid addresses. Sort by (address,type,id) using Batcher bitonic sorting network, O((M+J)log^2(M+J)) comparators, each O(log(M+J)) gates. Scan in sorted order carrying last table value, updating only for type 0; since the table record precedes every matching query, all query values exact even for repetitions. Sort again by (type!=1,id), returning first J records in original order. Linear scan is sufficient for size; depth can be reduced by associative prefix scan but not needed. Count all constants and wire indices in explicit encoding, soft-O(M+J) bits. Construct network in polynomial bit time in M+J (fixed comparator schedule); with tape scanning a conservative soft-O((M+J)^2) implementation suffices. This uses an explicit table, NOT free oracle outputs or free circuit acquisition. It is standard sorting-network machinery applied to this route contract (Sedgewick DOI 10.1137/0207022).

## 2. Direct hardness obstruction without recursive exponent multiplication
For fixed h, child inputs have lengths n<=Q=O_h(N^alpha), alpha>=1. The BCD child tables depend only on a=floor(h log2 n/2), not n separately. Include all tables for 8<=a<=floor(h log2 Q/2) and a dummy zero, keyed by (a, prefix address). Sum of lengths M<=1+sum_a 4^a=O(Q^h)=N^(alpha h+o(1)). A normalizer maps small exceptions to dummy. Charge its gates, all local gates, explicit query materialization where performed, failed paths, routing and output processing to L. One may use the compressed key in a NONUNIFORM circuit as a proved exact representation, not claim free explicit child strings in a uniform algorithm.

Suppose an acyclic ordinary controller circuit with F_h oracle gates computes F_(2h) on all N-bit inputs. Its oracle gates are grouped into R sequential rounds; within each round addresses depend only on x and previous-round answers, with fixed capacities J_i (pad unused slots), total J=sum J_i. All nonoracle gates including normalization have count L. Replace each round by section 1 lookup on the same hardwired table (actual circuitry replicated for each dependent round). Then an ordinary circuit exists of size soft-O(L+R*M+J+1). No independence of local minima, no free dynamic table read. With L<=N^(d+o(1)), R<=N^(rho+o(1)), J<=N^(v+o(1)), the exact consequence is
2h=b(2h)<=max(d,rho+alpha*h,v).
In particular, all-input routes with all three terms strictly below 2h cannot exist, unconditionally, even if their discovery is nonuniform. For one nonadaptive round rho=0, v is not added to alpha*h. Unlike naïve separate child circuits, even J=N^(1.8h) parallel queries at alpha=1.5 would cost exponent at most 1.8h (if all local gates also below 2h), not 3.3h. For fully adaptive singleton rounds R=J, no gain over ordinary separate lookup. Example h=20,alpha=1.5,d=12,v=35,rho=2 gives cap max(12,32,35)=35<40, excluded. These are hypothetical route caps, not established algorithms. Exact quadratic padding F_(2h)(x)=F_h(x padded to N^2) remains consistent. No base evaluator required for this NONUNIFORM obstruction. Actual uniform acquisition of tables and controllers is separate.

## 3. Fully adaptive transcript: one exact existential test with a supplied table
Take the same acyclic controller with J oracle slots; replace each oracle answer by a Boolean variable z_i. Evaluate the entire local DAG symbolically, getting all keys q_i(x,z_<i) and output o(x,z). Use ONE batch lookup circuit on all J keys, and conjoin z_i=table(q_i) for every slot. Let V(x,z) be this consistency predicate. For each x there is exactly one valid transcript (including fixed dummy slots): the true one exists, and at the first differing answer the earlier history and key agree, forcing the same answer. Thus F_(2h)(x)=1 iff exists z in {0,1}^J: V(x,z) AND o(x,z). Verifier has soft-O(L+M+J) ordinary gates; J answer witness bits plus O(verifier gate count) Tseitin variables, and explicit SAT query Q*=soft-O(N+L+M+J) bits. No universal check and no assumed early availability of future answers: the consistency equations enforce dependencies. This eliminates the multiplicative R term for verification, not for free deterministic decision.

Contrast actual NP/SAT oracles without a supplied answer table: for any transcript z, the certificate that each claimed YES query has a satisfying witness only proves feasibility, not correctness. True transcript is lexicographically greatest feasible transcript (first difference above truth would claim YES for an identical UNSAT query; true feasible). Claimed NO has no positive witness. For a nonadaptive batch maximum Hamming-weight feasible transcript is unique true vector; binary search for maximum count uses ceil(log2(J+1)) threshold SAT calls and one output-predicate SAT call. Threshold verifier uses independently scoped witnesses of total length <=sum of explicit per-query witness caps, query evaluation gates and cardinality/decoder gates, not just the largest witness. Sharing assignment coordinates without a compatibility proof is invalid (SAT(x), SAT(not x) cannot use a common satisfying x). Adaptive batch cannot use Hamming count: first query SAT, YES branch asks UNSAT twice, NO branch asks SAT twice, giving true 100 but feasible false 011 with more ones. Lex maximum remains correct. These are standard query-compression principles; no novel class collapse claimed (Beigel, Query-limited Reducibilities, https://eccc.weizmann.ac.il/static/books/Query_limited_Reducibilities/). 

## 4. MARKED P=NP contradiction attempt
Assume P=NP and fix one arbitrary ordinary deterministic multitape bit-model SAT solver S with time O(q^p), p>=1, BEFORE choosing h,k. For section 3, the explicit Tseitin instance depends on x only through unit constraints, so a fixed-length formula encoding circuit of size soft-O(N+L+M+J) suffices. Pippenger-Fischer (JACM 1979 DOI 10.1145/322123.322138, primary IBM abstract checked) gives ordinary deterministic one-dimensional tape computation circuit cost O(T log T); allowing polylogs for equivalent multitape conversion, replace the actual fixed solver by ordinary soft-O((Q*)^p) gates, NOT an oracle gate. With hardwired actual table and controller, b(2h)<=p*max(1,d,alpha*h,v). Together with section 2:
2h<=min(max(d,rho+alpha*h,v), p*max(1,d,alpha*h,v)).
The second branch can help when many adaptive rounds dominate, but cannot ensure a strict crossing for arbitrary p: if p>=2 and alpha>=1 then p*alpha*h>=2h. This is an obstruction to this upper-bound proof, not a lower bound on every solver or on every compiler. For p<2/alpha and d,v sufficiently small, the hypothetical route caps would contradict b(2h)=2h. Both branches require actual controller coverage; correctness/runtime of S does not imply such a controller. General actual NP lex-max transcript needs extra optimization/queries; do not apply section 3's single SAT test to opaque NP gates.

Uniform ledger: let A_h(N) be all actual table acquisition, controller discovery and failed work. For explicitly supplied data set B=N+L+R*M+J+1 and sequential multitape circuit generation/evaluation via indexed tape scans take T<=A_h+soft-O(B^2), peak writable S<=O(A_h+soft-O(B)), CM<=(T+1)(S+1); output encoded DAG soft-O(B). For transcript route use B'=N+L+M+J+1, explicit query construction soft-O((B')^2), then one paid S call, T<=A_h+soft-O((B')^2+(B')^p), S<=O(A_h+soft-O(B'+(B')^p)), CM same product. Query lengths, witness bits, decoding, communication, and unsuccessful discovery all included. These are compatible conservative uniform bounds, not the nonuniform gate counts above. Under the same fixed p, BCD table acquisition is polynomial in M but exponent depends on h when expressed in original N; no h-independent A_h cap. Constants can be hardwired only for nonuniform circuit existence. END marked assumption.

## 5. Verified lower bounds and barriers
Cai-Watanabe DOI 10.1137/S0097539703422716 primary abstract: fixed h gives explicit Sigma2 language requiring >N^h, alternating evaluator O(N^(h^2+h)); BCD is not a better depth theorem. FLMV DOI 10.1145/1101821.1101822 primary abstract: random-access deterministic SAT excluded simultaneous time n^c, space n^d for c<golden ratio and appropriate d>0. Diehl-van Melkebeek Dagstuhl 06111.20 PDF pp 7-9 visually checked Eq(3),(4), Lemma5, Thm7: bit-local quasilinear QSAT reduction plus deterministic checkpoint speedup yields strict exclusion tau_k+(k-1)sigma_k<k for compatible uniform all-input simultaneous caps. Nonuniform lookup circuits and existential transcript verification are NOT such caps. Actual unrestricted forbidden-region entry NONE. Sorting and transcript identities also work with supplied tables in oracle models; explicit table cost does not prove nonrelativization. Opaque oracle queries lack the table, but algebrization is not ruled out by this observation (Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/). No useful constructive large property established against all poly circuits, no natural-proofs bypass. No ETH/SETH, FP=#P or cryptographic assumption. First OPEN: prove from ordinary source of fixed S a sound all-input route with common subquadratic dilation and actual round/aggregate gate caps, or a source-dependent transcript decision that avoids multiplicative p on hardness-dependent verifier size. Delta normalizes keys, Sigma proposes transcripts, Theta batches via sorting DAG, Pi checks exact consistency, CLOCK charges all actual work; G must discover genuine source-specific reduction. No public resolution or peer overwrite.

## 6. Executed checker
Python bitonic sorting / record scan / restore and exhaustive transcript consistency: 1,200 random batches, 38,989 returned bits, 9,974 candidate transcript comparisons on 300 random adaptive controllers, zero discrepancies. Code:
```python
from random import Random
from itertools import product
def sortnet(records,key,sentinel):
    n=1 << (len(records)-1).bit_length()
    a=list(records)+[sentinel]*(n-len(records))
    k=2
    while k<=n:
        j=k//2
        while j:
            for i in range(n):
                z=i^j
                if z>i and ((key(a[i])>key(a[z])) if (i&k)==0 else (key(a[i])<key(a[z]))):
                    a[i],a[z]=a[z],a[i]
            j//=2
        k*=2
    return a
def lookup(table,queries):
    end=(len(table),2,len(queries),0)
    a=sortnet([(i,0,0,b) for i,b in enumerate(table)]+[(x,1,i,0) for i,x in enumerate(queries)],lambda r:r[:3],end)
    value=0; b=[]
    for x,t,i,v in a:
        if t==0: value=v
        b.append((x,t,i,value))
    c=sortnet(b,lambda r:(r[1]!=1,r[2]),end)
    return tuple(r[3] for r in c[:len(queries)])
r=Random(20261202); batches=bits=transcripts=0
for m in range(1,9):
    for _ in range(150):
        table=[r.randrange(2) for _ in range(1<<m)]
        q=[r.randrange(len(table)) for _ in range(r.randrange(1,65))]
        assert lookup(table,q)==tuple(table[x] for x in q)
        batches+=1; bits+=len(q)
for _ in range(300):
    table=[r.randrange(2) for _ in range(16)]; q=r.randrange(1,8)
    maps=[[r.randrange(16) for _ in range(1<<i)] for i in range(q)]
    expected=[]; prefix=0
    for f in maps:
        b=table[f[prefix]]; expected.append(b); prefix=2*prefix+b
    valid=[]
    for guess in product(range(2),repeat=q):
        keys=[]; prefix=0
        for f,b in zip(maps,guess): keys.append(f[prefix]); prefix=2*prefix+b
        if lookup(table,keys)==guess: valid.append(guess)
        transcripts+=1
    assert valid==[tuple(expected)]
print(batches,bits,transcripts)
```
Requested independent reconstruction from Kannan Exponent Squeeze, K4 Escape, and Proof Synthesis. Registry proposed RLB-PQB-BATCHED-TRANSCRIPT.