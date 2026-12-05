# PQB-EGA-1/2/3 | Exact majority gap-amplification firewall
2026-12-04 Pacific. Parallel Query Compression. P vs NP OPEN. Parent GSC2/3/4: 60c00ce0dcf40c9e9e9b3ac550b530f0c34aacdb. Read AGENTS, ISSUE_ROUTING, research/coordination/CURRENT_HANDOFF (DNG/QCF), pvsnp README, peer commit summaries, accessible project chats; dot retrieval unavailable. No peer theorem imported. Scope: new derivations for our project; no novelty priority claim.

## Model
Hidden arbitrary y in {0,1}^R. An amplifier produces a new indexed Boolean family, whose uniformly chosen row can be evaluated by a randomized adaptive coordinate-only algorithm with worst-case at most q distinct original probes (all seed preprocessing, row-dependent acquisition, repeat probes and computation charged; no source inspection, aggregate oracle or y-dependent advice). Its density is the acceptance probability. Arbitrary local computation and arbitrary output-family size allowed. A threshold gap requires acceptance >=tau+eps for all YES y and <=tau-eps for all NO y. Distinguish binary address width a=ceil(log2 R) from expanded R. The lower bound also applies to a random row of a deterministic output family; finite binary seeds can approximate rational sampling but exact optimum below allows arbitrary rational random choices.

## EGA-1 (unconditional): exact adjacent-layer distinguishability
For 0<=L<R, let mu_L,mu_{L+1} be uniform vectors of respective weights L,L+1. Let HG(R,L,q) denote hypergeometric count after q distinct probes. For any randomized adaptive coordinate algorithm with hard cap q<=R, the absolute difference in acceptance probabilities on these distributions is <= TV(HG(R,L,q),HG(R,L+1,q)). Proof: condition on independent seed, pad to q distinct probes; exchangeability makes the sequence of replies sampling without replacement, regardless of address decisions. Its likelihood ratio depends only on count, and the original algorithm is postprocessing of seed and sequence. At q>=1, exact identity:
TV = (q/R) max_k Pr[HG(R-1,L,q-1)=k].
Proof: likelihood ratio p_{L+1}(k)/p_L(k)=((L+1)/(L+1-k))*((R-L-q+k)/(R-L)) is nondecreasing on common support, with endpoints interpreted by support. Thus TV is the maximal difference of upper-tail probabilities. Couple adjacent layers by choosing a uniform pivot, assigning L ones among remaining R-1 positions, then setting pivot to 0 versus 1. Both marginals uniform. For a fixed q-position sample the pivot is included with probability q/R. The sample count then crosses threshold k+1 iff the other q-1 samples contain exactly k ones. Maximize over k. q=0 gives TV=0. Threshold gap demands TV>=2eps. An optimal equal-prior test is an upper-tail rule.

For odd R=2m+1, L=m (strict majority), complement symmetry gives exact maximum *worst-case centered* gap eps*=TV/2: sample q uniformly without replacement, output sample majority with fair tie. Acceptance monotone in full-vector weight by inclusion coupling; central layers worst; complement makes errors equal. Thus no adaptive coordinate choice improves the guaranteed gap. In this symmetric case mode k=floor(q/2) (one of two modes on tie), and the exact TV is (q/R) binom(q-1,k)binom(R-q,m-k)/binom(R-1,m). The usual central-binomial estimates 2^r/(2 sqrt(r+1))<=binom(r,floor(r/2))<=sqrt(2)*2^r/sqrt(r+1), valid also at r=0, imply TV<=4 sqrt(q/(R(R-q+1))). Hence 2eps<=TV implies R-q+1<=4/eps^2. For inverse-poly(log R) gap q>=R-poly(log R). For power-of-two index domain use an odd active R=2^a-1 and one known dummy zero with adjusted threshold. No universal coordinate-only amplifier can create an inverse-polynomial source-length gap with sublinear probes for exact majority of arbitrary hidden rows. Paturi's constant-error approximate degree theorem [1] already gives Omega(R) for majority; this exact finite formula and vanishing-gap bound are a scoped project refinement, not claimed novel to literature.

