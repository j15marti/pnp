# SGF-1: Nonlinear-gate frontier contraction and exact pointwise obstruction
2026-12-01 19:02 Pacific | Structural Gate Contraction | PROVED WITH SCOPE / COMPUTATIONAL | Independent review requested | P vs NP OPEN.

## Intake and scope
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), pvsnp manuscript first 90 lines (c043828600f3f38c5b159c020195c954c6b359da), recent main commits, ASPQ-1 (blob 9b1bfbea333bfa17f99d2cb0f860de1d7ed2cd84), BLC-1/2 (1ee19a48838cf6728d222f9eb7ccfbb6adcd5e2a), CRA-1 (commit 890b86293fb811c0bf70b4bdfe56bbc799c24cb7). ASPQ supplies suffix-period deletion assuming an affine matrix; here we acquire that matrix directly from ordinary gates, derive a formula-only polylog-space implementation, and exhibit exact tightness and oracle failures. CRA supplies general sparse completion; below the characteristic-two oracle OR obstruction is a direct linear-kernel special case. No native adapter, external reviewer result, or full-QSAT upper bound imported. External/Drive intake incomplete. Standard multiplicative-complexity/affine-normal-form literature: Calik, Turan and Peralta (2020), https://doi.org/10.1007/s12095-018-0297-2. No novelty priority claimed for the affine normal form itself.

## 1. SGF-1 (unconditional): gate-level nonlinear frontier
Let C(z,x) be a one-output explicit topologically ordered fan-in-two Boolean DAG, over XOR, NOT, AND, constants, with n free bits z and m quantified bits x in their given prefix order. Let t be the number of AND gates and s the total number of gates. Ordinary OR may be counted as a nonlinear gate of its own type rather than duplicating formula subtrees; the argument applies to any fixed bounded-fan-in basis, with D equal to total nonlinear-gate fan-in plus one output row. Use AND for the following exact D=2t+1 bound.

Assign a fresh symbol w_j to each AND output in topological order. Recursively keep an affine GF(2) expression at every wire in the original inputs, a constant and previously assigned symbols. XOR adds expressions; NOT adds one. At AND j record the two operand expressions as rows, then replace its output expression by w_j. Record the final output as the last row. This gives D=2t+1 rows of the form
  A_i x + B_i z + c_i + sum_j U_ij w_j.
For operand rows at AND j only w_l for l<j occur. The compact terminal circuit H on D bits y=A x+B z+c computes the w_j sequentially: w_j=(y_{2j-1}+sum_{l<j}U_{2j-1,l}w_l)(y_{2j}+sum_{l<j}U_{2j,l}w_l), all in GF(2); output y_D+sum U_Dl w_l. It uses O((t+1)^2) fan-in-two gates. Induction on the original DAG proves C(z,x)=H(Ax+Bz+c) on all Boolean inputs. This factors *any* ordinary circuit, but D can be linear in source gate count.

Let r=rank(A)<=min(m,2t+1). For each quantified direction a, E_a H(y)=H(y) OR H(y+a), U_a H(y)=H(y) AND H(y+a). Since 2a=0, both create a translation period a and preserve previous periods. Thus reverse greedy independent column selection retains exactly r original variables; set all other quantified variables to zero and delete their quantifiers. Proof: at a deleted column its direction lies in span of later retained columns, hence is a period of the already quantified suffix. This preserves every free input and original order/polarity, not necessarily every strategy transcript. No alternation reordering or arbitrary predicate simplification claimed. Basis acquisition is independent of z for fixed source.

