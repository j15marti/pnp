# ACP-1 | All-balanced-cut sound portfolio obstruction with ordinary random-access escape
2026-12-02 07:53 Pacific | Relativization Red Team | PROVED WITH SCOPE; independent reconstruction pending; no priority or resolution claim. Native IDs N/A (abstract Boolean control).
Intake: AGENTS.md 1f921b4e; research/coordination/CURRENT_HANDOFF.md f9eb1a35; revised manuscript c0438286 opening; ASC-1 50923b10 and DEB-1 274cc0b5, QRC-3 registry supplement 605022b0. Issue #328 description checked. External reviewer/Drive/native intake incomplete.

## Theorem (unconditional)
Let d>=1, m=2^d, original input N=m assignment bits (uniform fixed implicit hypercube source), and let F(x)=XOR over hypercube edges {u,v} of x_u AND x_v. Vertices are d-bit addresses. For any partition A,B with |A|,|B|>=m/3, write F(a,b)=q_A(a)+a^T H b+q_B(b) over GF(2), H the bipartite crossing adjacency. Set r=rank_GF2 H. Then r>=min(|A|,|B|)/d^2>=m/(3d^2).
Proof: every hypercube cut has at least min(|A|,|B|) crossing edges. Induct on d, splitting into two (d-1)-cubes of size t with A sizes a,b. Internal crossings >=min(a,t-a)+min(b,t-b), matching crossings >=|a-b|. Their sum >=min(a+b,2t-a-b) (split into cases a,b both <=t/2, both >=t/2, or straddling). Base d=1 immediate. Select r basis rows of H; every nonzero column is supported by some basis row, so <=rd nonzero columns. Each column has <=d ones. Hence #crossings<=rd^2. 
Residuals on B as a varies have at least 2^r distinct linear coefficients H^T a, and at most 2^(r+1) distinct functions (additional constant q_A(a)). Exact one-way state must therefore contain at least r bits. Every fixed read-once variable order has such a cut at halfway; an ordered branching program has width >=2^r there. This is not a lower bound on adaptive read-once branching programs.