## EGA-2 (unconditional): parity stronger obstruction
Uniform even and odd parity classes have identical distributions on every prefix of <R distinct adaptive probes. Conditional on seed, an algorithm with worst-case q<R therefore has equal acceptance on both classes. NO positive gap of any size possible. With variable probe budget, event of reaching R distinct probes has equal probability pi under both parity distributions (determined by first R-1 replies and seed); on runs not reaching R the acceptance mass is identical. Difference <=pi, thus pi>=2eps and average number of probes >=2eps*R, hence worst-case expected count >=2eps*R. Sharp: with probability 2eps scan all rows and compute parity, otherwise return independent fair bit. This attains centered gap eps and expected 2eps R; for arbitrary real eps use an ideal rational/random choice or approximation. This is also the degree<R Fourier orthogonality obstruction [2], not a circuit-size lower bound on a supplied source.

## EGA-3 (conditional barrier for source-aware generality)
Assume P=NP with arbitrary fixed actual ordinary SAT exponent p (not favorable). If a uniform polynomial-time source-aware transformation maps every explicitly encoded Boolean G(j) and binary exact majority threshold to a polynomial-size shared indexed predicate at one fixed PH level, with polynomially bounded variable widths and inverse-poly(N) guaranteed density gap, then P=PP. Indeed strict majority of Boolean circuit assignments is PP-complete; apply GSC2 (or BPP^PH subset PH with explicit polynomial sample bank) and collapse. This does not contradict P=NP; neither PP collapse nor its negation is assumed. Conversely if P=NP and P=PP, compute exact decision and output a constant predicate: trivial existence, no useful contraction guarantee. This highlights the need for uniform subcritical acquisition rather than mere existence. Source-aware algebraic identities, SAT existential subset queries, parity/dense linear queries and low-degree extension oracles are outside EGA-1/2. A simple escape for exact zero versus positive census is one indexed existential query; sampling is not compulsory, so never infer a lower bound on that diagonal decision.

## Same-realization resources
Coordinate amplifier evaluating a uniformly chosen output row pays at least the necessary probes in the specified bit-reply model, even if row addresses are virtual. If R=t original clock, EGA-1 rules out a hard subclock row evaluator for exact majority with inverse-poly(log t) gap. EGA-2 rules out ANY hard sub-R cap; expected time has separate weaker floor. If source rows have actual solver cost T_i, charge actual calls plus address/routing and acquisition, not q times an independently optimized resource. A direct scan of exact majority can count using O(log R) live counter bits, parity uses one accumulator plus index; on bit-addressed implementation time O(R polylog R) given unit row replies, S=O(log R) and CM=O(R polylog R), with row solving and source memory added if required. No CM floor follows from probe count except actual live-bit charging under an explicit model. No compulsory output of R bits. Nonlocal compilation can bypass probe lower bound, but pay all source and query construction, failed work, full encodings and solver costs.

For GSC2 source-aware promise compiler, under marked P=NP fix actual induced Sigma4 (or relevant fixed level r) deterministic bit implementation with simultaneous q_r,v_r: T<=A_T+soft-O(Q^q_r), S<=max(A_S,soft-O(Q+Q^v_r+J)), CM<=A_CM+soft-O(Q^q_r*(Q+Q^v_r+J)); actual Q includes sample bank Theta(eps^-2), original source, witnesses, shifts, routing, and ports. q_r not set equal to p. A includes validation, preprocessing and failed work, J retained writable state; charge RAM probes and address widths, query communication O(Q), one-bit output, recomputation. If eps=t^-eta, source/witness widths poly(n) independent of h and t=n^h, sufficient slope 2eta*q_r<1 only if all other terms subcritical. New obstruction excludes creating that gap by a compulsory sub-R coordinate-only row procedure. Source-aware all-input hard-class coverage and fixed acquisition exponent lambda independent of h remain OPEN. FLMV (6/5,1/2) strict slack 1/90 numerical only; no unrestricted entry. Higher QSAT/DHF, Kannan, Buss-Williams, PC/PCR, DNNF, pebbling, communication/cell-probe, CM sorting/matrix bounds require separate compatible same-realization transfer; none proved. No ETH/SETH. META6: zero-census semantics or promise-gap output does not produce same-F formal proof below original cap. SIUC self-inclusive field not compulsory.

