# DSC-WAP-1/2/3: Fixed-point weighted affine extension and prefix-certificate firewall
2026-12-05 UTC. P vs NP OPEN. Scoped elementary derivations, no bibliographic priority claim. Parent DSC-CRF (75d1637d0a1f03bc21e5e87cfea53c9e1dc2cb2a); reviewed both project READMEs, full CRF and EOD report (e7e31a02738ccdbd088544874a0acbe4b25b2b1e), recent synthesis comments including EOD, AFEC-BQW, DFC, code search DSC-LOCAL/weighted affine, project chats. Dot search unavailable; exact independent DSC-LOCAL definition not recovered. Model explicitly defined.

## DSC-WAP-1 (proved): #SAT from one rational diagonal evaluation of a guaranteed consistent 3-XOR system
Input F is an explicit 3-CNF on n>=1 variables with m>=1 clauses, padded to exactly three literal positions by repetition (handle empty clause separately). Let r=n+1. Build an affine system A_F over GF(2) with free input bits x, a complementary bit for each input, and, for each clause with literal-truth triple u=(u1,u2,u3), seven output bits for the nonempty subset parities XOR_{j in S}u_j, each repeated r times including the original. For the three-way parity use one intermediate two-way parity t and its complement, then output t XOR u3. Other parity definitions have at most 3 variables including the output; copies/complements are binary affine constraints. Negated literals are absorbed into constant right-hand sides. Every x extends uniquely, even repeated/complementary literal positions; duplicate coefficient indices cancel mod 2. W=2n+2m+7mr variables, O(W) equations of width <=3, exactly 2^n satisfying words regardless of F. Pairing each input and each intermediate with its complement contributes constant n+m to Hamming weight.
For u=0 every parity is 0; for u!=0 exactly four of seven parities are 1, since a nonzero linear functional on GF(2)^3 has four ones. If s(x) is number of satisfied original clauses, unique extension y(x) has wt(y)=n+m+4r s(x).
Define U_A(z)=sum_{y:A(y)} prod_i z_i^{y_i}(1-z_i)^{1-y_i}, the unique multiaffine extension of the Boolean consistency predicate over Q. At z_i=2/3 for all i, P=3^W U_A(2/3,...,2/3)=sum_x 2^{n+m+4r s(x)}. With B=2^{n+m+4rm}, all terms for s<m sum to <=2^n B/2^{4r}<B, hence floor(P/B)=#SAT(F). This is a polynomial-time metric reduction; exact rational evaluation is #P-hard, and scaled integer P is in #P (guess y, then guess one auxiliary bit per coordinate forced to zero if y_i=0). Numerator <=3^W, denominator divides 3^W; exact bit lengths O(W). Even a single fixed diagonal point and consistent bounded-width affine input suffice. Over ring Z/(3^W+1) the same evaluation is exact after multiplying by 3^W and taking canonical residue (3 invertible, modulus exceeds P). Ring need not be a field. Alternatively polynomially many small prime fields p_i!=3 with product >3^W, evaluate at 2/3 in each and reconstruct P by CRT; no free extension generation. This is not a lower bound for fixed single finite-field evaluation, not an exponent-preserving SAT reduction, and not a claim that P=NP excludes FP=#P.
Construction uses indexed fixed slots, original input read-only: O(W log W) encoded size, soft-O(N+W) time and O(log(N+W)) scratch for streamed generation (store O(W log W) if retained), explicit counters and addresses, repeated reads charged. P integer decode is polynomial bit arithmetic; no enormous integers stored as unit words. Ordinary GE evaluates root consistency and uniform unweighted count 2^n directly; no contradiction. More generally unweighted prefix counts of affine systems follow from rank and consistency after fixing prefix, in polynomial time.

