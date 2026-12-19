# DYNAMIC-COMPATIBILITY-OBLIGATION1-MULTIPLICATIVE-FORMULA-ENTROPY-RESIDUAL-COLLAPSE1

**Date:** 2026-12-19 10:33 PT  
**Status:** Residual collapses; scaling resource isolated; P vs NP OPEN  
**Literature:** Arseniy Varlamov, ECCC TR26-380 (18 Dec 2026): Superlinear Multiplicative Formula Lower Bounds and Formula-vs-DAG Separations over $\mathbb{F}_2$ via Affine Degree-Codimension Entropy. GitHub formalization with Lean 4.  
**Related prior:** DYNAMIC-COMPATIBILITY-OBLIGATION1 series (continuous CoT, oscillator attention, ZK distribution properties, expander extraction, multiplicative formula residual earlier variants).

## Construction: Free GANN Resources

Grant the GANN the following for free on adversarial $k$-SAT instances (encoded size $N$):
- Unlimited polynomial-dimensional attention (arbitrary head dimension $d = \mathrm{poly}(N)$, arbitrary number of heads).
- Unlimited random access to the residual stream, formula DAG, or affine leaves.
- Exact Gaussian elimination (GE) over $\mathbb{F}_2$ for any affine subspace of codimension $O(\mathrm{poly}(\log N))$ or poly-size systems.
- Exact 2-SAT decision (implication graphs, SCC, etc.).
- Polynomial-depth global attention (arbitrary poly depth for message passing / equilibration).

Ask: what mathematical resource must still scale on adversarial $k$-SAT?

## Residual Candidate from TR26-380

Varlamov defines multiplicative formula complexity $L^\wedge(f)$ for $f:\mathbb{F}_2^n\to\mathbb{F}_2$ as the min number of AND gates in a fan-out-1 formula over $\{\wedge,\oplus,1\}$ with free arbitrary affine leaves and free internal XOR gates at every depth. Equivalences hold to $B_2$-Formula $\circ\oplus$ multiplicative gate count and fan-out-1 circuit size (up to factor 2).

Key results:
- Free affine leaves + free internal XORs collapse classical Nechiporuk / Fischer-Meyer-Paterson bounds; IP$_{2m}$ has $L^\wedge\le m$.
- Pure Binary Entropy Potential with proportional degree-budget partitioning: for every rational $\alpha>0$ and every multiplicative formula $F$, there is an affine subspace of codimension $\le\alpha|F|$ on which $\deg_{\mathbb{F}_2}(F)<R(\alpha)=2^{O(1/\alpha^2)}$.
- Combined with mod-2 Pfaffian lower bound on elementary symmetric $e_{2^m}$: $L^\wedge(e_{2^m})=\Omega(n\sqrt{\log n})$ for $2^m\in(n/8,n/4]$, while an explicit carry-save full-adder DAG has $C_\wedge\le n-1$ at depth $m$. Unconditional $\Omega(\sqrt{\log n})$ formula-vs-DAG separation.

This is a restricted-model (formula) lower bound, not unrestricted circuit or SAT decision.

## Collapse under Free GANN

**Pure-function universal collapse:** Any deterministic residual map (entropy potential evaluation, degree-codimension search, proportional partitioning) is a pure function of the original input formula/leaves. Free local solves (exact GE on the low-codimension affine subspace, exact 2-SAT on fan-out-1 implication structure) + whole-run replay compute it in poly time once the subspace is isolated. No residual information beyond the input is required.

**Free local GANN solves:**
- Poly-dimensional attention computes bilinear aggregates for the entropy potential, degree-budget histograms, and proportional partitions in one shot (attention as soft selection over leaves/gates).
- Exact GE finds the affine subspace of codimension $\le\alpha|F|$ and evaluates the restricted degree exactly.
- Exact 2-SAT decides local fan-out-1 constraints or implication closures inside the formula.
- Poly-depth global attention equilibrates the entropy potential or propagates degree budgets across the formula DAG without sequential peeling cost.

**Universal co-location ceiling $A^*_b$:** When all resources are co-located (shared residual stream / single memory), the charged post-co-location local work is bounded by the static ceiling of the attention operator (capacity $O(d/\ln n)$ from related continuous-thought analyses, or bilinear rank of the entropy matching). The superlinear formula size does not force superpolynomial unrestricted time; the separation is formula-vs-DAG, and free GE + attention collapse the entropy extraction to poly($N$).

Thus the residual collapses. The candidate does not escape the synchronization/compatibility bottleneck; it merely re-encodes it as affine-subspace isolation + entropy aggregation, both of which free GANN solves locally.

## Remaining Scaling Resource

**Residual map-compatibility transport:** After free local solves, the only resource that must still scale on adversarial $k$-SAT is the dynamic compatibility of residual maps across non-co-located or post-crossing configurations. That is, transporting the authenticated entropy/degree residual (or any charged post-local state) across an adversarial instance while preserving exact compatibility with the original SAT witness/refutation, under the free GANN resources.

Under the universal co-location ceiling this transport is ceiling-bounded (constant-fraction saturation of its own static ceiling, as in prior charged static ceiling experiments). DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification only if post-co-location local work is charged and the proofs are long enough that the ceiling does not absorb the cost.

No monotone lower bound, no unrestricted 3-SAT lower bound, and no P vs NP separation is claimed or obtained. The construction isolates the compatibility bottleneck as the resource that still scales, testing whether attention (even unlimited poly-dimensional, with free GE/2-SAT) escapes it or merely represents it differently: it represents it differently, via entropy-potential and degree-codimension maps, but does not escape it.

## Obstacles and Literature Solutions

- Obstacle: formula lower bounds do not transfer to unrestricted circuits (free DAG reuse, as the full-adder upper bound shows). Solution in literature: the paper itself isolates the formula-vs-DAG gap; our free GANN further collapses the extraction.
- Obstacle: entropy potential requires searching codimension. Solution: free GE + attention aggregates make the search poly.
- Obstacle: self-referential PH collapse or solver-dependent diagonalization. Solution: pure-function collapse + co-location ceiling prevents amplification without charging post-local.
- Repository: matches prior DYNAMIC-COMPATIBILITY-OBLIGATION1 residual collapses; no counterexample found in pnp/pvsnp for free GANN escape.

P vs NP remains OPEN.
