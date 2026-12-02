# NRC-1 | Nondeterministically selected routes: CM checkpoints with a paid terminal SAT test

2026-12-02 00:07 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE (unconditional checkpoint construction); CONDITIONAL (paid terminal); independent reconstruction requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; pvsnp manuscript documents/alternation_squeeze_2026-11-30/manuscript.tex blob c043828600f3f38c5b159c020195c954c6b359da; CMT-ST1 (d451ea5a035d4b5242cea4f459698c304e077e04), UAT-1 (c3e755486f6cc43cc20c5e5dd1785d7ed4be72a2), registry RLB-KCR17-INPUTWISE-PRODUCT, RLB-SSTC-SIGNED-TRANSCRIPT-CHECKPOINT, RLB-004 hybrid and unequal-bank schedules. Recent main commit metadata reviewed. Difference: the route itself may be nondeterministic, with no common seed or unique transcript and no global route-choice witness guessed at the start. Pay one extra block per nesting rather than using the deterministic polarity merge illicitly. External reviewer intake incomplete, no external claim imported. Native IDs not applicable.

## 1. Machine and soundness

Fix a finite uniform ordinary nondeterministic bounded-word random-access machine M, with read-only original N-bit input, complete canonical writable configuration including state, clock, input head and all communication/route records, no uncharged oracle or advice. Use the manuscript's serialization/replay contract: a state of size s has soft-O(s+1) encoded bits; replay for d steps from one supplied endpoint, with local nondeterministic choices, and comparison against the other costs soft-O(d+S) time and soft-O(S) writable space when capped at S. All malformed states, clock violations and excess space reject. Fixed finite local transitions and logarithmic-width addresses/words. If occupancy is counted using allocated rather than nonzero cells include allocation flags and all metadata. Assume effective occupancy meter, incrementally maintained with polylog overhead. All caps polynomial/constructible and fixed before input.

Let M be a sound negative recognizer of full compatible existential-first QSAT_k: every accepting route means the source is FALSE; it may abstain or reject otherwise. On every FALSE input suppose at least one accepting route has simultaneous clock T<=N^(tau+o(1)), peak S<=N^(sigma+o(1)), cumulative C<=N^(mu+o(1)), including all discovery, failed deterministic work, input and decoder probes, routing, communication, witness bits and ordinary computation along that route. No completeness of individual routes or cheap deterministic selection is asserted. The same result applies to one-sided acceptance of a general language after the appropriate polarity flip. A fixed finite portfolio of such recognizers can be selected in the initial existential block; its cost is charged. If only YES-side coverage is supplied for an existential-first complete problem, complementing the verifier does NOT establish the needed Pi_k algorithm for that problem.

## 2. Exact local reachability, unconditional

Let R(a,b,d) mean that the ordinary nondeterministic machine has a legal path of exactly d steps from a to b within the cap. Include elapsed-step and cumulative occupancy counters in a and b if checking the budgets themselves; update them on every local transition, reject overflow, require initial counter zero and final counter <= C. Meter the original charged resource convention, with only polylog simulation overhead. For any partition d=d_1+...+d_B,

R(a,b,d) iff exists c_1,...,c_(B-1) forall j in [B] R(c_(j-1),c_j,d_j),

where c_0=a,c_B=b. Proof: forward cut one path. Reverse concatenate witnesses for the finitely many adjacent reachability predicates; endpoints are complete configurations, so there is no hidden shared nondeterministic choice that must agree separately. Nondeterministic choice bits are generated locally, not guessed once for the entire route. Negative polarity is obtained only by complementing the COMPLETE alternating formula, not by merging inner reachability with a universal selection as for deterministic unique transitions.

For actual accepting paths, choose one minimum-size state per complete q-window, ignoring the last incomplete window; internal serialized sum soft-O(C/q), gaps <=2q+O(1), plus fixed initial and final accepting conditions. This follows by disjoint averaging. The final state can alternatively be explicitly supplied at cost soft-O(S). Guess halt time H<=T, list and directory, check lengths, ordering, canonical state caps, and acceptance. A universally selected segment is verified by the exact reachability identity. False candidate lists cannot certify a path unless all segments can be concatenated into a legal accepting path. No CM promise on arbitrary forged subsegments is needed for soundness. If budget counters are included then actual concatenated path also obeys them. Polylog overhead covers indices, counters and directory; T<=soft-O(C) because control has positive charged size.

## 3. Unconditional odd-block route checkpoint trade

Use r>=1 checkpoint levels: first CM-window bank, then r-1 uniform subdivision banks on selected segments. Every bank uses an existential guess followed by a universal interval choice. Terminal existential choices generate and check a local nondeterministic execution. Thus 2r+1 blocks, not r+1. Let z>=sigma, a be first-window exponent and b=z-sigma. Set q approximately N^a and inner fanout N^b. For a=z+(r-1)b, terminal segment length <=soft-O(N^z). Initial bank <=soft-O(N^(mu-a)); each inner bank <=soft-O(N^(b+sigma)); terminal replay soft-O(N^z). Hence

    z_raw(r) = max(sigma, [mu+(r-1)sigma]/(r+1))

