# K4-RB-1 | Exact batch-round tradeoff for binary pointer routing
2026-12-02 06:26 Pacific | K4 Escape Lemma | PROVED WITH SCOPE; independent review pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), recent commit metadata and PSPB-1 peer diff fb48603f631a64d43218b1647bc07b29c16499ca read. PSPB-1 is not used as a premise. External reviewer intake incomplete. Abstract model, native IDs N/A.

## Theorem (unconditional, deterministic exact coordinate-query model)
Let P_j(B) follow a complete binary tree of j internal levels, one distinct Boolean coordinate per internal node (M=2^j-1), and output the last queried bit. Each round selects a batch of coordinates before receiving any answers in that batch. Across all banks, any correct algorithm with at most R rounds and batch cap q>=1 requires R floor(log2(q+1)) >= j. The bound is tight: in each round query all nodes in the next floor(log2(q+1)) levels of the actual remaining subtree. More generally, along some adversarial path sum_i floor(log2(q_i+1)) >= j, where q_i is actual batch size. Thus total queries >= R(2^(j/R)-1) for R>=1, counting unused rounds as zero, by Jensen. Exact minimum for fixed R is (R-r)(2^a-1)+r(2^(a+1)-1), a=floor(j/R), r=j mod R: balanced integer level blocks attain it. This counts queries, not unrestricted computation time.

Proof: For any marked set of u<=2^j-1 coordinates, there is a restriction assigning all marked bits and possibly others, leaving an exact embedded pointer tree of depth at least j-floor(log2(u+1)) on distinct unassigned bits. Depth zero means a constant. Induct on j; put s=floor(log2(u+1)). If target j-s=0, choose a constant. If root marked, choose the child with <=floor((u-1)/2) marked bits; its floor(log2(count+1))<=s-1, and recurse. If root unmarked and target>=2, each child has <=u marked bits, hence by induction can retain depth >=j-1-s; restrict each to that exact depth and keep root. If target=1, set the left/right child outputs to 0/1 and retain root (j=1 base is immediate). All other coordinates can be assigned arbitrarily consistently. Adversary applies lemma after each batch on its retained subfunction; previous answers remain fixed, additional hidden restrictions only strengthen adversary invariant. If residual depth positive, both outputs remain possible, precluding correct termination. Balancing levels minimizes sum of 2^levels by discrete convexity, and direct level batching attains it.

## Pointwise certificate and block-sensitivity equality
For every B, C(P_j,B)=bs(P_j,B)=j. The actual path is a certificate of j bits, so bs<=C<=j. Construct j disjoint sensitive blocks: at each nonterminal actual path node flip its bit and follow the alternative subtree using original bank; if its terminal output has the original polarity, also flip that alternative terminal bit. These off-path subtrees are mutually disjoint and avoid the actual path. At the actual terminal flip just its bit. Each block changes output; all are disjoint. Thus bs>=j. Fractional certificate also equals j by packing and certificate bounds.

Corollary: even with fractional conflict potential j exactly and arbitrary computation between batches, q=poly(j) cannot guarantee O(log j) exact rounds for every bank (R=Omega(j/log j)). Any rule guaranteeing a fixed-factor drop of residual block sensitivity every round under that cap is false. The retained pointer restriction has bs equal to remaining depth; actual residual sensitivity is at least this for some completion. This is not a counterexample to circuit compilation using the whole bank, source inspection, or bounds expressed in original N rather than j.

## MARKED CONTRADICTION ASSUMPTION
Assume ordinary P=NP; fix one uniform SAT solver with arbitrary finite time exponent p>=1 before h,k. This theorem is independent of that assumption and holds even granting arbitrary local computation in the coordinate-query model. In K4-BCB-1 the conditional circuit bound e=rho+max(alpha*h,v+p*max(1,d,rho+v)) remains valid under its own hypotheses, but replacing rho by zero based solely on geometric decay of block sensitivity with batch cap poly(j) is unjustified. For a polynomial canonical bank M=N^(alpha*h+o(1)), j=O_h(log N); consequently even sequential pointer routing has round exponent zero for fixed h, so this obstruction does not rule out the needed exponent contraction. A batch cap N^beta (beta>0) yields O_h(1) rounds on this tree. The example therefore supplies both a restricted falsifier and an explicit constructive escape.

General source-independent lookahead: for an ordinary unrolled controller of L gates and J one-bit queries, enumerate the next ell hypothetical answer bits (<=2^ell-1 query nodes), evaluate each address with copies of the ordinary controller, batch bank lookup, and decode actual branch from returned bits. Pad stopped executions. R=ceil(J/ell); ordinary circuit size soft-O(N+R*(M+2^ell*(L+J+1))) counting all hypothetical paths, routing and gate copies, for logarithmic bank addresses. This is a conservative bound; ell=Theta(log N) does not reduce the round exponent for J=N^v. No universal source-dependent dilation or support cap is derived.

