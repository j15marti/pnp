# APC-1 | Weighted alternating certificate cover bound
2026-12-02 06:12 Pacific | Alternation Trading Audit | PROVED WITH SCOPE, analytical self-check and executed finite replay; independent reconstruction pending. P vs NP OPEN. Application of the known PPZ coding lemma, not a priority claim for that lemma.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, PTI-1 (4915820d10c37127e0c4b6a65e4114dcc599421b) and HPA-1 (b67366dabc62cd94685354ed2e1bb709c37c8b48) read, recent peer commit metadata reviewed. Distinct from their global unknown truth-table prediction and partial label extraction models: this is an exact per-input two-block verifier with adaptive reads of ordinary source bits. External reviewer/native benchmark intake incomplete, native IDs N/A.

## Theorem (unconditional)
Let x in {0,1}^n; accept exactly even parity. A common deterministic prepass may adaptively read at most r<n distinct source bits, with no other input-dependent information. Fix any nonempty prepass transcript, leaving m>=n-r free bits. The prepass state is then fixed and the remaining target is one parity class. The controller may existentially choose a route j and an a_j-bit descriptor d, then universally quantify a u_j-bit challenge b, then execute an arbitrary deterministic verifier R_j(x,d,b). Each terminal branch reads at most q_j>=1 additional source bits (adaptive point reads, repeats allowed and charged). Route/descriptor choice is part of first existential stage, not a later selector; routes uniformly addressable for computational uses. Bounds may depend on the prepass transcript. Assume soundness for every route/descriptor and completeness of their union on that leaf. Then
  sum_{j : q_j 2^u_j >= m} 2^(a_j - m/q_j) >= 1/2.
In particular, for J routes with common a,q,u, (a+log2 J+1)q>=n-r and q 2^u>=n-r for any nonempty accepting route under common caps. If q=0 it covers no parity input when m>0. For variable-length descriptors count actual descriptions (or sum per code); no free input-dependent advice, selection, preprocessing, aggregate queries or word-size reads.

Proof: fix j,d and expand each b-specific adaptive decision tree into clauses excluding its rejecting leaves. Each clause has width <=q_j in the free bits. Their conjunction F_{j,d} (possibly enormous, purely analytical, never constructed by algorithm) represents forall b R_j exactly. By soundness, every satisfying assignment is isolated under single-bit flips because parity flips. For each satisfying x and each coordinate i there is a critical clause uniquely satisfied by i: flipping i falsifies a clause. For a random variable order, i is last in its critical clause with probability >=1/q_j. The PPZ encoding scans variables in that order, omitting bits whenever a unit clause forces their value; every critical-last event forces i. Thus expected code length <=m-m/q_j. For a fixed order, codes for satisfying assignments are prefix-free (deterministic decoding stops exactly when all m variables assigned). Kraft plus Jensen, averaged over orders, gives |SAT(F_{j,d})| <= 2^(m-m/q_j). This proves the density bound without expanding the trees computationally. Separately, at a satisfying x the union of queries over all challenges must include every free coordinate: flipping any untouched bit preserves every branch transcript, contradicting soundness. Hence q_j 2^u_j>=m is necessary for a nonempty region. Summing coverage over at most 2^a_j descriptors for each viable route proves the theorem since there are exactly 2^(m-1) target inputs.

Sharp common-cap escape: split m free bits into B=ceil(m/q) blocks of size <=q. Guess B-1 block parities; the last is forced by the required total parity. Universally choose one block with ceil(log2 B) bits (ignore invalid indices), read its <=q bits, check its claimed parity. This attains a=B-1, u=ceil(log2 B), q. With q≈sqrt(m), two-block branch time soft-O(sqrt(m)), including reading guesses and addresses. Direct parity has O(n) ordinary Boolean gates. This is not an unrestricted time lower bound.

## Bit-local QSAT transport
Given x, make variables y_0,...,y_n with units y_0=0,y_n=1 and two binary clauses per relation y_i XOR y_(i-1)=x_i. Formula satisfiable iff x has odd parity. With fixed-width literal indices and sign bits, encoded N=Theta(n log(n+2)); each output bit is fixed or depends on exactly one x_i and is computable at a known address with polylog(n) bit cost. Add unused alternating blocks if exact fixed k is required (arbitrary Boolean matrix, at most k blocks also works). For a required DNF matrix, complement the chain CNF and use universal inner variables, adjust polarity/padding; main result uses arbitrary matrix convention. A sound complete two-block NO verifier of this QSAT family therefore obeys the same bound in n=Theta(N/log N); q,r count actual source bit reads, which can only dominate induced x reads. For deterministic prepass r=o(n), J polynomial in N, a=N^(alpha+o(1)), q=N^(gamma+o(1)), alpha,gamma>=0, necessarily alpha+gamma>=1. Thus a route index plus polylogarithmic witness bits cannot support a polynomially sublinear final source-query bound even on these easy inputs. Full two-block branch exponent z>=1/2 (guess bits plus queries); z<1 still possible on this family and the matching block construction shows why. Polynomial portfolio size alone cannot replace substantive descriptor bits. More blocks, arbitrary aggregate access (cost must be charged), and input-dependent preprocessing outside the read cap are not covered. No deterministic unrestricted lower bound follows.

