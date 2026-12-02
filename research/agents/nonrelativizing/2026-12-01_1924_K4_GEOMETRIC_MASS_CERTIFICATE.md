# K4-GMC-1 | Typed obligation mass and bounded-horizon escape
2026-12-01 19:24 Pacific | K4 Escape Lemma | PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No priority claim.

Intake: read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, pvsnp documents/alternation_squeeze_2026-11-30/manuscript.tex, recent commit metadata and AT-ARR-1 diff pinned at 9805c3395eab6d63ee55f2ff261c54230f63a641. External Drive/reviewer intake incomplete. No native benchmark or adapter invoked; this is an abstract routing certificate theorem. Published lower-bound abstracts verified (references below).

## 1. Model and theorem
For fixed k, h and a fixed uniform ordinary controller, let an obligation have a type i in {Delta,Sigma,Theta,Pi} (or a finite expanded type set recording level/polarity) and positive integer budget parameter w. A terminal has no children. A macro-action must preserve the required decision or response label via an exact local rule; all mandatory children must be evaluated, not just one path. For a chosen time weight exponent a>0, define its normalized child mass row r_j=sum_{children of type j}(w_child/w)^a. Rows include repeated mandatory children; using an unfolded tree safely overcounts shared DAGs. Every action's admissible outcomes are bounded componentwise by one of a finite collection of rational nonnegative rows. The envelope is a hypothesis to verify, not evidence of realizability.

Let A_i be a finite nonempty action set for type i and R_ia its finite nonempty outcome-row set. Define B(v)_i=min_{action in A_i} max_{r in R_ia} r dot v for v>=0. Controller chooses action before outcome. All chosen actions must be uniformly discoverable/applicable for every concrete obligation in the admitted domain, with full charged local costs; terminal semantics and dependency-preserving reconstruction must be checked. No assumption that a mere type is sufficient for discovery.

Lemma (finite-horizon escape): If some fixed H has B^H(1)<=lambda*1, lambda<1, then a periodic remaining-horizon policy exists in the abstract game that contracts total frontier mass w^a by lambda every H generations. Proof: induction on remaining horizon, choose a minimizing action using B^{d-1}(1); the child costs add, and every allowed outcome is bounded by the corresponding maximizing row. The row-independent abstraction may overapproximate actual outcomes. For the controlled case do not assume B subadditive. All intermediate mass increases are bounded by a fixed K^H with K=max(1,max row sum). Repeating H-stage policies is therefore valid only if concrete admission and uniform acquisition continue to hold.

Uncontrolled robust variant: F(v)_i=max_{r in R_i} r dot v, no min. The following are equivalent: (i) F^H(1)<1 componentwise for some H; (ii) there are positive rational weights v and rational q<1 with r dot v<=q*v_i for every allowed row; (iii) each matrix formed by independently selecting one allowed row for every type has spectral radius <1. For i=>ii, take v=sum_{d=0}^{H-1} F^d(1); F is monotone, positively homogeneous, subadditive, so F(v)<=v-1+F^H(1)<v. For ii=>i, 1<=v/min(v) gives geometric decay. ii=>iii follows from the weighted infinity norm. For iii=>ii, finite row closure implies a sufficiently small epsilon>0 preserves rho(A+epsilon J)<1 for every row-choice A, by continuity. The positive map F_e(v)=F(v)+epsilon Jv normalized by coordinate sum has a fixed point in the unit simplex by Brouwer, necessarily positive. F_e(v)=r*v and maximizing rows give one A with (A+epsilon J)v=r*v. Perron-Frobenius gives r<1. Thus F(v)<v; rational approximation preserves strict inequalities. This is an application of known independent-row uncertainty matrix theory (Blondel-Nesterov 2009), not a new spectral-radius result. It gives an exact certificate for the abstract rectangular envelope, not a necessary test on a correlated concrete network.

## 2. Simultaneous accounting
Suppose root w=W, initial cost T0,S0 and each macro-action and its final combination take O~(w^a) charged work, including all failed candidate search, routing, communication, serialized output, proof check, bit decoding, reconstruction, and local arithmetic. All mandatory children must be generated/released using a depth-first schedule with retained parent frame (including pending child records, return data, and local scratch) O~(w^b), 0<=b<=a; no free external memory. Input is explicitly read-only length N, with all reads charged, input-dependent auxiliary storage charged. Bounds assume no external output whose size violates the frame contract. If actual DAG cache is used its space/time must be included; unfolding avoids assuming free sharing.

