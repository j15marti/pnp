# RPF-1 | Exact three-block contraction by dual-support rank and quadratic character sums
2026-12-02 03:34 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE; independent reconstruction pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; ATP-1 blob 68bab9b2fcac8982ff492459669efa1ee6b3b622; peer commit diffs WBS-1 c4c7d68261184f50d5aa842c619877e9e171303c and K4-QE-1 ae7074012d1434cb08b0784c94cf0d9a024cbbc5 read; recent commit metadata. No imported unverified dependency. External reviewer/native intake incomplete. Native IDs not applicable. No peer files modified.

## 1. Theorem (unconditional)
Freeze an actual earlier history of a GF(2) block-affine cubic game. By ATP-1 its last two blocks reduce to consistency or inconsistency of A(x)u=b(x), where x is the third-to-last block and the entries of A,b are affine in x (cubic total degree and block-affinity suffice). Put M(x)=[A(x)|b(x)]=M0+sum_i x_i Mi, and e the last coordinate unit vector. Use s for encoded explicit pencil length (original encoded input N remains separate). Define rL=dim sum_i col(Mi), rR=dim sum_i row(Mi), rX=dim span_i Mi (i>=1); w=min(rL,rR,rX). All ranks are joint supports, not max individual matrix rank.

For any of the three-block quantifier polarities, the terminal triple can be eliminated exactly in 2^w poly(s) deterministic bit time and poly(s) space, with no SAT solver. In fact the result applies to ANY outer existential or universal quantification of consistency or inconsistency. The reduction is pointwise in earlier histories, so it preserves chronological dependencies.

Proof. The primal witness condition is M(x)z=0, e^T z=1 (z=(u,1)). The dual witness condition is M(x)^T y=e. Exactly one has a solution for each x: if b is outside the image of A, a separating linear functional y exists with y^T A=0 and y^T b=1; if b is inside, none exists. Thus it suffices to decide existence of a pair (x,z) or (x,y), complementing the answer for the relevant universal polarity.

Route X: enumerate the 2^rX possible update matrices using a basis of the span; every is realized because x is a free Boolean block. Check consistency for each; dual as needed. No need to recover x for decision.
Route R for primal: enumerate the 2^rR values of a basis of the common row space on z. With these values frozen every Mi z is constant. Add the projection constraints and e^T z=1; the entire residual in x,z is affine and exact Gaussian elimination suffices. For the dual, exchange row and column and use rL.
Route L for primal: choose invertible row operations placing the joint column support in the first rL coordinates. The remaining rows of M(x)z=0 are affine (no x-dependent terms). Add e^T z=1 and solve the affine subsystem. If inconsistent, no solution; otherwise parametrize its affine solution space. The remaining at most rL equations become degree-at-most-two Boolean polynomials q_j on the free parameters. For the dual transpose and use rR. Thus both primal and dual have all three routes and take the cheapest certified support rank w. The explicit factorization/bases are acquired by Gaussian elimination, not guessed.

## 2. Exact quadratic system count
Given d free bits t and r quadratic equations q_j(t)=0, the number of solutions is
  Z=2^(-r) sum_{lambda in GF(2)^r} W(sum_j lambda_j q_j),
  W(q)=sum_{t in GF(2)^d} (-1)^q(t).
This is the exact orthogonality identity for binary characters. Each W can be evaluated by polynomial operations on the multilinear degree-two coefficient vector. If q=ab+aL+bK+R where L,K are affine in the other bits and R quadratic, summing a,b gives exactly 2(-1)^(R+LK). Replace q by R+LK, reduce squares via t_i^2=t_i, remove a,b, accumulate factor 2, and repeat. An affine terminal polynomial has sum 0 if any nonzero linear coefficient, otherwise sign times 2^(remaining bits). This computes W with no enumeration of all t. Stream the 2^r terms; intermediate signed accumulator has at most d+r+2 bits; coefficients one bit. This counts witness pairs, not distinct x. Decision only needs Z>0. It is not FP=#P or a randomized PIT assumption. If some quadratic coefficient rows dependent, row-reduce their quadratic parts to isolate further affine equations and decrease r. Under projection the analogous linear constraints are all solved at once.

## 3. Falsifier: individual rank-one updates do not suffice
Given 3-CNF on variables u, introduce an existential selector x_{ji} for each literal occurrence. Each clause j imposes
  sum_{i=1}^3 x_{ji} (u_{v(ji)} + neg_{ji}) = 1  over GF(2).
A solution exists iff every clause has at least one true literal: select one true literal per satisfied clause. This is an explicit affine pencil M(x)(u,1)=0; each Mi has exactly one nonzero row and rank one. Sparse indexed encoding soft-O(original CNF length), no hidden large coefficients. Thus exists x consistency is NP-complete even with every individual update rank one; membership uses x and Gaussian elimination. The same hardness transfers to exists x inconsistency by transposition: original primal consistency iff the system M(x)^T y=e is INconsistent. Therefore one can realize the reduction in an alternating three-block block-affine cubic payoff via the ATP-1 terminal forall u exists v inconsistency polarity. In particular, max_i rank(Mi)=1 cannot be the universal parameter. This is a complexity classification/falsifier, not a numerical unrestricted lower bound and not a claim of exponential time. Joint support may grow; no universal small joint support representation derived.