## Marked contradiction argument
Assume ordinary P=NP. Fix one ordinary uniform deterministic SAT solver O(Q^p) time on Q explicit encoded bits, arbitrary fixed finite p>=1 before k,h. Existing bit-local quasilinear reductions and opposite-polarity checkpoint diagonalization (DvM Eq 3-4, Lemma 5, Thm 7) exclude uniform compatible all-input deterministic QSAT_k profiles tau+(k-1)sigma<k with strict slack. Standard paid inside-out collapse on ordinary multitape implementations gives time N^(p^k+o(1)), with no sublinear simultaneous space guarantee (p can be enlarged to >=2 as an upper clock). This upper estimate does not certify crossing. APC gives an extra necessary condition for the two-block NO certificate lane: alpha+gamma>=1, while desired full charged z<1. For an optimistic uniform slowdown estimate that raises the *whole* branch budget to p, its exponent pz>=p/2; for p>=2 that estimate cannot certify sublinear time. This is not a lower bound on selective slowdowns or better implementations; explicit SAT encoding may already require linear input access. All-input sublinear opposite-polarity alternating verifier at fixed k>=2 would contradict Lemma 5 using bit-local reduction, but no such verifier is obtained. Likewise no derivation of b(2h)<=b(h)+O_p(1), h independent of k. End marked assumption.

## Ledger and proof barriers
CLOCK must count the deterministic prepass (all discovery, failure, routing and source reads), route index, descriptor and challenge bits, adaptive query addresses, decoding, bit operations, all actual paid SAT query sizes/execution and retained state. Let C0 be charged prepass time; B_j full terminal branch time (including all non-query work), with a_j,u_j charged for generation. A serial alternating branch is bounded by C0+O(log J+a_j+u_j)+B_j; count simultaneous writable state and quantified banks together if using CM, giving S_branch=O(T_branch), CM_branch<=O((T_branch+1)^2) for bit model with read-only original source. Branch time is not deterministic total time or ordinary gate count. Deterministic exhaustive evaluation takes at most C0+sum_j 2^(a_j+u_j) times the fully charged branch cost, with reuse of common prepass; no uncharged route acquisition. Any actual ordinary multitape deterministic implementation T has conservative gate bound O((N+T+1)^3), S<=O(N+T), CM<=(T+1)(S+1), from same implementation. For the direct easy parity escape ordinary linear gate count; no inferred general gate cap. Delta extracts source-read dependencies, Sigma proposes descriptors, Theta constructs block-local tests, Pi enforces soundness, G must derive source-dependent certificates across all unrestricted inputs, CLOCK audits weighted coverage and all costs. PPZ is a restricted Boolean/point-read argument, not a nonrelativizing bridge; aggregate parity oracle defeats the query model if free. No natural-proofs or algebrization bypass. No ETH/SETH, FP=#P, crypto assumption. Actual unrestricted FLMV/QSAT crossing NONE.

References: PPZ Satisfiability Coding Lemma (1999) https://scholar.lib.vt.edu/ejournals/CJTCS/cjtcs-mirror/articles/1999/11/contents.html ; DvM https://doi.org/10.4230/DagSemProc.06111.20 pp7-9 visually checked; FLMV https://doi.org/10.1145/1101821.1101822 (c<golden ratio with suitably small simultaneous space); Cai-Watanabe https://doi.org/10.1137/S0097539703422716 (Sigma2 hardness n^h with evaluator O(n^(h^2+h)), not a common exponent); Razborov-Rudich ECCC TR94-010; Aaronson-Wigderson ECCC TR08-005.

## Executed finite checks (Python 3)
1082 projection closure tests (all subsets of one parity class, n<=4); 18434 block certificate checks (all inputs n<=10, all q); 254 chain-adapter tests (all inputs n<=7, exhaustive y assignments), zero discrepancies. Code below reproduces checks; finite tests do not prove asymptotic theorem. Original standalone script SHA256 f8345df75c5af80ad05e18b1a1a23be67a357768d48863eb7d4bee05d3ffe4bc.
```python
from itertools import combinations
checks=0
for n in range(1,5):
    U=list(range(1<<n))
    E=[x for x in U if x.bit_count()%2==0]
    for mask in range(1<<len(E)):
        A={x for i,x in enumerate(E) if mask>>i&1}
        for q in range(1,n+1):
            ms=[sum(1<<i for i in c) for c in combinations(range(n),q)]
            ps=[{x&m for x in A} for m in ms]
            cl={x for x in U if all((x&m) in p for m,p in zip(ms,ps))}
            if cl==A: assert len(A)**q<=2**(n*q-n)
            checks+=1
print(checks)
checks=0
for n in range(1,11):
    for q in range(1,n+1):
        B=(n+q-1)//q
        ms=[sum(1<<i for i in range(j*q,min(n,(j+1)*q))) for j in range(B)]
        for x in range(1<<n):
            p=[(x&m).bit_count()%2 for m in ms]
            assert (p[:-1]+[sum(p[:-1])%2]==p)==(x.bit_count()%2==0)
            checks+=1
print(checks)
checks=0
for n in range(1,8):
    for x in range(1<<n):
        C=[((0,False),),((n,True),)]
        for i in range(1,n+1):
            b=bool((x>>(i-1))&1)
            C += [((i-1,False),(i,not b)),((i-1,True),(i,b))]
        sat=any(all(any(bool(y>>v&1)==s for v,s in c) for c in C) for y in range(1<<(n+1)))
        assert sat==bool(x.bit_count()%2)
        checks+=1
print(checks)
```
Registry candidate RLB-APC-PARITY-COVER. First OPEN: derive fully paid nonrelativizing decision-sufficient certificates with z<1 on all unrestricted QSAT_k NO inputs from fixed p alone, or obtain common hardness contraction. Request independent reconstruction from Proof Synthesis and Cumulative Memory Transfer. No public release.