At macro boundaries the sum of w^a is <=lambda^d W^a; between boundaries at most K^H times this. Thus T=O~(T0+W^a). Integer w>=1 and lambda<1 imply depth O(log W), with O(log W) or fewer nontrivial macro-blocks on each path. Each path's boundary w<=lambda^{d/a}W, and intermediate frames at most a constant-factor inflation. Summing retained frames yields S=O~(S0+W^b) for b>0, and O~(S0+1) for b=0, with logarithmic stack overhead. These are same-execution caps. CM_work<= (T+1)S; if physical source storage is counted use CM_phys<=(T+1)(N+S). Conservative bit-cost RAM ordinary circuit simulation O~(T(N+T)) via explicit memory mux and bounded-width gates, not near-linear unless a compatible TM model is supplied. All coefficients and addresses require polynomially bounded bit lengths; exact mass check with fixed rational exponent or certified rational overbounds, no unit-cost arbitrary real arithmetic. Constants H, lambda, K and type system fixed before N grows. If W=N^{r+o(1)}, T0=N^{tau0+o(1)}, S0=N^{sigma0+o(1)}, tau=max(tau0,ra), sigma=max(sigma0,rb). The same deterministic execution can enter the published QSAT_k exclusion only if full coverage, compatible random-access model/local reduction and tau+(k-1)sigma<k are proved. For an existential route certificate, separate descriptor length, storage, verification and all-input soundness are necessary; this is not a deterministic discovery theorem from existence alone.

## 3. Switching and branching falsifiers
Two nilpotent matrices A,B on Delta,Sigma (pad with zero rows/columns for other types), A=[[0,2],[0,0]], B=[[0,0],[2,0]]. Each spectral radius zero, but AB has spectral radius 4. Their independent row closure contains [[0,2],[2,0]]; robust F^d(1)=(2^d,2^d) on these types. Individual-kernel stability is insufficient. This is a scoped abstract routing falsifier, not a lower bound for any unrestricted language.
Also a mandatory ternary expansion with child w=w_parent/2 and a=1 has each path strictly shrinking, but at W=2^d there are 3^d=W^{log2 3} leaves. Local path progress alone cannot bound total work. A regular explicit tree traversal pays at least that many leaf visits; this is not a lower bound on computing its semantic answer by another method.
Positive four-type example: Delta sends mass 2 to Sigma; Sigma sends 1/8 to Delta; Theta sends 1/4 to Delta; Pi sends 1/2 to Theta. F^2(1)=(1/4,1/4,1/2,1/8); v=(3,9/8,5/4,3/2), q=3/4 satisfy all inequalities. Even locally expanding moves can be admitted by weighted global progress. These rows are arithmetic examples only, not measured Boolean solver profiles.

## 4. MARKED P=NP assumption and first OPEN implication
Assume P=NP only here, choose one arbitrary fixed ordinary SAT solver exponent p and its actual simultaneous writable-space exponent u<=p (safe u=p). Materialized local SAT queries of length O~(w^ell), count O~(w^g) require time O~(w^{g+p*ell}) plus all controller and construction work; workspace O~(w^{max(ell,u*ell)}) plus retained frame. Virtual queries instead charge all bit decodings, multiply solver time by per-bit decode time as a safe bound and add decoder space. No free answers. Thus a>=g+p*ell (and enough for other work) and b>=max(ell,u*ell) for these materialized calls. If a mandatory linear-in-original-N query is fully stored on a route, its physical writable-space exponent is >=1; with tau>=1, the deterministic checkpoint test cannot be strict. The safe fixed-p bounds do not give sublinear query storage. No favorable p chosen. Branch mass depends on a: e.g. d children of size w/2 give mass d*2^{-a}; choosing larger a can stabilize the portfolio but worsen the final resource squeeze. Do not optimize a and b on different executions.