Cai-Watanabe establishes fixed-h Sigma_2 languages with >N^h circuits and h-dependent alternating time O(N^(h^2+h)); no common h-independent evaluator bound. The canonical family b(h)=h needs its separately established construction. DvM Eq(3)-(4), Lemma 5, Theorem 7 (primary PDF pp7-8 visually inspected) exclude compatible uniform deterministic all-input QSAT_k time-space exponents tau+(k-1)sigma<k, strict slack. FLMV excludes c<golden ratio with suitable small simultaneous space. Our result gives no uniform such caps. Actual unrestricted forbidden-region entry: NONE. END MARKED ASSUMPTION.

## CLOCK ledger and barrier
Original N charged; if the bank is explicit, N>=M. Each address has j bits; all q_i address writes, returned bits, routing and failed speculative paths are charged. For direct tree traversal on bit-addressed random-access read-only bank, time O(j^2) and writable space O(j) suffice (plus any source acquisition); CM O(j^3). Ordinary explicit-bank mux circuit O(M) gates, or all fixed bank bits counted in any nonuniform compilation. For general lookahead, let B=N+R*(M+2^ell*(L+J+1)), let A and S_A include acquisition, failed work, query generation and actual SAT executions not already represented. One conservative serial tape implementation uses T<=A+soft-O(B^2), S<=S_A+soft-O(B), CM<=(T+1)(S+1). No cheap table acquisition, no independent resource minima. A larger A does not vanish. Gate-existence bound is nonuniform, not uniform acquisition.

Delta extracts dependency tree; Sigma proposes speculative branches; Theta batches; Pi verifies exit and charged source equivalence; G must exploit ordinary Boolean source structure beyond arbitrary coordinate black-box. CLOCK tracks integer residual depth plus actual batch capacity, not an assumed geometric potential. No claim of natural-proofs or algebrization bypass; oracle-coordinate argument allows arbitrary local processing but not field-extension access. Explicit mux escape disproves unrestricted lower-bound transfer. No ETH/SETH, FP=#P, or cryptographic premise.

## Reproducible finite test (Python 3)
The following independent combinatorial recurrence computes maximal depth preserved by the explicit restriction construction, not unrestricted circuit complexity. Executed depth 1..4: 32,906 marked sets, 32,906 banks, 131,474 sensitive blocks; zero discrepancies.
```python
def rank(d, mask, i=1):
    if not d: return 0
    a,b=rank(d-1,mask,2*i),rank(d-1,mask,2*i+1)
    return max(a,b) if mask>>(i-1)&1 else max(a,b,1+min(a,b))
def out(d,B):
    i=1
    for _ in range(d):
        b=B>>(i-1)&1; i=2*i+b
    return b
masks=banks=checks=0
for d in range(1,5):
    n=2**d-1; minima={}
    for mask in range(1<<n):
        q=mask.bit_count(); v=rank(d,mask)
        assert v>=d-((q+1).bit_length()-1)
        minima[q]=min(minima.get(q,d),v); masks+=1
    assert all(v==d-((q+1).bit_length()-1) for q,v in minima.items())
    for B in range(1<<n):
        i=1; used=0
        for level in range(d):
            b=B>>(i-1)&1; block=1<<(i-1)
            if level+1<d and out(d,B^block)==out(d,B):
                j=2*i+1-b
                for _ in range(d-level-2): j=2*j+(B>>(j-1)&1)
                block|=1<<(j-1)
            assert not used&block and out(d,B^block)!=out(d,B)
            used|=block; checks+=1; i=2*i+b
        banks+=1
print(masks,banks,checks)
```

First OPEN: derive from the actual fixed-p SAT implementation, for sufficiently large fixed h or k, a sound structural contraction with common charged exponents (e<2h for canonical F_2h, or simultaneous uniform QSAT caps). A bound on block sensitivity alone cannot justify a poly(j)-width logarithmic-round claim; the polynomial-bank scaling must remain explicit. No public proof release.

References: DvM https://doi.org/10.4230/DagSemProc.06111.20 ; FLMV https://doi.org/10.1145/1101821.1101822 ; Cai-Watanabe https://doi.org/10.1137/S0097539703422716 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ ; Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ . Proposed registry RLB-K4-EXACT-BATCH-ROUND; receivers Parallel Query Compression and Nonrelativizing Proof Synthesis.