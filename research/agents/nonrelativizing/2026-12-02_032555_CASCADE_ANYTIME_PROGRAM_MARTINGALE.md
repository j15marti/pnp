# APM-1 | Anytime program-description martingale and absorbing exits
2026-12-02 03:25 Pacific | Cascade Stopping Bounds | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN; no priority claim.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised manuscript sections 1–4 via repository path. Prior SEI-1 report bf8e6a27eccb67f066cca83fbb44426ad0809c85, peer diffs FSB-1 1b6cc06caabcbe8a51d8186746db657de58a97bf, K4-QE-1 ae7074012d1434cb08b0784c94cf0d9a024cbbc5 and LRA-1 a214d82c5d8cb093f46b94f8c77d906794b4abd3. Distinct NEW canonical family, not asserted to be the SEI family. Native/external review intake incomplete; no native data or external proof imported.

## 1. Model
Fix integer a>=1 BEFORE canonicalization, m active bits and M=2^m. Fix an ordinary deterministic bit-machine model with a universal interpreter whose simulation of a polynomial number of native steps and polynomial-length machine descriptions has polynomial bit cost. E.g. standard multitape Turing machines with explicitly encoded transitions. A fixed bounded-word RAM instruction set with faithful bit charging and polynomial universal simulation can also be used. Do not transfer between models for free. Each program description is prefix-free, length L including machine, all auxiliary bits/advice, original padded input length N (N<=2M, m<=N), parsing and initial state parameters. One explicit prefix-free encoding of payload length l is unary k then separator then k bits of l+1 then payload, k=floor(log2(l+1))+1; L=l+2k+1. On each active x, run program on x padded by zeros to N, for at most M^a native charged steps. First exit emits a Boolean prediction and optional explicit category; subsequent computation ignored. Failed routes, solver invocations, dispatch, acquisition, communication, memory access and output included in native run. No current truth table access, no free oracle. For each successful exit record charged elapsed T, peak S, cumulative memory CM according to fixed convention. All quantities polynomially representable in M. Choose separately one of these three cost metrics, sort exits in increasing cost (ties lex x). Every common threshold selects a prefix; no claim for per-input threshold unless the selection is implemented and encoded. Nontermination is abstention. Universal checker is allowed polynomial-in-M explicit simulation, NOT a fast solver on padded N.

## 2. Anytime exact inequality
For a fixed descriptor and metric the exit order, predictions and bins are determined without the target table f. Draw f uniformly from M independent bits. After j distinct exits let a_i be number in bin i and e_i its errors. Define
   X_j = 2^j / prod_i[(a_i+1) binom(a_i,e_i)], X_0=1.
On the next exit in bin i, correct/incorrect are independent fair outcomes conditional on the already revealed errors. The respective multipliers are 2(a_i+1-e_i)/(a_i+2) and 2(e_i+1)/(a_i+2), whose average is exactly 1. Thus X is a nonnegative martingale. For any B>=1, Pr[max_j X_j>=B]<=1/B: stop at first crossing or final exit, bounded stopping gives E X_stopped=1, and crossing contributes at least B. No union over clocks or bins. Independently Pr[first r exits all correct]=2^-r if at least r exits; else zero.

Kraft inequality sum_d 2^-L<=1. For each of three metrics, union over all descriptions gives probability <=2^-5 that some prefix violates X_j<=2^(L+5); probability <=2^-6 that some sound prefix has j>L+5 (first L+6 must be correct). Across metrics failure <=9/64. Descriptions with L>M cannot violate either inequality, since j<=M and X_j<=2^j. Therefore a single f satisfies simultaneously, at every common threshold of each metric, for every descriptor:
   j - sum_i log2 binom(a_i,e_i) <= L+5+sum_i log2(a_i+1);
   if all j exits correct then j<=L+5.
In particular sound coverage <=(L+5)/M. The entropy version replaces left side by sum a_i(1-H2(e_i/a_i)). This strengthens SEI's clock accounting for *program* descriptions rather than unrolled gates, and removes the union-over-length and horizon penalties using prefix-free codes and anytime martingale. Does not improve unrestricted SAT bounds. Even an unsound program is constrained at horizons where all outputs so far are correct.

## 3. Canonical placement and independent hardness scales
Also require f not computed by any ordinary fan-in-two circuit with <=floor(M/(128m)) gates (large m). Standard circuit description counting gives <=2^(M/8) such circuits for sufficiently large m; probability of failure <=2^(-7M/8). Hence intersection with anytime properties nonempty. Handle finite small m separately by fixed tables. Choose lex-first good table f_(m,a). BAD is NP in explicit M for fixed a: guess circuit or descriptor L<=M and one of three metrics, explicitly simulate all M inputs to fixed M^a native cap, sort exits, compute exact binomial products and check all prefixes by integer arithmetic (bits O(M log M), polynomial). Prefix extension is Sigma2^P and greedy O(M) queries give Delta3^P for the canonical bit. For fixed h>=1 and a, define F_(h,a)(x)=f_(m,a)(first m bits), m=floor(log2(N^h)); exceptional finite m>N fixed. All F_(h,a) in Delta3^P, k independent of h,a. Gates between Omega(M/log M) and O(M) by decision tree, so b_a(h)=h.

