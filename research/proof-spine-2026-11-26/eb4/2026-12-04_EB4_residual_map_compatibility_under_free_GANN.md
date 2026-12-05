**EB4 residual map-compatibility transport under free GANN resources**  
Research note | 2026-12-04 | P vs NP OPEN

### Model
Strict signed four-port equality–balance feasibility (\(\mathsf{EB}_4\)): E4 vertices (all four ports equal), B4 vertices (exact integer sum 2), signed edges \(x_p\oplus x_q=s\). NP-complete by explicit polynomial reduction from 3-SAT producing simple undirected four-regular graphs (RT01 reconstruction, 27 Nov 2026 model specification). Gauge symmetry and global parity are free necessary conditions.

### Free resources granted
- unlimited polynomial-dimensional attention;
- unlimited random access;
- exact Gaussian elimination (\(\mathbb{F}_2\) and exact \(\mathbb{F}_3\) balance embedding);
- exact 2-SAT;
- polynomial-depth global attention.

These collapse pure-function residuals, equality quotients, local B4 projections and ordinary affine/2-SAT/UP closures.

### Construction attempt
1. Equality normalization and gauge fixing are free (source-indexed quotient retains exact integer B4).
2. Isolated or bounded-interface B4 collections are free terminals (constant-size relations + free GE/2-SAT/attention DP).
3. Residual after free closures: local solution sets (or affine spans) linked by signed edges. A global solution is a compatible section of these local maps. Free attention materializes polynomially many local sets; free GE/2-SAT solve linear/binary parts; neither transports an arbitrary incompressible local assignment map across an arbitrary residual interaction graph of size \(\Theta(N)\) without paying for the compatibility table itself.

### Obstacles
- Schaefer dichotomy: free resources cover the six tractable classes; residual lies outside them.
- Pure-function universal collapse (and post-crossing / free-GIR successors): any pure function of the original input collapses under free local solves and whole-run replay. Surviving obligation is dynamic map-compatibility transport of non-pure-function data.
- Finite audits succeed only on bounded interface/rank; no uniform polynomial acquisition of affordable contraction on arbitrary residuals.
- No literature polynomial algorithm for general signed exact-balance on four-regular graphs once free terminals are exhausted.

### Isolation
**Scoped claim.** After the free resources above, every unresolved \(\mathsf{EB}_4\) residual still requires map-compatibility transport linear in the residual interaction graph. A uniform deterministic procedure that decides the residual or produces a sound witness-liftable contraction with polynomially bounded aggregate credit would place \(\mathsf{EB}_4\) in P and yield \(P=NP\). No such procedure is known.

The claim is conditional on the free-resource model and does not assert an unrestricted time lower bound. It is consistent with all verified scoped algorithms and with the open status of the universal affordable-acquisition conjecture.

P versus NP remains OPEN. Residual map-compatibility transport under free GANN resources is the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely re-represents it.