## DSC-WAP-2 (proved conditional equivalence): local weighted prefix strategy coverage
For any explicit affine A on W bits, define V(a)=sum_{b:A(ab)}2^{wt(b)}, for all prefixes a of length i<=W. Unique recurrence V(a)=V(a0)+2V(a1) for i<W, V(a)=[A(a)] at i=W. Output b=ceil(log2(3^W+1)) bits suffices. Encode address (i,padded prefix); padding canonicalized, or ignore noncanonical inputs. Check integer sums with b+2 bits, no overflow. A candidate ordinary Boolean circuit C of encoded size D must satisfy the base and recurrence at every canonical address; bottom-up induction gives uniqueness. For supplied C build explicit SAT bad-address miter with 3 copies of C, source equation checks, prefix child address arithmetic, widened addition and comparisons. Encoded length Z1=soft-O(L+D+W), where L is complete affine source length. Admission of C is coNP; bounded existence with unary cap D is Sigma2 (exists C forall address), not a free local compatibility operation. Sound if admitted even without coverage.
Assume ordinary P=NP; fix arbitrary actual deterministic SAT solver time exponent p>=1 and same-run space exponent u, with ordinary gate/bit syntax. Inner invalidity query uses that solver at Z1. Outer existential candidate/prefix-admission is one fixed NP computation after this substitution; compile its verifier, including the inner solver computation, into SAT using a standard polynomial simulation. Let Z2=(L+D+W)^{O(p+1)} in a standard polynomial simulation (or simply poly_p(L+D+W) if machine conversions use larger degrees), chosen to bound actual outer SAT bit length AND construction time/space. No uniform exponent across unbounded PH levels claimed. At most D+1 prefix-admission calls retrieve one circuit padded to a fixed cap; each costs O(Z2+Z2^p), with outer materialization and actual solver scratch. Thus T=soft-O((D+1)(Z2+Z2^p)+L+D+W), S=O(L+D+W+Z2+Z2^u) up to indexing logs, CM<=TS for one realization. Output D encoded bits or b-bit root; read-only indexed input, logarithmic address words, all RAM accesses, circuit evaluation, failed cap and recomputation included. No subcritical exponent follows.
If a fixed exponent a guarantees polynomial D<=L^a for every A_F (including trivially satisfiable sources), bounded acquisition recovers root P in polynomial time, giving #SAT in FP hence FP=#P in the usual shorthand #P subset FP. Conversely if #P subset FP, weighted prefix function is #P (guess suffix and optional bits as above), thus one uniform polynomial time algorithm can be compiled to polynomial-size ordinary Boolean circuits for each fixed A, with input prefix and output b bits. Consequently under P=NP universal polynomial weighted prefix-bank coverage on even the A_F family is equivalent to #P subset FP. This equivalence concerns a specific exact aggregate representation and acquisition, not arbitrary SAT or strategy circuits. It is open whether ordinary P=NP implies #P subset FP. The unconditional counting hardness is not an unconditional superpolynomial lower bound.

## DSC-WAP-3 (controls and constructive scope)
Uniform unweighted affine counts: elementary GE, after substituting fixed prefix, produces 0 if inconsistent and 2^(remaining vars-rank) otherwise; conservative O(W^3+L) bit operations, O(W^2+L) retained storage (for O(W) equations), CM<=TS. No hard weighted evaluations required for ordinary affine/2SAT decision. More generally supplied deterministic decomposable NNF permits direct multiaffine lift: literal x->z, negated x->1-z, AND multiplication of disjoint supports, deterministic OR sum; absent variables contribute 1. Induction proves equality at every Boolean point and multilinearity, hence unique lift. This is known weighted model counting, not a new universal compiler; expander CNF DNNF exponential lower bounds prevent general small representations even with arbitrary preprocessing. No lower bound on signed arithmetic circuits inferred.
Gatewise arithmetic without decomposability is invalid: x OR x -> 2z-z^2, not z; at 2/3 they differ. Prior DSC-CRF algebraic escape requires supplied global defect extension, not this naive lift. For the hard affine family root satisfiability and exact uniform count are trivial, so weighted precision is a strictly different obligation in complexity classification.
Relativization: A=TQBF gives P^A=NP^A=PSPACE. Polynomial output #P^A functions can be evaluated in FP^A by enumerating guesses, PSPACE subqueries and a polynomial-bit counter (each output bit a PSPACE decision); equality world consistent with all results. Fixed finite-field multilinear oracle extension computable in PSPACE by enumerating Boolean addresses and accumulating. Supplied source-specific extension at the rational/CRT points bypasses weighted counting but is charged unless independently generated. This is not a formal asymmetric Aaronson-Wigderson barrier theorem. No nonrelativizing/nonalgebrizing lemma, no ETH/SETH.
FLMV sufficient frontier d<((c+2)/c^2-c)/2 has margin 1/90 at (1.2,.5), subject to model-compatible local reduction. No new unrestricted exponent or actual forbidden entry. Desired recurrence t'=max(1.1,.6+t/2), s'=max(.5,s/2) remains open. The stronger exact weighted invariant cannot be presumed from PH collapse.
Proved: consistent width-3 affine fixed-diagonal weighted-count hardness and local recurrence uniqueness; uniform affine count and supplied d-DNNF escape. Conditional: universal polynomial exact weighted prefix coverage iff #P subset FP under arbitrary fixed SAT p. Refuted: affine local tractability/uniform count alone guarantees an elementary universally correct gatewise lift; naive overlapping OR lift. Open: cheap decision-only soundness certificates without weighted counting, or actual compiler. No proof of P vs NP.

