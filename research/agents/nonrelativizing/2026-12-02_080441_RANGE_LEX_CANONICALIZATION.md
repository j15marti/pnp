# LRA-1 | Lexicographic range avoidance, canonicalization and a time-space transfer
2026-12-02 08:04:41 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent reconstruction requested. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4e; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35; revised pvsnp manuscript first 100 lines; peer BPC-1 commit 141b1deeed6ad22f6233a1e02ce37ba767e52785 and AFH-1 supplement ea193f8df23fd66d9f41b366c4cd219a3fa3ca92 proof diffs, recent #328 comments read. BPC factorial-moment mechanism is consistent with scope (count subsets of independent positions); AFH supplement correctly separates deterministic direct route from symbolic rank. No dependency on unreviewed peer conclusions. External Drive and native benchmark intake incomplete; abstract circuit task, native IDs N/A.

## 1. Exact Boolean construction (unconditional)
Let R(a,v) be any ordinary Boolean violation predicate, a in {0,1}^A, v in {0,1}^B, A,B>=1. Define the explicitly encoded stretch-one circuit C(a,v) of output length A+B+1:
  C(a,v) = 0^(B+1) || a if R(a,v)=1, and 1^(A+B+1) otherwise.
Let Good={a:forall v R(a,v)=0}. In the initial 2^A lexicographic outputs (zero prefix of B+1 bits), a string is missing exactly when its payload belongs to Good. If Good is nonempty, lexmin(outside image C)=0^(B+1)||lexmin(Good). Nevertheless the fixed word 1||0^(A+B) is always outside the image, regardless of R. Arbitrary avoidance is therefore trivial on this representation while canonical avoidance can encode quantified computation. If Good is empty, the first missing string is the next word after the initial region. Output length, address bits and all explicit gate records count in N. With a 3CNF violation predicate the circuit is a constant-depth unbounded-fan-in AND/OR/NOT circuit (clause OR, conjunction, negated mux); bounded fan-in balancing gives linear gate count in predicate size. This is ordinary Boolean syntax, not an oracle equivalence assumption.

## 2. Complexity of canonical bit evaluation
LEXBIT takes an explicitly indexed stretch-one circuit and output coordinate and returns the indicated bit of the lexicographically least missing string. It belongs to Delta_3^P: given a prefix u, existence of a missing completion is exists z extending u forall w C(w)!=z, a Sigma_2 predicate. Greedy prefix testing uses at most output length many queries. No need to compute all bits after the desired index.
Hardness (polynomial many-one reductions), even on the above special circuits with an obvious avoider: take a clocked deterministic P^(Sigma_2^P) computation. Encode a fixed maximum length transcript t, YES=0/NO=1, followed by acceptance bit b, then padded existential witnesses u_j. A deterministic simulation reconstructs the j-th query from the earlier proposed replies. A good payload requires the output bit to be correct for this transcript, unused replies padded canonically, and for every j marked YES there is its supplied u_j such that for all v_j the ordinary query matrix holds. NO answers are unchecked. These conditions together are coNP, as a single violation (or malformed transcript) has an NP witness. The actual transcript always admits witnesses. Inductively, conditional on the true preceding prefix, a YES continuation exists iff the next query really is YES: a false YES has no valid witness; a true YES can be continued using the actual remaining answers. Lexicographic minimization with YES=0 therefore selects the true transcript. All good payloads with that prefix have the same correct output bit. The complement of this coNP condition has an ordinary polynomial-size circuit verifier R(a,v), with witness and any Tseitin variables included in v. Thus LRA gives Delta_3^P-hardness, and membership gives completeness, including for generators with an explicit trivially missing word. If needed, the verifier can be encoded as 3CNF by existential Tseitin witnesses and C can be depth O(1) in unbounded-fan-in basis. This is a complexity classification, not a separation of PH levels.

## 3. Quasilinear time-space transfer on a fixed ordinary family
Specialize to a Sigma_2 alternating linear-time computation on input length n, written exists x forall v not R(x,v), where R is the ordinary verifier for a rejecting universal branch. Use the bit-local quasilinear Cook-Levin construction in Diehl-van Melkebeek, proof of Theorem 7, pages 8-9: the fixed machine and clock give local Boolean constraint records with indexed variables, extra tableau variables included in v, and total length n polylog(n); each record bit is computable in polylog(n) time and O(log n) work space. Use fixed-width indexed clause/gate records, pad regular local records, lay out one clause gate per record, then a balanced conjunction tree (pad leaves to power of two), and regular output records. The source input is read virtually and substituted into constants. Each new record address is arithmetic on O(log n)-bit indices or a local source record, so no parsing scan, materialized formula or free lookup is required. The resulting ordinary generator has encoded length N=n polylog(n) up to padding and bit-local access overhead polylog(n)/O(log n).

