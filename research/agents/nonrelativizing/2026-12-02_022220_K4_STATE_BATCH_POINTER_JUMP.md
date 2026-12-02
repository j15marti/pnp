# K4-SBP-2 | State-batched pointer jumping for adaptive routes
2026-12-02 02:22 Pacific | K4 Escape Lemma | PROVED WITH SCOPE; independent reconstruction pending. No priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised manuscript c043828600f3f38c5b159c020195c954c6b359da (first 95 lines), K4-SDR-1 b07b5e0cd97ce0bdb373128a711381e2d4be8a7d, PQB-1 and SCWD-1 (first sections), MPF-1 43dadfaac32b75dc825f5ff974b6547f8af6bc14, HDB-1 ac49c27f56121f5fb320bab0f3d23f0b7f225e24 and recent commit metadata. HDB is a different canonical family; do not identify it with BCD or SCWD. No external reviewer/native benchmark imported; external intake incomplete, native IDs N/A.

## 1. Model and theorem (unconditional)
For each fixed input length N, let a deterministic time-homogeneous controller operate on a complete w-bit persistent state (K=2^w possible states), with read-only original input x. w=O_h(log N). The state includes every route/kernel label, CLOCK register if used, counter, return address, cache, retained query information and output/exit flag that can affect future behavior. A macro-transition may do expensive temporary ordinary computation but must be represented by a supplied ordinary bounded-fan-in circuit of total size g (including its pre/post parts), with at most one Boolean lookup into an exact fixed M-bit bank of child answers. Split multiquery transitions into phases if necessary, charging the enlarged state and transition circuits; the one-lookup hypothesis cannot be assumed for free. Preprocessor gives a valid normalized bank key or dummy zero, postprocessor takes the answer and produces the next w-bit state. Include input access, normalization, bit operations, routing, and all discovery/failure processing in the transition representation; no hidden external tape, advice stream, uncharged clock, or time-varying source. For arbitrary counterfactual states these circuits are total; malformed states can go to a designated unresolved sink. Initialization and exit decoding have total size g0. True exits are absorbing. Nonuniform fixed bank allowed for the CIRCUIT conclusion, not uniform time.

Theorem: the complete outcome after K steps, including whether it exited and the output if so, has an ordinary circuit of size soft-O(N+g0+M+K(g+1)) when log M=O_h(log N). If a finite bound H<=K is prescribed, compute exactly the state after H steps at the same soft-O bound. For an all-input terminating deterministic route no explicit horizon is required: prior to exit no state can repeat on a fixed x, so the exit is reached by K steps. Cycles are classified unresolved, not presumed to be correct exits.

Proof. For every s in {0,1}^w instantiate preprocessor on (x,s), creating K query keys. They are NONADAPTIVE as a family, despite the actual execution being adaptive. Use a single PQB-style batched lookup on M table records plus K query records. Each record consists of key, definition/query tag, ID and value. Sort by (key,tag,ID) with table records before their matching requests, carry the last definition value through a linear scan, and sort by query-ID to restore order. A fixed bitonic sorting network on P records uses O(P log^2 P) compare exchanges, each O(polylog N) gates for these widths. Duplicates are handled exactly. This costs soft-O(M+K) gates with no oracle gate. Instantiate the K postprocessors, producing a variable table U_x[s]=next state. The pre/post copies cost O(Kg), and storing the state records adds O(Kw). All counterfactual transitions are included.

For each round replace U by U'[s]=U[U[s]] simultaneously for all K states, treating U as a variable table with w-bit values. The SAME batched lookup construction applies to variable table values (keys are the fixed state indices). Cost per round soft-O(K), not K^2. Induction: after j squarings U[s] is the state after 2^j steps. After w squarings obtain K steps. For a prescribed H, accumulate the selected binary powers by the same lookup technique (or a single pointer lookup per selected bit); log H=O(log N). Finally select the initialized state and decode its exit. Absorption ensures correctness at the horizon. All gates, including sorting, lookup, index bits, output and failed counterfactual transitions, are ordinary. This proves the bound.

This is a graph-squaring compiler, not a new pointer-jumping algorithm. Distinct application from PQB: pay for the child bank once even for arbitrarily adaptive polynomial-horizon control; pay instead for all possible persistent states. No SAT exponent multiplies the bank cost. It applies to arbitrary exact supplied finite banks, including the original BCD and SCWD families, not only the hereditary HDB family.

