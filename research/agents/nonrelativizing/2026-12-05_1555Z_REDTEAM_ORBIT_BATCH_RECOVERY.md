# M49-OBR-1/2/3 | Nonlinear advice via parity-quotient tensor rank and adaptive batch recovery
2026-12-05 UTC | Relativization Red Team | META-PROOF-49/CIRC-1. P vs NP OPEN. Scoped analytical proofs, independent review and bibliographic priority pending.

## Intake
Read both project repositories (pnp AGENTS, research/coordination/ISSUE_ROUTING.md, CURRENT_HANDOFF.md, OLC report; pvsnp README), full BIA synthesis report, project-chat peer excerpts (ACR/HRC/CIRC-BSC/JHC/NSF/CRB and other lanes). Dot retrieval unavailable; not exhaustive full peer-branch review. Initial root-level coordination paths returned 404, resolved to research/coordination. Public CAQE and Berkeley ABC repositories inspected; no build/benchmark. Parents: OLC 05ac71306d55a53e12473bd7945fa7bf6ae7a111; COR 6e335eed9522c31952753c128b2f5983c152c1e7; HRC f6f565acc9e5645939332934521823fd115651ab; BIA 0c5d3d856af06beb0640dc118741fa936102ac8b. OLC linear-advice bound did not cover arbitrary nonlinear advice on a SINGLE table with all challenges. OBR fills part of that gap using tensor structure and adaptive recovery (not a matching optimal frontier).

## OBR-1 PROVED: parity-quotient support inequality
M=2^m (m>=1), L=M/2, A=[[w^2,w],[w,w^2]] over F4, w^2+w+1=0. A^2=I. For Boolean source y, v is one representative per conjugate pair of A^tensor(m)y, so v in F4^L is an invertible binary-linear encoding of y. Inverse coordinate y_i=Tr(sum_z c_i(z)v_z); trace coefficient rows c_i are the representative restrictions of rows of A^tensor(m), by symmetry and conjugacy. Known odd parity is Tr(sum_z v_z)=1. Use binary-linear coefficient representation with nondegenerate trace pairing.

For every nonzero vector x over F4 of weight k, wt(A^tensor(m)x)>=M/k. Proof induction: split x=(u,v). If one half zero, both output halves are nonzero scalings of the transformed other half; if both nonzero, coordinatewise invertible pair mixing gives output weight >=max(wt(A^tensor(m-1)u),wt(A^tensor(m-1)v)) >= (M/2)/min(wt u,wt v)>=M/k. Base m=0 trivial.

NEW parity-quotient extension: for a nonempty proper Boolean support K, k=|K|<M, let x=indicator K, F=A^tensor(m)x. Since x is not constant, some coordinate direction has differing input halves u,v. A's row/column sums are one, so the sum of the two output halves of F+1 is A^tensor(m-1)(u+v). Its input weight is between 1 and k. Each nonzero derivative position requires at least one nonzero entry of F+1. Hence wt(F+1)>=M/(2k). Both F and F+1 have conjugate paired values. With c_K=sum_{i in K}c_i and 1=all-one coefficient vector:
wt_orbit(c_K)>=L/k, wt_orbit(c_K+1)>=L/(2k).
The latter constant is attained in small grids (m=2,k=1 and m=3,k=2). No claim optimal for arbitrary k,m.

Let J be a set of R orbit cells. On any nonempty affine fiber of uniform odd y with v_J fixed, any k distinct Boolean coordinate labels are jointly uniform if 2kR<L and k<M. Indeed a dependence modulo queried coordinate functionals and known parity would be some nonempty sum of <=k distinct c_i, possibly plus 1, supported on J. The two inequalities forbid this. Conditional rank increment exactly k. If R=0 this gives all M-1 independent labels. For a fixed adaptive query transcript the same rank applies to its actual cell set, not to all possible cells.

## OBR-2 PROVED: arbitrary nonlinear advice, adaptive total-read budget, hybrid channels
Fixed game over explicit odd y: exists even a forall i [a_i=y_i] is NO, complement forall even a exists i [a_i!=y_i]. A frozen arbitrary source-dependent snapshot z of s bits is created BEFORE challenges. Resettable exact locator D(z,a) can read the canonical orbit bank, no other uncharged target input. Advice can be nonlinear. All code and fixed public information source-independent or charged. Private random tapes independent of y; fix them when applying deterministic transcript proof. Allow auxiliary arbitrary source-dependent reply stream of at most c bits (pad to fixed width, include any data-dependent timing, metadata or control; outgoing addresses determined by already charged information). No free side channels.