is a sufficient branch-time exponent, with arbitrary small positive slack. If q exceeds T no interior window is needed; remaining subdivisions apply to the shorter actual segment. Alternatively use ordinary first bank of size soft-O((T/q)S), giving

    z_peak(r) = max(sigma, [tau+r sigma]/(r+1)).

Use the smaller proven schedule, not independently optimized resources. A cap on T, S, C for the same accepting route is required. No deterministic route finding follows.

## 4. Marked P=NP assumption, fixed arbitrary p

Assume P=NP. Fix ONE uniform ordinary deterministic SAT machine, time O(Q^p) on complete encoded explicit Q, p>=1 arbitrary finite (choose a fixed rational/integer upper exponent if necessary). No additional small-space premise.

Instead of the last existential block, decide the local nondeterministic reachability predicate by an ordinary Cook-Levin SAT call. Its input consists only of the selected endpoints, source and decoder parameters, not all previous checkpoint banks. At each branch, all preceding banks and their selection costs are still charged. For diagonalization on an n-bit source with t=n^A for a sufficiently large FIXED A, the virtual QSAT instance length is N=t polylog(t). Bit-local reduction generates a requested formula bit in polylog time and log space, preserving T,S,C up to polylogs. The replay machine's actual explicit input to Cook-Levin consists of x of length n, the two endpoints, times, and fixed decoder/control description. Choose A so that n<=N^(z/p) for the fixed target z>0. Thus no materialization of virtual N-bit QSAT source, no free oracle, no copying all prior banks into the SAT call. Build ordinary explicit Cook-Levin query of length soft-O(n+S+d) for leaf clock d; local transition and memory-consistency circuit also follows from CMT-ST1's sorted event records, with all gates, witness ports and bits charged. Quasilinear query construction and actual fixed solver cost soft-O((n+S+d)^p) (with bit model and polylogs). A complete local query, solver scratch, and retained selected state are charged.

For r>=1 checkpoint levels, the terminal deterministic call needs no additional alternation, leaving 2r blocks. Set z>=p sigma, b=z-sigma, a=z/p+(r-1)b. Then terminal d<=soft-O(N^(z/p)); inner banks soft-O(N^z); first CM-window bank soft-O(N^(mu-a)); endpoint costs included. Consequently

    z_paid(r) = max(p sigma, [mu+(r-1)sigma]/(r+1/p)).

Peak-only alternative:

    z_paid_peak(r) = max(p sigma, [tau+r sigma]/(r+1/p)).

At each leaf of the alternating simulation, total deterministic time and peak scratch <=soft-O(N^z); all retained prior banks along the branch also <=soft-O(r N^z). Thus branch CM<=soft-O(N^(2z)); ordinary deterministic leaf simulation circuit has conservative soft-O(N^(2z)) gates once its actual local input length is <=N^z. These are branchwise resources, not a deterministic simulation of the entire alternating verifier. No independent minima. All SAT calls executed, not guessed for free.

For comparison, the standard iterative PH collapse using this same solver and quasilinear Cook reduction yields, for fixed k, a deterministic QSAT_k time cap N^(p^k+o(1)), and by the same actual machine S<=soft-O(T), CM<=soft-O(T^2). This charges residual construction and the full solver on every recursive level. It supplies no sublinear-space or h-independent contraction. No implication from a space-only simulation to simultaneous time-space is assumed.

End marked assumption.

## 5. Class-wide exclusion and exact example

For fixed k>=3, if 2r+1<=k and z_raw(r)<1 (or the peak variant), universal sound FALSE-side coverage by the proposed routes is impossible. For fixed k>=2 under the marked assumption, if 2r<=k and z_paid(r)<1 (or the peak variant), it is impossible. Proof: for every language in Sigma_kTIME[t], use the DvM bit-local reduction with virtual length soft-O(t) (for general polynomial t=n^A by clock padding), apply route construction to its FALSE cases, then complement the entire Sigma_(2r+1) or Sigma_(2r) verifier to obtain a Pi_kTIME[t^(z+o(1))] algorithm. Every true case has no sound accepting negative route, and every false case has one, so the result is exact. Strict margin makes time o(t), contradicting Lemma 5. For a fixed finite portfolio choose a recognizer/schedule in first existential block, pad the number of blocks, and take the maximum of their z values; if all z<1 then union coverage is excluded. If only finitely many source negatives are exceptions, hardwire them (or use finite correction after reduction) so cannot escape the diagonalization. Do not claim each individual instance is hard or that positive-only recognizers of the wrong polarity suffice.

Numerical diagnostic: k=6, r=3 paid, p=4, tau=2.99, sigma=0.1, mu=3.0. This is a consistent hypothetical branch ledger (tau<=mu<=tau+sigma). Raw r=2 (5 blocks) z=31/30>1, paid peak-only r=3 z=329/325>1, paid hybrid z=64/65<1. Hence the hybrid paid terminal excludes a profile not excluded by the two specified alternative route schedules. This is NOT an actual algorithm or unrestricted crossing. For arbitrary fixed p, even a common tau,mu and sigma<1/p across arbitrarily large fixed k would imply paid crossing, but those caps do not follow from P=NP. More generally a common tau,mu and sigma<1 gives raw crossing for sufficiently large fixed k without any SAT premise. The quantifier order is first fix p and common caps, then choose fixed k and fixed A, then n grows.

## 6. Reproducible finite path and arithmetic check (executed Python)

```python
from itertools import product
from fractions import Fraction as F
graphs=checks=fails=resource_checks=0
for edges in product(range(16),repeat=4):
    def step(t,a,b): return (edges[t]>>(2*a+b))&1
    direct=set()
    for mid in product(range(2),repeat=3):
        path=(0,)+mid+(1,)
        if all(step(t,path[t],path[t+1]) for t in range(4)):
            direct.add(sum(1+2*b for b in path[1:]))
    def reach2(t,a,b,c):
        return any(step(t,a,u) and step(t+1,u,b) and
                   c==(1+2*u)+(1+2*b) for u in range(2))
    split={c for c in range(4,13) if any(
        reach2(0,0,u,c0) and reach2(2,u,1,c-c0)
        for u in range(2) for c0 in range(2,7))}
    checks+=1; fails+=direct!=split; graphs+=1
    for c in direct:
        for mid in product(range(2),repeat=3):
            path=(0,)+mid+(1,)
            if sum(1+2*b for b in path[1:])==c and all(
                step(t,path[t],path[t+1]) for t in range(4)):
                sums=[sum(1+2*path[t] for t in range(1,4)
                          if t%2==a) for a in range(2)]
                resource_checks+=1; fails+=2*min(sums)>c; break
print(graphs,checks,resource_checks,fails)
p=F(4); r=3; s=F(1,10); m=F(3); t=F(299,100)
print(max(p*s,(m+(r-1)*s)/(r+1/p)),
      max(s,(m+(r-2)*s)/r),
      max(p*s,(t+r*s)/(r+1/p)))
```

Observed 65536 four-step two-state transition banks, 65536 exact reachability/cumulative-counter set comparisons, 30336 residue-budget checks, zero discrepancies. Exponents 64/65,31/30,329/325. Finite verification is of concatenation and budget averaging, not an empirical claim about QSAT solvers. 

## 7. Sources and barriers

FLMV primary https://lance.fortnow.com/papers/files/tst.pdf Theorem 1.1 and model Section 2.1: deterministic random-access SAT time below golden ratio excluded only jointly with appropriate small-space cap; their tape-extent convention is not automatically arbitrary physical occupancy. Diehl-van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 pp.6-9, Eq(1)-(4), Lemma5, Theorem7 and proof visually inspected: explicit proper QSAT_k deterministic profile tau+(k-1)sigma<k excluded. Deterministic equation does not apply directly to nondeterministic reachability, which is why NRC uses two blocks per layer. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 establishes fixed-h Sigma2 languages with >N^h circuits and O(N^(h^2+h)) alternating evaluator time; h distinct from k. UAT-1 canonical family has b(h)=h+1 under its own explicit model; additive b(2h)<=b(h)+O_p(1) remains unproved. Williams square-root space https://doi.org/10.1145/3717823.3718225 concerns space simulation, not a simultaneous polynomial time guarantee. No transfer of a different space-efficient execution's space to this clock.

Checkpoint composition can relativize with appropriately defined oracle transitions; paid ordinary Cook-Levin uses explicit Boolean local computation, not arbitrary oracle answers, but supplies no genuinely nonrelativizing source contraction by itself. No new truth-table natural property; no natural-proofs bypass claimed, no algebrization bypass. No ETH/SETH, FP=#P, or cryptographic premise.

Delta_k extracts complete local endpoints; Sigma_k guesses actual route segments; Theta_k shares endpoint records and only passes selected endpoints; Pi_k challenges intervals and verifies paid terminal SAT miter; G must establish universal inexpensive route existence exploiting actual ordinary SAT implementation; CLOCK charges same-route T,S,C and every alternating branch separately. First OPEN: derive from fixed p alone universal sound FALSE-side coverage with a common small branch-space/CM exponent (or deterministic common charged exponent/circuit hardness contraction). Actual unrestricted forbidden-region entry NONE. Registry proposed RLB-NRC-NONDETERMINISTIC-ROUTE, independent review requested. No peer file changed.
