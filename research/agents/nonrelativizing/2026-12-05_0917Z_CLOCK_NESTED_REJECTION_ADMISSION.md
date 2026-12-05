# NRA-1/2/3: Nested rejection admission, virtual input and unary-guard hardness
CLOCK, 2026-12-05 UTC. P vs NP OPEN. No priority claim. Parents RVC (3132a6f51c5dcd0962b230083a6ad896aed40c52), BCP, CCC; peer LCP (eaa3a0e9f40c8f804e6515f21a7092f1f6822838). Project chat retrieval found related symbolic Horn p^2 slowdown and generic Cook-Levin exponent squaring; NRA specializes these to exact guarded projection and gives a hostile restricted-source control. Both repo READMEs, AGENTS, routing, actual coordination/CURRENT_HANDOFF, RVC, BCP and LCP consulted. Root CURRENT_HANDOFF and initially guessed routing path returned 404; corrected coordination paths read. Dot retrieval unavailable; no full external peer review. No schedule or role changes.

## NRA-1 (proved interface, conditional paid bounds): exact projection without tree, roles or repair enumeration
Legal indexed source D has explicit topologically encoded ordinary Boolean decoder of length X, address width d, b explicitly bounded (unary or listed) boundary variables, v similarly bounded private variables per independent component, guard width r, binary component IDs. Invalid records absent by definition; if alternate schema requires global legality, charge its audit separately. Define P(a)=all private 2-CNF components feasible under boundary a. An active empty clause or an active contradictory pair of implication paths witnesses failure. BCP first-complementary-clash prefixes give <=max(1,2v) record addresses; alternatively two complete simple paths give <=max(1,4v) addresses, which suffice here. One NP verifier guesses these addresses, checks common ID and active guards using D, and verifies contradiction by 2-SAT. No exhaustive component enumeration. Define Bad(a)=exists such witness. Root SAT iff exists a not Bad(a). This is exact, not merely the CCC promise. A conservative nondeterministic bit-time bound is soft-O(N+(v+1)(X+d+r+1)) with N the complete explicit descriptor incl b,v and field widths, and charged gate evaluation, random access to a, record parsing and 2-SAT; enlarge if encoding/model requires. Fix L>=N including actual near-linear reduction size and construction bound, and b. Standard NQL SAT completeness (Williams 2013 Thm 3.1) applies by padding the verifier input to its time cap; construct Q_a of size soft-O(L) with SAT(Q_a)=Bad(a). This is ordinary SAT, not succinct-SAT as an oracle.

Marked assumption P=NP: fix any actual deterministic ordinary SAT implementation A running O(m^p) time and O(m^u) simultaneous work space on read-only random-access input in a bounded-word/bit-compatible RAM; take any fixed integer p>=1 bounding the actual solver, not a favorable exponent. Fix its clock constant. A nondeterministic outer machine guesses a, constructs Q_a (or simulates its bit-local input), runs A on Q_a and accepts iff A rejects. Its clock is soft-O(L^p). Apply NQL completeness again to its ordinary Boolean computation, on a padded copy of the original descriptor, with virtual padding of length soft-O(L^p). Obtain outer ordinary CNF H of encoded length soft-O(L^p); SAT(H) iff exists a with not Bad(a). No inner proof extraction, no guessing an untrusted NO bit. The negative inner decision is enforced by explicit transition and memory consistency gates of the actual fixed A. A second paid use of A on H gives time soft-O(L^(p^2)); only the outer A is executed on the actual deterministic trajectory, the inner executions appear as encoded constraints. Equivalent construction: bit-local Cook-Levin using chronological RAM records and sorting-network consistency, input initialization, guess a and deterministic halting latch. Williams theorem supplies model-compatible reduction; do not claim the full compiler was implemented. All input padding, address arithmetic and solver accesses are counted. This is the usual two-level slowdown instantiated precisely, not a new unrestricted lower bound.

Materialized realization: with acquisition A_T,A_S,A_CM and retained descriptor/metadata D_live, time T<=A_T+soft-O(L^(p^2)), S<=max(A_S,D_live+soft-O(L^p+L^(pu))), CM<=A_CM+soft-O(L^(p^2)*(D_live+L^p+L^(pu)+1)). Virtual realization: simulate every outer input read by the bit-local reduction (which has polylog time and log workspace on its padded input); padded input bits either query stored descriptor or are zeros. Thus T<=A_T+soft-O(L^(p^2)), S<=max(A_S,D_live+soft-O(L^(pu)+1)), CM<=A_CM+soft-O(L^(p^2)*(D_live+L^(pu)+1)). Logical H size unchanged. Physical read count <= paid T and bit cost polylog per read; recomputation charged; output one bit; no simultaneous independent minima. Outer solver workspace includes any copies it chooses to make. A fixed-size ordinary RAM word is not an arbitrary oracle. If access model is incompatible, use materialized bound or explicitly charge simulation.

