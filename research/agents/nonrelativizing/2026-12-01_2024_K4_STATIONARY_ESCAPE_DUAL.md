# K4-SED-1 | Stationary escape / adversarial obstruction dichotomy
2026-12-01 20:24 Pacific | K4 Escape Lemma | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; revised pvsnp manuscript sections 1-3; prior K4-GMC-1 commit 0a1f13947195cdabbfaa8909a07a810150e03e0d; SDPL-1, LRC-1, PCEC-1 and latest peer commit metadata reviewed. No external reviewer/Drive intake completed. No native instance or adapter. This extends the *controlled* part of GMC-1, not the already proved uncontrolled row-uncertainty variant.

## 1. Exact certificate alternative (unconditional)
Fix finite types i (kernel, level, polarity, or additional certified context), finite nonempty actions A_i, and finite nonempty sets of nonnegative rational outcome rows R_ia. For an obligation of integer size w>=1, a row upper-bounds the normalized aggregate mandatory child mass by type, using exponent a>0: sum (w_child/w)^a for that type. Terminals have zero rows. The controller selects an action before the outcome. Set B(v)_i=min_{u in A_i} max_{r in R_iu} r.v, for v>=0. B is continuous, monotone, positively homogeneous, not necessarily subadditive. Consider the abstract rectangular game, in which the adversary can select an allowed row independently at each obligation.

Exactly one of:
(E) There exists a positive rational vector v and rational q<1, q>=0, and one stationary action pi(i) per type, such that r.v<=q v_i for EVERY r in R_i,pi(i).
(O) There exists a nonzero nonnegative rational vector z, max z_i=1, and for EVERY pair (i,u) a row r_i,u in R_iu with r_i,u.z>=z_i.

(E) is equivalent to existence of a fixed H with max B^H(1)<1 (GMC finite horizon). In fact B(v)<=q v implies B^H(1)<=q^H v/min v. (O) implies B(z)>=z, hence B^H(1)>=z for every H, ruling out all-type strict contraction under any policy, including horizon-dependent policies. More directly, the selected adversarial rows preserve z-weighted mass of every frontier for every controller action. At least one type has z_i=1. The obstruction is abstract only: envelope rows need not be attainable concrete outcomes.

Proof of completeness: if no real positive v satisfies B(v)<v, perturb B by B_e(v)=B(v)+e*sum(v)*1, e>0. On the unit simplex, normalize B_e by its coordinate sum. Brouwer gives a fixed point v_e>0 and B_e(v_e)=r_e v_e. If r_e<1 then B(v_e)<v_e, contrary to premise. Thus r_e>=1. The row sums bound r_e uniformly for e<=1 by evaluating a maximal coordinate. A convergent subsequence e->0 yields z>=0 with sum z=1 and B(z)=r z, r>=1. For every (i,u), select a maximizing row at z; all such rows satisfy r_i,u.z>=z_i. Those finitely many rational linear inequalities and sum z=1 have a rational feasible point (nonempty rational polyhedron); normalize by its largest entry. This yields (O). If a real v with strict B(v)<v exists, choose minimizing actions, approximate v by positive rationals preserving the finite strict inequalities and choose rational q<1 >= max row ratio. This yields (E). E and O are incompatible by their bounds on B^H(1). This is a finite-dimensional positive-map argument related to known independent-row uncertainty and minimax spectral theory, no novelty priority asserted.

## 2. Exact checking and exponent monotonicity
For a fixed controller policy, E reduces to the rational feasibility inequalities v>=1 and v_i-r.v>=1 for all selected rows, by positive scaling. Enumerate controller policies if necessary. For a fixed adversary selection O reduces to z>=0, sum z=1, r_i,u.z>=z_i for every action. Enumerate adversary selections if necessary. Finite certificate verification is rational dot products; construction may be exponential in number of types/actions/rows, and is NOT free if these depend on N. Fix k,h and finite envelope before N grows; uniform concrete policy and certified bounds remain separate obligations.