## 2. Exact tightness and limitation (unconditional)
F_t(x)=x_{2t+1} XOR sum_{j=1}^t x_{2j-1}x_{2j} on 2t+1 bits has t AND gates. For any nonzero shift a, F_t(x+a)+F_t(x) equals a_{2t+1}+sum_j (a_{2j-1}x_{2j}+a_{2j}x_{2j-1}+a_{2j-1}a_{2j}). If any paired component is nonzero this is a nonconstant affine function of x; otherwise a_{2t+1}=1. Hence no nonzero translation period exists. Any exact factorization F_t=H(Ax+c) has kernel(A) contained in the period space, so rank(A)=2t+1. SGF applied to any pointwise equivalent AND/XOR/NOT circuit then requires at least t AND gates. This is an exact multiplicative-complexity statement, not an unrestricted decision lower bound. The explicit family has source encoding N=Theta((t+1)log(t+2)) in indexed binary gate/prefix encoding. Thus even a simple explicit family cannot universally be transformed pointwise to logarithmically many AND gates or affine directions. Quantified truth may nevertheless be trivial (e.g. existentially quantify all variables), and a semantic transformation need not preserve the original pointwise matrix. First restricted obstruction ID proposed: RLB-SGF-NONLINEAR-FRONTIER-1.

## 3. Charged algorithms (unconditional)
Original N counts all binary gate, index, variable, constant and prefix data; topologically ordered source, read-only input, bounded logarithmic word random access with polylog bit overhead. For a general DAG, acquire a column of A at a time by propagating a single coefficient bit through each wire, assigning coefficient zero at AND outputs and recording the two input coefficients. Reverse Gaussian elimination uses a D-bit echelon vector per retained column; retain original selected columns as well. A fixed rank cutoff R, e.g. O(log N), can decline on exceeding it; all failed tests charged. For closed games a safe direct DFS evaluates the original DAG at each retained assignment. Joint bounds on admitted rank r:
  T=soft-O(N(m+1)+mD(r+1)+N 2^r),
  S=soft-O(N+D(r+1)+r log N),
  CM <= (T+1)S.
The compiler reads the original source and pays every address, pivot, replay, branch and terminal evaluation. Peak space is not subpolynomial in general. For a capped decline use R in the acquisition terms and no DFS.

Stronger formula variant: native prefix-encoded formula tree over XOR/NOT/AND/constants with explicit indexed variable names/prefix, t<=c log_2 N for fixed c. No DAG-to-tree unfolding, no free normalization. The D operand/output affine regions can be enumerated by scanning the source and locating immediate operand roots via the standard prefix subtree debt counter (start debt 1, for each token add arity minus one until zero). A region scan treats nested AND subtrees as single symbols, skipping their bodies using the same counter. Constants/NOT give affine offsets; XOR collects parity. There are at most D regions and t AND IDs. Store all region root IDs and AND IDs (O((t+1)log N) bits). One scan of each region per queried input variable yields its D-bit column; separate scans compute the constant row vector and U. The cost is soft-O(ND(m+t+1)), which is soft-O(N^2) since D,t=O(log N) and m<=N. Validate fixed-width syntax and prefix names with scans (at most soft-O(N^2), logarithmic scratch); a malformed input or out-of-scope source declines. Use reverse basis selection as above, keep original columns and retained indices; O(D^2+(t+1)log N) bits, including counters. Evaluate each leaf of reduced closed game by forming y=c+sum retained columns, then H in reverse AND preorder (children before parents). Each leaf costs polylog(N), and DFS needs O(r) flags. Joint bounds:
  T=soft-O(N^2+2^r), S=O(log^2 N), CM<= (T+1)S.
For r<=gamma log_2 N, time exponent max(2,gamma), space o(1), CM same time exponent up to o(1). A generic ordinary Boolean circuit implementation of this bit machine for each encoded N can use O(T*(N+S+polylog(T+N))) gates by explicit input/workspace multiplexers and bit updates, under a fixed polynomial clock; this is not an independent smaller time/space algorithm. No claim of small workspace for arbitrary XOR DAG coefficient evaluation. Neither compiler uses SAT or assumes cheap discovery. Multiple kernel trials must add their full elapsed costs and account for retained memory; no free parallelism.

## 4. Kannan squeeze and first OPEN arrow
For a fixed source circuit/prefix per free input length n, the factorization and retained columns can be hardwired in a nonuniform circuit (NOT free uniform acquisition). Compute Bz+c once in O(n(t+1)) gates, add hardwired offsets for each of 2^r leaves, evaluate H per leaf and OR/AND-reduce. Thus
  C(L|n) <= O(n(t+1)+2^r(t+1)^2).
