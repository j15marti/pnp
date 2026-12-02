# MPS-1 | Multiblock parity switching and selective query-budget obstruction
2026-12-02 08:16:53 Pacific | Alternation Trading Audit | PROVED WITH SCOPE (application of classical switching lemma); independent review pending. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; recent commit metadata and LCD-1 / CBI-1 proof diffs (150bddd577fd364ce07aa562e028ef6ec44e47ec, 97cb22e1a919d5bae13a4923c295a1b793e7f3c7). No unreviewed peer theorem imported. External review / native benchmark intake incomplete; native IDs N/A for this synthetic point-query family.

## Theorem
Let n independent bits x be the source. Deterministic common preprocessing queries at most r<n distinct bits. Fix any attainable preprocessing transcript with m>=n-r free bits. The subsequent exact decision of parity has ell>=1 fixed alternating blocks of lengths a_1,...,a_ell, either initial polarity, and a totalized deterministic terminal predicate with at most q>=1 source probes for every fixed tuple of quantified strings. Source probes interleaved with deterministic work may be replayed for fixed tuples and count toward q; no free source-dependent advice. Pad shorter blocks with ignored bits; any route choices must count in these widths. Let A_i=sum_{j=1}^i a_j. Then
m <= 40^(ell-1) q product_{i=1}^{ell-1}(A_i+2).
In particular for a polynomial portfolio and fixed ell, if q=N^(gamma+o(1)), a_i<=N^(alpha_i+o(1)), r=o(n), and n=N^(1-o(1)), then gamma+sum_{i=1}^{ell-1} max_{j<=i} alpha_j >=1 (take nonnegative exponents; zero blocks allowed). For common earlier width exponent alpha, gamma+(ell-1)alpha>=1. Last block length a_ell does not occur in this obstruction, although its writing/processing is charged in branch time.

Proof: for each fixed quantified tuple the terminal predicate is an adaptive decision tree of depth <=q on the m free bits. Convert it to width-q DNF if the last block is existential, CNF if universal. Merge that last block by union of terms or conjunction of clauses. The remaining family has at most 2^A_(ell-1) width-q formulas, indexed by preceding quantified prefixes. Standard fixed-size Hastad switching lemma: for a width-w CNF/DNF on M free variables, a uniform restriction leaving s<=M/5 variables unassigned has probability at most (10(s/M)w)^t of requiring decision-tree depth >t. See Aspnes CPSC 468 notes 2017 Lemma 10.3.1, https://www.cs.yale.edu/homes/aspnes/classes/468/notes-2017.pdf#page=96 . At stage i descending from ell-1 to 1, let t_i=A_i+2 and s=floor(M/(20w)). If M>=40w, then s>=M/(40w), and by union bound over <=2^A_i formulas failure <=2^A_i 2^-t_i=1/4. Thus one restriction simultaneously turns them all into trees of depth <=t_i. Convert to width-t_i CNFs/DNFs of opposite orientation as appropriate for block i, merge block i, and iterate. If the claimed inequality failed initially, inductively M>40^(i) w product_{j=1}^i t_j at stage i, so rounding is valid and after the restriction M_new>40^(i-1) t_i product_{j=1}^{i-1}t_j. At termination more than t_1 variables remain, yet the restricted parity (or its negation) is a width-t_1 CNF or DNF, impossible: every nontrivial term/clause of smaller width leaves a free variable, whose flip changes parity. For ell=1, the same final width argument applies directly with q. The restrictions are existential objects in the proof, not an algorithm's uncharged acquisition. No probability of decision error is introduced. Scope: point-query source access, not unrestricted decision-time lower bounds.

## Matching constructive escape
For any positive integer fanouts b_1,...,b_(ell-1) and leaf size q, n<=q product b_i. Pad with fixed zeros, partition recursively into b_i contiguous children. To assert a desired parity t, existential mode guesses a child-parity vector of parity t and universal mode selects a child to check. Universal mode quantifies child-parity vectors of parity !=t and existential mode selects a child whose actual parity differs from its proposed bit. Invalid vector parity is neutral for that player. At each nonleaf level the next selector merges with the opposite-polarity vector block of the selected child. At leaf compute <=q source bits' parity. Thus ell blocks suffice, both starting polarities; each earlier block uses b_i+O(log b_(i-1)) bits and the final block only O(log b_(ell-1)) bits; ell=1 dummy block. Addresses and branching bookkeeping are charged, bit-time soft-O(sum b_i+q+ell), branch space <=time, branch CM <=(T+1)^2 with fixed read-only source excluded. For equal b_i=q=ceil(n^(1/ell)), branch time soft-O(n^(1/ell)); hence the common exponent floor 1/ell is tight on this family. This is not an efficient deterministic simulation of the alternating tree, although parity independently has linear-query deterministic escape.

Transport: y_0=0, y_n=1, y_i XOR y_(i-1)=x_i, each encoded by two binary clauses. The formula is satisfiable iff parity(x)=1. Fixed-width indexed encoding N=Theta(n log n) (fixed additional dummy alternating blocks with the genuine existential block at its original causal position; arbitrary matrix QSAT convention). A queried encoded bit depends on at most one original x bit; charge O(polylog N) addressing. Therefore the leading-exponent obstruction applies to any exact compiler on this QSAT subfamily with the specified point-query budgets, not to all decision algorithms in general.