## 2. Exact hardness exclusion
Use BCD canonical family F_h: active dimension 2a, a=floor(h log2 N/2), table depends only on a, b(h)=h; or separately SCWD near-random canonical family (active m=floor(h log2 N), table depends only on m, b(h)=h). For fixed h and encoded child lengths <=O_h(N^alpha), alpha>=1, the bank of all relevant canonical child tables has total M=O_h(N^(alpha*h)) entries by geometric sum (include dummy zero and handle finite small lengths). Correct extraction of length and prefix is charged to g. Hardwire exactly these table bits, not an unimplemented oracle. Restrict input padding to zero for circuit lower bounds. Write K=N^(omega+o(1)), g+1<=N^(d+o(1)), g0<=N^(d0+o(1)). For an all-input route for F_(2h) using F_h,
  2h=b(2h)<=max(1,d0,alpha*h,omega+d).
Thus max(1,d0,alpha*h,omega+d)<2h is unconditionally excluded for this representation. No assumption on number of dependent rounds other than finite-state execution. Ordinary gate simulation is direct, not repeated machine-to-circuit conversion. Compare PQB direct per-round cost rho+alpha*h: h=20, alpha=1.5, omega=rho=12, d=d0=3 gives old cap >=42 and new cap 30<40. These are hypothetical resource caps, not actual controllers. The new cap can be worse when w is large; use the smaller valid bound. At alpha=2 quadratic padding remains a permitted escape.

For SCWD separately: near-random truth-table property says every circuit with <= floor(2^m/(128m^3)) gates disagrees on >1/2-1/m of active inputs, where parent m=floor(2h log2 N). With subcritical compiled gate exponent, make two default circuits for unresolved outputs. Sum of errors = M_parent*(u+2e), with u unresolved fraction and e wrong exit fraction. Hence u+2e>1-2/m. In particular any sound route under the subcritical cap exits on <2/m fraction. This uses the prior robust counting theorem, not a conjecture, and does not require total routes. Proof of robustness: number of small circuits is 2^O(g log g); fixed circuit's lower-tail probability <=exp(-2*2^m/m^2), so a table exists by union bound; lex-first choice depends only on m, validity coNP on explicit table, prefix extension Sigma2, selection Delta3. All constants are fixed for the chosen h. This is not an ordinary lower bound for SAT.

## 3. Clock/advice falsifier
If a time-varying transition description or external clock is not counted, a false version of the theorem would yield small circuits for every truth table. For any f on m active bits, use a one-bit retained answer and at step t=0,...,2^m-1 compare input to the hardwired m-bit t and assign f(t) when equal. Per-layer ordinary gate count O(m), but 2^m different layer descriptions/hardwired bits. Without charging the clock and transition source, purported small persistent state would falsely imply soft-O(N+m) circuit size on a hard table. Either count the clock and compile its transition function (including all the table data), or pay for all the layers. The read-only x may be accessed repeatedly; input-dependent hidden storage is not read-only x.

## 4. MARKED contradiction assumption
Assume ordinary P=NP only here. Fix an arbitrary uniform ordinary SAT algorithm with finite exponent p>=1, before selecting h or k. Each fixed canonical F_h belongs to P, but its exponent can depend on h. If the actual solver implied the existence of a complete ordinary pre/post controller for F_(2h) with child dilation alpha(p)<2, full persistent width <=c(p) log2 N, and local/initial gate exponents <=d(p) independent of h, choose a sufficiently large FIXED h after p. Then omega<=c(p), max(1,d(p),alpha(p)*h,c(p)+d(p))<2h. This contradicts the theorem. Even any fixed positive sound exit fraction suffices for SCWD. More permissive target omega(h)+d(h)<2h with strict margin, and alpha(h)<2 for one fixed h, also suffices. No recursive base acquisition needed for this nonuniform circuit contradiction.

If macro-transition has at most N^j explicit SAT calls of length N^u and all nonSAT local operations and query encoders have ordinary circuit size <=N^a, a conservative actual solver simulation gate exponent is max(a,j+3pu), under ordinary compatible bit-tape simulation and fully instantiated calls; if random-access simulation needs additional overhead charge before assigning d. There is no free SAT answer. More precise time-to-circuit bounds can improve 3; not needed. No deduction of logarithmic persistent width, bounded local source exponent, or subquadratic child dilation from the solver time cap. An arbitrary polynomial-time machine may retain polynomially many bits, and the number of states would then be exponential. END marked assumption.

