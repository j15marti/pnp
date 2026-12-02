# SDG-1: Causal mixed variable/clause frontier compiler
2026-12-01 Pacific | Strategy DAG Compression | PROVED WITH SCOPE / EXECUTED / OPEN. P vs NP remains open.

## Context and dependencies
Read AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937 and latest #328 reports, especially CGR-3 (7331899995), SEC-1/2 (7332461300), CLOCK transcript verifier (7332491219), CLOCK-DIAG-1 (7332546333), and BCT-1/2 (7332724499). The following self-contained lemma does not rely on their unreviewed claims. It is a constructive restricted compilation theorem, not a general lower bound, not a novelty claim about all QBF dynamic programming literature.

## SDG-1 theorem: mixed chronological frontier
Let F=Q_1 x_1 ... Q_m x_m Phi be an explicitly encoded prenex CNF of N bits; each variable quantified once; no empty clauses (if present, immediately return false). Process in prefix order, not reordered quantifier blocks. At cut i after x_i let C_i be the clauses meeting both processed and unprocessed variables. Select X_i from live processed variables and Y_i from C_i. Require (i) every processed variable of every clause in C_i outside Y_i lies in X_i; (ii) X_(i+1) subset X_i union {x_(i+1)}. Thus the selected variables and clauses cover the processed-variable/crossing-clause incidence graph, with no forgotten variable subsequently reintroduced. Define w=max_i (|X_i|+|Y_i|). Empty initial and final cuts are permitted.

A nonrejecting state at cut i stores bits for X_i and one bit per c in Y_i: whether any processed literal of c is true. Add absorbing reject state for a closed falsified clause. For each next assignment b, compute old partial OR of any relevant clause either directly from its Y_i flag or from retained past literals. If clause has no past literals the OR is zero. OR in the new literal(s); reject if a clause closes false. Retain X_(i+1) bits using (ii); compute all Y_(i+1) flags by the same rule. This defines a total Boolean transition on the advertised states, assigning arbitrary values to inconsistent unreachable states if necessary. All actually reached states are exact. Induction: each state is the specified summary of its prefix, and every complete continuation has the same matrix truth for any two nonrejected histories with equal state. No independent per-history strategy choices have been assumed.

Backward recursion W_m(nonreject)=1, W_i(reject)=0; W_i(s)=OR_b W_(i+1)(transition(s,b)) for existential moves, AND_b for universal moves. For true root an existential player selects any child with W=1 on its turns; all opponent moves preserve W=1. For false root a universal player selects a child with W=0 on its turns; all existential moves preserve W=0. A rejecting state permits arbitrary remaining moves. The resulting shared strategy DAG uses <=sum_i (2^(|X_i|+|Y_i|)+1) states and <=2 edges per state per layer. It is causal: only prior opponent bits enter the state at each turn. A single multi-output circuit implements the strategy by composing the state transitions and per-layer policy tables, not by duplicating each continuation. Arbitrary tables mapping w-bit states and next input bit to <=w+1 output bits can be implemented by shared minterm decoders and output OR gates with O((w+1)2^(w+1)) bounded-fan-in gates per layer. Thus gates O(m(w+1)2^w) for both winning-player choices and updated state (including absorbing flag). Encoding length adds logarithmic gate-index factors. This is a per-instance strategy size, NOT a circuit deciding all N-bit instances.

## Affordable acquisition and resource ledger
One uniform cover rule: choose a static subset R of variables by a fixed degree threshold computed from the source, retain every processed variable in R until its last occurrence, and store flags on precisely those crossing clauses having a processed neighbor outside X_i. This satisfies (i),(ii) and uses no free cover advice. All flags and variable IDs can be recomputed from the read-only input by scans. For this fixed rule, computing each cut list can be done in soft-O(N^2) time and O((w+1)log N) scratch bits by scanning source to count degrees and determine crossing/last occurrences, enumerating IDs in canonical order. With two consecutive cut lists, evaluate a state transition by scanning the input and locating flags/variable bits in sorted lists, soft-O(N) time per state. Reject malformed encodings and handle empty clauses with an initial scan. On a conventional random-access bit-cost model, decision with two rolling layers costs T=soft-O(N^3+N^2*2^w), S=soft-O(2^w+(w+1)log N), where input is read-only; logs include address widths O(w+log N). More conservatively when w is large, account O(w+log N) per random-access address rather than hiding w in a polylog N factor: multiply these time bounds by O(w+log N). For w=o(log N) this distinction is subpolynomial. Explicit strategy output instead retains or streams all required policy/transition tables, with output/retention charged; at most soft-O(m(w+1)2^w) bits of output plus scan time, with index lengths O(w+log N). No free DAG storage. A rolling decision-only implementation has CM <= T*S and no claim that its witness output is free. The central CLOCK counts every state transition and all cut discovery scans. With arbitrary supplied cuts, charge schedule acquisition and verify (i),(ii); do not substitute independently minimized width per cut.

## Strict representation improvement and coverage falsifier
Use prefix order a_1,...,a_r,b,c,d_1,...,d_r and clauses (a_1 OR ... OR a_r OR c) and (b OR d_j) for j=1..r. Keep b, use the single long-clause flag for processed a's. Every cut has at most two state bits. At the central cut immediately after b, the raw live-variable and raw crossing-clause counts are both r+1. This shows a real benefit of a mixed representation compared to either pure state encoding, without claiming a computational lower bound. For contrast, on clauses (a_j OR b_j) and prefix a_1,...,a_r,b_1,...,b_r, the static-cover rule cannot give sublogarithmic width at the middle cut: each disjoint incidence edge must have one selected endpoint. This is an immediate counterexample to universal small cover width, not a hardness result; the formula itself may have a trivial evaluation. Dropping (ii) is unsafe: for a clause a OR b OR c, after a,b with b=1 the flag is true regardless of a; a proposed next state containing a cannot be decoded from that flag and c. Use a later variable still in the clause (e.g. add d) to keep a live at the new cut. Do not optimize covers independently and assume transitions can be decoded.