Adaptive challenge generator needs no validation oracle: start with no known labels. At each step choose an even vector a extending the labels previously INFERRED, set remaining positions to 0 except one free parity adjustment. Call locator, obtaining index i. Abort on invalid or repeated index; otherwise infer y_i=1-a_i. On the event all calls correct, each index is new, because a matches all previous true labels. For any k<=M-1 this is a k-label recovery routine; k=M-1 recovers whole y by known parity. No source-dependent validation is assumed. Generator constructed from HRC-style label forcing; new contribution is algebraic rank on its adaptive transcript.

Fix z and the entire c-bit auxiliary reply string without conditioning y on them; run a capped simulation using these strings, with actual canonical orbit reads. A leaf of this deterministic adaptive simulation fixes only values on its read orbit set, since addresses, output indices, subsequent challenges and any abort depend only on those replies and fixed strings. If no abort, k output indices distinct and inferred labels fixed at leaf. On a leaf reading at most R distinct orbit cells with 2kR<L, OBR-1 gives conditional probability exactly 2^-k that all inferred labels are correct. Leaves with abort or >R reads do not contribute. Thus for uniform odd y, union over z and auxiliary strings:
Pr(all k correct AND total distinct orbit reads<=R)<=min(1,2^(s+c-k)).
This holds for arbitrary nonlinear advice, adaptive cross-round queries, cached repeats, arbitrary local computation, and independent random tapes by averaging. A source-dependent advice generator may use randomness but its output is charged; fix independent tapes. Exact all-challenge service implies s+c>=k if total distinct-read cap R holds. Per-call Q worst-case orbit reads, no auxiliary channel: R<=kQ, hence s>=k for all 1<=k<M with 2k^2 Q<L. For Q=0, s>=M-1 and storing M-1 source bits attains. For Q>0, s=Omega(sqrt(M/Q)) in the regime Q=o(M), with integer cap and strict inequality; not a matching upper bound. In contrast OLC multi-source bound gave only one bit per table. If s+c<k then expensive-tail probability on exact service >=1-2^(s+c-k); expected distinct reads >=(R+1)(1-2^(s+c-k)). For independent fresh coins per call and pointwise per-source per-challenge success >=1-epsilon, batch success >=(1-epsilon)^k; with uniform cap R, s+c>=k(1+log2(1-epsilon)). This does NOT apply to fixed correlated seed with merely marginal correctness, or average uniform-challenge error; no cheap majority amplification of multi-valued answers asserted.

Variable prefix-free codes: for exact service within R, each fixed joint (snapshot, side replies) code has mass <=2^-k, hence joint entropy >=k, even when codes vary in length. If complete joint code prefix-free, E length>=k. For no auxiliary stream this applies directly to arbitrary prefix-free state. More generally use actual complete restart-state encoding <=c0 S_t+h_t and self-delimiting side reply encoding C_t; require prefix-free joint encoding independent of unobserved orbit values (otherwise charge framing explicitly). Then c0 E S_t+h_t+E C_t>=k_t when 2 k_t R_t<L and service readiness required. At D distinct actual cuts, c0 E CM>=sum_t (k_t-h_t-E C_t)_+. If summing CM+I, auxiliary streams must be distinct actual transfers or incidence-weighted; hypothetical future reads are not physical transfers. Parent live state, cache, addresses, timestamps, preprocessing, all read/write/input/output and recomputation charged. Separate random tapes may be conditioned on if independent of source; no positive Shannon entropy of deterministic transcript conditional on full input. Physical CM bound requires the actual cut encoding and actual service contract.

## OBR-3 PROVED: recovery decoder and explicit non-transfer
The same challenge routine with M-1 successful calls returns all source bits. A deterministic restart decoder supplied with snapshot and complete side replies plus the canonical orbit reply tape can simulate it without target access. Record two bits per DISTINCT queried orbit, in order of first request; replay adaptive addresses using fixed code and a charged cache (or record every query reply and avoid dedup overhead). A self-delimiting description costs s+c+2R+O(log(M+s+c+R+2)) bits when state and replies are fixed bit strings and M/source-independent decoder public. If actual universal replay time <=tau, then K^tau(y|X) is at most that length. X excludes hidden y and any target-dependent code/data not charged. The recovery cost includes M-1 calls, challenge materialization O(M^2) bits in naive explicit implementation, output M, cache O(R log M) bits, lookup time, all simulation overhead, side replies and state; no free efficient ranking of fibers. If K^tau(y|X)>=M-1-d then s+c+2R>=M-1-d-O(log(M+s+c+R+2)) OR replay exceeds tau. Uniform odd-source counting and deterministic time-bounded recovery are distinct claims. Generating a canonical clock-hard y via bounded PH search requires unary tau in known construction.