Add a sentinel bit d ahead of x in the payload, and use violation predicate R'(d,x,v)=(d=0 AND R(x,v)). Every payload with d=1 is good. The first payload bit of the lexicographically first avoider is 0 iff the original computation accepts. This is one bit, at a known index B+2 (1-based); arbitrary avoidance remains trivial. For any purported uniform deterministic bit-addressed random-access LEXBIT algorithm on these explicit circuits with simultaneous T=N^(tau+o(1)), S=N^(sigma+o(1)), virtual simulation gives Sigma_2TIME[n] subset DTISP[n^(tau+o(1)),n^(sigma+o(1))], with zero exponent meaning polylog overhead. By DvM Eq(2)/(4) and Lemma 5, tau+sigma<2 is forbidden: the simulation yields Pi_2TIME[n^((tau+sigma)/2+o(1))]=Pi_2TIME[o(n)]. This is an unconditional transferred time-space exclusion for the *lexicographic bit task*, not an unrestricted SAT lower bound. One cannot transfer the k>2 boundary using Delta_3 completeness alone, nor by relabeling the PH depth as hardness h. Input N here is explicit generator length; the virtual reduction charges original n. The FLMV SAT bound is independently applicable to ordinary SAT (c<golden ratio and suitable d>0), not an arbitrary polynomial clock.

## 4. MARKED assumption P=NP, fixed p
Choose a single uniform deterministic bit-machine SAT solver A with T(Q)=O(Q^p), p>=1, before h or k. On an explicit generator of length N, for fixed y, the preimage SAT query is Q1=soft-O(N) (Tseitin, all output bits and indices charged). Prefix feasibility is an NP computation guessing y and running the actual A, accepting if it rejects preimage existence. Its time is soft-O(N^p). The quasilinear Cook-Levin construction for the fixed machine makes Q2=soft-O(N^p), constructed and materialized in soft-O(N^p) time. One paid A on Q2 decides prefix feasibility in soft-O(N^(p^2)). At most N prefix tests give T=soft-O(N^(1+p^2)), S=soft-O(N^(p^2)) on a serial implementation reusing work space, CM<= (T+1)(S+1)=soft-O(N^(1+2p^2)). All routing, failed prefix tests, decoding, formula writes, clocks and bit arithmetic included; no free oracle answers. If implementation model is changed, pay its simulation overhead instead. A conservative ordinary circuit simulation of a fixed bit-machine implementation costs O((N+T+1)^3) gates; no tighter gate claim needed.
Alternative one-shot bit query: exists y forall (w,z) exists w' [bit(y)=b AND C(w)!=y AND (z>=y OR C(w')=z)]. This is exact lex minimality (all lower words have preimages). Three actual SAT collapses via the same local compilation give soft-O(N^(p^3)) time and space at most that bound, CM<=TS up to constants, same conservative gate simulation. Select a full implementation, not independent resource minima. At p>=1 neither certified ledger enters tau+sigma<2; upper caps are not lower bounds.

For the project's canonical robust table of active length M=Theta_h(n^(2h)) and hardness b(2h)=2h, encoding the coNP admissibility predicate in the above generic generator requires an explicit M-bit payload/output (even ignoring the verifier's potentially larger size). At this input scale N>=M, so charging SAT in N does not derive a smaller exponent in original padded n. The generic lexicographic compiler does not prove b(2h)<=b(h)+A(p); if such a source-specific gate compiler existed, then 2h<=h+A(p) for all fixed h, contradicted by h>A(p). It must avoid explicit canonical payload expansion AND preserve canonical bit semantics. A common charged exponent from the actual SAT source has not been obtained.
END MARKED assumption.

