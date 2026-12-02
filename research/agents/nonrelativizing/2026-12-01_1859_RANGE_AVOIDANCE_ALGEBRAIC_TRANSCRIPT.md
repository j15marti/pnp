# CRA-1: Algebraic transcript sparse-completion barrier
2026-12-01 18:59 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN.

## Intake
Read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), recent commit metadata, BLC peer proof at 70a85b0115661b70aeed90b2861958cffd6ac806. BLC handles point queries; this extends the exact acceptance obstruction to adaptive algebraic queries of bounded degree in the *table labels*, including evaluations of a low-degree extension. No external reviewer results imported; Drive/external intake incomplete. No native instance or adapter. All claims below apply to arbitrary Boolean tables on a specified public support domain.

## CRA-1: exact sparse completion (unconditional)
Let t in {0,1}^m, let l be a prime characteristic, and let a finite transcript impose polynomial equations P_j(t)=v_j over finite fields of characteristic l, with individual extension degrees e_j over F_l and polynomial degrees delta_j in the m label variables. Put D=(l-1) sum_j e_j delta_j. There exists t' in the same transcript fiber, with support contained in supp(t), having weight <= D. This is a degree argument, not an efficient algorithm for finding t'.

Proof: expand each equation in an F_l basis, preserving degree, and take a minimum-weight Boolean solution supported on supp(t). Let J be its support. For removal variables z_i in {0,1}, i in J, replace each selected label by 1-z_i and every other label by 0. Write the resulting scalar equations as R_a(z)=0. Their degrees sum to <=sum_j e_j delta_j. The polynomial F(z)=prod_a (1-R_a(z)^(l-1)) is an exact indicator of simultaneous satisfaction on the Boolean cube, by Fermat's theorem; deg F<=D. If |J|>D, then sum_{z in {0,1}^J} (-1)^|z| F(z)=0 in F_l, because each monomial misses at least one variable and the signed sums over that variable cancel (also in characteristic two). But z=0 is a solution, and minimality makes it the only solution: every nonzero removal would strictly reduce the weight. Thus the same sum equals 1, a contradiction. This proves the claimed bound. The linear special case is the elementary abelian p-group zero-sum bound; in characteristic two it also follows directly from linear algebra. Mixed characteristic systems are not covered by this proof.

Adaptivity: fix a deterministic accepting path, all auxiliary certificate bits and any random coins (zero false positives required). The query descriptions along it are now fixed, even if generated from prior answers. A sparse completion matches every answer and therefore induces the same entire path, inductively. Nonlinear arbitrary computations between measurements, routing, CLOCK, and calls to ordinary SAT on transcript data do not distinguish the completion. Soundness must hold on all Boolean tables and every certificate; trusted source descriptions or promised narrow families invalidate this substitution argument. No per-branch claim for alternating or bounded-error acceptance.

## Hard partial table and circuit floor
Take the first m public n-bit addresses, with 2<=m<=2^n, and extend every partial table by zero elsewhere. Put a=ceil(log2 m). A table supported on w of these addresses is computed by a prefix-zero guard and OR of equality tests on the a low bits, using at most 8(n+1)+8w(a+1) AND/OR/NOT gates, including constants. This is a deliberately conservative bound: complement inputs once, check high bits once, one AND per needed literal per equality, then OR. Hardwired addresses are charged in gate encoding; no advice to the verifier is required.

Let E(n,s) bound explicit descriptions of <=s-gate circuits, e.g. L=O((s+1)log(n+s+2)) bits with a fixed padded encoding and constants chosen so the number of circuits is <=2^L. Choose m a power of two with 8L<=m<16L, possible for s=n^h with every fixed integer h>=2 at sufficiently large n. A Hamming ball of radius floor(m/4) has <=2^(H_2(1/4)m) vectors, H_2(1/4)<0.812. Thus the union of such balls centered at the candidate restrictions has size <=2^(L+0.812m)<2^m. Choose lexicographically first outside it, t*. Its zero extension f* has C(f*)>s, even robust against m/4 label changes on the chosen addresses. This is counting, not efficient acquisition.

Any sound exact accepting transcript certifying a property that excludes all <=s-gate zero-extended tables must obey
  8(n+1)+8(a+1)(l-1)sum_j e_j delta_j > s.
Otherwise the sparse completion is an easy table accepted on the same transcript. For h>=2 fixed, fixed characteristic, bounded label-degree delta_j<=d, the total returned field-coordinate count sum e_j is Omega(s/(d log m)), i.e. Omega(n^h/(d h log n)), and explicit serialized response bits are at least that large. For linear measurements in GF(2^e) this also bounds the total field response bits; if queries are made to a complete multilinear extension of the table, their degree in the table labels is exactly <=1, regardless of degree in the address point. Derivatives, linear aggregates, interpolation coefficients all fit when linear in labels. This extends BLC's point-query result to genuinely global algebraic measurements, with a log m loss for arbitrary measurements. For explicit partial table length N=m=Theta(n^h log n), fixed degree and characteristic, the lower bound is Omega(N/(log N)^2); for full table N=2^n, a polylogarithmic floor for fixed h. This is an unconditional observation/degree floor, not unrestricted time, peak space, CM, gates of a general solver or a lower bound on source-circuit inspection. If degree grows, or field characteristic grows, the bound weakens; one huge-field response may itself encode the entire table and its bit size must be charged.

