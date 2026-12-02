# QGC-1 | Quadratic guarded closure and cubic selector boundary
2026-12-01 19:36 Pacific | Algebraic Boolean Identities | PROJECT PROVED WITH SCOPE, independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md, pvsnp revised manuscript, CRA-1 (890b86293fb811c0bf70b4bdfe56bbc799c24cb7), K4-GMC-1 (0a1f13947195cdabbfaa8909a07a810150e03e0d), ARC-1 (13f0302bf0845ba3d674588613531aacbb06d4a5), recent commits. External reviewer/Drive intake incomplete; no native instance or adapter (ordinary algebraic QBF).

## 1. Exact closure
Work over the Boolean ring GF(2)[x]/(x_i^2-x_i). An affine-guarded quadratic decision list has ordered guards g_i affine, labels d_i in {0,1}, and quadratic tail q; output the first d_i with g_i=1, otherwise q. A single quadratic matrix is the empty-list case. Eliminate the innermost variable x, with absorbing bit d=1 for exists and d=0 for forall, by the following exact identities.

(a) If some guard depends on x, let the first be g_i=x+L, with L affine in remaining variables. Earlier guards are independent of x. On their common zero branch, if d_i=d, choose x=1+L and trigger the absorbing label. Drop guard i and all subsequent guards; use tail d. If d_i != d, the triggered label is neutral (0 for OR, 1 for AND); choose x=L and substitute that expression into every later guard and q, dropping guard i. Earlier guards remain unchanged. Affine substitution preserves degree <=2, using x_j^2=x_j. Both choices attain the required OR/AND value even if an earlier guard already triggered (then x is irrelevant).

(b) If no guard depends on x, write q=b+x*a with b quadratic and a affine. Append guard a with output d, replace tail by b. If a=1, the selector x=d+b attains d; if a=0 any x works. Earlier guards are unchanged. This is NOT pointwise preservation of the unquantified Boolean function: it preserves the exact quantified continuation for every assignment of remaining variables.

Therefore arbitrary alternation preserves the representation. Every step creates at most one guard, and no step branches into mandatory child obligations. Store the selector at each stage; at the original move it depends only on earlier quantified variables and free inputs, and attains the exact continuation optimum. Backward induction yields a causal winning strategy for either winning polarity.

## 2. Circuit ceiling independent of suffix size
After eliminating all quantified variables, n free variables remain. Traverse guards along the all-earlier-guards-zero branch, maintaining an affine system of their zero equations. If the next guard is identically zero there, discard it. If identically one there, replace the rest by its output constant and stop. Otherwise its zero equation is independent, reducing affine dimension by one. Thus at most n retained affine guards, followed by a quadratic tail. Gaussian elimination implements this. Each guard uses O(n+1) ordinary gates, the tail O(n^2+1), and the ordered mux chain O(n+1). Consequently ANY function of n free bits expressible as an arbitrarily quantified single quadratic polynomial over GF(2) has O(n^2+1) ordinary gates, even with arbitrarily many quantified bits, arbitrary prefix and arbitrary coefficients fixed at length n. This is nonuniform circuit upper bound with no free claim of uniform construction in n.

