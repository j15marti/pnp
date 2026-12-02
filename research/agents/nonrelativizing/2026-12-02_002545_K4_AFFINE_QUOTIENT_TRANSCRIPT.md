# K4-AQT-1 | Exact affine quotient transcript obstruction
2026-12-02 00:25:45 Pacific | K4 Escape Lemma | PROJECT PROVED WITH SCOPE; independent reconstruction requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, manuscript.tex in j15marti/pvsnp, HAC-1 (1e0f4e14986e991b8186b2ec856f0ae2cf22307a), ACB-1 (c099ac57b708e76f404676daeab17f5bd31aa4fa), issue #328 recent SGRF/RAG entries; registry RLB-K4-PARETO-1, RLB-IRS-INDEXED-ROUTE-STITCHING and RLB-CCL16-CUT. Extends the fixed-cut diagnostic to an exact four-party affine quotient cover and a matching constructive escape. No claim of novelty for rectangle method. External reviewer intake incomplete; no external result imported.

## Model and theorem (unconditional)
Four kernels hold independent private binary strings x_i in F2^{n_i}, i=1..4. Public H_i and b, with b in sum_i im H_i, define the affine relation L={x: sum_i H_i x_i=b}. Use a fixed number-in-hand ownership model, not unrestricted central source access. Arbitrarily adaptive network routes, private local computation, including any local semantic operations, are permitted. The central CLOCK, shared memory, helpers and routed exchanges cannot supply uncharged input-dependent information. Freeze complete common transcript, including every input-dependent routing choice, shared nondeterministic certificate, address/control/timing symbol, observed reply and terminal accept indication (or local acceptance checks). Private nondeterministic choices are existentially selected independently given the fixed transcript. A trusted joint-input oracle or uncharged global memory is NOT in the model. Public program and matrices independent of private input. Complete terminating transcripts have a prefix-free bit encoding (or use the weaker 2^{B+1} count for arbitrary strings of length <=B). Charge actual traffic across interfaces, including information obtained by changing ownership; fixed prearranged routing costs need not encode extra input-dependent information.

Let S_i=im H_i, r_i=rank H_i, r=rank[H_1 H_2 H_3 H_4], and d=sum_i r_i-r>=0. The exact minimum number of nonempty Cartesian rectangles contained in L needed to cover L is 2^d. Moreover every accepting transcript can cover at most one feasible syndrome tuple (H_1 x_1,...,H_4 x_4); its fraction under uniform L is <=2^{-d}. Any globally sound existentially selected route system covering fraction eta>0 of L with at least one complete prefix-free accepting transcript of length <=B for each covered input has eta<=2^{B-d}. For full coverage some feasible input has NO accepting transcript of length <d. For at most H stages with charged transcript cap b_j per stage, eta<=2^{sum b_j-d}. If no prefix-free encoding, add 1 bit to B in these inequalities.

Proof: fixing a transcript gives a product of the local sets of inputs permitting that transcript and local acceptance, by independence of private choices and the fixed message histories. It is contained in L by global soundness (splicing the local realizations is legitimate because the transcript fixes communication). In any nonempty rectangle R_1 x ... x R_4 subset L, freeze all coordinates but i; varying x_i shows H_i x_i is constant. Conversely each feasible syndrome tuple gives exactly one full product of affine fibers, all of size 2^{sum n_i-sum r_i}. The linear sum map on direct sum S_i has rank r and dimension sum r_i, so exactly 2^d syndrome tuples are feasible. These disjoint rectangles partition L. Counting proves the exact cover and fractional bound, since at most 2^B prefix-free transcripts have length <=B. The proof includes nonlinear local maps and adaptive selection, no assumption of linear algorithms or independent minimum costs. In particular, for a context-independent local summary, different extendable syndromes have disjoint nonempty continuation sets, and so cannot be identified by an exact summary. Eliminating private kernel directions (ker H_i) leaves d unchanged; arbitrary private invertible coordinate changes also preserve it. Thus reduction of total variable count or each private fiber need not imply reduction of the actual coupling.