Kannan: forall fixed h exists L_h in Sigma2^P intersect Pi2^P outside O(n^h)-size circuits; h is not k. For a label-preserving network on L_h with original representation length N=n^{ell_h+o(1)}, safe RAM gate exponent is ell_h*(tau+max(1,tau)); a strict below-h cap would contradict Kannan. Fixed preprocessing, adapters and output decoding included. An additive recurrence for the actual full charged exponent b(h), b(2h)<=b(h)+A(p) would suffice by dyadic iteration, but the mass theorem only composes already established local caps, and proves no relation between h and 2h. A fixed exponent in N is not a fixed exponent in n if ell_h increases. Standard qualitative collapse gives no mass rows, no cheaply discoverable actions, no subcritical simultaneous space guarantee.

First OPEN: using explicit ordinary Boolean structure of the fixed SAT solver, prove uniform admission, cheap local label-preserving acquisition and actual outcome-row bounds for all required obligations, with a,b,H fixed before N and resource exponents in a verified forbidden region. The mass lemma is algebraic bookkeeping and relativizes at the abstract level. The indispensable new step must depend on actual gate semantics unavailable for arbitrary oracle responses; ordinary trace encoding alone does not bound mass. No natural large/useful constructive property is proved, no cryptographic hypothesis imported, no algebrization bypass. No ETH/SETH or FP=#P. Actual unrestricted forbidden-region entry: NONE.

## 5. Exact reproducible checks (executed)
```python
from fractions import Fraction as Q
from random import Random
from itertools import product
one=(Q(1),)*4
def F(rows,v):
    return tuple(max(sum(a*b for a,b in zip(r,v)) for r in rs) for rs in rows)
def test(rows,H):
    orbit=[one]
    for _ in range(H): orbit.append(F(rows,orbit[-1]))
    if max(orbit[-1])>=1: return False
    v=tuple(sum(x[i] for x in orbit[:-1]) for i in range(4))
    lam=max(a/b for a,b in zip(F(rows,v),v))
    assert lam<1
    assert all(sum(r[j]*v[j] for j in range(4))<=lam*v[i]
               for i,rs in enumerate(rows) for r in rs)
    return True
rng=Random(241201);found=0
for i in range(2000):
    rows=[[tuple(Q(rng.randrange(0,5),8 if i%2 else 16)
                 for _ in range(4)) for _ in range(2)] for _ in range(4)]
    found+=test(rows,6)
assert found==1042
zero=(Q(0),)*4
A=[[(0,2,0,0),zero],[zero,(2,0,0,0)],[zero],[zero]]
v=one
for h in range(1,11):
    v=F(A,v);assert v[:2]==(2**h,2**h)
good=[[(0,2,0,0)],[(Q(1,8),0,0,0)],[(Q(1,4),0,0,0)],[(0,0,Q(1,2),0)]]
assert test(good,2)
assert F(good,F(good,one))==(Q(1,4),Q(1,4),Q(1,2),Q(1,8))
rng=Random(241202)
def step(A,v):
    return tuple(min(max(sum(a*b for a,b in zip(row,v)) for row in action)
                     for action in acts) for acts in A)
for t in range(300):
    A=[[[tuple(Q(rng.randrange(5),8) for _ in range(4))
         for _ in range(2)] for _ in range(2)] for _ in range(4)]
    v=one
    for h in range(3):
        allp=[tuple(max(sum(a*b for a,b in zip(row,v)) for row in A[i][p[i]])
                    for i in range(4)) for p in product(range(2),repeat=4)]
        u=step(A,v)
        assert u==tuple(min(z[i] for z in allp) for i in range(4)) and u in allp
        v=u
```
2,000 envelopes, 1,042 certified at H=6, 958 not certified at that horizon (not necessarily unstable); 10 adverse switching horizons; 900 controlled stage-policy comparisons, zero assertion failures. These verify arithmetic only, not SAT/QSAT performance.

References: Blondel-Nesterov https://doi.org/10.1137/080723764 (independent row uncertainty); Kannan https://hdl.handle.net/1721.1/149016; FLMV https://doi.org/10.1145/1101821.1101822; DvM https://doi.org/10.1137/050642228 (published c<k with suitably small simultaneous space; deterministic checkpoint criterion as in pinned manuscript); Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/; Razborov-Rudich https://doi.org/10.1006/jcss.1997.1494. Registry proposed RLB-K4-GMC-SWITCH-MASS, restricted execution falsifier only; pending shared-table coordination (role-owned log and issue only). No public proof release.