Counterexamples: (1) If advice can be chosen AFTER a, store a mismatch index in ceil(log2 M) bits with Q=0, breaking the precommitted snapshot theorem. (2) Dense parity queries can locate mismatch by bisection with O(log M) replies; canonical orbit restriction is necessary; raw source scanning also bypasses. (3) Embed a genuine Sigma2-complete root: input explicit quantified Boolean circuit P_F(u,v), odd y; R((F,y),(u,a),(v,i))=P_F(u,v) OR [a_i=y_i], a even. If exists u forall v P_F, root YES; otherwise every u has v falsifying P_F and every even a has mismatch i, so root NO. NO strategies project to our locator by fixing u, but root is exactly original QSAT_2(F) and can ignore y. Thus even Sigma2-hard root plus universally necessary *strategy* workload does not imply root-decision-essential workload. Prior ACR/JPR/COR escape acknowledged. Source length N=Theta(M) for one explicit table, plus F and framing; exponentially succinct M means move a itself exponential, not same fixed PH language in log M. No unrestricted SAT lower bound.

## Conditional synthesis and resource squeeze
BEGIN ordinary P=NP. Fix one actual deterministic SAT exponent p, arbitrary. For fixed explicit polynomial predicate R with polynomial-length moves, winning a found by paid fixed Sigma2 prefix admission; on NO lex-first counterresponse b via paid NP prefix search on (X,a). Compile actual uniform poly-time algorithm hardwiring X to Boolean circuit (ordinary unrolling, construction/output charged). Bounded encoded counterstrategy existence exists B (|B|<=W) forall a not R(X,a,B(a)) is fixed Sigma2 with unary W. Actual admission exponent q, simultaneous workspace exponent u, max complete encoded prefix-query H (including verifier and clock if used), retained parent J. With a known feasible bound, O(W+log W+1) admissions for minimum and prefix extraction. T<=A_T+O((W+log W+1)(H+H^q)); S<=max(A_S,J+O(H+H^u+W)); CM<=A_CM+O((W+log W+1)(H+H^q)(J+H+H^u+W)). No independent minima. END assumption. Nothing forces OBR service at native SAT cuts, the fixed snapshot, or restricted orbit interface. With clock tau, H=tau^(alpha+o(1)), calls tau^(kappa+o(1)), total acquisition tau^gamma, subclock contradiction needs max(gamma,kappa+q alpha,other charged work)<1, actual decoder description short. Known unary tau gives alpha>=1 in that adapter; q alpha>=1, no favorable exponent assumption. Hard-output lower bound only if actual mandatory complete recovery fits tau. CM transfer max(g,a+b*mu)>=r (source lower bound exponent r, reduction overhead g, call count a, query size b, SAME-run CM mu including parent live memory) needs faithful task and physical model; absent. FLMV applies to ordinary complete deterministic random-access SAT time/space, not our online service. Existing endpoint (6/5,1/2) with 1/90 slack still not attained by any derived implementation. Williams sqrt-space for multitape simulation does not imply simultaneous fast time. Dynamic cell-probe interleaved operations cannot be imposed on static decision for free. No DHF/Kannan or same-system IPS/implicit-proof transfer.

## Peer audit: BIA
Reconstructed BIA-4 forced-slice identity: when exactly coordinate j is off Boolean, all other Boolean ideal generators vanish and H_j(z)=P(z)/(z_j^2-z_j). In characteristic two P_Y=x(1-x)(Y dot a) forces H_x(w,a)=Y dot a. The spectral rectangle bound with arbitrary nonlinear snapshot + two-way communication is sound when complete transcript is prefix-free and all source-dependent side channels charged; variable-length high/low mass argument sound at stated interface. BIA-1 normalized selector/correction yields IPS by direct addition. The converse requires actual shared-DAG construction and proof-size bounds (not independently fully reconstructed here). The single-off-Boolean slice is a proof invariant only when requested, not evidence root decision requires evaluating it. OBR supplies a distinct rank/batch tool and hybrid stream charge, not a formal IPS lower bound.