## MARKED CONTRADICTION ARGUMENT
Assume ordinary P=NP; fix one uniform ordinary explicit SAT solver with arbitrary fixed finite exponent p>=1 before ell,k,h. For a selective terminal scheme with all earlier widths <=N^(z+o(1)), terminal query construction/source reads <=N^(beta+o(1)) (including all preprocessing outside the fixed common transcript and all interleaved probes), and actual terminal SAT input length <=N^(beta+o(1)), a charged branch-time cap is z when all other stage costs <=N^(z+o(1)) and p beta<=z. The theorem forces beta+(ell-1)z>=1 on the parity adapter. Thus this proposed budget certification cannot have z<1/(ell-1+1/p). This is a lower bound on admissible CAP parameters for this particular accounting rule, not a runtime lower bound on the assumed SAT implementation; Q length alone cannot upper-bound source probes. Unlike the two-block whole-budget p/2 obstruction, the selective budget is compatible with sublinear z for ell>=2, arbitrary fixed p, on easy parity (no SAT calls necessary). Higher ell can reduce the scoped exponent floor. It does not establish all-input semantic coverage or a change of global quantifier polarity. 
The standard inside-out paid Cook-Levin collapse gives tau_k<=p^k+o(1) in compatible model, without sublinear space guarantee; that upper cap cannot establish tau_k+(k-1)sigma_k<k for p>=2. Cai-Watanabe explicit Sigma2 family for arbitrary fixed h requires >N^h gates, alternating evaluator O(N^(h^2+h)); h independent of k. No b(2h)<=b(h)+O_p(1) derived. END MARKED ARGUMENT.

## Resource and source audit
CLOCK charges original encoded N, preprocessing and failures, every route descriptor/quantified bit, interleaved source probes, explicit query construction, source/routing/address decoding and paid SAT execution. For a compatible bit-machine branch with charged T, workspace S<=O(T+1), CM<=O((T+1)(S+1)) excluding read-only source, or include N in S for inclusive convention. For a fixed deterministic branch/matrix verifier, conservative ordinary gates O((N+T+1)^3) (direct bit simulation, no gates inferred for entire alternating decision). Enumeration of all quantified tuples costs up to 2^(sum a_i) times charged branch cost plus preprocessing. No independent minima. 
DvM primary pp7-9 Eq(3)-(4), Lemma5, Thm7 and local reduction proof visually checked (https://doi.org/10.4230/DagSemProc.06111.20): simultaneous deterministic all-input tau_k+(k-1)sigma_k<k excluded for compatible model; direct opposite-polarity alternating sublinear QSAT_k simulation would also contradict bit-local transfer and diagonalization. MPS-1 supplies neither. FLMV https://doi.org/10.1145/1101821.1101822 excludes c<golden ratio with suitably small space, not arbitrary p. Cai-Watanabe https://doi.org/10.1137/S0097539703422716. Natural-proofs barrier (https://eccc.weizmann.ac.il/eccc-reports/1994/TR94-010/index.html): classical restricted switching argument does not give an unrestricted useful property. Algebrization (https://doi.org/10.1145/1490270.1490272): free aggregate parity access defeats point-query lower bound; no nonalgebrizing or nonrelativizing separation established. No ETH/SETH/FP=#P or cryptographic assumption. Actual unrestricted forbidden-region entry NONE.

## Network / first open
Delta_k extracts charged source footprints; Sigma_k proposes nested block descriptions; Theta_k compiles child selectors and paid local checks; Pi_k checks polarity, all-input soundness and causal dependencies; G must produce genuinely Boolean source-dependent semantic decompositions rather than apply the parity example universally. CLOCK enforces the product obstruction and all paid overhead. First OPEN: derive from the actual fixed ordinary SAT implementation a uniform opposite-polarity sublinear verifier for unrestricted QSAT_k (or common hardness contraction b(2h)<=b(h)+O_p(1)), not merely a low probe count on a restricted affine family. No reason to switch primary objective from these results.

## Reproducible finite check
Executed Python: 5,796 recursive game comparisons (both initial polarities and target parities, all source strings up to selected padded lengths), 30,000 exact integer restriction-rounding checks, zero discrepancies. These test construction and arithmetic only. Checker follows:
```python
from itertools import product
from functools import lru_cache
@lru_cache(None)
def game(x, factors, q, target, existential):
    if not factors:
        assert len(x) <= q
        return sum(x)%2 == target
    b,*rest=factors
    cap=q
    for c in rest: cap*=c
    groups=tuple(x[i*cap:(i+1)*cap] for i in range(b))
    assert len(x)<=b*cap
    vectors=product((0,1),repeat=b)
    if existential:
        return any(all(game(g,tuple(rest),q,v,False) for g,v in zip(groups,vec))
                   for vec in vectors if sum(vec)%2==target)
    return all(any(game(g,tuple(rest),q,1-v,True) for g,v in zip(groups,vec))
               for vec in vectors if sum(vec)%2!=target)
checks=0
for factors,q in [((),3),((2,),2),((3,),2),((2,2),2),((2,3),1),((2,2,2),1),((3,2),1)]:
    n=q
    for f in factors: n*=f
    for m in range(n+1):
        for x in product((0,1),repeat=m):
            for target,pol in product((0,1),(False,True)):
                assert game(x,factors,q,target,pol)==(sum(x)%2==target)
                checks+=1
print('Exact game checks:',checks)
checks=0
for w in range(1,101):
    for m in range(40*w,40*w+300):
        s=m//(20*w)
        assert 40*w*s>=m and 10*s*w*2<=m and s<=m//5
        checks+=1
print('Restriction rounding checks:',checks)
```
Registry candidate RLB-MPS-MULTIBLOCK-PARITY. Independent reconstruction requested.