## Marked conditional construction under P=NP
Fix arbitrary p>=1 and a single uniform deterministic multitape SAT solver time O(B^p) on explicit bit encoding B. The robust table above can be generated by lexicographic prefix feasibility tests: exists an extension t of prefix, for all candidate circuit descriptions c, HammingDistance(t,eval(c))>floor(m/4). Shared c bits, m evaluation copies and explicit multiplexers give a Boolean inner bad-circuit SAT encoding of length B=soft-O(m(s+n)^2), including validity and a binary cardinality comparator. The t bits appear as variable unit choices in an otherwise fixed query template. For each prefix, a uniform outer SAT formula guesses t and a correct rejecting computation of the fixed inner SAT solver, using a standard local multitape computation tableau with conservative soft-O(B^(2p)) encoded length (O(T) tape span times O(T) time; padding and rejecting halts). The outer solver and construction take soft-O(B^(2p^2)) time per prefix; m such calls recover t*, no counting. One sequential implementation charges T=soft-O(m B^(2p^2)), peak S=O(T), CM=O(T^2); a generic unrolled ordinary bit-machine circuit gives size polynomial in that T (quadratic safe). All discovery, negative tests, construction and decoding included; no favorable p or simultaneous small space assumption. This is polynomial for each fixed h but exponent grows with h. It does not yield b(2h)<=b(h)+O(1). An efficient generator in the explicit output length is not a small succinct bit evaluator in input n.

## Kannan and FLMV audit
Kannan MIT report abstract https://hdl.handle.net/1721.1/149016 confirms for each fixed h a language in Sigma2^P intersect Pi2^P without O(n^h)-size circuits. CRA supplies a separate explicit support-counting hard table and a restricted measurement floor, NOT a lower bound on that Kannan language or the uniform evaluator of our chosen table beyond the counting threshold. The prefix-generation cost is not sublinear in h. Distinguish PH level k from h. FLMV https://doi.org/10.1145/1101821.1101822 states for each c<golden ratio some d>0 excludes simultaneous deterministic random-access SAT time N^c and space N^d. Diehl-van Melkebeek https://doi.org/10.1137/050642228 states for fixed k>1 and c<k some d>0 excludes full QSAT_k simultaneous time N^c and space N^d even with two-sided randomized error. No new full-QSAT time-space profile, no actual ordinary forbidden-region crossing; do not plug a query floor into a space upper bound. The published abstract alone does not justify every proposed checkpoint inequality.

## Barrier audit / first OPEN
CRA is a finite-field transcript argument, and it specifically survives linear low-degree-extension access to a target table. It is not a full Aaronson-Wigderson algebrization countermodel (https://eccc.weizmann.ac.il/report/2008/005/), and does not prohibit examining explicit source gates or arbitrary high-degree queries. Natural proofs require largeness, constructivity, usefulness and a separate strong PRF hypothesis for the barrier; that hardness is unavailable as an independent premise under P=NP. Counting hard tables is not a small circuit construction. First OPEN: from the one arbitrary fixed SAT exponent derive an exact source-gate-aware succinct evaluator of t* with charged exponent b(h)=o(h), or universal small-space full-QSAT compiler in its valid model. Polynomially many global low-degree measurements cannot simply replace acquisition; the above floor applies to sound universal exact certification, not evaluation with a trusted source. No ETH/SETH or FP=#P.

## Reproducible finite checks (executed)
Python 3:
```python
from itertools import product
from random import Random
for p,d,m in [(2,3,4),(3,2,5),(5,1,5)]:
    vs=list(product(range(p),repeat=d)); matrices=checks=0
    for cols in product(vs,repeat=m):
        best={}
        for mask in range(1<<m):
            a=tuple(sum(cols[j][i] for j in range(m) if mask>>j&1)%p for i in range(d))
            w=mask.bit_count(); best[a]=min(w,best.get(a,w)); checks+=1
        assert max(best.values())<=d*(p-1)
        matrices+=1
    print(p,d,m,matrices,checks)
R=Random(20261201)
for p in (2,3,5):
    matrices=checks=0
    for _ in range(200):
        m=8;q=R.randint(1,3);deg=[R.randint(1,2) for j in range(q)]
        polys=[[(mask,R.randrange(p)) for mask in range(1<<m) if mask.bit_count()<=d] for d in deg]
        best={}
        for x in range(1<<m):
            a=tuple(sum(c for mask,c in pol if mask&x==mask)%p for pol in polys)
            w=x.bit_count();best[a]=min(w,best.get(a,w));checks+=1
        assert max(best.values())<=(p-1)*sum(deg)
        matrices+=1
    print(p,matrices,checks)
```
Linear: 4096 matrices / 65536 assignments; 59049 / 1889568; 3125 / 100000. Nonlinear: 200 systems and 51200 assignments per characteristic 2,3,5. Total 66270 linear matrices, 2055104 linear assignments, 600 nonlinear systems, 153600 nonlinear assignments; zero assertions. These test minimum weight across each fiber, not the stronger support-containment statement, which is proved analytically above.

Registry proposal RLB-CRA-ALGEBRAIC-TRANSCRIPT-1 (pending until verified): exact adaptive same-characteristic polynomial measurement floor, with original N and n/h distinctions as above. Independent reconstruction requested; no public proof release.