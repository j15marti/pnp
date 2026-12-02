# BAL-1 | Block-affine cubic lift and optimal degree-sample elimination
2026-12-02 01:31 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE; independent review requested; no novelty/priority claim; P vs NP OPEN.
Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, manuscript excerpt (pvsnp blob c043828600f3f38c5b159c020195c954c6b359da), recent commit metadata, RGR-1 blob 6c761e8113e91ee777af802f92f37d2b99928366, registry prior QGC quadratic closure and CRA algebraic transcripts. Native IDs N/A, no native benchmark or external reviewer lemma imported; external intake incomplete.

## 1. Unconditional block-affine cubic lift
For every explicitly encoded ordinary fan-in-two Boolean circuit C with n input bits, g gates, and original ordered quantified prefix of k blocks (allow free inputs), construct in quasilinear output size an exact game with at most k+4 blocks whose Boolean GF(2) payoff has total degree <=3 and degree <=1 in the variables of EACH individual quantifier block. Unlike total degree <=1, block degree <=1 allows products across blocks. All arithmetic is over GF(2), squarefree on the Boolean cube. This extends the earlier QGC cubic adapter (which allowed quadratic degree inside its existential witness block) and falsifies the proposed use of original blockwise affinity alone as an easy-game criterion.

Let m=n+g be the number of input and gate wires. Append exists a in {0,1}^m, forall b in {0,1}, exists c in {0,1}^m, forall z in {0,1}^L. Merge adjacent equal-polarity blocks if necessary. Each binary gate f(u,v) has unique f=gamma+alpha*u+beta*v+delta*u*v. Build these equations E_j=0:
- a_i+x_i for input wires.
- c_i+a_i+b for each wire (the b-shifted copy).
- a_l+gamma+alpha*a_i+beta*a_j+delta*a_i*(c_j+b) for gate l with predecessors i,j.
- a_out+1.
L=n+m+g+1. Include unary/constant gates via binary truth tables or direct linear equations. Define the explicit payoff P=1+sum_j z_j E_j. Each monomial contains <=1 variable from each appended block, and at most one original input variable (only input-wire equations involve x). If an original existential block merges with exists a, no monomial has two variables from that merged block. Every term has <=3 factors; no hidden large coefficient or arithmetic degree, coefficients one bit. Even repeated gate predecessors cause no issue.

Proof pointwise for every original input/history x: forall z P=1 iff all E_j=0, by z=0 and unit vectors (or linear form zero). For fixed a,b the copy equations force c=a+b*1, so every gate equation is exactly the original gate relation on a. Thus exists a forall b exists c forall z P=1 iff C(x)=1. In the true direction a is the unique actual wire assignment and c the shifted copy for either b. In the false direction any a fails an input/gate/output equation or c fails its copy equations; a violating selector exists. The selector is AFTER both witness blocks; swapping it with c would invalidate the argument. Pointwise preservation allows application of the original prefix, retaining all quantifier dependencies. In particular arbitrary QSAT_k reduces to this restricted form with at most k+4 blocks, not necessarily to the same depth. A polynomial decision algorithm for the entire class would at least imply P=NP; for unbounded depth it would imply P=PSPACE. No separation follows.

Original encoded source N, explicit variable IDs and gate indices, m=O(N). The polynomial list has O(m) terms and O(m log(m+2)) bits, prefix included (soft-O(N)). Simple deterministic sequential multitape implementation using repeated scans/reindexing has T=soft-O(N^2), S=soft-O(N), CM<= (T+1)(S+1), including output, decode, routing and failed validity checks. Actual ordinary gate DAG for the payoff has O(m) gates. This is the source adapter only, not a decision-time bound. For canonical F_h the original evaluator input length n0 need not equal its quantified source length N; N may grow as n0^(hardness-dependent exponent). No scale reset.

## 2. Optimal universal sampling for a single degree-bounded block
Let C(x,y) be Boolean, y of m bits, and for EACH assignment x the unique GF(2) multilinear polynomial in y has degree <=d. Define H={1_S: |S|<=d}, D=|H|=sum_{j=0}^d binom(m,j). Coefficients satisfy a_S(x)=XOR_{T subset S} C(x,1_T). Therefore C(x,.) is zero iff all H-values zero; it is identically one iff all H-values one (apply to 1+C). Consequently exists y C=OR_{u in H} C(x,u); forall y C=AND_{u in H} C(x,u). This standard Reed-Muller information-set identity gives a constructive exact block-elimination rule. A shared DAG of D specialized copies plus OR/AND needs O(D(g_C+1)) gates, no coefficient materialization. If needed the truncated Möbius transform computes all D coefficient wires using O(mD) XOR gates by one downset sweep per coordinate.

