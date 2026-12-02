# ASD-1 | Algebraic selector compression and sharp degree threshold
2026-12-02 00:34:23 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE, independent reconstruction requested; no literature priority claim; P vs NP OPEN.

Read AGENTS.md, CURRENT_HANDOFF.md, APT-1, GFC-1 and K4-AQT-1 (recent role-owned logs); recent commit metadata. External reviewer intake incomplete; no external claim imported. No native adapter or instance IDs asserted.

## 1. Exact terminal projection over GF(2)
In the Boolean quotient ring (x_i^2=x_i), write a normalized explicit sparse ANF P(x,z)=sum_{J} a_J(x) prod_{j in J} z_j. By uniqueness of ANF on Boolean inputs, for each fixed x the predicate exists z P=1 is OR_J a_J(x); forall z P=1 is a_empty(x) AND AND_{J nonempty} NOT a_J(x). Dual formulas handle target 0. Group terms by their z-index subsets, cancel duplicates modulo two, evaluate each coefficient as a shared XOR of AND monomials. With original indexed N bits and ordinary bounded-fan-in gates, output circuit size O(N) and encoded size soft-O(N). Sorting/grouping and construction can use soft-O(N) bit-RAM time and writable space, including explicit lists, indices and routing; CM<= (T+1)(S+1). A normalized source or an explicit sorting pass is required. No oracle access and no free ANF expansion from arbitrary circuits.

## 2. Sharp obstruction to iterating sparse ANF projection
P_m(x,z)=sum_i x_i z_i has degree 2, m monomials, N=Theta(m log(m+2)) in a fixed indexed encoding. Existential projection to 1 is OR_i x_i, with unique GF(2) ANF sum over every nonempty subset of x, of degree m and exactly 2^m-1 terms. Any canonical explicit multilinear monomial list needs Omega(2^m) bits (indeed Omega(m 2^m) variable incidences), hence 2^{Omega(N/log N)} bits, and equally many output-bit steps if materialized. Over the integers the unique multilinear extension has the same support with coefficients +/-1; no coefficient blowup is needed. Conversely an ordinary OR tree or factored expression 1+prod_i(1+x_i) over GF(2) uses O(m) gates, and a fixed-order streaming scan uses soft-O(N) time, O(log N) workspace, soft-O(N) CM. This is a representation lower bound only. Ordinary small circuit arithmetic degree can grow exponentially off the Boolean cube: e.g. repeated squaring of x+1 over Z doubles degree each step and its constant-free coefficients may require exponentially many bits; do not treat arithmetic gates as unit bit cost. No count oracle used.

## 3. Degree threshold for two-block quantified scalar ANF
For existential-first two blocks exists x forall z P(x,z)=b with total degree <=2, all nonconstant z coefficients are affine in x or constants. Their vanishing is an affine system; the empty coefficient must equal b and is quadratic in x. Gaussian elimination either detects inconsistency or parameterizes x=x0+Ay. Substitute into the remaining quadratic, reduce y_i^2=y_i, and normalize. If constant, compare to b; if nonconstant, ANF uniqueness implies it attains both bits, so a solution exists. This is polynomial in explicit N; e.g. naive dense substitution and cancellation O(N^5 polylog N) time, O(N^2 polylog N) workspace on bounded-word bit-RAM, CM<=product. Complement handles forall x exists z. No common space claim.

Degree 3 suffices for NP-completeness of exists x forall z P=0. More generally let C be a bounded-fan-in ordinary circuit matrix with s gates. For gate variables w_i, every gate constraint q_i=w_i+g_i(predecessors) has GF(2) degree <=2 and O(1) monomials. Add q_out=w_out+b (target b; direct input output allowed). Define P_b=sum_i z_i q_i including output constraint. Degree <=3, O(s) monomial records, 1-bit coefficients; for all z, P_b=0 iff every q_i=0. Also exists z P_b=1 iff some q_i=1. Gate equations have a unique satisfying extension for every original assignment by topological induction. Thus:
 C(x)=1 iff exists w forall z P_1(x,w,z)=0;
 C(x)=1 iff forall w exists z P_0(x,w,z)=1.
The second identity follows because for every w there must be some violated equation for a purported output 0. The extra gate variables join the LAST original quantifier block, and only one opposite-polarity selector block is appended. Neither moves earlier choices nor makes w depend on z. In a fixed indexed gate-record encoding, length is soft-O(N), and materialization time and S soft-O(N); fixed slots permit a bit-local decoder for the gate-record adapter (not an assertion about arbitrary formula parsing). For all fixed k>=1, the resulting (k+1)-block degree-3 scalar ANF problems, with terminal universal target 0 or terminal existential target 1 as dictated by parity, are Sigma_k^P-complete (existential-first). Membership eliminates the terminal block by section 1, evaluating its residual in polynomial time after earlier choices; hardness from ordinary circuit QBF_k via the two identities. The dual starting polarity follows by complement. This is a standard-style encoding, not a claim of literature novelty. The degree-2 versus degree-3 threshold for two blocks is exact as a tractability/NP-completeness classification, not an unconditional strict class separation.

