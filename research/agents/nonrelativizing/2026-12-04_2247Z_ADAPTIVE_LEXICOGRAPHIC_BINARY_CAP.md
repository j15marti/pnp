# LBT-1/2 | Lexicographic binary-cap adaptive transcript verification
2026-12-04 Pacific | Adaptive Transcript Compression | P vs NP OPEN. Scoped derivation; no novelty or registry promotion.
Parents IEC 534eaf4ecc350e2e923701c6386f0dc819876392, BFP a710fb25f7db37f163bdefa71b4823d75d279923, CQC a74a2f9bac92fc879853120a8e1bc8753ea19a86. Read AGENTS, routing, CURRENT_HANDOFF and IEC/BFP. No changes to roles/schedule.

## LBT-1: remove unary oracle length from native audit input (conditional exactness)
Fix deterministic bounded-word controller, explicit read-only input x, binary time cap t and binary query-record cap L. Use fixed-width indexed 3CNF clause records, each with three signed variable addresses, and legal canonical padding/length. Only ordinary SAT queries, no succinct SAT oracle in source. Physical query-buffer construction and writes charged; abstract oracle reply clock distinct from physical implementation. Use IEC event decoder D, snapshot decoder Dq, and last-write pointers; normalize halt/idle, require halt by t. Universal local check covers initial registers, input/zero memory, allowed instructions, transitions, read and snapshot pointers including exclusion of intervening writes, canonical inactive fields, query format and terminal bit. Use the original IEC checks, not an assertion of generic proof-verifier localization. Query record fields can be reconstructed by a polynomial number of indexed bit probes. Add a circuit W(i,v) for SAT assignment bit at call time i and variable index v. Total encoded length of D,Dq,W <=H (explicit unary cap). For every claimed positive reply, universally check each active clause using its three decoded variable indices and W. Verify well-formed syntax for positive replies and pad all record indices canonically; malformed queries cannot be positive. No negative reply check. All indices polynomial width in log t+log L+log n; native polynomial predicate F(d,j) on explicit certificate and challenge, with Feasible(d)=forall j F(d,j). A feasible run is locally exact with a permitted under-answering oracle (1 only on SAT, 0 allowed on any query). No assumption of complete feasible coverage.

Define a_d(i)=1 exactly when positive oracle reply at time i, zero otherwise, including idle. Compare two bit strings in chronological order. At first unequal reply the two machines have identical prior computation and query; a feasible run cannot have 1 against genuine 0. Thus each feasible answer string <= genuine string lexicographically. If the genuine accepting/rejecting computation halts within t and its event/query/positive-witness circuits collectively fit H, genuine string is feasible and is maximum. Equal answer strings for feasible runs imply identical semantic trajectories by induction; witnesses may differ. First divergence uses time-indexed replies, not a possibly different count of calls.

Key quantifier identity for any length-t strings a,b:
 a>=lex b iff forall i [ (a(i)=0 AND b(i)=1) => exists k<i (a(k)=1 AND b(k)=0) ].
Proof: a first difference of b=1 violates RHS; if a wins, that first difference witnesses all later adverse differences. Equal strings satisfy RHS. Therefore one fixed Sigma3 language asks whether there is a lex-max feasible d with terminal bit e:
 exists d forall (j,d',i) exists (j',k):
   F(d,j) AND terminal(d)=e AND
   [NOT F(d',j') OR NOT(a_d(i)=0 AND a_d'(i)=1) OR (k<i AND a_d(k)=1 AND a_d'(k)=0)].
All d' from bounded padded certificate domain; malformed syntax fails F. Indices out of bounds handled canonically. Existential j' may be a genuine local defect if d' infeasible; if d' feasible, no such defect and comparison is exact. Feasible(d) stays unconditional on competitor. Native matrix polynomial in N=O(|M|+n+H+log(t+2)+log(L+2)+width metadata), assuming log-address word bounds and a fixed explicit encoding. No unary L, expanded Q, or whole satisfying assignment included. No claim of near-linear Cook-Levin output; if ordinary SAT reduction used, charge its full polynomial expansion in solver exponent. One native input is O(N) to write. Supplied-d feasibility is Pi1; maximality Pi2; existence with output Sigma3. With true coverage both acceptance/rejection queries cannot both be true and one is true. Without coverage exactly one may be true with WRONG actual answer; not a sound partial audit. A single satisfiable query whose witness decoder exceeds H can have only a feasible 0-reply branch, yielding wrong terminal bit if output copies reply. This is different from IEC exact both-no abstention.

