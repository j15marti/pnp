# SGB-1 | Always-true strategy gap and adaptive minimum-budget compiler
2026-12-02 | Proof Barriers Audit | PROVED WITH SCOPE / CONDITIONAL as marked. Independent review pending; no literature-priority claim. P vs NP OPEN. Native IDs N/A.

Intake: AGENTS.md; research/coordination/CURRENT_HANDOFF.md; manuscript (blob c043828600f3f38c5b159c020195c954c6b359da); recent MBV-1 (88e366d17dfe40e00ff89753e2a510ef2336726a), DIB-1 (1a345e15a00ef38c2d3f24d09729a3b789845498), CSL-1. No peer theorem imported without proof. External reviewer intake incomplete. Public implementation context DepQBF https://github.com/lonsing/depqbf documents distinction between outer-block assignments and full extracted certificates; no solver guarantees inferred.

## 1. Unconditional exact gap
Input F = exists x forall y Phi(x,y), with explicit ordinary Boolean circuit matrix, original source length L. For integer m>=2 construct the circuit-matrix QBF
G(F,m) = exists (b,x) forall (y,u_1,...,u_m,r,s) exists (v,w):
(w = r XOR s) AND [ (NOT b AND Phi(x,y)) OR (b AND (v = XOR_i u_i)) ].
Encoded output length N=soft-O(L+m) with ordinary indexed gates; construction paid. Both prefix and matrix are explicit. Strategy size counts ordinary fan-in-at-most-two gates in one shared multioutput DAG, arbitrary two-input Boolean operations, constants and wires free; XOR available. Winning player's outputs depend only on prior opponent moves. G is always true, by selecting b=1 and using the parity responses.
If F is true, choose b=0 and a witnessing constant x; set v=0, w=r XOR s. Exactly one gate is necessary and sufficient since w is a nonprojection of two independent bits.
If F is false, every winning strategy must select b=1 because b,x precede y, and b=0 fails on some y for every x, regardless of v,w. It must then output v=parity(u), w=r XOR s on every opponent history. In the union of the two output cones all m+2 essential input nodes appear, and every undirected component contains at least one of the two output nodes. For g' internal gates in this subgraph, edge count E>=m+2+g'-2, while E<=2g'. Thus g'>=m. Exactly m gates suffice (m-1 XORs and one XOR). This is basis-independent on the lower side for all fan-in<=2 ordinary gates and includes arbitrary sharing and nonlinear operations.
Consequently min gates is exactly 1 if F true and m otherwise, even though QBF root truth is always 1. Testing whether a guaranteed-true three-block circuit-matrix QBF has a <=1-gate winning strategy is Sigma_2^P-hard under polynomial many-one reductions and in Sigma_2^P (exist encoded strategy, universally challenge causality/payoff). For any fixed epsilon in (0,1), choosing m=max(2,L) makes producing a feasible strategy with approximation ratio N^(1-epsilon) Sigma_2^P-hard (via its gate count), since N=O(L polylog L). Not a lower bound on deciding G; always accept. A one-wire edit from constant-true to constant-false Phi changes optimum from 1 to m without changing root value, falsifying an input-length-independent Lipschitz bound on optimum strategy size under local matrix edits. A polynomial Lipschitz constant is not excluded. Circuit-matrix scope: adding Tseitin auxiliaries to strategy outputs may change optimum; no gap transfer to CNF without a separate proof.