Executed finite Python checker: 700 formulas, 25,400 free assignments, 6,280,824 equation checks, 197,293 prefix checks, 700 ring checks, zero assertion failures. Tests unique forward extension equations, weights, root decoding, recurrence on nonzero prefixes (zero branches absent), modular reconstruction; not asymptotic verification or physical benchmark. Checker source below.
References: Dyer-Goldberg-Jerrum weighted Boolean #CSP DOI 10.1137/070690201; Vyalyi binary weight enumerator https://arxiv.org/abs/cs/0304044; Darwiche d-DNNF https://arxiv.org/abs/cs/0003044; Bova et al. DNNF lower bounds https://arxiv.org/abs/1411.1995; FLMV DOI 10.1145/1101821.1101822 and https://archive.dimacs.rutgers.edu/TechnicalReports/abstracts/2000/2000-06.html; Baker-Gill-Solovay DOI 10.1137/0204037; Aaronson-Wigderson DOI 10.1145/1490270.1490272. Public crillab/d4 and berkeley-abc/abc repository pages inspected; no performance claims. No complete external branch review or formal DSC-LOCAL specification. Independent review requested. Claim ID RLB-DSC-WAP-WEIGHTED-PREFIX. No research settings changed.

```python
from itertools import product
from collections import defaultdict
from random import Random
from fractions import Fraction

def build(n, clauses, r):
    eq=[]; ops=[]
    def new(indices, rhs=0):
        j=n+len(ops); ops.append((tuple(indices),rhs)); eq.append((tuple(indices)+(j,),rhs)); return j
    for i in range(n): new((i,),1)
    for clause in clauses:
        for mask in range(1,8):
            sel=[clause[j] for j in range(3) if mask>>j&1]
            idx=tuple(i for i,_ in sel); sign=sum(s for _,s in sel)%2
            if len(idx)==3:
                t=new(idx[:2],sum(s for _,s in sel[:2])%2)
                new((t,),1)
                y=new((t,idx[2]),sel[2][1])
            else: y=new(idx,sign)
            for _ in range(r-1): new((y,))
    def word(x):
        a=list(x)
        for ids,b in ops: a.append((sum(a[i] for i in ids)+b)%2)
        assert all(sum(a[i] for i in ids)%2==b for ids,b in eq)
        return tuple(a)
    return n+len(ops),eq,word

def run():
    rng=Random(519); cases=words=checks=prefixes=crt=0
    for n in range(1,8):
        for _ in range(100):
            m=rng.randrange(1,9); r=n+1
            clauses=[tuple((rng.randrange(n),rng.randrange(2)) for _ in range(3)) for _ in range(m)]
            W,eq,word=build(n,clauses,r); P=cnt=0; tab=defaultdict(int)
            assert W==2*n+2*m+7*m*r
            for x in product((0,1),repeat=n):
                s=sum(any(x[i]^b for i,b in cl) for cl in clauses)
                a=word(x); wt=sum(a)
                assert wt==n+m+4*r*s
                cnt+=s==m; P+=2**wt; words+=1; checks+=len(eq)
                if _<3:
                    for k in range(W+1): tab[a[:k]]+=2**sum(a[k:])
            assert P//2**(n+m+4*r*m)==cnt
            den=3**W; M=den+1; val=Fraction(P,den)
            assert val.numerator*pow(val.denominator,-1,M)%M*den%M==P
            crt+=1
            if _<3:
                assert tab[()]==P
                for a,v in list(tab.items()):
                    if len(a)<W: assert v==tab.get(a+(0,),0)+2*tab.get(a+(1,),0)
                    else: assert v==1
                    prefixes+=1
            cases+=1
    print(dict(cases=cases,words=words,equation_checks=checks,prefix_checks=prefixes,ring_checks=crt))
if __name__=='__main__':run()
```