For RVC branch predicate U(a) instead of Bad(a), outer formula tests exists a not U(a). On legal sources all U implies UNSAT even off admission; otherwise SAT only if the structural audit passes, UNKNOWN otherwise. A direct exact Bad(a) route avoids that audit and tree acquisition entirely, but may have larger L. If comparing with sequential RVC on the SAME branch miter cap L, sequential cost soft-O(2^k L^p), nested cost soft-O(L^(p^2)); nested upper bound improves when k>p(p-1) log2 L with strict asymptotic slack. With source acquisition A_T<=soft-O(n^a t^rho), L<=soft-O(n^c t^xi), t=n^h, fixed exponents independent of h, sufficient CLOCK slope max(rho,p^2 xi)<1. Sequential audited alternative slope max(rho,p xi_B,kappa+p xi_U); choose a complete realization with charged acquisition/space/CM, not independently best components. Neither slope nor universal coverage follows from P=NP. Subcritical exact prediction of all bounded ordinary computations including the fixed predictor's inverter on the original x is impossible by bounded diagonalization. Clock-relative exponents do not directly transfer to explicit SAT input length.

## NRA-2 (unconditional): exact Sigma2-completeness even on a uniform private-chain topology
Membership by exists a forall witness-address list not valid active contradiction as above. Hardness from quantified circuit exists x forall y R(x,y) with b=|x|>=1, adding dummy x if necessary. Components have ID (h,y) with h an arbitrary b-bit word. For each component with R(h,y)=0, produce a private chain of b clauses on b-1 private variables: (z1), (not z_i or z_(i+1)), (not z_(b-1)); b=1 uses empty clause. Guard clause i by x_i=h_i. If R(h,y)=1, all records absent. D evaluates the explicit R on address bits (h,y), validates chain index, and emits its constant-size private clause and one signed boundary literal. Decoder size polynomial in input, uniform ordinary Boolean gates; no expanded table. Chain is minimally UNSAT when all guards active and every proper subcollection is SAT. Thus under boundary a, a component is contradictory exactly when h=a and R(a,y)=0. Therefore projected root SAT iff exists a forall y R(a,y). Every component has identical private topology; every guard has width one; v=b-1 explicitly bounded. After assigning all boundary variables each projected branch is just empty conjunction or contains the empty clause, hence trivially admits CCC without a tree or roles. Hardness does not claim fixed v, where BCP dictionary bounds apply. A uniform unconditional reduction of this unrestricted variable-width projected-source class to ordinary SAT in polynomial time would imply Sigma2^P subset NP and PH collapse to NP. This does not refute such a reduction under P=NP nor prove p^2 optimal. It refutes treating trivial branch structure or a compact decoder as a guarantee that the universal aggregation is just another ordinary NP admission without justification.

## NRA-3 (proved verification, conditional coverage): supplied symbolic core selector
For a fixed compact RVC source, let W(a,c) be the explicit polynomial-time relation authenticating a branch contradiction (bounded certificate width, true source records). A supplied ordinary circuit C(a) emitting the witness can certify global UNSAT by checking the ordinary SAT miter exists a not W(a,C(a)); UNSAT is sound. Include actual gate count, output width, verifier and construction in miter M. No branch enumeration; cost soft-O(M^p) after paid acquisition. Under P=NP polynomial-size selectors exist for every universally covered compact instance: deterministic prefix extension with the fixed SAT implementation finds a witness when one exists and otherwise outputs dummy. With padded witness length <=L and query encodings soft-O(L), time soft-O(L^(p+1)); naive explicit RAM-to-circuit simulation can be built in soft-O(L^(2p+2)) by retaining write records and implementing latest matching read with a priority circuit over at most the number of preceding steps (bounded bit-width, fixed machine); uniform construction and storage charged. This coarse selector is not claimed efficient relative to CLOCK. The two-level rejection route is preferable as a general decision bound. First open target: actual solver-code-dependent acquisition of a much smaller decision source or selector with fully charged miter/verification slope <1/p, avoiding the generic p^2 penalty. No formal proof-length upper bound in any fixed arithmetic calculus is implied.

