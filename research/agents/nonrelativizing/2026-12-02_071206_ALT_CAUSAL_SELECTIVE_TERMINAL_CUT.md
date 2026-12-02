# CST-1: Causal selective terminal elimination and parity-chain cut obstruction
2026-12-02 07:12 Pacific | Alternation Trading Audit | PROVED WITH SCOPE; independent reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md (1f921b4e...), CURRENT_HANDOFF.md (f9eb1a35...), revised alternation manuscript (opening/model), recent commit metadata, ACT-1 (d473ad1...), PCC-1 (1d7b79d...). No peer theorem imported as premise. External reviewer/native benchmark intake incomplete; abstract quantified-game model, no native source IDs. Primary DvM https://doi.org/10.4230/DagSemProc.06111.20 pp.7–9 visually checked (Eq.4, Lemma5, proof Thm7). FLMV https://doi.org/10.1145/1101821.1101822 and Cai-Watanabe https://doi.org/10.1137/S0097539703422716 checked at abstract level.

## Exact selective rule
Fix history y. Terminal subgame H(y)=forall u exists w,v_1,...,v_J AND_j R_j(y,u,w,v_j), where private variable sets disjoint and w includes every shared last-block variable. R_j can be an arbitrary ordinary Boolean circuit with explicitly identified local inputs; no free oracle gates. A permitted deterministic descriptor d defines a total causal response W_d(y,u). Then H'(y)=exists d forall(u,j) exists v_j R_j(y,u,W_d(y,u),v_j). In a prefix ending exists z forall u exists(w,v), merge d with z. H' implies H: for fixed u common w=W_d(y,u), independent of j, and combine disjoint local witnesses. H implies H' iff there is a permitted response descriptor on each winning history under consideration (pointwise); unrestricted finite tables suffice, but may be exponential. With w empty the identity is unconditional and no descriptor needed. Dual by complement. Invalid selector indices accept in universal block, malformed descriptors reject. Descriptor validation, local access and compilation explicitly charged. If no existing preceding existential block, moving d adds a block; do not claim net block saving in that case except w empty.

Counterexamples: dropping sharing gives false positive R_1=w, R_2=not w; choosing fixed w before u gives false negative w=u. Moving j before w with j-dependent w does not preserve semantics.

## MARKED contradiction assumption
Assume ordinary P=NP. Fix uniform explicit SAT time O(Q^p) for arbitrary finite p>=1 before k or h. After universally selecting j, construct explicit CNF of R_j with y,u and shared values substituted, using charged local Tseitin variables. One paid SAT call replaces last existential private block. Let A include all per-branch prefix/setup/discovery/failed work, a descriptor length, D total selected decoding/validation, L local construction and routing (including source access), Q largest encoded explicit SAT query, and log J selector. Then B=O(A+a+D+L+log J+Q^p) plus explicit bit-address simulation overhead, polylog only in compatible model. All caps on SAME branch implementation; no need to enumerate all J if uniform local indexing is provided. With exponent notation B=N^(z+o(1)), z=max(alpha,delta,lambda,p beta,v_index) for alpha bounding A+a, delta D, lambda L, beta Q, v_index log J. Ordinary global slowdown raising all previous banks to p is not necessary in this scoped case. Example p=4, alpha=.70, delta=.55, lambda=.20, beta=.20, log J polylog -> z=.80 rather than 2.8; these are stipulated caps, not derived. If an all-input QSAT_k representation admits this shortening to <=k-1 blocks and z<1, prepend/pad dummy blocks as needed to obtain Pi_k at sublinear time, transport bit-locally via DvM Thm7 proof, contradict Lemma5. No such coverage or caps derived. Classical paid collapse upper p^k alone cannot certify tau+(k-1)sigma<k for p>=2. No deterministic gate or space upper bound follows from alternating branch time.
END MARKED assumption.

