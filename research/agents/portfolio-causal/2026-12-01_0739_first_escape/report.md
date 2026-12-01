# CFE-1: Charged first-escape acquisition with persistent SAT queries
2026-12-01 07:39 Pacific | PROVED WITH SCOPE; COMPUTATIONAL; P vs NP OPEN

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, SQC-1 blob 571214d1b5534f75c055c4136f1979ee1568f910, MSF-1 blob c4dc6e87d3724f1efd6c258f38ff309b516ad2e1; latest issue #328 entries CTCC35/36/37 (7315798319), HSF1 (7316321912), SUT2/CDC1 (7316327898), and geometry/WRAPPER/matching results. No native benchmark replay, external branch or Drive intake this run. No shared-file or agent changes, per current assignment; registry addition requested from coordinator.

## Theorem (read-only external memory, explicit charged retained query tape)
Fix original scale N. A local bounded game has fixed program, O(log N)-bit control registers, L=poly(N) ticks, fixed choice schedule and polynomially bounded read-only external array X of bit cells; each tick has a bounded number of choice bits/reads and a polylog-size Boolean transition circuit. Normalize to one read per read tick. The branch may halt early (absorbing padding), read addresses depend on previous values and game choices. Let R be the union of addresses read over ALL legal complete choice histories on this particular X. Given a cap K>=R, there is an exact deterministic SAT-oracle acquisition procedure with physical time soft-O(L+K), Q=O((R+1)log N) SAT invocations, explicit max query length soft-O(L+K), additional retained space soft-O(L+K). External input access charged; if X is writable retained state of parent, its entire space S is additional. If cap insufficient, return FAIL, never unsoundly truncate. This holds for arbitrary h<=O(L) choice bits, not only logarithmic h. No P=NP assumption.

Maintain exact dictionary D of acquired addresses and their actual values. Construct SAT predicate E(D,prefix) asserting a legal execution prefix ending immediately BEFORE the first external read of an address outside D, with that address matching prefix. No unknown memory contents occur in the predicate. Prefix execution uses known D values for all preceding reads. A witness is an existential choice sequence and trace, not a winning strategy. Correctness: every satisfying witness represents an actual prefix on X by induction, and every actual first escape produces a witness. Thus E(D,empty) UNSAT iff D covers every read on every legal history. If SAT, recover one escaping address bit by bit using O(log N) prefix existence queries (choose 0 if feasible, otherwise 1; no full witness extraction); read X at that address once and insert. This adds a genuinely reachable previously missing address. Inductively D is subset of true union R and terminates with D=R after exactly R additions. Stop with FAIL if cap reached and escape remains feasible. Empty histories/invalid addresses handled by fixed legality checks. Unlike guessing the actual full execution, this solves adaptive address acquisition without knowing a winning strategy or enumerating 2^h histories.

## Exact small SAT encoding and edit budget
Unroll L ticks with existential control/choice/read records and one active stop marker. Enforce initial state and each transition until stop; stop immediately before marked read's value is consumed. To validate all prior read values without a quadratic multiplexer, merge K padded dictionary records with O(L) padded read records in a fixed oblivious bitonic sorting network; keys (active, address, type), dictionary record first in each address group. Each record has O(log N) bits. Propagate group-presence and dictionary-value bits along sorted records with local equality tests. Each active ordinary read must be in a dictionary group and match its bit; marked escape must lack dictionary entry. Validate stop, legality and prefix mask. Inactive slots ignored. Dictionary uniqueness ensured by controller. Sorting network O((L+K)log^2(L+K)) comparators, each polylog bit cost; Tseitin CNF of soft-O(L+K) encoded bits, including indices. Uniform generation in soft-O(L+K) time/space via explicit wires, fixed address width and record slots. For a fixed cap, encode each slot active/address/value and prefix mask/value by unit clauses whose literal sign is a mutable bit in a fixed-width encoding. All wiring and clause positions remain fixed. Construct query once, change only polylog(N) bits per insertion/prefix extension/reset (prefix length and mask charged). Oracle model MUST permit the explicit query buffer to persist and permit charged random access edits; a clearing query tape/fresh serialization costs soft-O((R+1)(L+K)). All query bits retained, no virtual source or free copy. On actual successful acquisition, correct D allows explicit self-contained local game encoding of same choice prefix and terminal outcome in soft-O(L+K) bits (use same trace network without escape); for each choice history unique correct trace, so merge existential trace into last existential block, or universally quantify trace with Valid(trace)=>accept for last universal block. Universal last-block circuit-to-DNF via complement and existential Tseitin violation, then dualize. No uncharged alternation or global game decision. Fixed program/clock and address bounds enforced.

## Resource tuple and squeeze connection
Let L=N^lambda, K=N^gamma, gamma>=0, R<=K, beta=max(lambda,gamma). Output-size exponent beta; physical acquisition time beta; additional retained space beta, plus parent state if retained; invocation count exponent <=gamma (logs); query exponent beta. Weighted oracle time <=beta+gamma, so persistent edits really can produce physical-vs-weighted gap up to gamma locally. For W=N^omega sequential local windows with same cap, a<=omega+beta, q<=omega+gamma, retained b>=max(parent space exponent,beta), weighted upper exponent omega+beta+gamma. These are simultaneous upper bounds, NOT proof of actual positive deficit. For a fixed SAT solver of time m^p space m^u, under marked contradiction P=NP only, independent substitution gives acquisition time exponent <=max(beta,gamma+beta*p), additional space <=max(beta,beta*u) plus retained parent. No separate minima. May materialize selected query when necessary. Final local QBF still requires its own exact evaluation, all costs to be charged; no class-wide compiler or resource-preserving transfer follows. For the narrower decision problem of whether any branch accepts, one last SAT query can use the acquired map, but this merely gives a scoped NP procedure.