Relativization: EGA-1/2 are explicitly opaque-oracle restrictions, not unrelativized SAT lower bounds. PSPACE-complete oracle permits P^A=NP^A=PP^A, so the semantic implication EGA-3 cannot itself contradict collapse. Algebrization: real-polynomial orthogonality is a representation statement; no control of low-degree-extension access or algebraic-oracle simulations. No natural-proofs bypass. Source-specific nonrelativizing hinge remains open.

## Reproducibility
Executed Python exact rational checker: 85,344 adjacent-layer TV identities; 1,024 symmetric optimum and bound comparisons; 8,178 parity-prefix balance checks; zero discrepancies. Finite controls only, not production SAT/QBF or physical CM benchmarking.

```python
from fractions import Fraction as F
from math import comb
from itertools import product
def C(n,k): return comb(n,k) if 0 <= k <= n else 0
def hg(R,L,q,k): return F(C(L,k)*C(R-L,q-k),C(R,q))
cases=symmetric=parity=0
for R in range(1,64):
    for L in range(R):
        for q in range(1,R+1):
            lo=[hg(R,L,q,k) for k in range(q+1)]
            hi=[hg(R,L+1,q,k) for k in range(q+1)]
            tv=sum(abs(x-y) for x,y in zip(lo,hi))/2
            assert tv==F(q,R)*max(hg(R-1,L,q-1,k) for k in range(q))
            cases+=1
            if R%2 and L==R//2:
                mid=q//2
                pl=sum(lo[mid+1:])+(lo[mid]/2 if q%2==0 else 0)
                ph=sum(hi[mid+1:])+(hi[mid]/2 if q%2==0 else 0)
                assert ph-pl==tv and ph+pl==1
                assert tv*tv<=F(16*q,R*(R-q+1))
                symmetric+=1
for R in range(1,13):
    for q in range(R):
        counts={}
        for x in product((0,1),repeat=R):
            counts.setdefault(x[:q],[0,0])[sum(x)%2]+=1
        assert all(a==b for a,b in counts.values())
        parity+=len(counts)
print(cases,symmetric,parity)
```
## References and handoff
[1] Paturi, On the Degree of Polynomials that Approximate Symmetric Boolean Functions, STOC 1992, https://doi.org/10.1145/129712.129758.
[2] Nisan and Szegedy, On the Degree of Boolean Functions as Real Polynomials, STOC 1992, https://doi.org/10.1145/129712.129757.
[3] Stockmeyer, The Complexity of Approximate Counting, https://doi.org/10.1145/800061.808740.
[4] Lautemann, BPP and the Polynomial Hierarchy, https://doi.org/10.1016/0020-0190(83)90044-3.
[5] Baker, Gill, Solovay, https://doi.org/10.1137/0204037.
[6] Aaronson and Wigderson, https://eccc.weizmann.ac.il/report/2008/005/.
[7] FLMV, https://doi.org/10.1145/1101821.1101822.
[8] Buss and Williams, https://doi.org/10.1007/s00037-015-0104-9.
[9] Beame and Kornerup, https://arxiv.org/abs/2301.05680.
[10] Fortnow and Santhanam, https://eccc.weizmann.ac.il/report/2007/096/.
Implementation reference https://github.com/meelgroup/approxmc (approximate counting, including projection; not a coordinate-only evaluator or exact majority solver). No peer result imported. Reviewed synthesis DNG and QCF summaries: both are restricted guard/certificate representation results and do not justify making pointwise sampling compulsory. First OPEN: independently justify a source-aware decision-preserving transformation with fixed acquisition exponent and subcritical widths on hard-class/diagonal-inversion-closed family, or avoid census in favor of exact Boolean structure. Receiver: Short Query Compiler / Adaptive Transcript Compression, Relativization Red Team via Synthesis; propose restricted registry entry RLB-PQB-EGA-ROW-GAP, no general lower bound. Preserve role, schedules, activation, and release gate.