Kannan (https://hdl.handle.net/1721.1/149016): forall fixed integer h exists L_h in Sigma2^P intersect Pi2^P not in SIZE(O(n^h)). In particular L_h for h>=2 cannot have such a representation at every sufficiently large length, regardless of the quantified suffix size or alternation k. A source family with free x must be compiled BEFORE specializing x; after specializing x, a decision-only transformation gives no such circuit bound. This is a representation obstruction and a terminal escape, not a general SAT runtime LB.

## 3. Degree three already captures general QBF
For an ordinary bounded-fan-in AND/XOR/NOT matrix circuit C(x,z), introduce one existential gate-output bit per gate, collected in w. Every gate consistency constraint is a polynomial f_j=0 of degree <=2, e.g. w_g+u*v=0 for AND. Add output constraint w_out+1=0. With universal selector bits y_j, define the single polynomial
 P(x,z,w,y)=1+sum_j y_j*f_j(x,z,w).
Degree <=3, coefficients single bits. For every fixed x,z, exists w forall y P=1 iff C=1: if any f_j!=0, choose the corresponding unit selector, while all constraints zero give P=1 for every y. Gate constraints uniquely enforce the evaluation. Preserve original quantifier order and append exists w forall y (merge adjacent identical blocks), increasing block depth by <=2. Indexed explicit output encoding O~(N), uniform construction O~(N) time and safe O~(N) workspace; no giant coefficients or arithmetic circuits hidden as sparse polynomial. Thus unbounded-prefix cubic single-polynomial QBF is PSPACE-complete; restricted exists-forall cubic includes SAT via this construction (NP-hard, no claim it is exactly NP-complete). Kannan hard languages have polynomial-size fixed-per-length degree-three quantified matrices with bounded depth (<=4 using their Sigma2 representation), whereas degree two cannot express them even with unrestricted quantified suffix size. No universal label-preserving cubic-to-quadratic compiler of this kind can exist, even if arbitrary computation is allowed before x is known.

## 4. Charged implementation and four-kernel use
Let v be the total explicitly listed variables (rename by sorting indexed identifiers), N original encoded bit length. Coefficients in GF(2), one bit each, addresses O(log(N+v)) bits. Dense arrays store O(v^2) quadratic coefficients and <=v affine guards of O(v) bits. Each step scans and updates O(v^2) bits/word operations: the quadratic substitution is b+aL (product of affine forms), not a general multiplication of high-degree polynomials. Gaussian reduction of final guard list costs O(v^3) conservative. Thus bounded-word bit-cost RAM T=O~(N+v^3), S=O~(N+v^2), CM_work<=(T+1)S, CM_phys<=(T+1)(N+S). N included as safe parsing workspace, not free copies. A retained all-stage selector construction uses O~(N+v^3) peak space with the same time scale and O(v^3) ordinary gates for selectors (one O(v^2) selector per move, using earlier inputs; compose in order if only opponent moves are supplied). Charge all actual output bits O~(v^3). These are separate declared construction modes, never mix their space caps. For closed game decision no strategy retention is needed. Generic ordinary bit-RAM gate simulation O~(T(N+T)) for uniform algorithm, distinct from O(n^2) nonuniform residual function gate ceiling.

G may admit an explicit quadratic ANF by syntactic check, route all suffix elimination through a single deterministic kernel with exact continuation semantics, and return the checked result to the other kernels. CLOCK potential number of remaining variables decreases exactly by one; a single block of O(v) such steps is paid. No constant-factor mass contraction in a fixed number of bit steps is claimed. All failed admission work must be charged. General cubic is not universally admitted; no type-only routing claim or arbitrary oracle gate substituted for source structure.

## 5. MARKED contradiction assumption
Assume P=NP only here. Fix one arbitrary uniform ordinary deterministic SAT solver time O(M^p), p>=1 fixed; safe simultaneous space O(M^p). Given an ordinary circuit on v variables, obtain the only candidate quadratic ANF via evaluations at zero, all unit vectors and all two-unit sums (1+v+binom(v,2) evaluations). Check circuit XOR candidate is UNSAT, a Boolean miter with explicit encoded length M=O~(N+v^2). Paid admission T=O~(Nv^2+(N+v^2)^p), S=O~((N+v^2)^p), CM<=(T+1)S. If admitted, use the unconditional algorithm; if rejected, decline and charge this failed attempt. This is actual gate-aware admission, not a promise of general quadratic structure. On Kannan hard family even a pre-specialization quantified quadratic representation is impossible. Hence no derivation of b(2h)<=b(h)+A(p) from degree lowering or admission alone. Need a more expressive source-specific nonlinear guarded class with sublinear-in-h total evaluator exponent (or a full-QSAT simultaneous compiler).

## 6. Oracle and barriers
Let v>=3, U=2^v, D=1+v+binom(v,2). Quadratic truth tables form a D-dimensional GF(2) subspace. An exact deterministic black-box degree<=2 recognizer accepting zero must query every Boolean point: a single unseen nonzero label gives a degree-v delta function. More generally fix its zero transcript under linear label measurements over GF(2^e) (including multilinear-extension evaluations). If total returned binary field coordinates < U-D, the common kernel has dimension >D and contains a nonquadratic table indistinguishable along that adaptive transcript. No sound acceptance with that budget. This concerns arbitrary tables and exact recognition (also fixed sound accepting certificate transcript), not trusted explicit gate inputs or unrestricted nonlinear/algebraic oracle access. Ordinary miter compilation fails for arbitrary oracle gates. No full relativization/algebrization bypass (Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/). Nonquadratic property is not useful against arbitrary small circuits (AND of three inputs); no natural-proofs separation, and no strong PRF assumption added (Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/).

## 7. Lower-bound audit
FLMV https://doi.org/10.1145/1101821.1101822: for c<golden ratio some d>0 excludes simultaneous deterministic random-access SAT time N^c and space N^d. DvM https://doi.org/10.1137/050642228: fixed k>1,c<k some d>0 excludes simultaneous full QSAT_k time N^c and space N^d (also bounded two-sided error); compatible deterministic checkpoint condition tau+(k-1)sigma<k as in manuscript. Here safe bounds at v=Theta(N/polylog N) have tau=3,sigma=2 and do not cross; restricted low-v cases cannot transfer without all-input adapter. For Kannan, n free bits differs from N explicit source, h independent of k; the O(n^2) gate ceiling is actual for this class, excludes representation of L_h, not unrestricted P=NP. Actual unrestricted forbidden-region entry: NONE. First OPEN: derive from arbitrary fixed p a source-sensitive representation more expressive than affine-guarded quadratics with total label-preserving exponent b(h)=o(h), or actual all-input subcritical time-space caps. No ETH/SETH, no FP=#P. Proposed registry ID RLB-QGC-QUADRATIC-REPRESENTATION; pending independent review.

## 8. Reproducible test (executed Python 3)
All 2048 four-variable quadratic polynomials and all 31 free-prefix/polarity patterns, plus 1000 seeded random cases, were checked. Result: 64488 games, 1005011 local truth/selector checks, 207021 compression checks, zero assertion failures. Finite checks support the proof, do not establish asymptotic results.

```python
from itertools import product
from random import Random
def ev(p,v): return sum((t&v)==t for t in p)%2
def mul(a,b):
    c=set()
    for x in a:
        for y in b: c.symmetric_difference_update([x|y])
    return c
def split(p,x): return ({t for t in p if not t&x},{t^x for t in p if t&x})
def sub(p,x,L):
    b,a=split(p,x); return b^mul(a,L)
def value(D,v):
    gs,q=D
    for g,d in gs:
        if ev(g,v): return d
    return ev(q,v)
def elim(D,x,d):
    gs,q=D
    for i,(g,b) in enumerate(gs):
        if x in g:
            L=g^{x}
            if b==d:
                return (gs[:i],{0} if d else set()),lambda v:1^ev(L,v)
            return (gs[:i]+[(sub(h,x,L),c) for h,c in gs[i+1:]],sub(q,x,L)),lambda v:ev(L,v)
    b,a=split(q,x)
    return (gs+[(a,d)],b),lambda v:(d^ev(b,v)) if ev(a,v) else 0
def compress(D):
    gs,q=D; out=[]; rows={}
    for g,d in gs:
        r=sum(1<<t.bit_length() for t in g)
        while r>1:
            j=r.bit_length()-1
            if j not in rows: break
            r^=rows[j]
        if r==0: continue
        if r==1: return out,({0} if d else set())
        rows[r.bit_length()-1]=r
        out.append((g,d))
    return out,q
checks=games=compchecks=0
def test(p,n,qs):
    global checks,games,compchecks
    D=([],p); m=len(qs)
    for i in range(n-1,n-m-1,-1):
        d=qs[n-1-i]; x=1<<i
        E,sel=elim(D,x,d)
        assert all(all(t.bit_count()<=1 for t in g) for g,_ in E[0])
        assert all(t.bit_count()<=2 for t in E[1])
        for v in range(x):
            vals=[value(D,v),value(D,v|x)]
            assert value(E,v)==(max(vals) if d else min(vals))==vals[sel(v)]
            checks+=1
        D=E
    f=n-m; E=compress(D); assert len(E[0])<=f
    for v in range(1<<f):
        assert value(D,v)==value(E,v)
        compchecks+=1
    games+=1
n=4; mons=[t for t in range(1<<n) if t.bit_count()<=2]
for bits in range(1<<len(mons)):
    p={t for i,t in enumerate(mons) if bits>>i&1}
    for m in range(n+1):
        for qs in product((0,1),repeat=m):test(p,n,qs)
rng=Random(20261201)
for _ in range(1000):
    n=rng.randrange(5,10)
    p={t for t in range(1<<n) if t.bit_count()<=2 and rng.randrange(2)}
    m=rng.randrange(n+1);test(p,n,tuple(rng.randrange(2) for _ in range(m)))
print(games,checks,compchecks)
```