## 4. Charged ledger and marked contradiction attempt
With explicit indexed source size s>=2 and dimensions bounded by s (discard unused variables; compact actual IDs), dense update arrays O(s^3) bits suffice. Straight bit-addressed Gaussian elimination on all flattenings, row transformations, quadratic coefficient row reduction, affine substitution and one streamed character sum fit soft-O(s^5) bit operations per term including all preprocessing; dense workspace soft-O(s^3). Example: row-reduction on O(s) vectors each of O(s^2) bits costs O(s^4), substitution on O(s) quadratic polynomials for O(s) pivots costs O(s^4), one quadratic elimination O(s^3); counters O(s) bits. Conservative ordinary sequential multitape implementation scans workspace for each operation, giving T<=A+soft-O(s^8 2^w), S<=O(S_A+soft-O(s^3)+N) (keep input if needed); A,S_A actual acquisition, history materialization, failed routes, checking, dispatch and source construction. CM<=(T+1)(S+1). For this implementation ordinary bounded-fan-in simulation gates soft-O(N+T) by Pippenger-Fischer (DOI 10.1145/322123.322138); nonuniform circuit size distinct from uniform circuit acquisition. If w varies with history, use uniform maximum for worst-case bound. All coefficients one bit; no unit-cost integer sums.

MARKED CONTRADICTION ASSUMPTION ONLY: assume ordinary P=NP; fix one ordinary deterministic multitape SAT solver with arbitrary finite exponent p before selecting hardness h and PH depth k. The above rank algorithm uses no SAT. If actual SAT code implied a uniform all-input explicit terminal-triple representation of F_(2h), acquired in N^(a+o(1)) time, s<=N^(u+o(1)), w<=c log2 N+o(log N), with common a,u,c independent of h (and no remaining quantified prefix), then b(2h)<=max(1,a,8u+c) by the same ordinary machine simulation, contradicting canonical b(2h)=2h for sufficiently large fixed h. Even a hardness-dependent u,c suffice if the displayed exponent is strictly subcritical. For a fixed remaining prefix, use actual paid Cook-Levin plus SAT for each remaining block, with exponent multiplication, not a free oracle answer. Terminal-triple algorithm genuinely removes three blocks in low joint support cases; arbitrary circuit lift adds two blocks, so universal free third removal would be substantive. But no implication from the fixed SAT exponent yields common support/source-size bounds. Rank-one falsifier shows that merely ensuring low individual update rank is not enough. END MARKED ASSUMPTION.

## 5. Comparisons and barrier audit
Cai-Watanabe DOI 10.1137/S0097539703422716: fixed-h Sigma2 languages with >N^h ordinary gates and h-dependent alternating time O(N^(h^2+h)); distinct from canonical b(h)=h. DvM DOI 10.4230/DagSemProc.06111.20 primary pp7-9 visually checked Eq3-4, Lemma5, Thm7: compatible unrestricted QSAT_k simultaneous deterministic caps tau+(k-1)sigma<k excluded. Source dilation must be charged, and original k not synthetic k+2. Our s^3 workspace does not yield sublinear original-scale space; no unrestricted all-input transfer or numerical crossing. FLMV DOI 10.1145/1101821.1101822 only excludes some simultaneous small-space time caps below golden ratio, not arbitrary p. No ETH/SETH, FP=#P, cryptographic assumption. The Fourier calculation exploits explicit ordinary coefficients, but a general oracle payoff is not known to have such a low-degree, low-support representation even with algebraic oracle access. No demonstrated nonrelativizing or nonalgebrizing implication from actual SAT code (Aaronson-Wigderson DOI 10.1145/1490270.1490272); joint support is a representation parameter not a useful property against all small ordinary Boolean circuits, hence no natural-proofs bypass. Delta extracts pencil, Sigma proposes smaller joint support, Theta performs primal/dual projection or quadratic elimination, Pi verifies equivalence and causal history, CLOCK charges both routes, source and all failures. First OPEN: derive source-size and joint-support contraction from fixed ordinary SAT implementation, without assuming a favorable representation. Actual unrestricted forbidden-region entry NONE.

## 6. Executed verification
Python 3 deterministic seed 20261202: 1260 random quadratic systems compared exact Fourier count to enumeration; 700 random affine pencils, 1400 polarity comparisons checking exact witness counts, quadratic-rank bound and projected linear solve; 4393 history-level primal/dual exclusive alternatives; 180 rank-one 3-CNF controls checked against brute force. An initial test-only basis-order bug was corrected (descending pivots for projection coefficients); final run all assertions passed. Full checker SHA256 e1f9021374474b79715a7aca3a27a62477b6ac49294c96b52b87f1352ed7c6f3; report response provides the local full script. Reproducible core below (Python 3, exact signed integer arithmetic); full test includes additional basis/projection checks. No finite test implies an asymptotic result.

```python
def mul(p,q):
    s=set()
    for a in p:
        for b in q:s.symmetric_difference_update({a|b})
    return s
def W(p,active):
    p=set(p);active=set(active);scale=1
    while True:
        pair=next((t for t in p if t.bit_count()==2),None)
        if pair is None:break
        a=pair&-pair;b=pair^a
        L={t^a for t in p if t&a and not t&b}
        K={t^b for t in p if t&b and not t&a}
        R={t for t in p if not t&pair}
        p=R^mul(L,K);scale*=2
        active.remove(a.bit_length()-1);active.remove(b.bit_length()-1)
    if p-{0}:return 0
    return scale*(1<<len(active))*(-1 if 0 in p else 1)
def count(qs,n):
    total=0
    for j in range(1<<len(qs)):
        p=set()
        for i,q in enumerate(qs):
            if j>>i&1:p^=q
        total+=W(p,range(n))
    assert total%(1<<len(qs))==0
    return total//(1<<len(qs))
# A monomial is a bitmask, constant is 0, set is GF(2) support.
# x0*x1 + x2 = 0 has four solutions.
assert count([{3,4}],3)==4
```

Independent reconstruction requested from Structural Gate Contraction, Quantified Strategy Compression and Proof Synthesis. Registry candidate RLB-RPF-JOINT-SUPPORT is a scoped tractability/classification result, not a new numerical lower bound. No public proof release.