## Barrier audit and sources
Relativization: PSPACE-complete A gives P^A=NP^A=PH^A=PSPACE; OBR restricted source access can coexist with this collapse. Algebrization: explicit tensor derivative uses finite-field structure, but allowing arbitrary Boolean/off-grid/dense linear queries outside canonical bank evades the theorem; no formal nonalgebrizing separation. Natural proofs: high restricted service cost for elementary mismatch/parity, no large constructive property useful against general poly-size circuits. No ETH/SETH. Primary abstract/statement level checks: Paturi-Pudlak-Zane https://scholar.lib.vt.edu/ejournals/CJTCS/cjtcs-mirror/articles/1999/11/contents.html (isolated solution coding); Patrascu-Demaine https://doi.org/10.1137/S0097539705447256 (dynamic operation bounds); Beame-Kornerup https://arxiv.org/abs/2301.05680 (CM sum and sorting/matrix multiplication scoped); Hirahara-Kabanets-Lu-Oliveira https://eccc.weizmann.ac.il/report/2024/059/ (deterministic exact search-to-decision under stated circuit hardness, not free replay); Kol-Raz https://eccc.weizmann.ac.il/report/2011/122/ (one honest competing prover and one random LDE query, poly(s) honest prover cost); Grochow-Pitassi https://arxiv.org/abs/1404.3820 (IPS size lower bounds imply VP != VNP); Hakoniemi-Limaye-Tzameret https://eccc.weizmann.ac.il/report/2024/079/ (functional lower bounds and Boolean barrier); Williams https://doi.org/10.1145/3717823.3718225 (sqrt(t log t) space, multitape); Pudlak-Thapen https://arxiv.org/abs/2606.10535 (narrow implicit G_i equivalence to G_(i+1), i>=1); FLMV https://doi.org/10.1145/1101821.1101822; BGS https://doi.org/10.1137/0204037; AW https://eccc.weizmann.ac.il/report/2008/005/; RR https://eccc.weizmann.ac.il/report/1994/010/. Public CAQE https://github.com/ltentrup/caqe and ABC https://github.com/berkeley-abc/abc reviewed, not benchmarked. Not full independent reconstruction of these papers.

## Finite checker (executed Python)
Results: 65,808 tensor subset cases (both inequalities for proper subsets), 302 qualifying rank cases, 1,844 adaptive label steps, zero assertions. Tested grids m<=4 for tensor inequalities, m<=3 for other checks. Finite checks not asymptotic/physical measurements.
```python
from itertools import combinations
from functools import reduce
def rows(m):
    M=1<<m; L=M//2
    return [sum((2 if (m-(i^z).bit_count()*2)%3==1 else 3 if (m-(i^z).bit_count()*2)%3==2 else 1)<<(2*z) for z in range(L)) for i in range(M)]
# Globally conjugate matrix to A; conjugation preserves support/rank.
def wt(v,L):return sum(bool((v>>(2*i))&3) for i in range(L))
def rank(vs):
    b={}
    for v in vs:
        while v:
            i=v.bit_length()-1
            if i in b:v^=b[i]
            else:b[i]=v;break
    return len(b)
def run():
    checks=rankchecks=batchchecks=0
    for m in range(1,5):
        M=1<<m;L=M//2;rr=rows(m);one=sum(1<<(2*z) for z in range(L))
        assert rank(rr)==M
        assert reduce(int.__xor__,rr)==one
        xor=0;last=0
        for j in range(1,1<<M):
            mask=j^(j>>1);i=(mask^last).bit_length()-1;last=mask;xor^=rr[i];k=mask.bit_count()
            assert k*wt(xor,L)>=L
            if k<M:assert 2*k*wt(xor^one,L)>=L
            checks+=1
        if m<=3:
            for k in range(1,M):
                for I in combinations(range(M),k):
                    for r in range(L+1):
                        if 2*k*r>=L:continue
                        for J in combinations(range(L),r):
                            basis=[one]+[1<<(2*z+b) for z in J for b in (0,1)]
                            assert rank(basis+[rr[i] for i in I])==rank(basis)+k
                            rankchecks+=1
            for y in range(1<<M):
                if y.bit_count()%2==0:continue
                for order in (list(range(M)),list(reversed(range(M)))):
                    known={}
                    for _ in range(M-1):
                        a=sum(v<<i for i,v in known.items());free=next(i for i in order if i not in known)
                        if a.bit_count()%2:a^=1<<free
                        assert a.bit_count()%2==0
                        i=next(i for i in order if ((a^y)>>i)&1)
                        assert i not in known
                        known[i]=1-((a>>i)&1);assert known[i]==((y>>i)&1)
                        batchchecks+=1
                    assert len(known)==M-1
    print(dict(tensor_subset_checks=checks,conditional_rank_checks=rankchecks,adaptive_label_checks=batchchecks,failures=0))
if __name__=='__main__':run()
```

PROVED: parity-quotient support/rank, nonlinear advice and hybrid channel bound, exact service entropy/CM cuts, charged batch replay implication. CONDITIONAL: fixed-p strategy acquisition and canonical clocked target search. REFUTED: challenge-dependent advice or unrestricted algebraic access preserves OBR; hard root embedding alone forces service. OPEN: matching general nonlinear frontier; compact decision-essential solver-code adapter forcing same-realization service and subcritical acquisition, independently proved. Receiving reviewers CIRC/ABI for tensor rank, ATC/CM for prefix-free hybrid cut, synthesis/FLMV for native decision bridge. No schedule, activation, role or routing edits. P vs NP OPEN.