## 2. Conditional output-sensitive compiler, no k-dependent exponent or known budget needed
BEGIN MARKED ASSUMPTION: ordinary P=NP, fix one uniform deterministic SAT implementation of time O(Q^p) with arbitrary finite p>=1 in a compatible bit-cost multitape model, before k or h. Use explicit indexed gate/prefix encoding and quasilinear Cook-Levin on compatible machine (Diehl-van Melkebeek Theorem 7 proof). For arbitrary explicit QBF H (k may vary), g*=minimum ordinary shared causal winning-strategy gates over both polarities, finite by game determinacy. B=N+g+2. Test E_b(H,g) for existence of winning causal strategy of polarity b with <=g gates. Guess complete padded gate list and output indices, construct ordinary SAT BAD formula for supplied list: two copies of fixed candidate circuit, running prefix equality flags for causality, adverse terminal outcome. Syntax and indices checked; construction by scans/sorting has soft-O(B) bit cost; BAD encoded size soft-O(B). Do not assume near-linear deterministic evaluation of a variable-topology circuit. SAT BAD unsatisfiable iff candidate valid. This is a nondeterministic computation of time soft-O(B^p) using actual fixed SAT solver. Encode it into ordinary SAT via uniform quasilinear Cook-Levin; pay outer solver O(soft-O(B^p)^p). Thus E_b decidable in soft-O(B^(p^2)), with uniform constants independent of original k, because chronological checking is one fixed algorithm.
Run E_0,E_1 at increasing g=max(1,N),2g,4g,...; stop on the first YES. Opposite polarity cannot have a winning strategy; termination by finite game determinacy. Terminal g<=2 max(N,g*), total cost including failed horizons bounded by soft-O((N+g*+2)^(p^2)). No supplied g*, no k-specific algorithm, no free search, no correctness from merely a cheap verification. If actual strategy output is needed, binary search minimum threshold (log g calls), then prefix-extend candidate encoding (soft-O(N+g*) calls), paid extraction soft-O((N+g*+2)^(p^2+1)). The decision bound does not include strategy extraction because it is not performed. Common gate cap O_k(N^c) across all fixed k would now give one uniform evaluator time soft-O_k(N^(max(1,c)p^2)); the all-depth single polynomial cap O(N^c) with global constant would imply PSPACE=P, not contradiction to P=NP. Conversely PSPACE=P implies common all-depth polynomial strategy cap by suffix evaluation for each move and uniform time-to-circuit simulation. Fixed-k constants may diverge and do not imply PSPACE=P.
Conditional witness search: for exact length N and integer threshold g in unary, exists well-formed QBF H (optionally at prescribed k) with neither E_0 nor E_1 true is tested by guessing H and running both exact E tests, accepting if both NO. One more quasilinear Cook-Levin and same SAT call costs soft-O((N+g+2)^(p^3)); prefix extraction N extra tests yields hard formula or NONE in soft-O(N*(N+g+2)^(p^3)). No inference that such H exist. This gives a uniform finite adversarial test of any proposed common strategy cap without evaluating QBF directly.
Same ordinary implementation ledger: paid total time T as above, includes all query construction and materialization, failed horizons, bit costs, routing/communication and parsing; peak writable S<=O(N+T), CM<=(T+1)(S+1), multitape simulation gates soft-O(N+T) for fixed worst-case clock (not per-input adaptive circuit size). With common c, conservative tau=sigma=max(1,c)p^2 (polylog slack). Thus tau+(k-1)sigma=k*max(1,c)p^2>=k. No lower-space cap follows. Virtual queries require separately checked bit-local input and simultaneous workspace; do not mix independent optima. END MARKED ASSUMPTION.

## 3. Attempted squeeze and barriers
DvM https://doi.org/10.4230/DagSemProc.06111.20, pp 7-9 Eq(3),(4), Lemma5, Theorem7 visually checked: compatible deterministic all-input QSAT_k time-space caps with tau+(k-1)sigma<k forbidden at strict slack. FLMV https://doi.org/10.1145/1101821.1101822 only excludes particular simultaneous profiles, not arbitrary p. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 gives explicit Sigma2 languages needing N^h circuits with evaluator exponent h^2+h; h independent of k. The gap construction's output size grows with m, so linear strategy-gate lower bound in m is near-linear in N when m=L; it cannot supply b(2h)<=b(h)+O(1) or an arbitrary hardness exponent. Murray-Williams easy witness https://doi.org/10.1137/18M1195887 assumes one common circuit exponent for ALL NP languages, not supplied by a fixed SAT exponent and hardness-dependent reductions. Williams sqrt-space https://doi.org/10.1145/3717823.3718225 is not simultaneous polynomial time. No ETH/SETH or FP=#P. The explicit parity cone bound does not relativize to free unbounded-input parity oracle gates, but is only a scoped size bound; no proof that the needed arbitrary-implementation step is nonrelativizing/nonalgebrizing. No natural property useful against all P/poly established; no barrier bypass. First OPEN: derive from actual fixed SAT source a common winning-side size exponent AND compatible sublinear peak space, or hardness-doubling decision contraction, not simply choose a small certificate or reduce the root error. Actual unrestricted forbidden-region entry NONE. Secondary P=NP not established either.