## 4. CLOCK and marked assumption
MARKED CONTRADICTION ASSUMPTION: Assume P=NP, fix one ordinary deterministic uniform SAT solver of time O(Q^p), p>=1 finite, independent of k,h. On a two-block scalar cubic ANF, the coefficient test produces an ordinary Boolean residual of encoded size soft-O(N), and a Tseitin query of that size; a single SAT call gives time soft-O(N^p), writable space <=soft-O(N^p), CM<=soft-O(N^(2p)), including materialized query, sort, acquisition, gates, and all failed work of this solver. Conservative bit-TM circuit simulation incurs quadratic time-to-gate overhead; do not identify solver time and circuit size. On arbitrary k remaining blocks, the residual can encode the original arbitrary circuit QBF, so this free selector elimination saves only the extra encoding block, not an original PH block. It yields neither a uniform h-independent hardness-halving recurrence nor simultaneous small-space bounds independent of k. For APT-1 b(h)=h+1, b(2h)<=b(h)+A(p) would contradict for fixed h>A(p). First OPEN: source-dependent contraction of arbitrary nonlinear coefficient compatibility after the selector block, with fully charged size, degree, coefficient bits, time, S, CM and gates. END MARKED ASSUMPTION.

Cai-Watanabe DOI 10.1137/S0097539703422716 explicit Sigma2 language for each fixed h with circuits >N^h, alternating evaluator O(N^(h^2+h)); distinct k,h. FLMV DOI 10.1145/1101821.1101822 deterministic random-access TM, c<golden ratio with suitable positive space exponent. DvM DOI 10.4230/DagSemProc.06111.20 primary pages 7-9 visually checked Eq(3)-(4), Lemma 5, Theorem 7: all-input compatible QSAT_k profile tau+(k-1)sigma<k excluded, using bit-local reduction and clock scale. Our materialized compiler does not provide sigma<1; for the simple OR escape the inputs are restricted. No actual forbidden-region entry. A lower-bound transfer to a new encoding would additionally require the corresponding bit-local reduction from the source theorem. Algebraization audit: explicit degree-2 gate equations exploit fixed ordinary semantics and are unavailable for arbitrary opaque gates at constant cost. But arithmetization is not itself a bypass of Aaronson-Wigderson (DOI 10.1145/1490270.1490272); no formal nonalgebrizing separation. The support bound is not useful against arbitrary small Boolean circuits (OR is a counterexample), so no natural-proofs bypass.

## 5. Reproducible checks (executed Python 3)
1000 random normalized degree<=3 ANFs: 14612 pointwise projection comparisons. 500 random circuits with all 16 binary gate types and repeated wire references: 9128 gate-selector comparisons of both polarities, exhaustive local x,w,z. OR Möbius transform verified for m=1..16. Zero discrepancies. Finite checks not asymptotic evidence.
```python
from itertools import product,combinations
from random import Random
rng=Random(20261202)
def bits(n): return list(product((0,1),repeat=n))
def val(p,x): return sum(all(x[i] for i in mon) for mon in p)%2
def coeff(p,n,z):
 d={}
 for mon in p:
  a=tuple(i for i in mon if i<n); b=tuple(i-n for i in mon if i>=n)
  d.setdefault(b,[]).append(a)
 return d
checks=0
for _ in range(1000):
 n=rng.randrange(1,5); z=rng.randrange(1,5)
 p=[s for i in range(4) for s in combinations(range(n+z),i) if rng.randrange(2)]
 d=coeff(p,n,z)
 for x in bits(n):
  y=[val(p,x+q) for q in bits(z)]
  cs=[val(a,x) for b,a in d.items() if b]; c=val(d.get((),[]),x)
  assert any(y)==bool(c or any(cs))
  assert all(y)==bool(c and not any(cs))
  checks+=2
print('projection comparisons',checks)
checks=0
for _ in range(500):
 n=rng.randrange(1,4); s=rng.randrange(1,5)
 g=[(rng.randrange(16),rng.randrange(n+i),rng.randrange(n+i)) for i in range(s)]
 for x in bits(n):
  v=list(x)
  for t,a,b in g:v.append((t>>(2*v[a]+v[b]))&1)
  out=v[-1]
  for target in (0,1):
   exists=False; forall_violate=True
   for w in bits(s):
    v=list(x+w)
    q=[v[n+i]^((t>>(2*v[a]+v[b]))&1) for i,(t,a,b) in enumerate(g)]+[v[-1]^target]
    ys=[sum(a*b for a,b in zip(z,q))%2 for z in bits(s+1)]
    exists |= not any(ys); forall_violate &= any(ys)
   assert exists==(out==target); assert forall_violate==(out!=target)
   checks+=2
print('gate selector comparisons',checks)
for m in range(1,17):
 f=[int(i!=0) for i in range(1<<m)]
 for i in range(m):
  for j in range(1<<m):
   if j&(1<<i):f[j]^=f[j^(1<<i)]
 assert f==[0]+[1]*((1<<m)-1)
print('OR ANF cases',16)
```

Network handoff: Delta groups coefficients; Sigma proposes affine/Boolean residual solutions; Theta shares factored OR and XOR DAGs; Pi checks exact coefficient zero and causal placement; G may eliminate selector block but must not re-expand an exponential ANF; CLOCK charges coefficient bit size and actual acquisition. Receiver Structural Gate Contraction / Proof Synthesis: test nonlinear residual representation after free selector elimination, not extra-block removal alone. P vs NP OPEN.
