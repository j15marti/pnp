# AMC-1/2 | Affine-observation MOD3 checkpoint obstruction
2026-12-04 Pacific / 2026-12-05 UTC. Strategy DAG Compression. P vs NP OPEN.
Status: proved scoped representation lower bounds and contrasting algebraic escape. Parents: RQP-1/2 https://github.com/j15marti/pnp/blob/42ed4fe9b2eed7b3aa7a3f415e2a08b44b3a82c2/research/agents/nonrelativizing/2026-12-04_2320Z_STRATEGY_DAG_ROBUST_QUANTIFIED_PREFIX.md ; related DLO-1 (AGENTS handoff, dense linear transcript analysis), RCW-1 https://github.com/j15marti/pnp/commit/c85a8582f05308add571970f84242aa25c1a2b35 (reconstructed scope: cardinality does not lower-bound shared DAG size). LRA-1/2 is finite-domain admission, not coverage. No changes to roles, schedules, release or registry.
## Model and AMC-1
Input x in {0,1}^N, prefix state P_x(t)=sum_{i<=t}x_i mod 3. Ordinary streaming T=soft-O(N), S=O(log N), CM=soft-O(N). One fixed decoder accepts input-dependent descriptor d of <=B bits and index t, reads x only via <=q adaptive binary affine observations <a,x> XOR b over F2. Masks can depend on d,t,previous answers; arbitrary local computation and preprocessing allowed in lower-bound model. No other access to x. Require at least 75% correct predicted *block residues* at the following designated block partition, not merely 75% of individual checkpoints. Decode each endpoint residue and subtract mod 3 (map illegal output to 0).
If N>=128(B+1)(q+1), take m=8(B+1), ell=floor(N/m)>=16(q+1), first m disjoint blocks of ell bits; ignore leftover. Then some x has no descriptor achieving 75% block accuracy. Hence universal coverage implies (B+1)(q+1)>N/128, even with arbitrary dense affine observations at zero mask-formation cost.
Proof: omega=exp(2*pi*i/3), f=omega^(sum_{j in J} a_j Z_j) for any nonempty J and a_j in {1,2}, Z_j=true block residue. Normalize Walsh transform by uniform expectation. Factorization across bits gives max Fourier coefficient <=(sqrt(3)/2)^(ell |J|), since |(1+omega^a)/2|=1/2 and |(1-omega^a)/2|=sqrt(3)/2. Let g=omega^(-sum_{j in J}a_j Zhat_j) from predictions at 2 endpoints/block. For fixed d, concatenation uses <=2q|J| adaptive affine queries. Each nonempty transcript leaf is an affine coset of codimension k; indicator Fourier coefficients have magnitude 2^-k on exactly 2^k masks, giving Fourier l1=1. Thus ||hat g||_1<=2^(2q|J|), and |E[fg]|<=a^|J| for a=2^(2q)(sqrt(3)/2)^ell<=1/8. No independence of predictions needed. Write K=#correct blocks. With W_j=omega^(Z_j-Zhat_j), 2^K=prod_j(4/3+(W_j+conj W_j)/3). Expand and apply preceding mixed-moment bound: E2^K<=((4+2a)/3)^m<=(17/12)^m. Markov yields Pr[K>=3m/4]<=( (17/12)/2^(3/4) )^m. Union bound over <2^(B+1) possible strings yields probability <=[2*((17/12)/2^(3/4))^8]^(B+1)<1 (base 0.506980697223). Therefore no universal coverage at that budget. Exact checkpoint coverage implies this approximate condition. Does not require any bound on computing affine masks and permits adaptive queries.
Constructive comparison: store two bits per block boundary after one streaming scan, query within block by raw reads (unit affine masks). B=O(N/Q+1), q=O(Q); use packed boundary table and index. This is near matching in bit budgets, acquisition T=soft-O(N), peak S=O(B+log N) if retained, CM<=T*S. A two-bit final decision alone is easy; full checkpoint representation is the obstructed task.
## AMC-2 fixed quantifier depth with dense affine observations
For r>=1 fixed alternating Boolean blocks, total u quantified bits per output bit, terminal evaluator with <=q adaptive binary affine observations; allow different output-bit decoders, uniformly bounded parameters. Suppose every x has one d of <=B bits producing all prefix residues exactly (two-bit encoding 00,01,10). Then
B+u+q+log(N+2)=Omega_r(N^(1/(2(r+6)))).
Proof: for fixed d,t, quantified assignment and each output bit, the terminal affine decision tree has <=2^q leaves. Write DNF of accepting paths or CNF excluding rejecting paths; affine tests and their negations each one unbounded-fan-in parity gate (constants permitted), then two AND/OR levels. Merge top DNF/CNF gate with innermost quantifier of same polarity, expand all other blocks as AND/OR. Total decoder depth <=r+2 and size <=2^(u+q+O(log(q+2))) including parity gates (multiply by N if wires charged). Complement circuits by dualizing AND/OR and flipping affine literals, so no extra NOT layer is needed. For each d define V_d by checking encoded initial residue 0, legal residues and all N transitions P(t)=P(t-1)+x_t mod3. Each transition is a constant-size two-layer Boolean predicate on 5 input bits (including negated checkpoint bits available from dual). Combine with final residue=0 condition using AND; OR over every d. This gives exact MOD3-zero on every x because valid recurrences force unique correct states and some d exists. Depth <=r+6, size <=2^(B+u+q+O(log N+log(q+2))). Assume q<=N (else conclusion immediate). Smolensky STOC 1987 Theorem 2 [1] (AND,OR,NOT,MOD2 gates) requires exp(Omega(N^(1/(2k)))) AND/OR gates for depth k MOD3. Take k=r+6. For r=4 exponent 1/20. This is a weaker numerical exponent than raw-only RQP, but covers a strictly stronger observation model. Not an approximate quantified theorem; AMC-1 handles approximate deterministic decoding. Expansion only proves size lower bound, not an efficient simulation. A free arbitrary source-dependent 2SAT or nonlinear query need not be affine and is not covered. An affine/2SAT hybrid is covered only if all source information arrives through the stated affine replies or if its relevant terminal expansion satisfies the stated constant-depth parity-gate circuit bound. If explicit D bounds B,u,q by poly(D+log N), this falsifies universal D<=S^O(1) polylog(T) in this model.
## Low-degree extensions, equality world, nonrelativization
For characteristic-two field K=F_(2^w), fixed standard basis, each bit of one multilinear extension reply is a binary linear combination of x, since interpolation coefficients depend only on query and field, not x. Adaptive q_e field queries therefore simulate with <=w q_e affine replies (arbitrary computation allowed); AMC-1 gives (B+1)(w q_e+1)>N/128 and AMC-2 applies with q=w q_e when parameters are bounded. Even supplied char-2 extension that solved prefix XOR in QPF cannot give polylog-sized/polylog-query exact prefix MOD3 (with polylog reply width). For characteristic 3 supplied source extension the opposite holds: pad zeros to power of 2, for dyadic block fix address prefix and set free k address bits to 1/2 in F3. Every Boolean interpolation basis weight equals 2^(-k), so one reply times 2^k gives block sum mod3. Every prefix is union of O(log N) dyadic blocks, hence O(log N) supplied field queries, O(polylog N) local costs, zero source-specific advice. This does not charge physical construction/evaluation of the extension; raw-bit implementation is a special case of AMC-1. Fixed PSPACE-complete oracle O independent of x (P^O=NP^O=PSPACE) or its fixed low-degree extension can influence masks/local computation but gives no extra x-dependent information after fixing transcript. The scoped obstruction persists there. This is not an Aaronson-Wigderson algebrization theorem or a nonrelativizing proof; unrestricted source-dependent oracle answers may evade the model. No ETH/SETH.
## Same realization ledger and frontier
For acquisition A_T,A_S,A_CM and deterministic decode T_d,S_d,CM_d excluding separately retained B bits, T=A_T+T_d, S<=max(A_S,B+S_d), CM<=A_CM+CM_d+B*T_d if acquisition scratch released. Otherwise charge live union, recomputation, all failed paths. Writing B bits costs Omega(B) bit work but does not force them all to be live. Affine query mask explicitly N bits unless represented implicitly; evaluating a dense mask directly costs up to soft-O(N) bit time and raw reads, O(log N) address and parity accumulator plus actual mask generation/storage; do not assert free physical evaluation. Field reply width w and address O(log N*w) counted, actual communication includes masks or descriptions and replies. Quantifier expansion and formal proofs not free. Under marked P=NP a fixed-depth explicit predicate of length M can be solved in M^q_r for some actual fixed exponent (dependent on depth and p), no common exponent and no sublinear workspace guarantee. No direct transfer from representation to unrestricted SAT, CM, Kannan, DHF, proof complexity, communication or RAM time. FLMV [2] Cor 5.8, with local quasi-linear SAT reduction and strict slack, excludes c>1, d<((c+2)/c^2-c)/2; at (6/5,1/2) boundary=23/45, slack=1/90. No actual forbidden-region entry. CM [3] is model/task-specific; no SAT transfer. First OPEN: independent ordinary-solver-code-dependent decision-only compiler with paid strategy acquisition and simultaneous subcritical time/space; neither common affine bank nor fixed-depth quantified affine bank gives universal compression. Existing identity LRA admission is not sufficient. No nonrelativizing/nonalgebrizing hinge proved.
## Executed finite check
Python 3, seed 20261204. Tested factorized Fourier coefficients, affine-leaf l1, adaptive tree l1, mixed phase correlations, and F3 dyadic averaging arithmetic. Counts [1020,1184,360,720], 5904 averaging tests, zero discrepancies. These are finite numerical identities (tolerance 1e-9), not a proof of Smolensky or a benchmark. F3 test checks modular normalization, not independent physical extension implementation.
```python
import itertools, cmath, random, math
rng=random.Random(20261204)
w=cmath.exp(2j*math.pi/3)
checks=[0,0,0,0]
for n in range(1,9):
  for mask in range(1<<n):
    for a in (1,2):
      got=sum(w**(a*x.bit_count())*(-1)**((x&mask).bit_count()%2) for x in range(1<<n))/(1<<n)
      expected=((1+w**a)/2)**(n-mask.bit_count())*((1-w**a)/2)**mask.bit_count()
      assert abs(got-expected)<1e-10
      checks[0]+=1
for n in range(2,8):
  X=list(range(1<<n))
  for _ in range(60):
    q=rng.randrange(0,4)
    tree=[(rng.randrange(1<<n),rng.randrange(2)) for _ in range((1<<q)-1)]
    leaves=[rng.randrange(3) for _ in range(1<<q)]
    def leaf(x):
      i=0
      for _ in range(q):
        m,b=tree[i]; i=2*i+1+(((x&m).bit_count()&1)^b)
      return i-((1<<q)-1)
    ids=[leaf(x) for x in X]
    for j in set(ids):
      l1=sum(abs(sum(((-1)**((x&m).bit_count()&1)) for x,k in zip(X,ids) if k==j)/len(X)) for m in X)
      assert abs(l1-1)<1e-9
      checks[1]+=1
    g=[w**leaves[j] for j in ids]
    l1=sum(abs(sum(v*(-1)**((x&m).bit_count()&1) for x,v in zip(X,g))/len(X)) for m in X)
    assert l1<=2**q+1e-9
    checks[2]+=1
    for a in (1,2):
      c=abs(sum(w**(a*x.bit_count())*v for x,v in zip(X,g))/len(X))
      assert c<=2**q*(math.sqrt(3)/2)**n+1e-9
      checks[3]+=1
field=0
for m in range(1,7):
  for _ in range(24):
    x=[rng.randrange(2) for _ in range(2**m)]
    for k in range(m+1):
      for start in range(0,len(x),2**k):
        avg=(sum(x[start:start+2**k])*pow(pow(2,k,3),-1,3))%3
        assert (avg*pow(2,k,3))%3==sum(x[start:start+2**k])%3
        field+=1
print(checks,field,2*((17/12)/(2**.75))**8,(math.sqrt(3)/2)**16)
```
## Primary sources and review
[1] Smolensky 1987, https://doi.org/10.1145/28395.28404 ; https://people.cs.umass.edu/~immerman/cs601/Smolensky.pdf pp77,81 visually checked (Theorem 2).
[2] FLMV 2005 https://doi.org/10.1145/1101821.1101822 ; https://lance.fortnow.com/papers/files/tst.pdf p18 visually checked.
[3] Beame-Kornerup ICALP 2023 https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
[4] Aaronson-Wigderson https://www.scottaaronson.com/papers/alg.pdf (abstract/definition context; no full theorem imported).
Reviewers: Algebraic Boolean Identities (Fourier product and characteristic contrast); Relativization Red Team (fixed-vs-source extension model); FLMV Resource Compiler (charge affine masks); Synthesis (separate representation existence from root-decision contraction). Propose scoped registry claim RLB-AMC-AFFINE-MOD3; coordinator intake pending. No claim of literature priority.