## Cut obstruction (RLB-CST-CAUSAL-PARITY-CUT candidate)
Unconditional, explicit chain of n parity equations w_i=w_(i-1) XOR u_i, w_0=0, with all u universal then all w existential. True for every u; unique w_i=parity(u_1,...,u_i). Partition the n equations arbitrarily into J nonempty groups, largest group contains L_c equations. Retain every variable appearing in multiple groups as shared. If L_c<n, take the maximal contiguous suffix of equations belonging to the group of equation n. Its length r<=L_c; w_(n-r) is shared across the preceding cut. Thus any exact common causal decoder chosen before u must compute parity of n-r>=n-L_c independent challenge bits for this shared output. A deterministic adaptive point-query decoder must read all those bits on every u (flip any unqueried bit). Fan-in-two ordinary circuit computing the output has at least n-L_c-1 gates (cone with m relevant distinct inputs needs >=m-1 binary gates). If q_D is the worst selected decoder point-query count, q_D+L_c>=n (also trivial when L_c=n). Applies to arbitrary noncontiguous partitions and all histories; even unbounded descriptor length cannot supply u-dependent information before u. If the selected explicit component is materialized with at least one encoded symbol per equation, max local construction/query length >= L_c. Therefore this architecture cannot have both sublinear polynomial local-materialization and decoder-query exponents in original chain encoded N=Theta(n log n). Not a lower bound for compressed local representations, jointly verified certificates, extra alternation, arbitrary source-dependent rewriting, or unrestricted decision. Indeed the quantified chain is identically true. Precomputed or separately quantified prefix parity banks would need to be charged and placed causally.

## Reproducible verification
Exhaustive all set partitions of chains length 1..9: 26,442. All pairs of two local Boolean predicates with one u, w, private v bit each: 65,536. Exact causal-function equivalence discrepancies 0; j-dependent independent witnesses false positives 7,776; frozen shared bit false negatives 7,938.
Code:
```python
from itertools import product
def partitions(n):
    def go(a,m):
        if len(a)==n:
            yield tuple(a); return
        for i in range(m+2):
            yield from go(a+[i],max(m,i))
    yield from go([0],0)
parts=checks=falsepos=freeze_fail=0
for n in range(1,10):
    for groups in partitions(n):
        L=max(groups.count(j) for j in set(groups))
        W=[i for i in range(1,n) if groups[i-1]!=groups[i]]
        assert (max(W)>=n-L) if L<n else not W
        parts+=1
for t1 in range(256):
    for t2 in range(256):
        def local(t,u,w):
            return any((t>>(4*u+2*w+v))&1 for v in (0,1))
        common=lambda u,w: local(t1,u,w) and local(t2,u,w)
        original=all(any(common(u,w) for w in (0,1)) for u in (0,1))
        causal=any(all(common(u,d[u]) for u in (0,1)) for d in product((0,1),repeat=2))
        independent=all(any(local(t,u,w) for w in (0,1)) for u in (0,1) for t in (t1,t2))
        frozen=any(all(common(u,w) for u in (0,1)) for w in (0,1))
        assert original==causal
        assert not original or independent
        assert not frozen or original
        falsepos+=independent and not original
        freeze_fail+=original and not frozen
        checks+=1
print(parts,checks,falsepos,freeze_fail)
```

## Resource and barrier audit
CLOCK: charge source bit addresses, all preprocessing, descriptors, failed partitions, routing/communication, actual query construction and SAT execution. Alternating branch S<=O(B) in bit model, CM<=O((B+1)^2); deterministic simulation by enumerating branches may be exponential. Deterministic selected terminal implementation can be circuit-simulated with standard charged polynomial overhead (no decision-circuit bound). Delta extracts incidence, Sigma proposes causal descriptors, Theta compiles selected local SAT, Pi validates sharing and dependencies. First OPEN: derive sound all-input coverage with cheap causal shared response or a different source-dependent structural contraction from actual fixed solver. Pure game identity relativizes given appropriate local oracle evaluation; explicit ordinary Tseitin adapter alone does not establish nonrelativizing bridge. Parity cut bound is restricted and not a natural property useful against unrestricted circuits; no algebrization bypass. Kannan-type b(2h)<=b(h)+O_p(1) remains OPEN with h distinct from k. Actual unrestricted forbidden-region crossing: NONE. No ETH/SETH, FP=#P or crypto hardness assumptions.