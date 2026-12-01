# QCR-01: guarded quadratic-character rank contraction

2026-11-30 Pacific. PROVED WITH SCOPE / COMPUTATIONAL. P versus NP OPEN. No ETH/SETH or other unproved conjectures assumed.

## Intake
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, MSC01B at 989f77c803a427379e65f5cc15d797209e5bf4d8 and its pinned generator/UNSAT fixtures at 1e6e650059222eeeb7219c4af1807dc78cb0afbf; read WRAPPER DODP-1 at 83b2abc54c5b907111ce3c29976e8ab351353d26. The latter independently reports grid counts 19, 706, 140033. This run adds a different exact terminal, not another implementation of boundary DP. The native scope is capped planar cubic monotone exact-one; no transfer to unrestricted EB4, balanced 3-CNF or arbitrary QSAT is claimed. External Drive and Claude/Grok/Gemini branches were not independently inspected during this run. No external resolution imported.

## Theorem QCR-1: exact count in the rank of quadratic equations
Let A be the cubic incidence matrix. Compute all parity solutions x=x0+Kz over F2, z in F2^r. For each clause (i,j,k), parity means its Boolean weight is either one or three. Consequently the single equation q_c(z)=x_i(z)x_j(z)=0 excludes exactly the weight-three case. The native solution set is bijective to the common zero set of these quadratics, with source variables retained for lift. Work in the Boolean polynomial ring (z_i^2=z_i), retaining all constants and linear terms.

Gaussian eliminate the coefficient rows in degree-descending order. If a constant 1 is derived, reject. If a nonzero affine equation is derived, solve all such equations and substitute an affine parametrization of their common solution space. Repeat; each successful affine restriction reduces r by at least one. This preserves exact counts and witness recovery, and takes polynomial time. After saturation, let q_1,...,q_d be a basis of the remaining coefficient span (so no nonzero affine polynomial lies in that span). Then
  Z = 2^(-d) sum_{lambda in F2^d} W(sum_i lambda_i q_i),
  W(f)=sum_{z in F2^r} (-1)^f(z).
Proof: the indicator of each zero equation is (1+(-1)^q_i)/2; multiply and expand. Row operations preserve simultaneous zeros.

Each signed quadratic sum W is computable in polynomial time by eliminating a coupled pair. Write f=xy+xL+yM+R, with L,M affine and R quadratic in other variables. For each fixed assignment to those variables,
  sum_{x,y} (-1)^(xy+xL+yM+R)=2(-1)^(R+LM).
Repeat until only affine terms remain. A nonconstant affine function has signed sum zero; a constant has signed sum plus or minus 2^remaining_dimension. This proof handles singular forms and all offsets, not merely nonsingular rank estimates. The signed accumulator has O(r+d+1) bits. Streaming Gray-order combinations uses one current quadratic, with polynomial bit space. Decision/counting time <= 2^d poly(N), and the solver can choose the smaller of primal dimension r and equation rank d. Witness recovery by successively pinning source coordinates and recomputing exact positive counts costs a polynomial factor. This is a classical character identity applied as an independently acquired native terminal; no claim of novelty for single-quadratic counting.

The polarization map f -> B_f, B_f(u,v)=f(u+v)+f(u)+f(v)+f(0), has kernel precisely the affine polynomials, so after affine saturation d is the dimension of the span of alternating bilinear forms. Invertible affine coordinate changes preserve this dimension. Pure basis exchanges can improve support sparsity without improving this rank.

## Theorem QCR-2: joint guard/polar contraction
Choose g independent linear observations as guards, and let U be their common homogeneous kernel. Let d_U=dim span{B_{q_i} restricted to U x U}. This rank is the same for every guard assignment: translating a coset affects only affine terms. For each of the 2^g assignments, reduce the restricted coefficient rows in degree-descending order, solve the affine rows (reject inconsistent branches), and substitute into the at most d_U remaining independent quadratic rows. Substitution cannot increase their number. Exact character-sum counting then needs at most 2^d_U terms per feasible guard. Every original assignment lies in exactly one coset; sum counts over cosets.

Thus T <= 2^(g+d_U) poly(N), with serial polynomial peak space, exact decision/counting and witness recovery. All 2^g branch acquisitions, including rejected branches, are charged. This holds even when the initial quadratic rank and affine nullity are large; it combines affine blocking and higher-order moment/spectral mechanisms. It also provides a polynomially computable objective for candidate guards without testing each guard assignment. A coordinate-greedy search for a guard of maximum marginal polar-rank decrease, recording the minimum g+d_U on its chain, is polynomial: at most r steps, r candidates at each, each using GE on polynomial-size coefficient rows. There is no assertion of global optimality or universal logarithmic cost. A full affine-domain guard search is not free.

Portfolio on a shared root: run certified affine/forced-information closure, DODP/MSG/private directions, mixed-field basis optimization, exact flow/matroid tests, and the new QCR terminal. Use only attained representations with accounted acquisition. QCR can also be applied to local exact degree-two event subproblems with pinned boundaries, but the costs of acquiring all local boundary entries must be summed; independent child counting is not justified without compatibility. No spectral heuristic is accepted as a constraint unless it is checked exactly.