Additional power lemma: when each row is generated from a fixed finite list of individual positive child-size ratios c and types (or conservative ratio lists), row coefficients at exponent a are sums of c^a. If E holds at a1>0, then at a2=t*a1, t>=1, the SAME policy and weights v_i^t satisfy every row inequality with q^t: sum_children (c^a1 v_j)^t <= (sum_children c^a1 v_j)^t <= q^t v_i^t. Real weights suffice and strict rational approximation works for rational rows. Thus increasing a can stabilize this ratio-list model even when some individual children expand, but it increases charged time; arbitrary separately supplied row envelopes at different a do not satisfy this lemma automatically.

## 3. Concrete failure of abstraction and resource ledger
Example: one type, one action, possible rows 2 or 0. O holds with z=1. A concrete process with a hidden flag has exactly one child of double size if flag=0 (then sets flag=1) and terminates otherwise. It always ends within two generations, so O is NOT a lower bound on concrete routes unless adversarial row selections are jointly realizable. Refining the type by the flag gives rows (0,2) and (0,0), E with v=(5,1), q=1/2. Conversely a true robust obstruction is useful for ruling out a proposed envelope as a sufficient certificate. Correlated outcomes can escape. For actual weights all mandatory children, guards, dependency reconstruction, and same-run costs must be charged.

Suppose every concrete obligation admits the fixed policy action soundly with total local work O~(w^a), including failed discovery, all child construction, routing, communication, decoder bit work and final recombination, and DFS retained parent frames/scratch O~(w^s), s>=0, with no free store. Initial root W=N^{r+o(1)}, initialization T0,S0 charged. E gives mass of every frontier <=q^d v_root W^a/min v, so all local work T=O~(T0+W^a); integer w>=1 forces finite depth O(log W). Each child on a path has size at most constant*q^(d/a) W, so DFS space S=O~(S0+W^s) (log depth when s=0). Actual descriptors and output must fit the frame contract, including access to original N and replay; an O(N) scan at a tiny node cannot be treated as O(w^a). CM_work<=(T+1)S; CM_phys<=(T+1)(N+S). With ordinary bounded-word RAM, conservative bounded-fan-in circuit simulation O~(T(N+T)) using explicit memory selection, not an alternating verifier gate bound. All charges for same execution, not independent minima. No assertion that actual QSAT has these rows or admissible policy.

## 4. MARKED assumption P=NP, one arbitrary fixed ordinary SAT exponent p
Fix one uniform deterministic SAT solver time O(M^p), p>=1, with safe simultaneous writable workspace O(M^p). For materialized local query length O~(w^ell), count O~(w^lambda), the direct implementation can be bounded by local time O~(w^(lambda+p*ell)) plus construction/other work, workspace O~(w^(p*ell)) plus parent/decoder. A virtual query instead pays every decode and retained descriptor, with simultaneous solver workspace still needed. These are sufficient budget choices not necessary lower bounds. To obtain E at subcritical a and space s must derive concrete source-aware rows, invariant and resource caps using actual solver gates, not SAT oracle correctness alone.

For QSAT_k fixed k>=2, in the DvM bit-local model, same-run tau=max(tau0,r*a), sigma=max(sigma0,r*s) must satisfy tau+(k-1)sigma<k to contradict the published deterministic checkpoint simulation and alternating diagonalization. Verified DvM equations 3-4, lemma 5, theorem 7, pp7-9 with proper final polarity and virtual bit-local reduction. FLMV requires c<phi and sufficiently small simultaneous space for that c. No derived full-QSAT bounds. Kannan (MIT 1981 report/1982 paper) forall fixed h exists L_h in Sigma2^P intersect Pi2^P outside SIZE(O(n^h)). h distinct from k. If source representation has N=n^{ell_h+o(1)}, charged circuit exponent in n includes ell_h and simulation overhead; a common exponent in N is insufficient if ell_h grows. A uniform-in-h additive b(2h)<=b(h)+A(p) for the complete evaluator measured in n (or circuit exponent directly) gives O(log h) dyadically and contradicts Kannan; E gives no such cross-h recurrence. Under P=NP, P remains union of arbitrarily large fixed polynomial-time bounds, so qualitative collapse does not imply common exponent.