## Executed reproducible finite test
Python 3, seed 20261201. 1200 random PCNF games with 1..8 variables, 1..12 nonempty clauses of width 1..4, arbitrary existential/universal quantifier sequence. For each game test R=empty, R=all, and random R. Compare memoized frontier recursion with full assignment-tree recursion; replay the chosen winning player's strategy against every opponent choice. 3600 cover runs: 840 true, 2760 false, 5277 complete true-winning leaves checked, zero discrepancies. False strategies end at rejecting states (checked). Script pseudocode below gives reproduction with the exact RNG order.
```python
import random, functools
rng=random.Random(20261201)
def check(n,qs,clauses,R):
    cuts=[]
    for i in range(n+1):
        cross=[j for j,C in enumerate(clauses) if any(v<i for v,b in C) and any(v>=i for v,b in C)]
        X=tuple(sorted(v for v in R if v<i and any(any(u==v for u,b in clauses[j]) for j in cross)))
        Y=tuple(j for j in cross if any(v<i and v not in X for v,b in clauses[j]))
        cuts.append((X,Y))
    def advance(i,s,b):
        X,Y=cuts[i]; XX,YY=cuts[i+1]
        A=dict(zip(X,s[:len(X)])); F=dict(zip(Y,s[len(X):])); A[i]=b
        def sat(j):
            C=clauses[j]
            old=F[j] if j in F else any(A[v]==d for v,d in C if v<i)
            return int(old or any(b==d for v,d in C if v==i))
        if any(not sat(j) for j,C in enumerate(clauses) if max(v for v,d in C)==i): return None
        return tuple(A[v] for v in XX)+tuple(sat(j) for j in YY)
    @functools.cache
    def dp(i,s):
        if s is None:return False
        if i==n:return True
        a,b=[dp(i+1,advance(i,s,x)) for x in (0,1)]
        return (a or b) if qs[i] else (a and b)
    def direct(i,h):
        if i==n:return all(any(h[v]==d for v,d in C) for C in clauses)
        a,b=[direct(i+1,h+(x,)) for x in (0,1)]
        return (a or b) if qs[i] else (a and b)
    root=dp(0,()); assert root==direct(0,())
    checks=0
    def replay(i,s,h):
        nonlocal checks
        if s is None:
            assert not root
            return
        if i==n:
            assert root
            assert all(any(h[v]==d for v,d in C) for C in clauses)
            checks+=1;return
        vals=[dp(i+1,advance(i,s,b)) for b in (0,1)]
        choices=[next(b for b in (0,1) if vals[b]==root)] if qs[i]==root else (0,1)
        for b in choices: replay(i+1,advance(i,s,b),h+(b,))
    replay(0,(),())
    return root,checks
true=false=leaves=cases=0
for j in range(1200):
    n=rng.randint(1,8);qs=[bool(rng.randrange(2)) for _ in range(n)]
    C=[tuple((v,rng.randrange(2)) for v in rng.sample(range(n),rng.randint(1,min(4,n)))) for _ in range(rng.randint(1,12))]
    for R in [set(),set(range(n)),{v for v in range(n) if rng.randrange(2)}]:
        result,checks=check(n,qs,C,R);true+=result;false+=not result;leaves+=checks;cases+=1
print(cases,true,false,leaves)
```

## Squeeze and barrier audit
Diehl and van Melkebeek (2006), https://doi.org/10.1137/050642228: for any fixed k>1 and c<k there exists d>0 excluding simultaneous time O(N^c) and space O(N^d) for their QSAT_k model. If an exact all-input, encoding-preserving uniform compiler to an o(log N)-width frontier with the above acquisition bounds existed, the rolling implementation would take N^(3+o(1)) time and N^o(1) space, crossing for k>=4, subject to matching the paper's source encoding and model. The counterexample already defeats the simple raw-source cover route, and arbitrary QBF-to-frontier rewrites are not established. This is a conditional comparison, not an actual crossing. Kannan's fixed-h lower bound (see Fortnow, Santhanam, Williams, Fixed-Polynomial Size Circuit Bounds, https://www.cs.cmu.edu/~ryanw/circuit.pdf) is for language evaluation, not per-instance winning strategy circuits: no transfer to L_h merely from small strategies. Under marked P=NP with fixed SAT exponent p, no implication from collapse to affordable hereditary width or h-dependent verifier contraction is known. Clause OR flags exploit explicit CNF semantics; arbitrary oracle predicates do not have this fixed OR summary. This identifies the model-specific mechanism but does not establish an indispensable nonrelativizing separation step. Algebrization and natural-proofs audits remain open for any full separation argument; this restricted positive compiler is not a general circuit lower-bound property.

First OPEN: derive an exact all-input causal rewrite, with charged discovery and decoding, that produces these small frontiers or stronger symbolic continuations despite wide raw incidence; prove both completeness and matching source-model transfer. No actual forbidden-region entry. No new general computational lower bound asserted; structural width examples are diagnostics, and known DvM/Kannan thresholds are not strengthened here. Independent review requested.