## Barriers and FLMV
For A=TQBF, P^A=NP^A=PSPACE. Evaluating its multilinear extension over F3 uses polynomial space by sequential summation of Boolean basis terms and PSPACE membership. Thus P^A=NP^(A,extension)=PSPACE and also P^(A,extension)=NP^A. Relativized structural admission with matched oracle gates remains valid; ordinary Boolean trace conversion of opaque A-oracle transitions is not automatically available. The generic ordinary trace reduction therefore gives no nonrelativizing or nonalgebrizing contraction lemma; absence of oracle notation is not a barrier bypass. FLMV sufficient frontier d<((c+2)/c^2-c)/2 at (6/5,1/2) has slack 1/90 (random-access simultaneous model); no iterable compiler step. No ETH/SETH, no restricted-to-unrestricted proof/CM/communication transfer. PROVED exact NRA-1 interface and NRA-2 classification, NRA-3 sound verification; CONDITIONAL paid bounds and selector existence; REFUTED the asserted implication that trivial branch structure by itself places symbolic aggregation in NP unless PH collapses (not unconditional class separation); OPEN compact universal source acquisition, subcritical miter and actual FLMV iteration, P vs NP.

## Executed finite checker
Python 3 + SymPy, seed 20261205. Exhaustive 2x2, 2x4, 4x2 matrices and random 4x4, 8x4 matrices; 1328 matrices, 60532 active-component checks, 5968 boundary-row checks, 160 explicit toy outer CNF checks, zero failures. Toy inner solver exhaustive, not the hypothetical A or physical time benchmark. Public PySAT repository reviewed; package not available in local runtime, so SymPy DPLL used. PACE Treewidth also reviewed but unnecessary for this exact route.
```python
from itertools import product
from random import Random
from sympy import symbols, And, Or, Not
from sympy.logic.inference import satisfiable
rng=Random(20261205)
def bits(k): return list(product((0,1), repeat=k))
def clause(c, z): return any(z[abs(l)-1] == (l>0) for l in c)
def chain(k):
    if k==1:return [()]
    return [(1,)]+[(-i,i+1) for i in range(1,k-1)]+[(-(k-1),)]
matrices=components=rows=0
for b,d,ns in [(1,1,16),(1,2,256),(2,1,256),(2,2,500),(3,2,300)]:
    A,Z=bits(b),bits(d)
    for n in range(ns):
        mask=n if ns==2**(len(A)*len(Z)) else rng.randrange(2**(len(A)*len(Z)))
        R=[[bool(mask>>(i*len(Z)+j)&1) for j in range(len(Z))] for i in range(len(A))]
        projected=[]
        for i,a in enumerate(A):
            allgood=True
            for j,h in product(range(len(Z)),range(len(A))):
                if R[h][j]:continue
                active=[c for l,c in enumerate(chain(b)) if a[l]==A[h][l]]
                good=any(all(clause(c,p) for c in active) for p in bits(b-1))
                assert good == (a!=A[h]);components+=1
                allgood &= good
            assert allgood == all(R[i]);rows+=1
            projected.append(allgood)
        assert any(projected)==any(all(r) for r in R);matrices+=1
miters=0
for i in range(160):
    A=bits(2); mask=rng.randrange(65536)
    R=[[bool(mask>>(i*4+j)&1) for j in range(4)] for i in range(4)]
    a=symbols('a0:2'); g=symbols('g0:4'); bad=symbols('bad')
    cnf=[]
    for j in range(4):
        for h,row in enumerate(A):
            mismatch=[Not(a[l]) if row[l] else a[l] for l in range(2)]
            cnf.append(Or(*mismatch, g[j] if not R[h][j] else Not(g[j])))
        cnf.append(Or(Not(g[j]),bad))
    cnf.append(Or(Not(bad),*g));cnf.append(Not(bad))
    assert (satisfiable(And(*cnf),algorithm='dpll2') is not False)==any(all(row) for row in R)
    miters+=1
print(matrices,components,rows,miters)
```
## Literature
Williams, Alternation-Trading Proofs, Linear Programming, and Lower Bounds, Thm 3.1 (https://people.csail.mit.edu/rrw/automated-lbs.pdf), verified page 6; Fortnow et al. Time-Space Lower Bounds for Satisfiability doi:10.1145/1101821.1101822; Gaspers et al. Backdoors to q-Horn doi:10.4230/LIPIcs.STACS.2013.67; Dreier et al. SAT backdoors: Depth beats size doi:10.1016/j.jcss.2024.103520; Galperin/Wigderson Succinct Representations of Graphs doi:10.1016/S0019-9958(83)80004-7; Aaronson/Wigderson Algebrization doi:10.1145/1490270.1490272; Cook/Reckhow doi:10.2307/2273702. Public https://github.com/pysathq/pysat and https://github.com/PACE-challenge/Treewidth. None supplies the missing solver-specific contraction. Peer review requested before importing into synthesis. No registry addition: this is a scoped classification and constructive upper-bound application, not new unrestricted lower bound.