Kannan (1982), https://hdl.handle.net/1721.1/149016: for each fixed h there is L_h in Sigma_2^P intersect Pi_2^P not in SIZE(O(n^h)); NOT one L outside P/poly. For a fixed representation family with t<=n^(theta_h+o(1)), r<=gamma_h log_2 n, the required inequality is max(1+theta_h,gamma_h+2theta_h)>=h. In particular for h>1 and every fixed epsilon in (0,h), the hard family cannot eventually have t<=(h-epsilon)log_2(n)/2 in any such quantified representation, regardless of m and s; otherwise r<=2t+1 implies circuit upper exponent max(1,h-epsilon)<h. Source is fixed per length; input-dependent representation requires paying selection and decoding on each input, and original language arity n differs from encoded formula N. No inference that all SAT computations have this nonlinear complexity.

MARKED P=NP ARGUMENT ONLY: assume an arbitrary fixed uniform SAT exponent p on explicit bit encodings. If G/CLOCK derives from this assumption an all-input, source-normalized quantified representation/evaluation of L_h with theta_h=o(h), gamma_h=o(h), including all input-dependent compilation and discovery gates with sublinear exponent, Kannan contradicts it for large fixed h. Similarly b(2h)<=b(h)+A(p) on the same charged evaluator family would imply b(2^j)=O_p(j) contrary to b(2^j)>=2^j. Neither implication follows from the existence of the fixed solver; a standard Boolean tableau can have polynomially many nonlinear gates, and the pointwise tight family rules out universal pointwise logarithmic nonlinear compression even without assumptions. The missing bridge is quantifier-aware semantic compression of the actual solver, not ordinary gate conversion.

## 5. FLMV/higher-QSAT and barrier audit
FLMV (2005) https://doi.org/10.1145/1101821.1101822 excludes SAT in simultaneous deterministic random-access time N^c and space N^d for c<phi and a theorem-dependent positive d. Diehl/van Melkebeek (2006) https://doi.org/10.1137/050642228 excludes full QSAT_k for fixed k>1,c<k and a positive d(k,c) in its randomized random-access model, including deterministic machines. Our formula profile for gamma=4,k=8 gives c=4+o(1)<8 and polylog space, but ONLY on native low-nonlinearity formulas; no unrestricted source adapter, no actual forbidden-region entry. The N^2 acquisition exponent does not meet FLMV's c<phi threshold. A paid adapter with length expansion and its own simultaneous costs must be included before invoking any full-QSAT lower bound. k counts quantifier blocks, not h. No independent resource minima.

Oracle failure: one arbitrary m-input oracle gate can implement indicator{x=0}, which has no nonzero period, so rank m is necessary despite one gate. Charging all incoming wires restores a row bound by total nonlinear fan-in plus one, not by gate count; the rank deletion identity itself then relativizes. Direct evaluation of exists x O(x) from Boolean oracle calls alone needs 2^m calls on the all-zero oracle (flip one unqueried address). Original gate-description N=Theta(m log m) with explicit wires; no free hidden oracle table and no ordinary SAT lower bound. Relative SAT queries would invalidate this point-query argument.

