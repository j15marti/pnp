# CWVC-1 | Centered-window virtual SAT compiler
2026-12-01 20:16 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE (conditional on stated solver and decoder caps); independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md; revised pvsnp alternation_squeeze_2026-11-30/manuscript.tex; LRC-1 and CSNF-1 reports and recent commit metadata reviewed. External reviewer/Drive intake incomplete. No unverified peer result used. DvM primary Dagstuhl paper pp. 7–8 (Eq. 4, Lemma 5, Thm. 7) visually verified. FLMV and Williams square-root-space publication abstracts checked.

## 1. Centered-window simulation (unconditional simulation identity)
Fix a deterministic multitape machine S with a read-only sequential input head, time bound t(L), and work-space bound U(L) bits on length-L inputs. Use a charged random-access simulator (logarithmic addresses and polylog overhead) on original read-only input x of length N. A uniform deterministic controller may make adaptive calls to S on virtual queries. All calls, including failed candidate queries, are charged. A query has a frozen descriptor and length L; for any interval of at most 2K+1 consecutive symbols a uniform deterministic generator produces the exact interval in time soft-O(B+KD) and additional work-space W, where B>=1 is setup and D>=1 per-symbol cost. The descriptor and controller state remain charged as R bits. Endmarkers are supplied consistently; query does not change during the call. Bounds include all source accesses, addressing, generator setup, descriptor discovery (controller time A), decoding and communication. Generator may be an ordinary computation, but cannot use uncharged calls or advice.

At the first read and after every cache miss, fill a window centered at the current input-head position with radius K (clipped at endmarkers). The next miss cannot occur until the sequential head has made at least K+1 moves. Thus there are <=1+floor(t/(K+1)) fills. With cache initialization and cleanup charged, a single call takes
 soft-O(t + (1+t/K)(B+KD))
and peak workspace soft-O(R+U+W+K). This is one simultaneous execution. For 1<=K<=L and t a time cap chosen >=L, it simplifies to soft-O(t(D+B/K)). Constant many sequential input heads can each use a window. Arbitrary random jumps by S would invalidate this amortization: the input-head model matters.

For adaptive calls i, the exact conservative total ledger is
 T = soft-O(A + sum_i [t_i + (1+t_i/K_i)(B_i+K_i D_i)]),
 S_peak = soft-O(max_i(R_i+U_i+W_i+K_i), controller-only peak).
 All persistent controller memory, query descriptors and any outputs retained for subsequent calls are in R_i. CM <= (T+1) S_peak (charged control); a finer sum of phase duration times phase peak is valid for this same implementation. Add (T+1)N only if physical read-only source residency is charged. Ordinary gate simulation of the charged bounded-word RAM via explicit memory multiplexing is conservatively soft-O(T(N+T)); no near-linear multitape gate bound assumed for this RAM. No gate bound for an alternating verifier is inferred.

## 2. Fixed-p application, exact optimization
MARKED ASSUMPTION: P=NP; fix a single uniform ordinary deterministic multitape SAT solver S, on read-only input, t(L)<=K0 max(1,L)^p for finite arbitrary fixed p>=1. Let its simultaneous actual workspace upper cap be U(L)<=soft-O(L^s); only s<=p is automatically available, not s<1.

Assume for fixed k a correct uniform full-QSAT_k controller with A<=N^(a+o(1)), q<=N^(lambda+o(1)), L_i<=N^(alpha+o(1)), B_i<=N^(beta+o(1)), D_i<=N^(delta+o(1)), R_i/controller peak<=N^(r+o(1)), W_i<=N^(w+o(1)), uniform caps on every call. Put s0=max(r,w,alpha*s,0); polylog overhead absorbed. Choose radius K_i=min(L_i,ceil(N^c)), c in [0,alpha]. Short calls with L_i<K_i nominal radius simply fill once; use nominal N^c in uniform upper bound, including that one fill. Then one implementation has
 tau(c)=max(a, lambda+p*alpha+max(delta,beta-c,0)),
 sigma(c)=max(s0,c).
 Indeed t_i<=N^(p alpha+o(1)) and nominal radius<=N^alpha<=N^(p alpha); expand the unsimplified bound including the initial setup. Exponent caps only, not runtime lower bounds.

