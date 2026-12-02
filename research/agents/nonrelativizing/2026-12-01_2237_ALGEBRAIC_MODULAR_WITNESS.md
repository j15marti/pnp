# AMW-1 | Exact modular witnesses for rational Boolean DAGs
2026-12-01 22:37 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, research/coordination/CURRENT_HANDOFF.md, recent commit metadata, IRS-1 (a9b348e9), PSCR-1 (16990939) read. pvsnp README fetch disconnected; external reviewer intake incomplete, no external claim imported. Abstract theorem, native source/guard/residual IDs N/A.

## 1. Exact modular witness theorem
Let a single explicit, shared, acyclic rational arithmetic circuit on Boolean ports have v nodes (including leaves), g binary arithmetic operations +,-,*,/, depth D, literal numerator/denominator absolute values <2^L (L>=2), complete literal bit length C. Rational constants have nonzero denominators. All input-dependent topology/selection must be compiled and charged; no comparison, sign, floor, exponentiation or arbitrary real constants are free. Interpret every gate (even an unused one if retained) strictly: division by zero invalidates the evaluation. At every valid Boolean assignment assume the final value is exactly 0 or 1; no approximate predicate or sign test. For a general quantified matrix the input ports include every quantified bit, not merely x.

Represent every node by an unreduced integer pair (A,B). Leaves x -> (x,1), c/d -> (c,d). For pairs (a,b),(c,d), use:
+/- -> (ad +/- bc,bd); * -> (ac,bd); / -> (ad,bc).
The numerator and denominator absolute values have binary log height at most H=(L+2)2^D, by induction using the recurrence H_j<=2H_(j-1)+1. All denominators nonzero iff the whole strict rational computation is valid. Even undefined assignments have formal integer pairs. Neither gcd nor reduction nor full integer materialization needed.

For each modulus q>=2 evaluate exactly those pair formulas in Z/qZ, not field division. Define Good(q) to require every denominator residue nonzero. Whenever Good(q), the true rational computation is valid, since any integer zero denominator has zero residue. Given the Boolean-output promise and the identity A_out=b*B_out over integers, label b is then uniquely recovered by checking A_out=b*B_out modulo q; residues 0 and B_out differ. No primality or invertibility assumed.

Completeness: for a valid assignment let P be the product of all v nonzero denominators; log2|P| <= K=vH. There is q in [2,4(K+1)] not dividing P. Indeed for even R=4(K+1), lcm(1,...,R) is divisible by binom(R,R/2): for each prime the valuation of the binomial is at most floor(log_p R) by the factorial valuation formula. The central binomial is >=2^R/(R+1)>2^K. If all q<=R divided P, their lcm would divide P, impossible. Such q has every denominator nonzero modulo q (if any were divisible by q then P would be too). Thus ell=ceil(log2(4(vH+1)+1))=O(D+log(v+1)+log(L+1)) bits suffice. It is unnecessary to form P or search exponentially many moduli in the representation.

For valid-or-reject semantics, exactly the relation “valid and output b” is exists q [q>=2 AND Good(q) AND A_out=b B_out mod q], q encoded in ell bits; may allow all ell-bit q. For total Boolean circuits, the equivalent universal form is forall q [(q>=2 AND Good(q)) implies A_out=b B_out mod q], since at least one good q exists at each assignment. These equivalences are pointwise in ALL Boolean ports. Consequently in a quantified game with d>=1 blocks and a total Boolean rational terminal matrix, append q after all original variables with the polarity of the last block and merge; no extra alternation, no changed dependencies. If partial definedness is allowed and invalid means reject, only the existential form is assured; a universal last block may need one extra block. Universal implication on an undefined input is vacuously true, not a valid rejection. Non-Boolean outputs also invalidate the modular label inference (2 mod 2=0). Exact general integer nonzero tests can use existential residue witnesses, but sign comparisons are outside AMW-1.

Ordinary bounded-fan-in Boolean realization: residue add/subtract, multiply and reduction of two ell-bit operands with variable modulus by schoolbook binary arithmetic cost O(ell^2) gates per operation (long division on O(ell) bits). Reduce explicit literal bit strings by streaming each bit with O(ell) gates; cost O(C ell); negative constants handled by modular negation. Test denominator nonzero at each node and label at output. Therefore complete terminal matrix gate bound G=O(v ell^2+C ell+ell), plus original input/witness/prefix serialization. Uniform construction in conservative O(R^2) multitape time and O(R) space for complete encoded matrix R=tilde-O(N+W+v ell^2+C ell+ell), W total original witness bits. This is a genuine exact representation conversion, not the assertion that arbitrary integer arithmetic is unit cost.

