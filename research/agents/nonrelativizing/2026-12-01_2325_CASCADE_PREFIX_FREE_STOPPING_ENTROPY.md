# CPSE-1 | Prefix-free selective exit and routing-entropy bound
2026-12-01 23:25 Pacific | Cascade Stopping Bounds | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; pvsnp revised manuscript c043828600f3f38c5b159c020195c954c6b359da (model and lower bound sections); CST-1 commit 0cd39d5a5548c049c40ed79558b2baa4905ff7e3, CWE-1 b1b2298276961c388321525f14de4e1055516c24, SAD-1 blob 83766efcc12703c1f102ed1c2526c78533ba5b2e, BST-1 blob 79a9bb9e4702e9033676c71dbee1d243afe63c9a, recent commit metadata. Registry NCOV/ACP already bound sound certificate coverage. New contribution: simultaneous variable-code-budget binomial selective-error bound, and entropy of actual route choice when only individual route circuits are available. CST used a single approximate circuit budget, CWE adversarial distribution and weighted cover. No external reviewer intake completed; no external result imported. Native adapter N/A.

## 1. Unconditional prefix-free selective prediction lemma
Fix m input bits and M=2^m addresses. A partial predictor P is a two-output ordinary Boolean circuit (H,Y), where H=1 means exit and Y is the label. Fix a computable prefix-free encoding for these circuits at each m: encode g+1 in Elias gamma code, then g topologically ordered records each with four truth-table bits and two predecessor indices of fixed width ceil(log2(m+g+2)), and two output indices of that width. Allow two constant wires, reject malformed addresses or normalize them. The complete code length L is O((g+1) log(m+g+2)); Kraft sum over valid codes <=1. Encoded circuit is a static ordinary implementation, not a free program or oracle.

For a truth table t, let s=|{x:H(x)=1}| and w=|{x:H(x)=1,Y(x)!=t[x]}|. Fix u=2 (or any positive integer). There exists a single t such that simultaneously for EVERY valid code:
    2^(L+u) * sum_{i=0}^w binom(s,i) > 2^s.                 (1)
In particular every exact sound partial predictor has s<L+u. For w<=s/2 and s>0, Hoeffding and (1) give
    (s-2w)^2 < 2s(L+u) ln 2.                               (2)
For s=0 the exact count is trivial; use non-strict zero inequality in positive-part formulations.

Proof: for random independent fair table entries, conditional on a fixed code (not on its correctness), W~Binomial(s,1/2). The binomial lower-tail p-value is superuniform: the set of w where F_s(w)<=alpha is an initial interval; its probability is at most alpha. Thus probability of violating (1) for a fixed code is <=2^(-L-u). Union bound and Kraft show failure probability <=2^(-u). At least 3/4 of all tables qualify for u=2. No union factor over budgets, stopping times, or error thresholds needed. Exact soundness sets w=0. Hoeffding follows by F_s(w)<=exp(-(s-2w)^2/(2s)). Nothing here assumes a cryptographic distribution.

