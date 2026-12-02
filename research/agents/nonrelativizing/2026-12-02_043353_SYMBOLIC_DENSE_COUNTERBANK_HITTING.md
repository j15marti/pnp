# DCH-1 | Dense counterbank hitting and quantifier-preserving multiplexing
2026-12-02 04:33 Pacific | Symbolic Counterexample Families | PROVED WITH SCOPE, independent reconstruction pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised pvsnp manuscript lines 1-110, recent main commits, SCB-1 (4b97cfc325559ba5644ff38963472168727fe749) and K4-PS-1 (422c240e1ac0c9078d72799915b98b998271558d). Gemini Drive immediate folder query returned no entries; nested/external reviewer intake incomplete. Abstract source model, native IDs N/A. No peer file changed. DvM primary DOI 10.4230/DagSemProc.06111.20 pp7-9 Eqs3-4, Lemma5, Thm7 visually checked. FLMV DOI 10.1145/1101821.1101822; Cai-Watanabe DOI 10.1137/S0097539703422716.

## 1. Exact shared hitting-list fusion (unconditional)
Fix k>=2, original input length N, ell-bit route j, A-bit bank a. Sound partial recognizers P_j(x)=forall a V(x,j,a); V has k-1 alternating blocks beginning existential, uniform total branch time B, first existential width w (padded, fixed per length); invalid j always reject. A yes instance has a true route; no instance has none. On every NO instance, suppose each valid route has defeating-bank set D_j={a: not V(x,j,a)} of density >=delta>0. No need to compute D_j or identify which bank defeats a route. All lengths and lower density threshold are uniformly specified and charged.

Let b=ceil(log2(2/delta)), L=2^b, r=ell+1. One group of samples uses b+1 independent A-bit vectors z_0,...,z_b, and sample a(t)=z_0 XOR sum_i t_i z_i for t in {0,1}^b. Any distinct pair is uniform independent: its difference is a nonzero linear combination of independent direction vectors, and the uniform offset makes either marginal independent of the difference. Thus count X of samples hitting any fixed D_j has E X=L delta_j, Var X=L delta_j(1-delta_j); Chebyshev gives Pr[X=0]<=1/(L delta_j)<=1/2. Use r independent groups. Failure to hit some valid route has probability at most 2^ell * 2^(-r)<=1/2. Hence a seed H of d=A(b+1)r bits exists whose list of t0=rL samples hits EVERY false route on each NO input. Repeated samples allowed. Exact decision identity on promised coverage:
    forall H exists j AND_{i<t0} V(x,j,a_H(i)).
YES choose a true j for every H. NO choose one hitting seed; every j fails. Seed is universally quantified, not random execution, no deterministic search or free oracle answer. Invalid labels reject. No assertion of common density from soundness alone. This replaces SCB-1's route-dependent decoder (which must output a defeating bank for its route) with a route-independent list; it never needs to identify the defeating sample.

## 2. Multiplexing the conjunction without t0 copies of full branch work
For k>=3 write V=exists u forall v ... R. After H, existentially choose j and the entire first-witness array (u_i) of length t0*w, THEN universally select sample index i and its v, and play the remaining suffix for that sample only. All later choices can depend on i and the prior moves, preserving the independent component games. The equivalence follows because all components must be true; each has its own first witness, and universal i can challenge any one. Do NOT move i after its dependent witness or allow the first array to depend on i. Padding invalid index choices automatically accept. The resulting prefix is Pi_k, with no added blocks. On bit-addressed random-access machine, with uniform widths, metadata, capped verifier and virtual original x, branch cost soft-O(d+ell+t0(w+1)+B+1). Generate only the selected sample via O(A(b+1)) bit work and index arithmetic; charge array writes and access. k=2: no existing universal block after existential witnesses, evaluate all t0 components explicitly, branch cost soft-O(d+ell+t0(B+w+1)). Branch peak writable space bounded by branch time plus logarithmic metadata, CM by square. Quantified choices charged; no deterministic circuit for the alternating game inferred.