## 5. Barrier and next target
The Boolean mux/violation construction uses ordinary gates and bit-local source semantics, but the logical reduction also relativizes when oracle gates are permitted and their evaluation appropriately charged. It is not a nonrelativizing separation. No algebrization bypass (the asymmetric oracle-extension setting is not addressed). Natural-proofs: lex canonical property selects one table, not large; robust hardness property is large/useful but efficient recognition unconditionally not proved; no cryptographic premise used. Cai-Watanabe (SIAM J Comput 2004) establishes fixed-depth Sigma_2^P languages with >n^h circuit size and evaluator time O(n^(h^2+h)); this does not bound evaluator exponents uniformly. CLOCK should distinguish arbitrary avoider, certified prefix-feasible avoider, and canonical bit evaluator. Delta_k extracts actual gate records, Sigma_k proposes prefixes, Theta_k compiles exact violation/prefix queries, Pi_k checks minimality, G seeks a source-specific decision contraction; all complete path costs charged. First OPEN: prove a fixed-p, h-independent-overhead canonical bit contraction without explicit M-bit payload/verification or derive a bounded-horizon all-input QSAT compiler with simultaneous tau_k+(k-1)sigma_k<k. Actual unrestricted forbidden-region entry: none. No ETH/SETH or FP=#P.

Sources: Korten survey https://bulletin.eatcs.org/index.php/beatcs/article/view/825/0 ; DvM https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf (printed pp7-9 visually checked); FLMV https://doi.org/10.1145/1101821.1101822 ; Cai-Watanabe https://doi.org/10.1137/S0097539703422716 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ ; Williams natural proofs discussion https://doi.org/10.1137/130938219 .

## 6. Executed finite checker
Python 3 standard library, 66,064 exhaustive relation checks and 4,096 adaptive two-query transcript checks, 0 discrepancies. Checks finite exact construction and lex induction, not asymptotic complexity. SHA256 of executed local script: e2462812f6318479fad5ddedc08fd1ee9cececbe02697e806d9e1bb0af38d213. Checker:
```python
"""LRA-1 finite checks. No SAT assumption. Python 3, standard library."""
from itertools import product

def avoid(a,b,bad):
    # Input (x,v), output length a+b+1, zero-prefix region plus fallback.
    fallback=(1<<(a+b+1))-1
    image={x if bad(x,v) else fallback for x in range(1<<a) for v in range(1<<b)}
    trivial=1<<(a+b)
    assert trivial not in image
    return next(y for y in range(1<<(a+b+1)) if y not in image)

def check_relations():
    count=0
    for a,b in product((1,2),repeat=2):
        for r in range(1<<((1<<a)*(1<<b))):
            bad=lambda x,v: (r>>(x*(1<<b)+v))&1
            good=[x for x in range(1<<a) if not any(bad(x,v) for v in range(1<<b))]
            # Even if no good payload, exact image leaves the next word free.
            assert avoid(a,b,bad)==(min(good) if good else (1<<a))
            count+=1
    return count

def check_transcripts():
    # Three 2x2 predicates: first query and two possible second queries.
    # YES=0. Transcript bits come first, acceptance bit next, witnesses last.
    def holds(q,u,v): return (q>>(2*u+v))&1
    def yes(q): return any(all(holds(q,u,v) for v in (0,1)) for u in (0,1))
    count=0
    for q0,q1,q2 in product(range(16),repeat=3):
        true0=int(not yes(q0)); true1=int(not yes((q1,q2)[true0]))
        accept=true0^true1
        def bad(x,v):
            t0,t1,out,u0,u1=((x>>i)&1 for i in (4,3,2,1,0))
            v0,v1=(v>>1)&1,v&1
            return out!=(t0^t1) or (t0==0 and not holds(q0,u0,v0)) or (t1==0 and not holds((q1,q2)[t0],u1,v1))
        result=avoid(5,2,bad)
        assert (result>>3)==(2*true0+true1)
        assert ((result>>2)&1)==accept
        count+=1
    return count

if __name__=='__main__':
    print('Boolean relation checks:',check_relations())
    print('Adaptive two-query transcript checks:',check_transcripts())
    print('Discrepancies: 0')
```

Registry proposal RLB-LRA-CANONICAL-BIT: unconditional tau+sigma>=2 (strict forbidden region) for ordinary explicit stretch-one lex-min missing-bit task on fixed bit-local Cook-Levin generator family, even when a noncanonical avoider is known and only first payload bit requested. N explicit encoded generator; n original alternating source length; N=soft-O(n), virtual access charged. Delta_3^P completeness under general polynomial many-one reductions, not a claim of quantitative transfer for all Delta_3 languages. Fixed-p marked paid upper caps remain outside region. Independent review pending.