## Complementary constructive escape
With shared public blackboard, deterministic protocol uses at most d+4 bits of logical public messages (plus any physical broadcast replication, framing and addressing in actual implementation). Fix order, define suffix spaces U_j=sum_{i>=j} S_i, U_5=0, and residual b'=b minus prior announced syndromes. At stage j the feasible current syndrome choices are A_j=S_j intersect (b'+U_{j+1}). Inductively b' in U_j, so A_j is a nonempty affine coset of S_j intersect U_{j+1}. Party j computes its syndrome, rejects by one flag if outside A_j; otherwise sends an accept flag and the coordinates within A_j using d_j=dim(S_j intersect U_{j+1}) bits. The final residual is zero iff all stages pass. Telescoping d_j=r_j+dim U_{j+1}-dim U_j gives sum d_j=d for EVERY ordering. This identifies the exact aggregate geometric coupling cost; ordering can shift but not erase it. A public witness index of d bits similarly specifies one feasible syndrome tuple, whose four local membership checks suffice. Charge all index evaluation, not just witness length. Dense explicit public matrices with dimensions <=N: uniform Gaussian elimination and local syndrome evaluation at four stages can be implemented by O(N^3 polylog N) elementary bit-RAM work, O(N^2 polylog N) writable bits, including copying, coordinate decoding, flags and all failed work; CM <=(T+1)(S+1). Gates of an ordinary fixed-time bounded-bit TM simulation can conservatively be bounded quadratically in its charged TM time (not in the number of transcript bits). No cheap acquisition on general nonlinear residuals claimed.

## Paired explicit SAT controls
Set all H_i=I_m and b=0; d=3m. The public ordinary circuit computes each parity x1_j XOR x2_j XOR x3_j XOR x4_j and requires all zero. Encode pins for each party's private x_i and public parity gates by ordinary Tseitin width<=3 clauses with unique gate values, require outputs zero. SAT iff the four strings XOR to zero. Dual control uses the same parity circuit and asserts at least one output nonzero, via an ordinary OR tree; UNSAT iff XOR zero. Each formula has O(m) variables and clauses with original indexed bit length N=Theta(m log(m+2)); canonical fixed ordering, no succinct expansion. Units or 2-clauses may be replaced with ordinary fresh-variable width-three gadgets if desired (not a balanced-occurrence native adapter). For either designated hard polarity, all sound complete local routes require >=3m=Omega(N/log N) transcript bits on some input, even if local computation is free. On uniform hard-side inputs, coverage with total B is <=min(1,2^{B-3m}). Any H=O(1) (even polylog N) horizon with b_j<=N^{delta+o(1)}, delta<1, fails; O(log N) bits per stage requires Omega(N/log^2 N) stages. This is a communication model exclusion, not an unrestricted time LB. Indeed centralized parity or a fixed streaming protocol sending the first three parties' bits to the fourth in per-coordinate order, then emitting final accept/reject, costs 3m+1 payload bits, soft-O(N) total charged time, O(log N) writable space and soft-O(N) CM (polylog suppressed, read-only source excluded). Fixed schedule and sequential indexed reads charged. Ordinary central circuit with direct source access has O(m) parity/OR gates. No simultaneous superlinear time-space bound follows. Native IDs N/A: analytic affine family and tiny general Boolean controls, no strict balanced adapter or guard-source IDs claimed.

## Marked contradiction argument
Assume P=NP and fix one arbitrary finite p>=1 and uniform ordinary SAT implementation T_SAT(Q)=O(Q^p) on explicit bit-encoded queries. If G is limited to local queries based on private input and previously charged transcripts, the theorem is unchanged: the fixed transcript still factors, regardless of solver internals. For an actual serial ordinary execution of a routed algorithm let A be all other discovery/failed work, construction, communication, decoding and bit costs, Q_i the full query sizes, S_A peak ordinary working state, and R retained query/route state while calls execute. T <= soft-O(N+A+sum_i Q_i^p), S <= soft-O(S_A+R+max_i Q_i^p+log N) provided queries emitted/retained within those charges, CM <=(T+1)(S+1), with no independent minima. A globally assembled query can escape local factorization only by acquiring the actual nonlocal information or directly accessing globally shared source; charge it. Neither P=NP nor source-level gate identities force fixed-ownership sublinear traffic or prohibit central streaming. Thus the forbidden profile for the local protocol is not implied by the assumption and cannot close P vs NP.
End marked assumption.

## Lower-bound and barrier audit
Cai-Watanabe DOI 10.1137/S0097539703422716 explicit Sigma2 language per fixed h with circuits >N^h and alternating evaluator O(N^(h^2+h)), not one hard language for all h. HAC-1 canonical leading exponent b(h)=h+1: target b(2h)<=b(h)+O_p(1) would contradict for h above additive constant, but K4-AQT does not prove that recurrence or a general gate LB. PH depth k is unrelated to coupling rank d or hardness h. DvM DOI 10.4230/DagSemProc.06111.20 pp7-8 Eq(3)-(4), Lemma5, Thm7 visually checked: compatible explicit all-input deterministic QSAT_k excluded if tau+(k-1)sigma<k. Our simple fixed-polarity parity controls are not QSAT_k-complete and may be solved near-linearly in small space; plugging their exponents into this all-input bound is invalid. FLMV DOI 10.1145/1101821.1101822 verified abstract: simultaneous time c<golden ratio and corresponding small space forbidden for unrestricted SAT, not arbitrary p. No actual unrestricted forbidden-region entry. The transcript argument works even with opaque local oracles; does not overcome relativization. No large/useful general circuit-hardness property produced, so no natural-proofs bypass; no full low-degree oracle separation, so no algebrization bypass (Aaronson-Wigderson TR08-005). No ETH/SETH, FP=#P, or cryptographic premise.