If A=N^(a+o(1)), ell+1=N^(lambda+o(1)), w+1=N^(omega+o(1)), delta>=N^(-eta+o(1)) with eta>=0, B=N^(beta+o(1)), k>=3, the sufficient branch exponent is z=max(a+lambda,lambda+eta+omega,beta). This may improve explicit J-bank fusion even when ell itself polynomial. E.g. a=.35,lambda=.15,eta=.20,omega=.35,beta=.85 gives z=.85; hypothetical. If such uniform sound all-input coverage were available for unrestricted QSAT_k in the compatible bit-local encoding, DvM Thm7 proof transfers bitwise to alternating simulations and Lemma5 excludes Pi_kTIME[N^z polylog N] for z<1. No such caps derived. Standard deterministic exclusion tau+(k-1)sigma<k (Eqs3-4) and FLMV small-space c<phi remain separate. Explicit materialization of N input bits would defeat sublinear branch claims, so x is read-only random-access, every access charged. No actual unrestricted crossing.

## 3. Seed-free affine specialization and sharp falsifiers (unconditional)
If every false D_j contains any nonempty affine flat L_j a=b_j of codimension <=c, the fixed set H_c={a: Hamming weight(a)<=c} hits all: choose independent pivot columns of L_j, set nonpivot coordinates zero and solve. Size t0=sum_{i=0}^{min(c,A)} binom(A,i), independent of number of routes; no discovery of the flats. The formula exists j AND_{a in H_c} V(x,j,a) is exact under the promise, with only k-1 blocks (can prepend dummy universal). Generate indexed samples by lexicographic combinatorial unranking, charge poly(c,log(A+1)) arithmetic per index plus A bits to output a; for fixed c, soft-O(A+c^O(1)) per selected sample. In the mux bound replace seed d with zero and t0 accordingly, but add soft-O(A+1) per selected sample to generate its full bank (or t0 times that cost if k=2). For c=1 this universal hitting set is optimal: any set of <=A points has affine hull of dimension <=A-1 and misses a nonempty parallel affine hyperplane; 0 and all unit vectors attain A+1.

Density/coverage is indispensable. V(j,a)=[a != j], j and a each A bits, gives 2^A false routes, singleton disjoint defeat sets. Any common hitting list must have >=2^A distinct banks, even with arbitrary seed acquisition. O(A)-gate payoff, union decision always NO, and route-dependent decoder E(j)=j is cheap. This is an exact restricted materialization lower bound, not a decision lower bound. A singleton defeat set retains density 2^-A under bijective reencoding or adjoining irrelevant bits. Defeat-by-OR over t copies increases density only to <=t*2^-A by union bound; polynomial repetitions when A grows faster than log N cannot guarantee inverse-polynomial density. Honest counterbank/checkpoint representations may have sparse or unique defeating banks; no density implied. A different, source-dependent verifier could escape.

## 4. MARKED CONTRADICTION ASSUMPTION
Assume ordinary P=NP. Choose one fixed ordinary deterministic multitape SAT implementation with arbitrary finite p>=1 BEFORE h,k, actual time O(Q^p) on explicit Q bits. For fixed k and supplied ordinary circuit for V of g gates, the explicit conjunction implementation has QBF encoded size M=soft-O(N+g*t0+t0*(A+w+ell+1)+d+1), including all variable references and sampler circuits (A*b factor absorbed only when b is polylogarithmic in N, as in the inverse-polynomial density setting; otherwise replace the t0*A term by t0*A*(b+1)). Exact mux variant may be smaller, but no uniform cheap acquisition inferred. Each terminal block elimination by actual SAT code and ordinary deterministic tableau circuit simulation yields a fixed polynomial bound M^{q(p)^k} for sufficiently conservative q(p)=10(p+1), using standard quadratic tableau plus serial construction overhead; complement when terminal universal. This is a conservative valid polynomial upper bound, not sharp alternation trading. Source acquisition A_src including failures charged separately. Uniform T<=A_src+soft-O(M^{q(p)^k}), S<=O(N+T), CM<=(T+1)(S+1), ordinary multitape simulation via elementary tableau gives conservative G=O((N+T)^3). All SAT calls and query construction charged; no FP=#P. No use of short seed as a replacement for explicit query size. If for the canonical family F_(2h) with b(2h)=2h one could derive a fixed k, M<=N^{m0+o(1)}, A_src<=N^{a0+o(1)} and sound all-input density coverage from the fixed SAT source with m0,a0 independent of h, then G exponent <=3 max(1,a0,q(p)^k*m0), contradicting 2h for sufficiently large fixed h. More generally the target remains b(2h)<=b(h)+O_p(1); this mechanism does not establish that recurrence. Conditional generic SAT witness construction for an explicitly supplied false route does not establish density or cheap source acquisition, and quantified route falsity still has suffix dependencies. END marked assumption.