Optimality in a restricted model: all degree<=d Boolean polynomials form a D-dimensional binary vector space. Any exact adaptive black-box algorithm deciding zero-vs-nonzero on that class must obtain at least D Boolean evaluation bits on the zero transcript: fewer than D linear constraints leave a nonzero kernel polynomial, which follows the identical adaptive transcript. The same argument holds for any characteristic-two linear coefficient measurements, including evaluations of the multilinear extension at arbitrary points over GF(2^e), with sum of returned field extension degrees >=D. Each field response is e binary coordinates, and its encoding and field arithmetic are charged; no bound for mixed characteristic, arbitrary nonlinear measurements, inspection of the source, or unrestricted SAT. The bound is tight for Boolean point probes by H. For universal truth use the all-one transcript and translate. D is not intrinsically a function of original N: in explicit dense coefficient input it can be linear in N, in succinct circuit input it can be exponential. No general runtime LB.

## 3. Residual blowup and cheap nonlinear escape
Let x,y,z each m bits, F(x,y,z)=1+sum_i z_i(x_i+y_i). Initial polynomial is quadratic, degree <=1 in each of the three blocks, with O(m) gates / indexed source N=Theta(m log(m+2)). Eliminate the universal z block: R(x,y)=[x=y]=prod_i(1+x_i+y_i). In y alone its degree is exactly m for every x (coefficient of all y variables is 1). To represent exists y R(x,y) for ALL x by OR of fixed constant samples y from a set H, every y must be included: choosing x outside H refutes coverage. Thus mandatory x-independent constant sampling needs exactly 2^m=2^Omega(N/log N) samples, even with any x-independent bijective reencoding of y. For forall x exists y forall z F the answer is true; adaptive causal selector y=x, or the prior quadratic guarded closure, escapes with O(m) direct wire/gate work. No lower bound on arbitrary QBF evaluation, on x-dependent samples, or on ordinary circuits follows. This is a falsifier for propagating initial per-block degree or small fixed sample sets through quantification.

## 4. Source-aware certification and charged composition (MARKED P=NP argument)
Assume P=NP only here. Fix one uniform ordinary deterministic SAT solver S running in O(Q^p) for one arbitrary finite p>=1 before choosing any hardness h or PH depth k. For a current actual residual circuit C(x,y) and candidate finite sample list H, construct U(x)=OR_{u in H} C(x,u) or V(x)=AND_{u in H} C(x,u). Coverage of existential elimination is equivalent to UNSAT of C(x,y) AND NOT U(x), with all remaining x,y free in the SAT query. For universal it is UNSAT of NOT C(x,y) AND V(x). Opposite implications are automatic since H subset Boolean cube. This verifies globally, not just on one guessed history, and does not need a degree promise. Alternatively reconstruct truncated interpolation P_d(x,y) using D copies plus O(mD) XORs and O(mD) monomial gates, test SAT of C XOR P_d. This verifies the exact degree cap, but direct coverage is weaker and preferable. A failed query supplies a concrete counterexample using <=n_vars additional paid prefix calls; no completeness/progress follows from the number of failed witnesses. No free oracle answers.

For a prescribed finite stage sequence, let K be total attempted queries incl witness prefix calls, Q_max maximum actual bit encoding length, and A all other work including original matrix acquisition, failed samples, source generation, routing, gate remapping and validation. For D samples on an actual residual of g_C gates and n_vars total variables, a conservative explicit query length Q=soft-O(D(g_C+n_vars+1)+1); sequential construction O(Q^2) can be included in A. All source gates and index lengths charged, no unit-cost large integers. Total T=O(N+A+sum_j(1+Q_j^p)), S<=O(N+T), CM<= (T+1)(S+1), ordinary deterministic simulation gates O((N+T)^3) conservatively, same execution. Alternatively if the original fixed-per-length quantified matrix is supplied and successful lists D_i certified, its actual residual decision DAG gate count <=O^k((g_0+1)prod_i(D_i+1)). This follows by ordinary source substitution at each reverse quantifier block; k fixed, no free uniform acquisition. For RGR canonical family b(h)=h, a presentation of F_(2h) with g_0<=n0^(h+A(p)+o(1)) and product <=n0^(B(p)+o(1)), common A,B independent of h, would imply b(2h)<=b(h)+A+B, contradict at fixed h>A+B. Such presentation and list coverage are NOT derived from p. The block-affine adapter is not a proof of these bounds: all initial degrees small but residual sample product may be enormous. Subquadratic child dilation alpha(p)<2 with common paid local caps remains an alternative target; no such reduction derived. END marked argument.