## Independent causal observation (analytic, not implemented)
For a quantified conjunction of Boolean quadratic equations with a final universal block u, write each q(v,u) in its unique multilinear expansion in u. For each preceding assignment v, forall u q(v,u)=0 iff every coefficient is zero. These coefficients are polynomials in v of degree at most two (coefficients of degree-one u monomials are affine, degree-two ones are constant). Removing this last universal block by coefficient extraction is an exact polynomial-time, quantifier-causal operation on this matrix representation. It does not remove a preceding existential block in general. The corresponding final existential block with logarithmic restricted quadratic equation rank has a polynomial-time decision terminal for each fixed history via QCR, but a uniformly small strategy-preserving representation of the function of histories still needs proof. Ordinary QSAT may not have the required quadratic matrix and prefix; introducing existential variables may add a block. No full hierarchy resource upper bound or forbidden-region crossing follows.

## Executed reproducible audit
Code qcr.js, qcr_peer.json, results.json, guards.js, guard_results.json, hybrid.js, hybrid_results.json in this directory. Run 'node qcr.js', 'node guards.js', and 'node hybrid.js'. No dependencies beyond Node.js built-ins. The run executed the same algorithmic bodies with the host-specific filesystem/crypto wrappers replaced; exact encoding hashes were then computed by an independent SHA-256 implementation with an abc known-answer test. The replay scripts compute hashes with Node crypto.

Seed 20261130: 1000 signed quadratic sums (r=0..9, 100 each) checked against brute-force evaluations; 1000 systems of up to five random quadratic equations checked via exact Fourier count against full assignment enumeration. Zero discrepancies. The four native UNSAT fixtures are copied from MSC01B with their original hashes retained in qcr_peer.json; this audit uses a separately declared compact ASCII JSON encoding {"n":n,"C":[variable-to-clause sorted adjacency lists]}, N=8*byte length, and publishes exact full SHA-256 for that encoding. Each source has ID 0..n-1 for variables and clauses, ROOT/EMPTY. Cubic distinct-incidence properties are checked by code; planarity/connectedness of these source families is inherited from prior generator validation, not independently recomputed this run. Exact-cover search from native incidence independently re-counted all sources <=30 variables, including all four UNSAT fixtures (6, 9, 15, 14 calls); recursive exact-cover branching on a remaining clause exhausts all choices. No external proof solver or known answer is used by QCR.

| Source | Original N bits | Initial r | Saturated d | Exact count | Method |
|---|---:|---:|---:|---:|---|
| prism 6 | 488 | 2 | 1 | 3 | Fourier + brute + exact cover |
| prism 12 | 928 | 2 | 1 | 3 | same |
| prism 18 | 1456 | 2 | 1 | 3 | same |
| prism 24 | 1984 | 2 | 1 | 3 | same |
| prism 48 | 4096 | 2 | 1 | 3 | Fourier + brute |
| prism 96 | 8320 | 2 | 1 | 3 | Fourier + brute |
| seam grid 2 | 8320 | 6 | 8 | 19 | Fourier + brute + hybrid |
| seam grid 3 | 21672 | 14 | 24 | 706 | brute + hybrid |
| seam grid 4 | 40488 | 26 | 48 | 140033 | hybrid + prior peer DP comparison |
| seam grid 5 | 64680 | 42 | 80 | not evaluated | rank acquisition only |
| peer UNSAT 12 | 928 | 1 | contradiction | 0 | affine row contradiction + exact cover |
| peer UNSAT 18 | 1456 | 0 | contradiction | 0 | same |
| peer UNSAT 24 | 1984 | 1 | contradiction | 0 | same |
| peer UNSAT 30 | 2512 | 1 | contradiction | 0 | same |

The coupled grids use the same 24-variable prism modules and horizontal/vertical two-edge seams as MSC01B and DODP-1. No distinct asymptotic hard family is claimed.

| Grid | Acquired guards g | Residual polar rank d_U | g+d_U | All branches executed | Rejected by affine rows | Fourier terms actually evaluated | Exact count |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2 | 3 | 0 | 3 | 8 | 3 | 5 | 19 |
| 3 | 8 | 0 | 8 | 256 | 203 | 53 | 706 |
| 4 | 13 | 4 | 17 | 8192 | 5096 | 4920 | 140033 |
| 5 | 22 | 4 | 26 | not executed | -- | -- | not evaluated |

Grid 4 independently reproduces DODP-1's count via a different algorithm. The primal space has 2^26 assignments; hybrid uses 8192 branch acquisitions and 4920 signed sums, not a claim of measured 8192-fold runtime speedup. DODP-1 reported 11448 candidate table joins on the same-size family, with different work units; do not rank actual runtimes from these counters alone. Grid 5 guard acquisition is executed but no full decision/counting result is claimed. The increasing acquired exponents do not establish any lower bound on optimal guards or arbitrary algorithms.

## Resource ledger and next obligation
Every quadratic coefficient row has O(r^2+1) bits, and there are O(n) original rows. GE, substitutions, all guard trials, and signed integer arithmetic have polynomial bit cost per operation group; all source encodings and retained rows are charged against original N. Serial counting retains polynomial bits including accumulator, current guard, and reconstruction maps. CM <= T*S, probes and bit transfers bounded by charged bit operations under a specified bounded-word simulation. No physical CPU/RAM/energy trace or tight CM exponents measured. Witness recovery is proved via repeated counts but not implemented in this audit. Code caps on primal/Fourier enumeration are audit-only and prevent claims of unexecuted large counts.

Next: find a native structural bound on the minimum of guarded polar rank, exact syndrome join width, mixed-field guards and matching/flow terminal costs, with polynomial acquisition. In the hierarchy lane, prove a causal representation theorem for the function of histories produced by the terminal and independently derive a sufficiently low simultaneous resource envelope from P=NP, not from favorable assumed caps. New upper-bound terminal only; no new computational lower bound, no registry change required. P versus NP OPEN.