Canonical family: choose lexicographically first qualifying t_m. It is important that property (1) is decidable in coNP in explicit M: only code lengths <=M need be inspected, since longer codes cannot violate (1). A bad code is an NP witness, verified by enumerating M addresses, evaluating its explicit DAG, and computing integer binomial sums and comparing the shifted integers. All bit lengths O(M) (or truncate comparisons), polynomial time in M. Let Bad(t,D) be this deterministic check, false for invalid codes. For fixed positive integer h, original N-bit input, set m=(h+1)floor(log2 N) for sufficiently large N, M=Theta_h(N^(h+1)); use first m input bits and pad the rest with zeros in lower bound tests. Finite exceptions define zero. Define F_h(x)=t_m[x_first_m]. Its bit b predicate has prefix
    exists t forall D,t' exists D':
    t[x_first_m]=b AND NOT Bad(t,D) AND
       (t'>=lex t OR Bad(t',D')).
This uniquely selects t_m, and all strings/verification are polynomial in N for each fixed h. Therefore F_h in Sigma3^P intersect Pi3^P, for BOTH labels. PH depth k=3 here is independent of h. Exact total circuits give s=M,w=0, hence C(F_h|N)=Omega_h(M/log M)=Omega_h(N^(h+1)/log N), by restricting unused input wires to zero. This is a separate fixed-h family, not a single language with all polynomial exponents and not a SAT lower bound.

## 2. Global absorbing CLOCK: variable budgets and error
For fixed horizon j, truncate the entire ordinary cascade, retaining (H_j,Y_j), H_j monotone on each run, flag/label frozen after an exit. Fix random seed if any (input-independent randomness); cap the number of sampled bits and include seed selection or hardwired values in the circuit accounting. Let e_j=Pr(exit by j), w_j=Pr(wrong exit by j), probabilities over uniform active address and seed. If the complete prefix circuit has code length L_j (possibly seed-dependent, but not input-dependent), (1) gives for exact sound exits
    e_j <= (E_seed L_j+u)/M.
For general error, using (2) on positive part of s-2w, then Cauchy-Schwarz over seeds, gives
    e_j-2w_j <= sqrt(2 ln 2 * e_j * (E_seed L_j+u)/M).
This holds also when negative bias or s=0. In particular if e_j>=eta>2epsilon and w_j<=epsilon, then
    E_seed L_j+u >= M*(eta-2epsilon)^2/(2 eta ln 2)
because (e-2epsilon)^2/e increases for e>=2epsilon. For exact exits the sharper linear bound applies. This improves CST's fixed-budget uniform tail by quantifying the entire coverage-versus-code-budget curve and allowing seed-heterogeneous budgets.

Full unroll: fixed k, B=4k kernels (or all active level/node pairs if more levels), original input read-only, common state width W_j includes every retained bit, controller, history, flag and label. At round i compile every transition which may be selected, then one-hot route/absorb mux for output and state. A safe gate bound
    G_j <= I + sum_{i<=j}(R_i + sum_{v<=B}G_iv + O(B W_i)) + O(1).
Use widths max(in,out) or pad. All route discovery, rejected paths, query construction and actual SAT execution must be in the transitions or paid machine simulation; no actual-path gate sum substitutes for static union. I includes initialization and source adapters. L_j=O((G_j+1) log(m+G_j+2)) after hardwiring unused padding. If each fully routed stage costs N^(beta+o(1)), initialization N^(a+o(1)), horizon J=N^(d+o(1)), and max(a,beta+d)<h+1, then exact exit mass is <=N^(max(a,beta+d)-h-1+o(1)), hence tends to zero. Even bounded error <1/2 cannot give constant coverage exceeding twice its error by a fixed margin with such caps. Deterministic geometric hazard alpha>=N^(-r-o(1)) on remaining slice yields coverage >=1-(1-alpha)^J, so a uniformly charged horizon J=O(1/alpha) with constant coverage requires max(a,beta+r)>=h+1 in leading exponents. For J=O(log N), require max(a,beta)>=h+1. No independence of transitions needed, only actual conditional hazard.

Machine accounting is separate: serial uniform ordinary bounded-word bit-cost machine runs include initialization, all failed computations, queries, bit costs, communication, routing, source decoding and halt checking. A conservative circuit simulation of B_time steps is soft-O((N+B_time)^2) gates (e.g. scan prior writes/addresses for RAM, or standard tableau for multitape); then apply the same prefix bound to that circuit. No unproved near-linear RAM simulation or time-to-space improvement. Joint same-run T,S,CM<=(T+1)S; if input occupancy charged add N to S. Neither static circuit gates nor per-route description bits alone imply peak memory.

## 3. New route-entropy tradeoff for individually compiled exits
Suppose an exact deterministic route selector on this hard slice stops on E, |E|=e M>0. For each terminal route transcript r, let E_r be its actual set of exiting addresses, partition of E. Suppose there is a globally sound partial predictor P_r with code length L_r which exits on every address of E_r (it can also exit elsewhere soundly). Its full route guard, hardwired label if any, executed transitions, decoding and checks are part of the predictor. No assumption that selecting r is free, nor that predictor covers only E_r. Then s_r=|E_r|<L_r+u. Let R be actual route given exit, distribution p_r=s_r/|E|. Shannon entropy in bits:
    H(R|exit)=log2(e M)-E[log2 s_R | exit]
             >=log2(e M)-E[log2(L_R+u)|exit].
Hence the following two bounds hold:
    e M <= 2^H(R|exit) * 2^E[log2(L_R+u)|exit]
        <= 2^H(R|exit) * (E[L_R|exit]+u).                 (3)
For a prefix-free transcript alphabet of size b>=2, include stop symbol or otherwise ensure termination recognized from prefix. If route lengths d_r count symbols, entropy <= E[d_R|exit] log2 b by Kraft and KL nonnegativity (a subset of prefix-free routes remains prefix-free). Thus
    E[d_R|exit] log2 b + log2(E[L_R|exit]+u) >= log2(e M).  (4)
If only worst depth J is given, use H<=J log2 b for prefix-free routes. A non-prefix-free path list can instead encode stop with one additional symbol. Include arbitrary variable route/branch choices in the alphabet, not just kernel IDs. Equations (3)-(4) quantify the exact missing route-selection cost when an argument claims cheap paths rather than a common routed implementation. They do not charge this entropy as an independently additive runtime lower bound.

Example: constant exit fraction, mean per-route description length N^(beta+o(1)), fixed b, implies mean route length >= ((h+1-beta)log2 N-o(log N))/log2 b when beta<h+1. At a fixed depth J and mean code length L, coverage <=b^J(L+u)/M. Logarithmic routing depth can still encode many singleton routes, so this does not prove a superpolynomial stopping depth. Singleton predictors compare x with one m-bit address and output its hardwired genuine label. They have O(m) gates and O(m log m) bits; M such routes cover all x with H=m and depth m in a binary routing tree. Their labels, complete bank, address decoding, and selection/acquisition are not free. That example distinguishes (3) from the stronger common-circuit bound in section 2. It falsifies any claim that small per-path costs alone imply low total gates or a common exponent.

## 4. Marked P=NP argument
Only here assume P=NP and fix one ordinary deterministic SAT solver with arbitrary finite exponent p>=1, safe writable space <=O(Q^p) for encoded query Q. Each macrotransition with N^(gamma+o(1)) actual calls of max materialized encoded length N^(ell+o(1)), plus charged other work N^(c+o(1)), has time exponent <=max(c,gamma+p*ell), provided all construction, materialization, failed calls, routing/communication, bit arithmetic, decoders and initialization are accounted in c or calls. Peak space <= max retained state, buffers and actual solver scratch up to additive simultaneous occupancy (safe exponent max(s_ret,ell,p*ell,s_other)); CM<=(T+1)S. A virtual decoder adds its actual time per accessed bit and its scratch to the same ledger; cannot use free query answers.

For the hard canonical family, Bad verifier can enumerate M addresses and evaluate explicit <=M-bit code, then compute binomial sum using exact integer arithmetic; a generous polynomial time B^8 for B=M+N+2 suffices on an ordinary multitape machine (e.g. repeated scans and Pascal recurrence). Collapse the three blocks by paid deterministic-to-SAT compilation: let a=max(2,ceil(p)), c0=8, c_{i+1}=4a(c_i+1). With a standard quadratic Cook tableau and conservative sequential construction, this yields safe time soft-O(B^c3), same-run space <=time, CM<=soft-O(B^(2c3)), circuit gates <=soft-O((N+T)^2). These are loose caps, not optimal. Explicit acquisition/verification is polynomial in M, but exponent in N grows as (h+1)c3. No common h-independent exponent follows.

If one derives from the actual fixed-p solver an all-h common fully charged static prefix gate exponent A(p) with constant correct coverage and negligible error, choose fixed h>A(p), then N large: section 2 gives contradiction. Likewise a bounded-horizon geometric escape with common gate cost and valid hazard suffices; or a recurrence b(2h)<=b(h)+O_p(1) for infimal evaluator circuit exponent b(h) of this fixed family, which has b(h)>=h+1 and finite b(1) under the marked assumption. These targets are not consequences of P=NP established here. END MARKED ASSUMPTION.

## 5. Lower bounds and barriers
Cai-Watanabe, https://doi.org/10.1137/S0097539703422716, publisher abstract confirms for each fixed h a Sigma2^P language requiring >N^h circuits with alternating time N^(h^2+h). Our separate Sigma3 canonical family has robust partial coverage; no stronger statement about their original language.
FLMV https://doi.org/10.1145/1101821.1101822 establishes simultaneous deterministic random-access SAT time/space exclusions for time exponents below phi with associated small-space conditions. DvM https://doi.org/10.4230/DagSemProc.06111.20 pp7-9 visually checked Eq3-4, Lemma5 and Thm7: compatible all-input explicit deterministic QSAT_k excluded for tau+(k-1)sigma<k. Randomized QSAT_k lower bound has separate space threshold d(c,k) for c<k; not the deterministic inequality. New bounds here concern canonical language circuits and stopping mass, not full explicit QSAT. No actual simultaneous unrestricted crossing; manuscript CM extension not needed. Natural-proofs barrier https://eccc.weizmann.ac.il/report/1994/010/ depends on hardness premise, not assumed. Good(t) is large and useful against small ordinary circuits, coNP in explicit table length; under marked P=NP it becomes P-constructive, not a contradiction without an independent cryptographic premise. Algebrization https://doi.org/10.1145/1490270.1490272 remains unbypassed. Finite ordinary gate description and paid solver unroll are model-specific; a corresponding oracle gate can hide a label lookup, and a matched oracle-basis counting argument is still possible. The indispensable missing nonrelativizing implication is source-code-dependent control of the total charged routed prefix, not the code counting or entropy identities. No ETH/SETH or FP=#P.

## 6. Executed finite checks (Python 3)
```python
from math import comb,log2
from fractions import Fraction
from itertools import product
checks=0
for s in range(65):
 for L in range(1,33):
  for u in range(1,5):
   cum=bad=0
   for w in range(s+1):
    cum+=comb(s,w)
    if (cum<<(L+u)) <= (1<<s): bad+=comb(s,w)
   assert (bad<<(L+u)) <= (1<<s)
   checks+=1
print(checks)
book=[('0',255,0),('10',255,170),('110',15,5),('111',240,80)]
assert sum(Fraction(1,2**len(c)) for c,_,_ in book)==1
bad=0
for t in range(256):
 fail=False
 for c,mask,labels in book:
  s=mask.bit_count(); w=((labels^t)&mask).bit_count()
  if sum(comb(s,i) for i in range(w+1))<<(len(c)+2) <= 1<<s: fail=True
 bad+=fail
assert bad<=64
print(256,bad,256-bad)
routes=0
for assignment in product(range(4),repeat=8):
 counts=[assignment.count(i) for i in range(4)]
 p=[s/8 for s in counts if s]
 H=-sum(x*log2(x) for x in p)
 mean=sum(s*s for s in counts)/8
 assert H+log2(mean)>=3-1e-12
 routes+=1
print(routes)
```
Results: 8320 exact binomial calibration checks; 256 toy table census (18 fail, 238 qualify); 65536 four-route partitions checked for entropy/Jensen arithmetic. Toy codebook is a fixed predictor list, not an exhaustive circuit census; entropy check uses floats with tolerance. No SAT performance claimed.

## 7. Network and first OPEN
Delta extracts actual transition sources and prefix guards; Sigma proposes exits/route descriptors; Theta shares actual state and route muxes; Pi verifies exact labels or records error; G seeks source-aware common-prefix contraction with coverage at a charged clock; CLOCK logs complete routed gates, selected route descriptions, stopping mass, route entropy, discovery/failure time, peak S and CM. Do not infer unrestricted time/space from description length. First OPEN: prove from one fixed-p ordinary solver that one of the exact globally sound decision tracks has a common-cost fully routed prefix with constant coverage, or actual simultaneous full-QSAT caps below the published boundary. No new unrestricted forbidden-region entry. Proposed registry RLB-CPSE-SELECTIVE-ROUTE-ENTROPY; request coordinator integration via #328; do not edit shared files in this run. Independent review requested. P vs NP OPEN.