For checkpoint objective F_k(c)=tau(c)+(k-1)sigma(c), an optimizer is
 c*=min(alpha,s0).
 Proof: on c<=s0, sigma constant and tau nonincreasing. On c>=s0, tau decreases by at most c'-c between c and c'>=c, while weighted space grows by (k-1)(c'-c); hence F_k is nondecreasing there for k>=2. This is an optimization of the stated upper-bound expression, not a lower bound against all cache strategies. Exact one-fill full materialization is a separate option with time exponent max(a,lambda+max(p alpha,beta,alpha+delta)) and space max(s0,alpha); if the actual max query length is >=N^(1-o(1)) and is stored in writable memory, sigma>=1, so that mode cannot meet strict checkpoint criterion with tau>=1. Streaming does not by itself remove SAT solver workspace.

Example hypothetical k=6,p=3,alpha=1,lambda=0,a=1,beta=2,delta=0,s0=.2. No cache radius beyond constant: tau=5,sigma=.2,F=6. Centered radius N^.2: tau=4.8,sigma=.2,F=5.8. Larger radius N^.4: F=6.6. One-fill materialization: tau=3,sigma=1,F=8. This illustrates a strict numerical crossing made possible by amortizing interval setup without increasing the already charged peak. It is not an actual SAT or QSAT solver; none of the favorable structural caps follow from P=NP.

## 3. Published forbidden regions and attempted closure
DvM Eq.(4): DTISP[T,S] subset Pi_kTIME[soft-O((TS^(k-1))^(1/k))]. Lemma 5 excludes Sigma_kTIME[t] subset Pi_kTIME[o(t)]. Theorem 7 gives quasilinear bit-local reduction from alternating linear time to full QSAT_k, with appropriate terminal matrix polarity (not arbitrary CNF restriction), preserving simultaneous resources up to polylog. Hence any all-input full-QSAT_k controller with F_k(c*)<k is impossible. If tau<=A(p)+d*k and sigma<=v with d+v<1 for arbitrarily large fixed k, crossing follows. In our formula a sufficient target is uniformly bounded a,lambda,alpha,beta,delta across k and s0<=1-epsilon for a fixed epsilon>0. Ordinary recursive collapse only gives time exponent p^k (quasilinear Cook reductions) with safe peak <=time; it does not prove that target. In particular with alpha>=1 and only s=p, s0>=1, so the guaranteed resource ledger cannot cross. This is a missing upper guarantee, not a lower bound on actual solver space. Materializing a generated query is not free read-only storage.

FLMV 2005: c<golden ratio and a corresponding sufficiently small positive space exponent, both on one random-access computation. DvM higher-QSAT: c<k and sufficiently small space; deterministic checkpoint inequality above is explicit. Williams STOC 2025 DTIME(t) subset DSPACE(O(sqrt(t log t))) gives no corresponding polynomial-time bound for that space simulator; cannot import its space cap alongside the original SAT solver's time bound. Kannan: forall fixed h exists L_h in Sigma_2^P intersect Pi_2^P outside SIZE(O(n^h)); h not k. A bound b(2h)<=b(h)+O_p(1) would contradict via dyadic iteration, but this cache lemma does not prove it. For a deterministic evaluator with tau>=1, the conservative RAM circuit exponent is <=2tau+o(1), so it would require 2tau<h for strict circuit crossing. No ETH/SETH/FP=#P.

G should exploit actual ordinary gate structure to construct an exact interval decoder with common setup/per-bit exponents while controlling the fixed solver's live workspace or using a different verified ordinary replay. Delta discovers descriptors, Sigma constructs/checks candidates, Theta amortizes interval production, Pi verifies exact output semantics, CLOCK charges actual calls, cache and all failures. Sequential-head locality is ordinary-machine-specific but not a full nonrelativizing bridge: the amortization also holds for oracle machines with the same head model and paid calls. Natural proofs and algebrization not bypassed; no useful large truth-table property or cryptographic premise. CSNF-1 remains a universal compact-clock control, LRC-1 only concerns scoped route existence. Actual unrestricted forbidden-region entry NONE. First OPEN: derive simultaneously bounded decoder/controller exponents and a uniform strictly sublinear workspace cap (or a different valid joint profile) for full QSAT_k from the fixed p alone, using ordinary Boolean structure.

## 4. Reproducible exact checks (Python 3; executed)
```python
from itertools import product
from fractions import Fraction as F
ntr=0
for L in range(1,9):
 for K in range(1,L+1):
  for start in range(L):
   for moves in product((-1,0,1),repeat=6):
    x=start; center=x; misses=[0]
    for t,dx in enumerate(moves,1):
     x=max(0,min(L-1,x+dx))
     if abs(x-center)>K:
      misses.append(t); center=x
    assert all(b-a>=K+1 for a,b in zip(misses,misses[1:]))
    assert len(misses)<=1+6//(K+1)
    ntr+=1
nopt=0
vals=[F(i,4) for i in range(9)]
for k,alpha,s0,beta,delta in product(range(2,11),vals,vals,vals,vals):
 c0=min(alpha,s0)
 def score(c): return max(delta,beta-c,0)+(k-1)*max(s0,c)
 assert score(c0)==min(score(c) for c in vals if c<=alpha)
 nopt+=1
print(ntr,nopt)
```
Output: 148716 59049; zero assertion failures. Optimizer grid tests the reduced case a not dominant; the analytical Lipschitz proof covers arbitrary a and other caps. These are finite identity checks, not QSAT runtime evidence.

Sources: FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.4230/DagSemProc.06111.20 (Eq.4, Lemma5, Thm7) and https://doi.org/10.1137/050642228 ; Williams https://doi.org/10.1145/3717823.3718225 ; Kannan https://hdl.handle.net/1721.1/149016 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ . Proposed registry entry RLB-CWVC-VIRTUAL-CACHE-OPT (scoped compiler exclusion and upper-bound optimization); coordinator integration pending, no peer/shared files overwritten.