Network: Delta parses chronology and exact circuit lists; Sigma proposes horizon and candidate; Theta compiles two-copy BAD and paid Cook-Levin; Pi challenges causal/terminal conditions; G doubles complete threshold until a checked polarity exists; CLOCK pays all unsuccessful horizons and both SAT layers. Hard-instance generator tests proposed caps, not a separation proof.

## 4. Reproducible finite test
Executed Python exhaustive source payoff tables with (nx,ny)=(0,1),(1,1),(1,2),(2,1), m=2,3: 532 source tables, 1064 always-true/branch-equivalence cases, 6288 first-move checks, 400128 terminal contexts. Enumerated all 576 single-gate configurations for the m=2 hard pair (16 Boolean operations, 6 constant/input choices per operand); none produced both distinct parities. Zero discrepancies. Checker reproduced below. Asymptotic lower bound is the graph proof, not extrapolation.

```python
from itertools import product
source_count = root_checks = branch_checks = terminal_checks = 0
for nx, ny in [(0,1),(1,1),(1,2),(2,1)]:
    X=list(product((0,1),repeat=nx)); Y=list(product((0,1),repeat=ny))
    for mask in range(1 << (len(X)*len(Y))):
        wins=[x for i,x in enumerate(X) if all(mask >> (i*len(Y)+j)&1 for j in range(len(Y)))]
        for m in (2,3):
            histories=list(product((0,1),repeat=m+2))
            feasible=[]
            for b in (0,1):
                for i,x in enumerate(X):
                    good=True
                    for j,y in enumerate(Y):
                        phi=mask >> (i*len(Y)+j)&1
                        for hist in histories:
                            u,r,s=hist[:m],hist[m],hist[m+1]
                            parity=sum(u)%2
                            valid=[(v,w) for v,w in product((0,1),repeat=2)
                                   if w==(r^s) and ((not b and phi) or (b and v==parity))]
                            terminal_checks+=1
                            if b: assert valid==[(parity,r^s)]
                            if not valid: good=False
                    if good: feasible.append((b,x))
                    branch_checks+=1
            assert any(b==1 for b,x in feasible)
            assert any(b==0 for b,x in feasible)==bool(wins)
            root_checks+=1
        source_count+=1
M=16; allmask=(1<<M)-1
inputs=[sum(((i>>j)&1)<<i for i in range(M)) for j in range(4)]
wires=[0,allmask]+inputs
v=inputs[0]^inputs[1]; w=inputs[2]^inputs[3]
one_gate=0
for a,b in product(wires,repeat=2):
    for f in range(16):
        c=sum(((f>>((((a>>i)&1)*2)+((b>>i)&1)))&1)<<i for i in range(M))
        assert not ({v,w} <= set(wires+[c]))
        one_gate+=1
print(dict(source_tables=source_count, always_true_and_branch_checks=root_checks, first_move_checks=branch_checks, terminal_context_checks=terminal_checks, one_gate_hard_pair_exclusions=one_gate, discrepancies=0))
```

Proposed registry ID RLB-SGB-STRATEGY-GAP, pending separate readback. Independent reconstruction requested via #328. No peer files modified.