## 5. Transfer and barriers
Cai-Watanabe https://doi.org/10.1137/S0097539703422716 explicitly gives Sigma2^P language for each fixed h with circuit size >n0^h and alternating time O(n0^(h^2+h)); h independent of PH depth. Their theorem does not supply hardness-independent matrix acquisition. DvM primary PDF https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf printed pp6-8 visually checked Eq(3)-(4), Lemma5, Theorem7: compatible unrestricted deterministic random-access all-input QSAT_k with time n0^tau and space n0^sigma cannot satisfy tau+(k-1)sigma<k. Strict margin absorbs polylogs, local reduction charged/virtual, suitable matrix polarity and uniform machine fixed. FLMV https://doi.org/10.1145/1101821.1101822 excludes for each c<golden ratio some positive simultaneous space exponent, not all p. No actual caps crossing either region from BAL. High algebraic degree not useful against all small ordinary circuits (AND/equality). Natural-proofs constructivity/largeness/usefulness not established as joint property; no cryptographic hardness assumed. Low-degree extension measurement kernel argument covers only stated characteristic-two linear information model; it does not prove asymmetric algebrization bypass (Aaronson-Wigderson ECCC TR08-005). No ETH/SETH or FP=#P. Delta_k extracts ordinary source and degree, Sigma_k proposes sample lists, Theta_k compiles actual residual shared DAG, Pi_k verifies global coverage, CLOCK charges all attempts and gates. G must find source-dependent joint semantic contractions which avoid forced sample expansion or a new route. First OPEN: derive common aggregate residual contraction from actual fixed ordinary SAT implementation, not original degree alone. Actual unrestricted forbidden-region entry NONE.

## 6. Reproducible checks (executed)
2260 degree-bounded polynomials, 6780 sample/transform checks, 5460 quadratic residual pairs. 96 two-gate random circuits covering all 16 gate types, 384 input games, 196608 gate/copy assignment checks, 8192 full selector quantifications. Zero discrepancies. Finite tests do not prove unrestricted coverage. Standard Python 3:
```python
from itertools import product
from math import comb
from random import Random
def ev(c,y,mons):
    return sum((c>>i)&1 for i,s in enumerate(mons) if y&s==s)&1
checks=polys=0
for m in range(1,5):
    for d in range(min(2,m)+1):
        mons=[s for s in range(1<<m) if s.bit_count()<=d];D=len(mons)
        assert D==sum(comb(m,i) for i in range(d+1))
        for c in range(1<<D):
            a=[ev(c,y,mons) for y in mons];b=[ev(c,y,mons) for y in range(1<<m)]
            assert any(a)==any(b) and all(a)==all(b);checks+=2;polys+=1
            rec=a[:];idx={s:i for i,s in enumerate(mons)}
            for j in range(m):
                for i,s in enumerate(mons):
                    if s>>j&1:rec[i]^=rec[idx[s^(1<<j)]]
            assert sum(v<<i for i,v in enumerate(rec))==c;checks+=1
quad=0
for m in range(1,7):
    for x,y in product(range(1<<m),repeat=2):
        assert all(1^(((x^y)&z).bit_count()&1) for z in range(1<<m))==(x==y);quad+=1
print(dict(polynomials=polys,checks=checks,quadratic_residual_pairs=quad))
rng=Random(20261202)
def coeff(tt):
    c=tt&1;A=c^((tt>>2)&1);B=c^((tt>>1)&1)
    D=c^((tt>>1)&1)^((tt>>2)&1)^((tt>>3)&1)
    return c,A,B,D
def ordinary(x,gs):
    a=list(x)
    for tt,i,j in gs:a.append((tt>>(2*a[i]+a[j]))&1)
    return tuple(a)
checks=selectors=games=0
for case in range(96):
    n=2;gs=[(case%16,rng.randrange(n),rng.randrange(n)),(rng.randrange(16),rng.randrange(n+1),rng.randrange(n+1))];m=n+len(gs)
    for x in product(range(2),repeat=n):
        true_a=ordinary(x,gs);found=False
        for a in product(range(2),repeat=m):
            b_results=[]
            for b in range(2):
                allowed=[]
                for c in product(range(2),repeat=m):
                    es=[a[i]^x[i] for i in range(n)]+[c[i]^a[i]^b for i in range(m)]
                    for l,(tt,i,j) in enumerate(gs,n):
                        C,A,B,D=coeff(tt);es.append(a[l]^C^(A&a[i])^(B&a[j])^(D&a[i]&(c[j]^b)))
                    es.append(a[-1]^1);ok=not any(es)
                    assert ok==(a==true_a and a[-1]==1 and all(c[i]==a[i]^b for i in range(m)));checks+=1
                    if case<4:
                        mask=sum(v<<i for i,v in enumerate(es))
                        full=all(1^((mask&z).bit_count()&1) for z in range(1<<len(es)))
                        assert full==ok;selectors+=1
                    allowed.append(ok)
                b_results.append(any(allowed))
            found |= all(b_results)
        assert found==bool(true_a[-1]);games+=1
print(dict(circuit_cases=96,input_games=games,gate_and_copy_checks=checks,full_selector_quantifications=selectors))
```
Registry proposed distinct RLB-BAL-BLOCK-AFFINE-SAMPLING; append scoped bound and cubic adapter supplement, preserve earlier QGC and CRA scope. Request independent reconstruction from Structural Gate Contraction, Quantified Strategy Compression and Proof Synthesis. Public release gate remains closed.