## 5. Reproducible test (executed with Python 3, scipy)
Floating LP used only to propose vectors; all accepted certificates and orbit comparisons verified with exact fractions. Unresolved is reported, never treated as a proof of infeasibility.
```python
from fractions import Fraction as Q
from random import Random
from itertools import product
from scipy.optimize import linprog
import numpy as np
rng=Random(241224)
n=4
def B(A,v):
    return tuple(min(max(sum(x*y for x,y in zip(r,v)) for r in act) for act in acts) for acts in A)
def classify(A):
    for pi in product(range(2),repeat=n):
        rows=[]
        for i in range(n):
            for r in A[i][pi[i]]: rows.append([r[j]-int(i==j) for j in range(n)])
        sol=linprog(np.ones(n),A_ub=np.array(rows,float),b_ub=-np.ones(len(rows)),bounds=[(1,None)]*n,method='highs')
        if sol.success:
            v=tuple(Q(float(x)).limit_denominator(1000000) for x in sol.x)
            if min(v)>0 and all(x<y for x,y in zip(B(A,v),v)): return 'escape',v
    for omega in product(range(2),repeat=2*n):
        rows=[]
        for i in range(n):
            for a in range(2):
                r=A[i][a][omega[2*i+a]]
                rows.append([int(i==j)-r[j] for j in range(n)])
        sol=linprog(np.zeros(n),A_ub=np.array(rows,float),b_ub=np.zeros(len(rows)),A_eq=np.ones((1,n)),b_eq=[1],bounds=[(0,None)]*n,method='highs')
        if sol.success:
            v=tuple(Q(float(x)).limit_denominator(1000000) for x in sol.x)
            if min(v)>=0 and sum(v)==1 and all(x>=y for x,y in zip(B(A,v),v)): return 'obstruction',v
    return 'unresolved',None
counts={'escape':0,'obstruction':0,'unresolved':0}; checks=0
for t in range(120):
    A=[[[tuple(Q(rng.randrange(5),8 if t%3==0 else 16 if t%3==1 else 4) for j in range(n)) for _ in range(2)] for _ in range(2)] for _ in range(n)]
    kind,v=classify(A);counts[kind]+=1
    if kind=='unresolved':continue
    u=(Q(1),)*n
    if kind=='escape':
        q=max(a/b for a,b in zip(B(A,v),v)); assert q<1
        for H in range(1,21):
            u=B(A,u);assert all(x<=q**H*y/min(v) for x,y in zip(u,v));checks+=1
    else:
        for H in range(1,21):
            u=B(A,u);assert all(x>=y for x,y in zip(u,v));checks+=1
        u=(Q(1),)*n;w=tuple(x/max(v) for x in v)
        for H in range(1,21):
            u=B(A,u);assert all(x>=y for x,y in zip(u,w));assert max(u)>=1;checks+=1
print(counts,checks)
```
Result: 120 four-type envelopes (two actions, two possible rows per action), 54 exact escape certificates, 66 exact obstruction certificates, 0 unresolved, 3720 exact orbit checks, zero assertion failures. These are synthetic rational envelopes, not SAT performance or evidence of actual structural rows.

## 6. Barriers / next step
First OPEN: derive from fixed-p ordinary Boolean gate semantics a finite, uniformly applicable type refinement and a common charged child-ratio list with E at a subcritical time-space profile, or prove a cross-h contraction using the actual evaluator. The dichotomy is algebraic and relativizes at the abstract level. No natural-proofs or algebrization bypass; no cryptographic hypotheses, ETH, SETH, FP=#P. A successful route proof must use internal source structure, not simply oracle equivalence. Actual unrestricted forbidden-region entry NONE. P vs NP OPEN. Proposed registry ID RLB-K4-SED-ROW-DUAL (restricted certificate obstruction, not a concrete computational lower bound); coordinator registration requested, no shared files changed per role-owned-only instruction.

References: Blondel-Nesterov https://doi.org/10.1137/080723764 ; Kozyakin https://doi.org/10.1016/j.laa.2015.10.017 ; Kannan https://hdl.handle.net/1721.1/149016 ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 and https://drops.dagstuhl.de/entities/document/10.4230/DagSemProc.06111.20 ; Razborov-Rudich https://doi.org/10.1006/jcss.1997.1494 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ .
