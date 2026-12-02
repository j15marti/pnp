# TEC-1 | Totalized event checkpoints and longest-excursion speedup
2026-12-02 02:46 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE, independent review pending. P vs NP OPEN. No priority or public resolution claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; revised manuscript first 105 lines; CMW-1 pinned ee6d50cb6709e1e06f1961a7466e423e962678b1; GJT-1 pinned 5bb3a41bc8fc38b98cbb7a133e6aaaacf268b (guarded jump reconstruction differs: no jump circuits or full trace assumed here); recent RCW-2/SEI peer metadata and registry tail. External/native intake incomplete; native IDs N/A.

## 1. Totalization lemma
Fix a uniform ordinary deterministic program with read-only random-access original input x of N encoded bits, polynomial time T, canonical complete writable configuration encoding including clocks, addresses, caches and ownership. Assume an exact bounded-bit implementation: starting from a supplied s-bit canonical boundary state, replay for at most L charged steps, perform event tests, and return its next canonical boundary state (if it fits s bits), or a designated halt/overflow state. Include initialization, malformed encoding checks, event tests, simulation, decoding, output serialization, addressing, and any cap checks in soft-O(s+L) time. The input remains read-only, no free oracle; the sparse dictionary/faithful serialization and bounded growth contract in the manuscript is one sufficient implementation with incremental occupied-width counters. On fake starts, never assume the real-run space cap: terminate on malformed input or at the explicit L timeout, returning overflow; halt and overflow are absorbing. All possible s-bit descriptions are thus in the domain of a total deterministic map F_x; malformed descriptions can map to overflow. All time counters needed by the original program are part of the state. No uncharged preprocessing. On the genuine execution only, suppose the small initial state reaches the next genuine boundary or halts within each L budget, has at most J such macrosteps, and never overflows; the output is then the halt bit at F_x^J(s0). An upper bound J, not its actual value, is sufficient. The schedule may be input/state dependent and discovered while replaying. There is no assumption that fake starts have inexpensive *genuine* future checkpoints.

For fixed k>=2, put d=k-1 and m=ceil(J^(1/d)), padding to m^d using the absorbing halt states. Then there is a uniform k-block alternating verifier in either polarity with branch time
 B=soft-O_k(m(s+log J)+L+s).
This uses no SAT calls and needs no deterministic discovery of complete banks.

Proof: let R_P(a,n) mean P(F_x^n(a)), where P is an endpoint predicate, either halt acceptance at the root or equality/inequality to a supplied s-bit endpoint below. For a partition n=n1+...+nm, a bank y=(y1,...,ym) with y0=a has edge predicates E_i=[F_x^ni(y_(i-1))=y_i]. Because F_x is total and deterministic there is exactly one bank with every E_i true. Thus
 R_P(a,n) iff EXISTS y: P(ym) AND FORALL i E_i,
 R_P(a,n) iff FORALL y: P(ym) OR EXISTS i NOT E_i.
The second follows because the actual bank is the only all-correct bank. Both identities hold for every fabricated start and endpoint, including overflow. Recursively subdivide each edge into m equal macrostep intervals, use the opposite first quantifier on the child's equality (or inequality) predicate. The index and next bank have the same polarity and merge. After d banks and one final index, evaluate one macrostep by actual capped replay. Invalid index encodings (if any) are neutral for their quantifier, and malformed banks are covered by totalization. Exactly k blocks suffice, starting either polarity. Bank writing, retaining incoming endpoint, routing, comparison and index bits cost soft-O_k(m(s+log J)); the leaf costs soft-O(L+s). The final output predicate must be cheap, e.g. read the normalized halt bit. No trace decoder or full-state reconstruction outside the selected leaf is invoked.

## 2. Longest-excursion corollary
Let R be an all-input cap on the longest contiguous run of genuine, nonhalt configurations whose charged encoding width exceeds s (initial boundary small). Assume width can be monitored during replay with charged polylog overhead; this is not a promise about fake starts. For any uniform integer delay 1<=W<=T, define the event as the first small configuration after W transitions, or halt earlier. On genuine paths, next event occurs within W+R+1 steps, and there are at most ceil(T/W)+1 macrosteps. On other states truncate at the same limit and return overflow. Therefore
 B=soft-O_k(W+R+s+s (T/W+1)^(1/(k-1))).
Choose W near (T s^(k-1))^(1/k) when 1<=s<=T. Then
 B=soft-O_k(R+(T s^(k-1))^(1/k)).
This uses s as the low-boundary threshold, NOT peak workspace. It can improve the earlier periodic-release estimate max(a,b/(k-1)) by grouping multiple cycles per macrostep. If s=N^(eta+o(1)), T=N^(tau+o(1)), R=N^(rho+o(1)), eta<=tau, the sufficient alternating exponent is z=max(rho,(tau+(k-1)eta)/k). If actual peak S=N^sigma, eta can be strictly smaller than sigma. Example hypothetical k=3,tau=2.1,sigma=.9,eta=.1,rho=.9 gives classical z=1.3, excursion z=.9. These are NOT caps derived for QSAT. Constant-output periodic programs give trivial unrestricted decision escapes, not lower bounds on arbitrary computation. The lemma does not claim low R follows from small CM: a long sustained plateau remains possible, and CM/s is only a crude upper bound.

## 3. Transfer and ledger
For an all-input uniform QSAT_k solver in the compatible random-access model, including virtual bit-local access, cheap initialization and correct handling of invalid inputs, a profile with rho<1 and tau+(k-1)eta<k would be impossible: compose the universal-first verifier with the bit-local quasilinear reduction from arbitrary Sigma_kTIME[n], obtaining Pi_kTIME[o(n)], contrary to Lemma 5 of Diehl-van Melkebeek. Verified original PDF pp.7-9, Eq(3)-(4), Lemma5, Thm7, https://doi.org/10.4230/DagSemProc.06111.20. Virtual bits cost polylog per access; preserve original encoded N. This is a new profile-dependent exclusion conditional on the stated solver model, not an actual crossing. It closes CMW-1's fabricated-state soundness gap for this event subclass without demanding small checkpoints on fake trajectories.

For ordinary serial execution of totalized macrosteps, time <= actual acquisition A + soft-O(J(s+L)); peak space <= O(N+T_serial) under bounded-bit growth; CM <= (T_serial+1)(S+1), ordinary Boolean simulation gates conservative O((N+T_serial)^3) in compatible bounded-bit RAM. Alternating verifier branch T<=B, writable S<=soft-O(B) from charged writes and retained banks, CM<=O(B^2) per branch; this does not turn alternating computation into a size-B deterministic circuit. All bank guesses are charged in alternating time, not acquired as deterministic advice. No independent minima. Any source discovery/preprocessing A is charged; for strict diagonalization the branch-access implementation and any mandatory preprocessing must also fit o(N), no full input scan for free.

MARKED contradiction assumption: assume ordinary P=NP and choose one uniform SAT solver with arbitrary finite exponent p>=1 before k or circuit-hardness h. Standard collapse pays explicit SAT queries and their sizes; for a given run charge T=A+sum_i O(Q_i^p), including failures, preparation and decoding, S<=O(N+T), CM<=(T+1)(S+1). No common bound on low-state threshold eta_k or longest high-width excursion rho_k follows. First OPEN: derive from that fixed solver a uniform all-input QSAT_k event profile with rho_k<1 and tau_k+(k-1)eta_k<k for some fixed k, or a genuinely semantic decision contraction b(2h)<=b(h)+O_p(1). END ASSUMPTION.

Kannan/Cai-Watanabe gives explicit Sigma_2^P circuit hardness >N^h with hardness-dependent time O(N^(h^2+h)); h distinct from k. No common exponent compression obtained. FLMV (https://doi.org/10.1145/1101821.1101822) excludes simultaneous time-small-space profiles, not every p. Williams square-root-space (https://doi.org/10.1145/3717823.3718225) is space-only simulation, not compatible fast macro caps. The totalization identities hold even relative to a charged oracle transition, so they do not themselves overcome relativization. No large constructive useful circuit property, no algebrization bypass. Indispensable nonrelativizing step remains actual ordinary Boolean source-dependent low-boundary or semantic contraction. No ETH/SETH, FP=#P, or cryptographic hardness premise.

## 4. Reproducible check (executed)
All 64 maps on three ordinary boundary states plus absorbing overflow, all 4 starts, lengths 0..6, all 16 endpoint predicates, depths 0..3, both polarities: 229376 exact comparisons, zero discrepancies. The exhaustive game includes fabricated banks; finite test verifies identities, not the asymptotic transfer. Code:
```python
from functools import lru_cache
from itertools import product
checks = 0
for image in product(range(4), repeat=3):
    F = image + (3,)
    @lru_cache(None)
    def actual(a,n):
        return a if n == 0 else actual(F[a],n-1)
    @lru_cache(None)
    def game(a,n,mask,d,exist):
        if d == 0 or n < 2:
            return bool(mask >> actual(a,n) & 1)
        lengths=(n//2,n-n//2)
        for bank in product(range(4),repeat=2):
            left=(a,bank[0]); right=bank
            endgood=bool(mask >> bank[-1] & 1)
            if exist:
                win=endgood and all(game(u,l,1<<v,d-1,False)
                    for u,v,l in zip(left,right,lengths))
                if win: return True
            else:
                win=endgood or any(game(u,l,15^(1<<v),d-1,True)
                    for u,v,l in zip(left,right,lengths))
                if not win: return False
        return not exist
    for a,n,mask,d,side in product(range(4),range(7),range(16),range(4),(False,True)):
        assert game(a,n,mask,d,side)==bool(mask>>actual(a,n)&1)
        checks+=1
print(checks)
```
Actual unrestricted forbidden-region entry: NONE. Registry candidate RLB-TEC-EXCURSION. Receiver: Proof Synthesis / Alternation Trading; independently check totalization, event implementation, and bit-local transfer before manuscript import.