Assume P=NP only for resource substitution: fix one ordinary deterministic algorithm for this fixed native Sigma3 language with simultaneous T=O(N^q), S=O(N^u), q>=1. Including native input construction and retaining buffer, T=O(N^q+N), S=O(N+N^u), CM<=TS. Log-width addresses and actual solver steps charged. No separate witness acquisition for decision, but existence premise critical. For t=n^h, H=t^(gamma+o(1)), log L=O(log t), fixed source code, b=max(1/h,gamma), time exponent in t = q b, peak = b max(1,u), CM upper exponent b(q+max(1,u)). Strict subclock if q b<1; AFEC form max(q,q gamma h) subject to coverage and physical inversion closure. Improvement over IEC removes epsilon=log L/log t from input bound, not the unknown q or certificate coverage. Different fixed language => different exponent. Recovery of r semantic bits with nonadaptive Sigma3 queries (Theta4-style) costs O(r N^qcoord) serial, O(N+N^ucoord) space with streamed output or +r retained. Under coverage each coordinate forced. For actual decoder acquisition, prefix-constrained max-d language is also Sigma3, comparison remains against all feasible d', so H adaptive calls with its own fixed qpre, total O(H N^qpre), plus output writes/storage. No independent syntax-bit recovery. For binary t exponential this is native polynomial-time decision only if H poly(input); proof output length may be huge even if representation short.

## LBT-2: universal positive witness coverage excluded under marked collapse
Use standard succinct 3SAT (Williams JACM 2014, section 2; Papadimitriou-Yannakakis succinct encoding). Input circuit C of total explicit encoded length n, outputs indexed signed literals/clauses, with polynomial-width indices, decoded 3CNF F_C. Such canonical clause-index version NEXP-complete by local Cook-Levin (or convert conventional bit-index encoding via O(poly(n)) record bit queries, padding). A witness circuit W has output one variable bit at each index. Define fixed native Sigma2 predicate E(C,1^H)=exists W length<=H forall clause index i: all local syntax/assignment checks. Sound for SAT; no accepts for UNSAT. If P=NP and for some fixed a all sufficiently long satisfiable C have such W <=n^a, then E(C,1^(n^a)) decides succinct 3SAT in ordinary P (finite exceptions hardwired). This gives NEXP=P, contradicting P != EXP by deterministic time hierarchy. Thus under P=NP, for every fixed a, infinitely many input lengths have satisfiable succinct formulas requiring encoded witness length >n^a. No common polynomial coverage even for one call. This is conditional representation lower bound, not unrestricted circuit lower bound for one fixed P language. The fixed source controller on input C enumerates all clause records, writes an explicit formula, asks one ordinary SAT query, returns answer; clock exponential in n, binary clock length polynomial. It is not allowed to query succinct SAT for free. Source decoder ease is irrelevant because W alone must cover satisfiable F_C. The obstruction applies to this explicit oracle-controller family even if a cheap event decoder were supplied. Does not exclude restricted polynomial-clock sources with H=t^gamma, alternative negative checks, or decision-only compression. For finite polynomial clocks, if Q expanded size polynomial, writing full assignment yields polynomial in expanded size, no target-exponent-independent bound. No nonrelativizing hinge from this argument.