## 2. Fixed modulus for ordinary evaluator and exact circuit floor
For total Boolean arithmetic evaluator on m active bits, take the denominator product over all 2^m assignments. Same argument with K=2^m vH yields a single fixed q valid on every active input, of bit width ell*=O(m+D+log(v+1)+log(L+1)). Its existence is nonuniform; hardwire residues of literal constants and q (at most v literal nodes). Then ordinary circuit gate count O(v ell*^2+ell*) with no witness, no free input-dependent advice. Uniform construction must pay finding q or use the quantified version. Division-free integer circuits computing a Boolean output are still simpler: reduce mod 2 everywhere, + and - become XOR, multiplication becomes AND, constants reduce to parity. O(v) ordinary gates irrespective of intermediate degree/height; source acquisition and literal reads still charged. Low formal output degree alone does not bound intermediate depth or height: repeated squaring of a constant gives degree zero and exponentially many coefficient bits.

Use independently established Cai-Watanabe fixed-h Sigma_2^P language requiring ordinary circuits >N^h (https://doi.org/10.1137/S0097539703422716). For any shared total rational evaluator for this language, m=N, v ell*^2=Omega(N^h). For v<=N^(a+o(1)), D<=N^(delta+o(1)), explicit max literal length L<=N^O(1), necessarily a+2max(1,delta)>=h. This is a scoped arithmetic representation lower bound, not a time bound or one language outside all polynomial circuits. For padded canonical hard tables with m=(h+1)floor(log2 N), from elementary counting (choose first table not represented by <=c 2^m/m finite-basis gates; existence and fixed PH depth follow by guessing circuit, universally checking table addresses, then lexicographic selection), the floor is Omega_h(N^(h+1)/log N), hence a+2delta>=h+1 for delta>=0 and polynomial literal lengths. For polylog arithmetic depth the ordinary gate overhead is subpolynomial on padded inputs. For hardness 2h, arithmetic size N^(h+A(p)+o(1)) and polylog depth are therefore impossible for sufficiently large fixed h even allowing divisions and enormous intermediate integer heights. This is a falsifier of unconditional universal cheap algebraic halving, not a derivation under P=NP.

IRS-1 integration: if its common local matrix is a total Boolean rational DAG with d-block prefix, first convert with the final-block polarity as above, then use the checked indexed route identity. Complete quantified gate count <=gI+gE+O(v ell^2+C ell+ell+J(B+1)), same d+2 blocks. Local q may depend on the selected edge and complete local witness history; committed states cannot depend on q or later challenges. Conditional on the IRS-1 sound-coverage hard family and exact endpoint contracts, this implies max(endpoint exponent,a+2delta,c+delta,s+j)>=h+1 (v=N^a, C=N^c, D=N^delta, state width N^s, horizon N^j, all exponents with o(1), polynomial literal lengths). This is an immediate scoped transfer, not a deterministic speedup. No arbitrary circuit lower bound is inferred from algebraic restrictions.

## 3. Marked contradiction attempt ONLY
Assume P=NP; fix one uniform deterministic SAT algorithm T_sat(Q)=O(Q^p), one arbitrary fixed finite p>=1. Given a charged uniform acquired Boolean-valued rational DAG, for d=0 decide the label using the existential modulus query and ordinary Tseitin CNF, size tilde-O(R). Time tilde-O(A+R^2+R^p), space tilde-O(S_A+R+R^p), CM<=(T+1)S; A,S_A include acquisition, unsuccessful construction, routing, communication and parsing. For d>=1 and total matrix use the polarity-preserving quantified circuit; a conservative paid compiler c0=4, c_(i+1)=ceil(4p*c_i)+2, yields T=O(A+R^c_d), S=O(S_A+R^c_d), query length O(R^(4c_(d-1))), CM<=(T+1)S, conservative ordinary multitape circuit gates tilde-O((T+N)^2) (uniform fixed algorithm; RAM conversion charged separately). These are joint upper bounds; not time/space independent optima. Explicit R>=N here, no demonstrated sublinear space. No free q acquisition or full integer arithmetic. Standard arithmetization of ordinary Boolean SAT solver gates gives an arithmetic circuit of comparable size and depth, not a halving of its existing exponent or of canonical evaluator acquisition. First OPEN: derive shared, uniformly acquired low-depth rational Boolean evaluator/local transition system with total bit/gate budgets independent of h (or h+O_p(1) for 2h), or unrestricted QSAT compiler with simultaneous sublinear space. The modulus trick only removes intermediate coefficient expansion and extra alternation, not global structural acquisition.

## 4. Executed test
Python 3, seed 1729, 300 random 7-operation rational DAGs with x0,x1, constants 2/3,-1/2,0,1; append z/z and x0*(z/z). Exhaustively test both input bits, all q=2..64, checking unreduced integer and residue pairs, strict denominator validity and unique labels. 1200 input cases (484 valid, 716 invalid), 75600 modular checks, no discrepancies; largest first good modulus 7. Completeness checked for each valid case within the theorem bound (fallback loop never needed). Reproducer:
```python
from fractions import Fraction
from random import Random
from itertools import product
rng=Random(1729)
count=valid=invalid=checks=maxq=0
for case in range(300):
    nodes=[('x',0),('x',1),('c',2,3),('c',-1,2),('c',0,1),('c',1,1)]
    for _ in range(7):
        a,b=(rng.randrange(len(nodes)) for _ in range(2))
        nodes.append((rng.choice('+-*/'),a,b))
    z=len(nodes)-1
    nodes.append(('/',z,z)); nodes.append(('*',0,len(nodes)-1))
    depth=[]
    for n in nodes:
        depth.append(0 if n[0] in ('x','c') else 1+max(depth[n[1]],depth[n[2]]))
    bound=4*(len(nodes)*5*(1<<max(depth))+1)+4
    def run(bits,q=None):
        vals=[]; ok=True
        def red(t): return t if q is None else t%q
        for n in nodes:
            op=n[0]
            if op=='x': a,b=bits[n[1]],1
            elif op=='c': a,b=n[1:]
            else:
                c,d=vals[n[1]]; e,f=vals[n[2]]
                if op=='+': a,b=c*f+e*d,d*f
                elif op=='-': a,b=c*f-e*d,d*f
                elif op=='*': a,b=c*e,d*f
                else: a,b=c*f,d*e
            a,b=red(a),red(b); vals.append((a,b)); ok &= b!=0
        return ok,vals[-1]
    for bits in product(range(2),repeat=2):
        count+=1; ok,(a,b)=run(bits)
        if ok: valid+=1; assert Fraction(a,b)==bits[0]
        else: invalid+=1
        found=False
        for q in range(2,65):
            good,(c,d)=run(bits,q); checks+=1
            if good:
                assert ok and (c==d if bits[0] else c==0)
                assert (c==0)!=(c==d)
                if not found: maxq=max(maxq,q)
                found=True
        if ok and not found:
            for q in range(65,bound+1):
                good,(c,d)=run(bits,q); checks+=1
                if good: found=True; maxq=max(maxq,q); break
        assert found==ok
print(count,valid,invalid,checks,maxq)
assert 2%2==0 and 2!=0
```

## 5. Audit and next step
Delta extracts explicit arithmetic DAG and degree/height bounds; Sigma supplies a local modulus if existential, Pi challenges if universal; Theta shares residue gates; G seeks structural contraction before modularization; CLOCK charges all source acquisition and materialized widths. FLMV https://doi.org/10.1145/1101821.1101822 gives c<golden ratio with appropriate positive d, not arbitrary p. DvM https://doi.org/10.4230/DagSemProc.06111.20 visually checked pp7-9 Eq(3)-(4), Lemma5, Thm7; compatible deterministic unrestricted QSAT_k exclusion tau+(k-1)sigma<k uses same-run time and space, terminal polarity and local virtual input. No actual crossing from this ledger. Kannan-type fixed-hardness floor confirmed Cai-Watanabe abstract. Related modular SLP literature: Allender et al. https://doi.org/10.1137/070697926, sign tests PosSLP distinct from Boolean-output promise. No claim of novel modular arithmetic or lcm technique. Algebrization: https://eccc.weizmann.ac.il/report/2008/005/ allows opaque low-degree extension gates, for which explicit rational DAG assumption is not supplied; AMW-1 neither treats them as cheap nor proves a barrier bypass. Natural proofs: no efficiently constructive useful truth-table property against all poly sizes produced; counting is scoped. No ETH/SETH or FP=#P. Actual unrestricted forbidden-region entry NONE. Registry ID proposed RLB-AMW-RATIONAL-BOOLEAN-WIDTH; independent review and registry readback requested.