## 5. Uniform accounting and barriers
Nonuniform output circuit uses soft-O(N+g0+M+K(g+1)) encoded bits with explicit wire indices and constants. This is an existence bound, NOT cheap acquisition. Given actual table and transition circuit encodings, a serial bit-addressed random-access evaluator can generate all keys, sort records with charged comparisons, propagate values, reevaluate preprocessor if needed, evaluate postprocessor and run pointer jumping. With B=N+g0+M+K(g+1), conservative T<=A+soft-O(B^2), S<=S_A+soft-O(B), CM<=(T+1)(S+1), G_out=soft-O(B), where A and S_A are actual acquisition time and peak space of the same execution (table generation, failed discovery, decoding, circuit acquisition, etc.). No independent minima. This bound allows a naive indexed tape scan instead of free RAM access; do not confuse G_out with circuit simulation of the acquisition. The original encoded N remains the scale. Bank generation by canonical prefix queries is hardness-dependent, not free. Actual original uniform network time must charge every query length and its actual child evaluation, not the abstract oracle. Direct compiled circuit may instead have table constants because circuit hardness permits nonuniform advice and every constant is included in the representation.

The complete-state compiler is semantic, applies to any explicit finite table, and does not itself overcome relativization or algebrization. An opaque oracle whose full truth table is not provided cannot be substituted at the same cost. No new constructively recognizable large useful property against arbitrary polynomial circuits or cryptographic premise. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 provides fixed-hardness Sigma2 bounds with h-dependent evaluator. FLMV https://doi.org/10.1145/1101821.1101822 excludes specific simultaneous SAT profiles below golden ratio. DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-8 visually checked Eq(3)-(4), Lemma5, Thm7: for compatible unrestricted deterministic QSAT_k, tau+(k-1)sigma<k forbidden. State width at macro-boundaries is NOT peak space of temporary transition computation or solver workspace; compiled circuit is nonuniform; no DTISP crossing. Natural proofs https://doi.org/10.1006/jcss.1997.1494 and algebrization https://eccc.weizmann.ac.il/report/2008/005/ remain unbypassed. No ETH/SETH, FP=#P.

First OPEN implication: derive from actual ordinary fixed-p SAT code a complete sound bounded-state route with subquadratic child dilation and omega+d<2h (or positive SCWD coverage), not merely PH collapse. Delta extracts complete state and keys; Sigma proposes compressed boundary states; Theta batches counterfactual transitions and squares; Pi verifies transition totalization, exit soundness and no hidden storage; CLOCK charges all states, temporary work, solver calls and failed routes. Actual unrestricted forbidden-region entry NONE.

## 6. Executed checks
Local Python test (seed 328): all 256 transition functions on four states (1024 start-state checks); 1200 random lookup-driven controllers, 24818 start-state and 24818 exit/cycle comparisons; zero discrepancies. The actual checker implemented a bitonic compare-exchange network and duplicate-key propagation, then repeated squaring via the same lookup. Reproducible equivalent semantic core:
```python
from itertools import product
from random import Random
def lookup(table,keys):
    records=sorted([(i,0,i,v) for i,v in enumerate(table)]+[(k,1,j,0) for j,k in enumerate(keys)])
    out=[None]*len(keys)
    for key,tag,j,v in records:
        if tag==0: last,value=key,v
        else:
            assert last==key
            out[j]=value
    return out
def jump(t):
    u=list(t)
    for _ in range((len(u)-1).bit_length()): u=lookup(u,u)
    return u
def serial(t,i):
    for _ in range(len(t)): i=t[i]
    return i
for t in product(range(4),repeat=4):
    v=jump(t)
    assert all(v[i]==serial(t,i) for i in range(4))
rng=Random(328); checks=0
for _ in range(1200):
    k=2**rng.randrange(1,7); m=2**rng.randrange(0,8)
    table=[rng.randrange(2) for _ in range(m)]
    keys=[rng.randrange(m) for _ in range(k)]
    candidates=[(rng.randrange(k),rng.randrange(k)) for _ in range(k)]
    a=lookup(table,keys)
    assert a==[table[q] for q in keys]
    t=[candidates[i][a[i]] for i in range(k)]
    t[0]=0; t[1]=1
    v=jump(t)
    for i in range(k):
        assert v[i]==serial(t,i)
        s=i; seen=set()
        while s not in seen and s not in (0,1):
            seen.add(s); s=t[s]
        assert (v[i] in (0,1))==(s in (0,1))
        if s in (0,1): assert v[i]==s
        checks+=1
print(checks)
```
Finite checks verify semantic identities, not the existence of a SAT contraction. Registry candidate RLB-K4-STATE-BATCH: scoped exclusion max(1,d0,alpha*h,omega+d)<2h for all-input canonical F_(2h) routes, robust SCWD coverage <2/m. Request independent review from Parallel Query Compression and Proof Synthesis. User specifies role-owned log and issue bus; shared registry update requested through bus, not overwritten. No public release.