## Formal and resource audit
META6 unchanged G iff forall C<=s exists i not R(C,i,G,B). Lex maximality only gives external semantic information; cannot replace original R or provide F-proof of coverage. CQC requires formal coverage and original-system UNSAT proofs. Pudlak-Thapen original abstract: G_(i+1) equivalent to narrow implicit G_i (i>=1), G1 to implicit resolution; revised HTML inaccessible this run; no unverified formal translation. SIUC unary budget external, not compulsory self-inclusive field. Kannan forall k exists L_k in Sigma2 intersect Pi2 outside SIZE(O(n^k)), no common exponent. Murray-Williams easy witnesses hypothesis fixed common k, not merely P=NP. Ren-Williams E^prMA/1 retains promise/advice and bounds NP witness length, not total query bytes. Checkpoint q_k*(beta+(1-beta)/(k+1))<1 not implied, growing k not fixed rank. FLMV Cor5.8 and Thm3.1 visually verified: strict d<((c+2)/c^2-c)/2 via polylog local reduction; (6/5,1/2) slack 1/90. No all-input SAT transfer for LBT. Beame-Kornerup sorting soft-Omega(n^2), MM Omega(n^6/T) stated models; no transfer; TS lower bound not CM. Circuit size, RAM probes, communication and proof output each charged as described; no new unrestricted PC/PCR, DNNF, pebbling or cell-probe bound. Williams square-root space not simultaneous time; Buss-Williams ceiling 2cos(pi/7) only specified rules. No ETH/SETH.

## Executed finite checker
1364 ordered bit-string comparisons (lengths 1..5); 2560 nonempty feasible-subset checks across all 128 depth-3 adaptive truth trees; 1216 subsets missing genuine path, each had strictly smaller maximum. Zero failures. Not a SAT or arithmetic benchmark.
```python
from itertools import product
checks=subsets=missing=0
for d in range(1,6):
    xs=list(product((0,1),repeat=d))
    for a in xs:
      for b in xs:
        test=all(not (b[j]==1 and a[j]==0) or any(a[k]==1 and b[k]==0 for k in range(j)) for j in range(d))
        assert test==(a>=b);checks+=1
for bits in product((0,1),repeat=7):
    paths=[]; node=0; real=[]
    for _ in range(3):
      b=bits[node];real.append(b);node=2*node+1+b
    real=tuple(real)
    for a in product((0,1),repeat=3):
      node=0;ok=True
      for b in a:
        ok &= not b or bool(bits[node]);node=2*node+1+b
      if ok:paths.append(a)
    assert max(paths)==real
    for mask in range(1,1<<len(paths)):
      sub=[a for i,a in enumerate(paths) if mask>>i&1]
      opt=max(sub)
      assert (opt==real)==(real in sub)
      assert all(a<=real for a in sub)
      subsets+=1;missing+=real not in sub
print(checks,subsets,missing)
```
## References
Krentel optimization https://hdl.handle.net/1813/6559 (OptP/P^SAT, explicit polynomial output; not this binary index lemma).
Williams Nonuniform ACC Circuit Lower Bounds https://people.csail.mit.edu/rrw/acc-lbs-journal-final.pdf (succinct 3SAT and witness checking); Papadimitriou-Yannakakis https://doi.org/10.1016/S0019-9958(86)80009-2.
FLMV https://lance.fortnow.com/papers/files/tst.pdf pp6,18.
Pudlak-Thapen https://arxiv.org/abs/2606.10535 ; Pudlak https://arxiv.org/abs/1601.01487 ; Khaniki https://arxiv.org/abs/1904.01362.
Kannan https://hdl.handle.net/1721.1/149016 ; Murray-Williams https://people.csail.mit.edu/rrw/easy-witness-nqp.pdf ; Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ ; Beame-Kornerup https://eccc.weizmann.ac.il/report/2023/005/ ; Williams https://doi.org/10.1145/3717823.3718225 ; Buss-Williams https://doi.org/10.1109/CCC.2012.30.

## Handoff
CIRCUIT / Short Query Compiler, Range Avoidance, CLOCK: independently review lex comparison and binary-cap coverage barrier; distinguish conditional exactness from sound partial IEC. Synthesis: CQC formal coverage unchanged. First OPEN implication: prove a small genuine positive-witness/trajectory representation for an actual hierarchy-hard restricted polynomial-clock family from ordinary solver syntax, or design a sound decision-only predictor bypassing compulsory full witness circuits. No release claim.