Delta extracts actual owner-labelled syndrome spaces; Sigma proposes routes; Theta enforces jointly consistent transcripts and tracks ownership; Pi verifies each local claim and global terminal soundness; G must reduce the ACTUAL semantic coupling or switch to paid global computation; CLOCK charges transfers, not just dimension decrease. First OPEN: derive from the actual fixed-p ordinary SAT solver a source-dependent global contraction with a common charged exponent, or simultaneous all-input compatible QSAT caps; neither local quotient nor cheap central access implies one. Registry ID RLB-K4-AQT-AFFINE-TRANSCRIPT; independent review requested, no release.

## Reproducible finite checker
Python 3 (stdlib), tested 256 two-row four-column matrices with one-bit blocks and 16 fixed-seed three-row eight-column matrices with two-bit blocks, all feasible RHS, all nonempty rectangles, all 24 party orderings and all input tuples in the sequential membership protocol. Counts: 931+128 affine relations, 75,411+6,480,000 rectangle comparisons, 357,504+786,432 sequential protocol tests; 8 XOR gate clause tests. Zero discrepancies. Finite evidence validates identities, not unrestricted complexity.
```python
from itertools import product, permutations
from random import Random
from functools import reduce
from operator import xor

def span(cols):
    s={0}
    for c in cols: s |= {v^c for v in s}
    return s
def rank(cols): return len(span(cols)).bit_length()-1
def syn(cols,x): return reduce(xor,(c for i,c in enumerate(cols) if x>>i&1),0)
def rectangles(w):
    tuples=list(product(range(1<<w),repeat=4))
    return [sum(1<<j for j,x in enumerate(tuples) if all(ms[i]>>x[i]&1 for i in range(4))) for ms in product(range(1,1<<(1<<w)),repeat=4)]
def test(cols,bits,rects):
    domains=[range(1<<len(c)) for c in cols]
    values=[list(map(lambda x:syn(c,x),D)) for c,D in zip(cols,domains)]
    tuples=list(product(*domains))
    full=[reduce(xor,(values[i][x[i]] for i in range(4)),0) for x in tuples]
    rr=sum(rank(c) for c in cols); r=rank(sum(cols,[])); d=rr-r
    maxrect=1<<(bits-rr); count=checked=protocol_checks=0
    for b in set(full):
        mask=sum(1<<j for j,v in enumerate(full) if v==b)
        fs={tuple(values[i][x[i]] for i in range(4)) for x,v in zip(tuples,full) if v==b}
        assert len(fs)==1<<d and mask.bit_count()==1<<(bits-r)
        found=0
        for R in rects:
            if R & mask == R: found=max(found,R.bit_count())
            checked+=1
        assert found==maxrect
        for st in fs:
            assert sum(tuple(values[i][x[i]] for i in range(4))==st for x in tuples)==maxrect
        for order in permutations(range(4)):
            suffix=[span(sum([cols[i] for i in order[j:]],[])) for j in range(5)]
            opts=[set(values[i]) for i in order]
            dims=[len(opts[j]&suffix[j+1]).bit_length()-1 for j in range(4)]
            assert sum(dims)==d
            for x,v in zip(tuples,full):
                prev=0
                for j,i in enumerate(order):
                    A={s for s in opts[j] if b^prev^s in suffix[j+1]}
                    assert len(A)==1<<dims[j]
                    s=values[i][x[i]]
                    if s not in A: break
                    prev^=s
                else:
                    assert prev==b and v==b
                    protocol_checks+=1; continue
                assert v!=b
                protocol_checks+=1
        count+=1
    return count,checked,protocol_checks
counts=[0,0,0]
for cols in product(range(4),repeat=4):
    q=test([[c] for c in cols],4,rectangles(1))
    counts=[a+b for a,b in zip(counts,q)]
print('one-bit blocks:',counts)
rng=Random(20261202); rects=rectangles(2); counts=[0,0,0]
for _ in range(16):
    q=test([[rng.randrange(8) for _ in range(2)] for i in range(4)],8,rects)
    counts=[a+b for a,b in zip(counts,q)]
print('two-bit blocks:',counts)
clauses=[(1,2,-3),(1,-2,3),(-1,2,3),(-1,-2,-3)]
for a,b,z in product(range(2),repeat=3):
    x=(a,b,z)
    assert all(any(x[abs(l)-1]==(l>0) for l in C) for C in clauses)==(z==a^b)
print('xor clause tests: 8; zero discrepancies')
```