## 5. Barrier audit and first OPEN
Cai-Watanabe fixed-h Sigma2 lower bounds use h-dependent evaluator time O(N^(h^2+h)); h is not PH depth k. Neither their theorem nor qualitative collapse supplies common input dilation. DCH is a semantic finite-set argument and holds for arbitrary oracle predicates with matched cost, hence is not the indispensable nonrelativizing source-dependent step. No natural property both constructively recognized and useful against all P/poly established; no algebrization bypass (Aaronson-Wigderson ECCC TR08-005). No ETH/SETH, FP=#P or cryptographic premise. CLOCK tracks seed bits, witness array, selected branch, routing, bit access and actual discovery. Delta extracts exact false-side relations; Sigma proposes common hitting generators; Theta compiles the witness-array mux; Pi checks quantifier order and all-input coverage; G must derive favorable density/flat structure or a cheap decision-only replacement from actual ordinary SAT code. First OPEN: prove these coverage and source caps uniformly from arbitrary fixed p, not by stipulating dense false-side sets. Actual unrestricted forbidden-region entry NONE. No public resolution claim.

## 6. Executed finite checker (Python 3)
21 pair-independence cases, 546 exact Chebyshev checks, 144 dense fusion games, 500 mux comparisons, 603 full-rank affine systems; zero discrepancies. Reproduce:
```python
from itertools import product, combinations
from collections import Counter
import random
def sample(seed,t):
    v=seed[0]
    for i,u in enumerate(seed[1:]):
        if t>>i&1: v^=u
    return v
pairs=hit_checks=0
for A in (1,2,3):
  for b in (1,2):
    U=1<<A; L=1<<b
    seeds=list(product(range(U),repeat=b+1))
    for i,j in combinations(range(L),2):
      counts=Counter((sample(s,i),sample(s,j)) for s in seeds)
      assert len(counts)==U*U and len(set(counts.values()))==1
      pairs+=1
    for mask in range(1,1<<U):
      nbad=mask.bit_count()
      misses=sum(not any(mask>>sample(s,t)&1 for t in range(L)) for s in seeds)
      assert misses*L*nbad<=len(seeds)*(U-nbad)
      hit_checks+=1
A=2; U=4; b=2
lists={sum(1<<i for i in set(sample(s,t) for t in range(1<<b))) for s in product(range(U),repeat=b+1)}
combined={a|b for a in lists for b in lists}
fusion=0
for masks in product(range(1<<U),repeat=2):
  if not all(m==0 or m.bit_count()>=2 for m in masks): continue
  truth=any(m==0 for m in masks)
  fused=all(any(not(m&h) for m in masks) for h in combined)
  assert truth==fused
  fusion+=1
rng=random.Random(20261202); mux=0
for _ in range(500):
  t=rng.randrange(1,5)
  R=[[[rng.randrange(2) for v in range(2)] for u in range(2)] for i in range(t)]
  separate=all(any(all(row) for row in Ri) for Ri in R)
  muxed=any(all(R[i][us[i]][v] for i in range(t) for v in range(2)) for us in product(range(2),repeat=t))
  assert separate==muxed
  mux+=1
affine=0
for A in range(1,5):
  for d in range(1,min(A,3)+1):
    H=[x for x in range(1<<A) if x.bit_count()<=d]
    for rows in combinations(range(1,1<<A),d):
      f=lambda x: sum(((x&r).bit_count()%2)<<i for i,r in enumerate(rows))
      if len({f(x) for x in range(1<<A)})!=1<<d: continue
      assert len({f(x) for x in H})==1<<d
      affine+=1
print(dict(pair_independence=pairs,chebyshev=hit_checks,fusion=fusion,multiplex=mux,affine=affine))
```
Registry ID RLB-DCH-SHARED-HITTING: exact hitting-list materialization bound and conditional coverage profile. Receiver FLMV Resource Compiler / Strategy DAG Compression: reconstruct mux and density hypothesis; seek source-dependent replacement for sparse checkpoint bank families.