## Lower bound / exact obstruction (fresh source, no preprocessing)
For S=2^h independent source bits and h existential choices selecting one index, read one bit then accept iff it is 1. L=O(log S) in bit model (or constant after choice register), each branch first-access volume 1, R=S. All-zero input UNSAT; each singleton-one input SAT. Any deterministic acquisition/decision controller whose only access to source bits is charged probes, and whose SAT oracle queries are explicit functions of previously acquired bits, must read every bit on all-zero source: a missed bit can flip without changing ANY transcript (including oracle replies). Therefore Omega(S) probes even with arbitrary SAT-oracle power. A pointwise sufficient static memory summary independent of later index must also distinguish all 2^S arrays, hence at least S bits worst case for fixed-length encoding. This is not a lower bound with precomputed summaries or arbitrary correlated input representations, nor a SAT algorithm lower bound. It shows R cannot universally be bounded by per-branch first-access count; acquisition can exhaust parent space. On repeated dynamic OR arrays an explicitly maintained OR summary is a valid escape, with maintenance cost; no universal data-structure LB claimed.

## Exact finite checker
Executed Python 3 exhaustive check of the first-escape semantics on 32 seeded transition tables (4 control states, 8 memory bits, 5 binary-choice read ticks). All 256 memory arrays per table. 8,192 cases, 262,144 complete branch comparisons, 8,192 undersized-cap rejection tests, 157,248 successful-acquisition oracle calls, zero discrepancies. Reference oracle enumerated choices using ONLY known D, not X; independent full path uses X. No CNF solver test or physical RAM benchmark; circuit proof above is analytical. Reproduction source SHA256 ce42c612a342cc67a636b73221b31634dbeeca7f9280317b3d393325dd665f74:
```python
from itertools import product
from random import Random
rng=Random(20261201)
S=8; L=5
def path(mem,A,B,choices):
    s=0; reads=[]
    for c in choices:
        j=A[s][c]; reads.append(j); s=B[s][c][mem[j]]
    return reads,s&1
def escape(K,A,B,prefix):
    for choices in product(range(2),repeat=L):
        s=0
        for c in choices:
            j=A[s][c]
            if j not in K:
                if format(j,'03b').startswith(prefix): return True
                break
            s=B[s][c][K[j]]
    return False
def acquire(mem,A,B,cap):
    K={}; calls=0
    while True:
        calls+=1
        if not escape(K,A,B,''): return K,calls
        if len(K)==cap: return None,calls
        pref=''
        for _ in range(3):
            calls+=1
            pref+= '0' if escape(K,A,B,pref+'0') else '1'
        j=int(pref,2); assert j not in K
        K[j]=mem[j]
cases=paths=captests=calls=0
for _ in range(32):
    A=[[rng.randrange(S) for c in range(2)] for s in range(4)]
    B=[[[rng.randrange(4) for bit in range(2)] for c in range(2)] for s in range(4)]
    for mem in product(range(2),repeat=S):
        actual=[path(mem,A,B,ch) for ch in product(range(2),repeat=L)]
        R=set().union(*(set(x[0]) for x in actual))
        K,n=acquire(mem,A,B,S)
        assert set(K)==R and all(mem[j]==v for j,v in K.items())
        assert n==1+4*len(R)
        for ch,ref in zip(product(range(2),repeat=L),actual):
            assert path(K,A,B,ch)==ref; paths+=1
        if R:
            K2,n2=acquire(mem,A,B,len(R)-1); assert K2 is None; captests+=1
        calls+=n; cases+=1
print(cases,paths,captests,calls)
```
The hash refers to the executed original script (comments/hash-print wrapper differ from reproduced core).

## SQC/alternation audit and next decisive step
SQC-1 transcript replay is exact on correct starting configurations, since the first incorrect answer can be selected universally and compared against actual SAT solver. Both endpoint equality/inequality Sigma2 predicates and their complements allow the adjacent checkpoint selector merge; all off-path branches must be clocked, and source transfer must be class-wide with bit-local padding. Williams original https://people.csail.mit.edu/rrw/sat-journal-final.pdf Lemma 2.6 and Lemma 3.4 proof, visually checked printed pp12,18, confirms exponent multiplication with padding before first e<1. For fixed k and f_j complete class-wide profile, A_k=1,e_j=A_j f_j,A_(j+1)=A_j e_j; strict finite crossing survives slack. CFE-1 itself does NOT furnish such profile. FLMV source https://lance.fortnow.com/papers/files/tst.pdf and prior SQC proof reviewed; no claim of unrestricted result. Need derive all-input upper bound R for relevant hierarchy windows, or generalize to exact semantic summaries that preserve winning-side coverage with paid dynamic maintenance. In particular prove complete retained state, inter-window compatibility, final quantified-game decision and resource transfer jointly; D=C-a must be positive and <=beta, not inferred from a local upper-bound gap. A/B/C/D may supply exact affine/geometric summaries to shrink reachable addresses; E implement fixed-slot edit encoding; G test nonlinear choice kernels; H independently reconstruct resource accounting and register scoped probe bound. No changes to shared files, no pvsnp publication.