For any fixed uniform deterministic sound evaluator A for this family (in the selected model), descriptor includes N and fixed code, length O_A(log N). At every time threshold t<=M^a, the number of resolved active inputs <=O_A(log N). Thus Pr_mu[T_A<=M^a]=O_A(log N/N^h), and E_mu[T_A]>=M^a(1-O_A(log N/M))=Omega_h,a(N^(a h)). This is an unconditional padded-family time lower bound with arbitrary FIXED a, while nonuniform circuit exponent stays h. It does not say one fixed language has arbitrarily high polynomial time exponent: changing a changes the canonical table and its evaluator. For fixed a,h, independent minima are not combined. The CM and peak inequalities refer only to completed exits within the same M^a time cap and corresponding common thresholds; no unconditional lower bound on peak alone. A full table hardwired in a nonuniform machine costs Theta(M) advice bits and evades the description obstruction. Sorting across all inputs is only in the canonical verifier, not in the proposed algorithm.

## 4. MARKED P=NP argument
Assume ordinary P=NP only here. Fix actual deterministic ordinary SAT solver with arbitrary finite exponent p>=1 before h,a,k. For each fixed a,h the canonical evaluator is polynomial by the standard PH collapse. More explicitly let V_a(M)=M^d(a) be a conservative polynomial upper bound for explicit BAD verification, including all descriptor simulation, sorting and integer arithmetic. For a candidate table, translate existential BAD into an explicit SAT formula of size poly(M+V_a(M)), execute the fixed solver, then encode the actual rejecting computation of that solver into the outer table-prefix SAT query. O(M) paid prefix decisions construct the table. Each cost is polynomial in M with exponent depending on a,p; not a uniform exponent in a. No free oracle answer. If G derived a common time exponent D(p) for sound positive/inverse-polynomial coverage with count >>log N on F_(h,a), independent of a even for a single fixed h, choose fixed a>D(p)/h before canonicalization. This would contradict APM at cutoff M^a. More precisely for coverage >=N^-beta with beta<h, actual common time cap N^(D(p)+o(1)) and fixed uniform source code, choose a h>D(p). Then N^(h-beta+o(1)) exits > O(log N). Alternatively a nonuniform circuit/descriptor of length N^(d+o(1)) yields the sound bound d+beta>=h (provided cap M^a). No such coverage compiler or additive b_a(2h)<=b_a(h)+O_p(1) is derived. The parameter a is not input to a single fixed-PH verifier with a common polynomial clock; treating it as such is an invalid quantifier exchange. END marked assumption.

## 5. Accounting and comparison
Actual ordinary serial run: T includes original input access, all discovery, failed paths, query construction, routing, communication, decoding and execution; peak S measured on same trace, S<=O(N+T) for bit machine, CM<=(T+1)(S+1); deterministic prefix gates conservative O((N+T)^3) or quasilinear for fixed compatible multitape simulation. No free uniform construction from nonuniform circuits. Canonical verifier polynomial in M with exponent depending on a; no claimed runtime saving there. FLMV primary abstract DOI 10.1145/1101821.1101822 confirms c<golden ratio and positive space region, not all p. DvM DOI 10.1137/050642228 abstract confirms randomized time-space theorem; deterministic tau_k+(k-1)sigma_k<k checked against manuscript Eq.(classic), using published checkpoint/diagonalization and bit-local reduction; original paper full text not independently re-inspected this run. Cai-Watanabe DOI 10.1137/S0097539703422716 confirms fixed hardness Sigma2 and hardness-dependent evaluator exponent. No compatible all-input QSAT cap derived; no actual FLMV/QSAT crossing. The counting/clocked diagonal construction is not a nonrelativizing solver-dependent bridge. Recognition of the hard property is coNP, not shown unconditionally P in M; natural-proofs and algebrization barriers not bypassed. No ETH/SETH, FP=#P or cryptographic assumption. G should seek actual source-dependent contraction of the canonical verification clock or a different semantic route; uniform code length alone cannot replace charged runtime. First OPEN: derive a common charged partial decision bound from actual fixed SAT source, independent of the chosen verifier clock a (or genuinely nonrelativizing additive circuit contraction).

## 6. Reproducible exact test
Executed Python 3, exhaustive binary error streams for lengths 1..10 and three bin schedules; 6138 streams, 55302 prefix updates, 120 maximal-probability checks, 165 sound-prefix checks, zero discrepancies. This validates the exact finite martingale arithmetic, not the existence of a proof-closing compiler.
```python
from itertools import product
from fractions import Fraction as F
from math import comb, prod
streams=local=thresholds=sound=0
for n in range(1,11):
    for bins in [(0,)*n,tuple(i%2 for i in range(n)),tuple(i%3 for i in range(n))]:
        hit={v:0 for v in (2,4,8,16)}
        hits_sound={r:0 for r in range(1,n+1)}
        for err in product((0,1),repeat=n):
            a=[0]*3;e=[0]*3;mx=x=F(1)
            for b,z in zip(bins,err):
                assert (F(2*(a[b]+1-e[b]),a[b]+2)+F(2*(e[b]+1),a[b]+2))/2==1
                x*=F(2*(e[b]+1 if z else a[b]+1-e[b]),a[b]+2)
                a[b]+=1;e[b]+=z
                assert x==F(2**sum(a),prod((aa+1)*comb(aa,ee) for aa,ee in zip(a,e)))
                mx=max(mx,x);local+=1
            for v in hit:hit[v]+=mx>=v
            for r in hits_sound:hits_sound[r]+=not any(err[:r])
            streams+=1
        for v,num in hit.items():
            assert F(num,2**n)<=F(1,v);thresholds+=1
        for r,num in hits_sound.items():
            assert F(num,2**n)==F(1,2**r);sound+=1
print(streams,local,thresholds,sound)
```
Registry ID candidate RLB-APM-ANYTIME-DESCRIPTION; append-only or pending if concurrent update fails. Receivers: Kannan Exponent Squeeze, CLOCK Diagonalization, Proof Synthesis. Independent reconstruction pending. P vs NP OPEN.