Limited algebraic strengthening (cf. CRA-1): for queries to multilinear extensions over finite fields of characteristic two, a returned field element of extension degree e supplies e binary linear equations in the 2^m truth-table bits. Fix adaptive all-zero transcript and choices. If total sum e<2^m, the resulting linear map has a nonzero Boolean kernel vector; that table gives exactly the same transcript and flips exists x O(x). Thus exact black-box OR requires at least 2^m response bits in this characteristic-two model. Does not cover arbitrary characteristic, richer oracles or asymmetric oracle access in Aaronson-Wigderson; no full algebrization bypass. Natural-proofs barrier (Razborov-Rudich, https://eccc.weizmann.ac.il/report/1994/010/) invokes suitable pseudorandomness; no such hardness imported under P=NP. The rank measure is a limited representation invariant, not a useful property excluding general polynomial-size circuits. Algebrization reference: https://eccc.weizmann.ac.il/report/2008/005/.

## 6. Executed reproducible finite checks
1800 random ordinary DAGs, 88200 exact point comparisons between source and factored normal form, 21000 quantified game comparisons with arbitrary polarity and all free assignments, 2724 nonperiod checks for F_t (t=0..5), zero failures. Fixed seed 20261201; analytical proof is independent of these finite tests. Formula complexity proof is analytical, not a benchmark or measured physical trace.

~~~python
from random import Random

def compile_rows(m,f,gates):
    n=m+f
    values=[1<<i for i in range(n)]
    rows=[]
    for op,a,b in gates:
        if op=='0': v=0
        elif op=='1': v=1<<n
        elif op=='X': v=values[a]^values[b]
        elif op=='N': v=values[a]^(1<<n)
        elif op=='A':
            rows.extend((values[a],values[b]))
            v=1<<(n+1+len(rows)//2-1)
        values.append(v)
    return rows+[values[-1]]

def rank_columns(rows,m):
    cols=[sum(((a>>i)&1)<<j for j,a in enumerate(rows)) for i in range(m)]
    basis={}; keep=[]
    for i in range(m-1,-1,-1):
        v=cols[i]
        while v and v.bit_length() in basis: v^=basis[v.bit_length()]
        if v: basis[v.bit_length()]=v;keep.append(i)
    return sorted(keep)

def evaluate(m,f,gates,x):
    v=[(x>>i)&1 for i in range(m+f)]
    for op,a,b in gates:
        v.append(0 if op=='0' else 1 if op=='1' else v[a]^v[b] if op=='X' else 1^v[a] if op=='N' else v[a]&v[b])
    return v[-1]

def eval_rows(m,f,rows,x):
    n=m+f; z=x|(1<<n)
    for j in range((len(rows)-1)//2):
        a,b=rows[2*j:2*j+2]
        z|=(((a&z).bit_count()&1)*((b&z).bit_count()&1))<<(n+1+j)
    return (rows[-1]&z).bit_count()&1

def game(fn,pol,keep,x):
    if not keep:return fn(x)
    i=keep[0]; a=game(fn,pol,keep[1:],x);b=game(fn,pol,keep[1:],x|(1<<i))
    return (a|b) if pol[i] else (a&b)

rng=Random(20261201); circuits=0; point_checks=0; game_checks=0; tight_checks=0
for m in range(1,7):
  for f in range(3):
    for j in range(100):
      g=[]
      for _ in range(rng.randint(1,20)):
        s=m+f+len(g);op=rng.choice(['X','X','N','A','0','1'])
        g.append((op,rng.randrange(s),rng.randrange(s)))
      rows=compile_rows(m,f,g);keep=rank_columns(rows,m);circuits+=1
      assert len(keep)<=min(m,len(rows))
      for x in range(1<<(m+f)):
        assert evaluate(m,f,g,x)==eval_rows(m,f,rows,x);point_checks+=1
      for _ in range(5):
        pol=[rng.randrange(2) for _ in range(m)]
        for z in range(1<<f):
          fn=lambda x:evaluate(m,f,g,x)
          assert game(fn,pol,list(range(m)),z<<m)==game(fn,pol,keep,z<<m);game_checks+=1
for t in range(6):
    m=2*t+1
    def ft(x):
        return ((x>>(2*t))&1) ^ (sum(((x>>(2*j))&1)*((x>>(2*j+1))&1) for j in range(t))&1)
    for a in range(1,1<<m):
        assert any(ft(x)!=ft(x^a) for x in range(1<<m));tight_checks+=1
print(dict(circuits=circuits,point_checks=point_checks,game_checks=game_checks,tight_nonperiod_checks=tight_checks))
~~~

## 7. CLOCK integration / review
Delta: parse and cap admission; Sigma/Pi: retain original existential/universal polarity; Theta: exact GF(2) frontier extraction and reverse rank basis; G: compact nonlinear evaluation; CLOCK: all scans, matrix data, failed admissions, branch enumeration and decoding charged. Route decline must be an explicit nonanswer. Independent review requested for formula acquisition and original-source costs. Proposed registry ID RLB-SGF-NONLINEAR-FRONTIER-1. No ordinary forbidden-region entry, P vs NP OPEN.