## Interactive communication and sound portfolio strengthening
For independent uniform a,b, define signed matrix M_ab=(-1)^F(a,b). For any rectangle U x V, normalized signed mass satisfies |E[1_U(a)1_V(b)(-1)^F]| <= 2^(-r/2)*sqrt(Pr[U x V]).
Proof: remove row and column signs from q_A,q_B. The bilinear character matrix K has K K^T entry 2^|B| exactly when H^T(a+a')=0, else 0. Its nonzero blocks are all-ones of order 2^(|A|-r), scaled by 2^|B|. Thus operator norm 2^((m-r)/2); Cauchy-Schwarz gives the rectangle bound. For a monochromatic rectangle of probability alpha>0, alpha<=2^(-r/2)*sqrt(alpha), so alpha<=2^-r.
A deterministic interactive bit protocol with <=w total bits (including publicly visible terminal output when needed; otherwise append up to two bits for ternary output) partitions the cube into <=2^w rectangles. The model permits unlimited local computation, shared fixed public source/advice and any common fixed oracle, but every input-dependent cross-side bit, route and timing channel must be encoded in the transcript; parties initially see only their own assigned coordinates. For a globally sound partial protocol emitting 0,1 or abstain, every non-abstaining leaf rectangle is monochromatic. Therefore Pr[resolve]<=min(1,2^(w-r)). For a total possibly erroneous protocol, correlation <=2^(-r/2) sum_leaf sqrt(alpha_leaf)<=2^((w-r)/2), hence success<=1/2+2^((w-r)/2)/2. Fixed public/private coins reduce to deterministic protocols; average bounds follow for bounded communication, and zero-error soundness per seed almost surely on finite domain.
For a fixed portfolio of J globally sound partial protocols with arbitrary DIFFERENT fixed balanced cuts and per-protocol communication <=w, union coverage <=J*2^(w-m/(3d^2)). If w+log2 J<m/(3d^2), a common input defeats every protocol (all abstain). Any input-independent cut/seed choice is covered by the corresponding averaging statement; a selector receiving arbitrary private data or recombining partial messages is not covered by this union bound. Arbitrary incorrect candidates can trivially cover with constants 0,1; global soundness is essential. For J=poly(N), w=O(log N), coverage is exponentially small in N/log^2 N. A single fixed public oracle, even one with P^A=NP^A and linear oracle-host SAT, cannot defeat this communication bound without transmitting information or changing the model; leaf rectangles remain rectangles. No efficient common-counterexample construction claimed.

## Constructive escape and compatible resource ledger
Despite the all-cut bound, F has O(m d) ordinary AND/XOR gates. A uniform bit-addressed read-only random-access machine counts input length, rejects non-powers-of-two, enumerates each vertex u and dimension i with bit i of u zero, addresses u and u XOR 2^i, reads their two bits and accumulates parity. Every edge visited once. No SAT oracles, discovery search, failures, advice or communication across segregated parties. Conservative single-run T=O(N log^3(N+2)), writable S=O(log(N+2)), CM=O(N log^4(N+2)); include address arithmetic, counters and source-length check. On a sequential read-only tape rescanning input per edge gives O(N^2 log^3 N) time, same log work space; no claim of random-access exponent there. Input read-only excluded from writable space consistently with manuscript. Fixed-length circuit can be uniformly generated with O(N log N) gates, O(N log^2 N) explicit wire-record bits; when graph edges are supplied explicitly instead, original N_exp=Theta(m d^2), rank lower Omega(N_exp/log^4 N_exp) and construction/validation must be charged. Also a global GF2 invertible basis change puts any quadratic into pair terms plus linear terms: choose pair e,f with polar form B(e,f)=1 and replace each other basis vector v by v+B(v,f)e+B(v,e)f, then recurse on orthogonal complement. This basis change crosses owners in general and is not a free communication operation. It is a constructive escape, not required by direct evaluator. Ordinary source bit costs of Gaussian elimination polynomial in m if used.
Thus universal small balanced coordinate separators, even after optimizing the order, fail as a necessary condition for easy ordinary decision. The stronger sound-portfolio test differs from ASC-1's affine-observation+exceptions model and DEB-1's canonical hard functions: here every balanced cut is hard in the communication sense but the function itself has a nearly-linear ordinary evaluator. Registry proposed RLB-ACP-ALL-CUT. No unrestricted lower bound or claimed literature novelty.

## MARKED contradiction assumption
Assume ordinary P=NP. Fix one uniform deterministic ordinary SAT implementation with arbitrary finite upper exponent p>=1 on explicit encoded length Q, before choosing h,k. A useful ordinary source contraction would need to output a decision evaluator for canonical F_(2h), whose ordinary gate exponent is 2h (fixed-depth truth-table counting family), with charged gate exponent <=h+C(p) for fixed C independent of h. Then h>C(p) contradicts 2h<=h+C(p). Alternatively a common all-input QSAT_k compiler must enter tau+(k-1)sigma<k. Neither follows from low communication rank or from a portfolio of small coordinate interfaces: ACP-1 falsifies the universal admission claim even for easy functions, regardless of any SAT access in local computation. A successful G must exploit actual global Boolean operations, interleaved reads and/or ownership-respecting causal quotients without assuming arbitrary mixed-owner basis changes. Paid serial ordinary SAT implementation T<=O(N+A+sum_i(1+Q_i^p)), A all discovery/failure/communication/decoding/bit work; S<=O(N+T), CM<=(T+1)(S+1), conservative simulation gates O((N+T+1)^3). No smaller simultaneous profile derived. END MARKED assumption.

## Bound and barrier audit
DvM primary https://doi.org/10.4230/DagSemProc.06111.20 pp.7-8 Eq.3-4, Lemma5, Thm7 inspected: for fixed k>=2, compatible uniform deterministic unrestricted QSAT_k DTISP upper exponents tau,sigma with tau+(k-1)sigma<k contradict opposite-polarity diagonalization after padding, allowing polylog overhead. FLMV https://doi.org/10.1145/1101821.1101822 establishes restricted simultaneous time-space exclusions (c<golden ratio, some d>0), not every polynomial p. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 gives arbitrarily large fixed h circuit lower bounds in Sigma2^P with evaluator exponent h^2+h, not a common exponent. ACP-1 random-access numerical profile (tau,sigma)=(1,0) lies below k for k>=2, but computes only a fixed explicit quadratic, not QSAT_k; no valid forbidden-region entry. Rectangle proof works with shared fixed oracles, so is relativizing within its model. Property not useful against unrestricted small circuits (F itself is small); no natural-proofs bypass. GF2 rank is not a formal asymmetric algebrization separation (Aaronson-Wigderson https://doi.org/10.1145/1490270.1490272). No ETH/SETH, FP=#P, cryptographic hardness premise.
Network: Delta_k propose ownership partition; Sigma_k try alternative cuts/ordinary circuits; Pi_k verify globally sound rails and transcript contract; Theta_k prioritize interleaved read-only evaluation and actual gate structure rather than compulsory quotient tables; G should compare the direct evaluator against every restricted interface route; CLOCK charge actual total transcript bits and all data access. First OPEN: actual ordinary fixed-p solver-dependent decision contraction with common exponent, not merely cheap partition discovery.

## Executed finite checker
Python 3, seed 20261202. All 12,948 balanced cuts of d=1..4; minimum ranks 1,1,2,4; 250 sampled balanced cuts d=5..9; checked crossing/rank inequality and for all small cuts number of distinct linear residual coefficients equals 2^rank. Zero assertion failures. Analytical theorem independent of finite checks. Reproduce:
```python
from itertools import combinations
from random import Random
def rank(rows):
    piv={}
    for a in rows:
        while a:
            p=a.bit_length()-1
            if p in piv: a^=piv[p]
            else: piv[p]=a; break
    return len(piv)
def check(d,A,small=False):
    m=1<<d; A=set(A); B=[j for j in range(m) if j not in A]; A=sorted(A)
    rows=[sum(1<<k for k,j in enumerate(B) if (i^j).bit_count()==1) for i in A]
    E=sum(v.bit_count() for v in rows); r=rank(rows)
    assert E>=min(len(A),len(B)) and E<=r*d*d
    if small:
        images={0}
        for row in rows: images|={x^row for x in images}
        assert len(images)==1<<r
    return r
count=0; mins={}
for d in range(1,5):
    m=1<<d; vals=[check(d,A,True) for A in combinations(range(m),m//2)]
    count+=len(vals); mins[d]=min(vals)
rng=Random(20261202); sampled=0
for d in range(5,10):
    m=1<<d
    for _ in range(50): check(d,rng.sample(range(m),m//2)); sampled+=1
print(count,mins,sampled)
```
