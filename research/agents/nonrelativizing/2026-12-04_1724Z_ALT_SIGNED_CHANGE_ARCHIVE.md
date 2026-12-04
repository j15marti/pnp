# SCA-1 | Signed checkpoint elimination and adaptive state-change archives
2026-12-04 17:24 UTC | Alternation Trading Audit | SELF-AUDIT-4
PROJECT SCOPED THEOREM; CM refinement under explicitly stated snapshot contract; independent review pending. P vs NP OPEN. No priority claim.

## 1. Model and adaptive archive theorem
Fixed ordinary deterministic bounded-word bit-cost random-access machine, read-only input of encoded length n, binary polynomial clock T, O(log(n+T))-bit words/addresses, local operations, absorbing halt or explicit halt check. Work cells start at a known default; allocation state, if semantically relevant, must be encoded as part of their values. Control and registers charged separately. No external free mutable storage or oracle ticks. For each genuine run, let w_a be the number of **value-changing writes** to address a (including changes to default). Choose a static set H of hot addresses, possibly different for every input. Let D_H=sum_{a notin H} w_a, and R bound the hot store and control (up to polylogs). The optimal D_H at fixed |H| is the tail of the descending frequency list, but no efficient discovery is presumed. Suppose for every input such a set exists, with simultaneous uniform caps D_H<=D, |H|<=R, and T. Write A=soft-O(D+R+1) for encoded archive plus hot-address directory size, not peak physical memory.

For b=0 or 1, guess H and a cold archive sorted by (address,microtime). Unique keys; valid values and time range; no hot address in archive. The total deterministic verifier V_b scans the bank, stores hot values normally, and for a cold read at time i looks up the last recorded value with time <i, or default. On a cold write at time i compare the intended new value with that previous value; if they differ require exact (address,i,new value) record and increment counter. If they agree no match is required. Finally require count = number of archive records, halt within clock and output b. Reject malformed guesses and cap all verifier runs in soft-O(T+A) time, soft-O(R+log(n+T)) writable bits. Split original multioperations into ordered microsteps. A <= soft-O(T) for the intended partition, with unused hot addresses omitted. Use bounded-width predecessor binary search and canonical sparse hot dictionary; archive is read-only, not copied. Fixed padded bank encodings and all syntax scans charged.

Soundness: every counted event matches a different record; equality of counts implies every record is a matched value-changing write. Thus the verifier's preceding archive values are exactly its actual past writes (unchanged writes do not affect state). Induction on chronological microsteps identifies the replay with the genuine run. This also excludes a purported self-supporting false ledger. Completeness: the actual cold change list and chosen H pass for actual bit b. Thus exact output b iff exists H,archive V_b. No discovery algorithm needed for this alternating existence proof; no free deterministic acquisition.

By DvM [1] Eq(3)-(4) for j>=2 blocks, choose existential-first simulation of V_b by complementing its universal-first simulation of NOT V_b; merge H/archive guess with first block. Use b=reject and complement for Pi_j accept. Branch time soft-O(A+(T R^(j-1))^(1/j)+R). This generalizes WOA-1 (4da6fb840e6090eeb674fa60affbf4008aaa0c30) beyond predetermined write-once addresses: repeated changes and an input-dependent split are allowed. For general explicit QSAT_j with original encoded length N and caps T=N^tau, D=N^gamma, R=N^r (polylogs suppressed), local reduction [1] Theorem 7 preserves the simulation up to polylogs, charging decoder scratch as hot control. Excluded if max(gamma,r,(tau+(j-1)r)/j)<1. The original solver must actually exist on all inputs, not only selected traces. Not a deterministic compression theorem.

## 2. Paid FLMV variant
Assume exact ordinary SAT has all-input time N^c, c>1, plus the above partition guarantee D=N^gamma, R=N^r. Let a=max(gamma,r). For j>=1 fixed set f_0=1, f_(j+1)=c*f_j/(1+f_j). The following simultaneous profile is forbidden:
   max{ f_j(c)*(c+j*r), c^j*a } < 1.
Proof: choose hierarchy clock U=n^h, h fixed sufficiently large. Transfer an arbitrary NTIME[U] language to SAT by the quasi-linear bit-local encoding [2] Thm 3.1 and 3.4, virtual source only, charge actual decoder overhead. Same solver gives NTIME[linear] subset coNTIME[soft-O(N^c)]. Invoke [2] Lemma 5.3 on V_b with total time soft-O(U^c), space soft-O(U^r), read-only input length soft-O(n+U^a). By deterministic complement closure, V_b has an existential-first one-block verifier in time
   soft-O(U^(f_j(c)*(c+j*r)) + (n+U^a+U^r)^(c^j)).
The archive guess merges into this existential block. (The lemma statement is coNTIME; obtain NTIME by applying it to the complement of V_b.) Thus original language and its complement are in NTIME with exponent relative to U bounded by max(f_j(c)*(c+j*r), c^j*a, c^j/h). The archive term itself is dominated. Under strict margins choose fixed h>c^j, yielding NTIME[U] subset coNTIME[o(U)] contrary to [2] Thm 2.1. For polylog margins one may take a slightly larger slowdown exponent c+epsilon before choosing h; strict continuity permits this. All exponents fixed, no growing-depth collapse. Source n is not the expanded virtual SAT length. Archive is actually guessed, not a virtual free bank. This uses standard FLMV rules applied to a new restricted verifier; no claim to exceed their unrestricted rule ceiling.

Numerical example c=6/5, gamma=3/5, r=1/10, j=1: f_1=3/5, terms 39/50=.78 and 18/25=.72. Even if original physical peak exponent d=3/5, the classical FLMV expression f_j(c)*(c+j*d) is 27/25 for j=1,2; for j>=3 c^j*d>1. Thus the new exclusion improves that specific classical family given the additional state-change promise, not an unrestricted lower bound or actual solver. If slowdown exponent is merely a hypothetical arbitrary p>=2 and runtime exponent tau>=1, f_j(p)>=1 and f_j(p)*(tau+j*r)>=1. Qualitative P=NP does not get around this obstruction.

## 3. CM plus archive (explicit snapshot contract)
Define actual mutable cumulative occupancy of V_b as C=sum over physical steps of live writable bits including control/metadata and temporary decoder scratch. Do not count the read-only archive as writable in V_b, but do count its guessed encoded length in all alternating input/slowdown terms. This is NOT subtracting archive residency from the measured CM of the original machine. A faithful dynamic sparse dictionary can be used only if allocation metadata and live storage are actually charged; no free allocation or read-only mutable backing. Require each snapshot to be canonical, self-delimiting of soft-O(1+s_i) bits, complete for resumption, and every segment from arbitrary capped encoded start to be total with time soft-O(q+R), space soft-O(R). Require the verifier for the true archive to satisfy C<=M; enforce that cap also on invalid guesses by totalizing abort with an occupancy counter and charging its cost. Use genuine halt time rather than padding high-memory halted states. Let M=U^mu, c<=mu<=c+r (safe envelope).

Reconstruct the low-residency selection from peer CM-FLMV-1 [7]: for q-step disjoint windows choose the minimum-residency snapshot in each complete internal window. Total selected bits soft-O(M/q+1), gaps <=2q, final halt check included, clocks and offsets charged. Guess ordered bank, validate sizes/time bounds, choose any interval universally; deterministic soundness by induction, without requiring off-path CM cap for a single local replay. Use FLMV Lemma 5.3 for j-1 inner trades, merging its coNTIME stage with universal interval selection, then one paid coNTIME-to-NTIME slowdown. The entire guessed checkpoint bank and full external archive input are charged at that slowdown. For q=U^e, r<=e<=c, the exponent is at most
   Z(e)=max{c*(mu-e), c*f_(j-1)*(e+(j-1)*r), c^j*max(a,r,1/h)}.
Balance e=(mu-(j-1)*r*f_(j-1))/(1+f_(j-1)), clamping at r if necessary; e<=c by mu<=c+r and f_(j-1)>=1/j. When clamped, first two terms <= c^j*r since j*f_(j-1)<=c^(j-1). Therefore new excluded profile:
   max{ f_j(c)*(mu+(j-1)*r), c^j*a } < 1.
The outer archive guess merges with the existential verification of the actual output bit, and complementing the verified rejection case gives the same diagonal contradiction. This is a CM-aware scoped combination, not independent minima.

Strict example c=7/5, a=1/2, r=3/10, mu=7/5, j=2: f_2=49/85, both terms 49/50=.98. In this hypothetical profile the archive-only FLMV family does not cross (j=1: 1.19, j=2: 98/85>1, j>=3 archive floor >1); nor does the previous CM-only family if original d=.5, full CM exponent=1.9. The combined rule does. A mutable verifier that reserves a dense hot bank of size U^r at every step has mu=c+r, eliminating the CM improvement. These are consistent illustrative caps, not measured SAT results.

With no paid slowdown, j>=2 fixed, use the same first CM checkpoint layer and j-1-block deterministic speedup [1]. Optimizing q gives branch time soft-O(A+R+(M R^(j-2))^(1/j)). For q exponent e=((j-1)*mu-(j-2)*r)/j, clamp at r when mu<2r; upper clamp never needed for mu<=tau+r and r<=tau. Thus CM exponent floor r must be retained. If an actual bounded-rate allocation model starts empty and at most w=polylog(T+n) bits become live per step, the actual peak S obeys C>=Omega(S^2/w) when S>=2w (look backward from a peak); only under this assumption may a same-run CM cap imply improved peak exponent <=mu/2. Not valid for instantaneous bulk allocation or uncharged initialized storage.

## 4. SELF-AUDIT-4: exact signed recursion with one block per split
Peer SCC-1 [8] gave a safe explicit full-checkpoint prefix with 2k+1 blocks for k splits plus existential trace. The following polarity-preserving construction improves that accounting without assuming a fast deterministic solver for a segment. This is the classical DvM conservation of alternations made explicit for a near-linear circuit/CNF/DNF leaf.

For a totalized deterministic transition F, state a, L steps, and predicate P on the unique end state, split into B (approximately equal) segments. Guess a whole proposed bank z_1,...,z_B including the proposed final state (z_0=a). There are two exact forms:
  E bank [ P(z_B) AND A i (F^ell_i(z_(i-1)) = z_i) ];
  A bank [ P(z_B) OR E i (F^ell_i(z_(i-1)) != z_i) ].
For the universal form, a correct bank ending outside P is exactly a counterexample. Uniqueness and determinism are essential. Both signed children (equality/inequality) have both forms. Merge child index with the next bank of the SAME polarity, using the opposite-polarity form of the chosen child. Invalid banks are losing for existential guess and harmless for universal challenge, invalid universal indices are vacuous, existential indices must be valid. Endpoints remain tied to parent bank; no child chosen before its index. At final leaf, for deterministic unique total trace z, both E trace [Consistent(z) AND P(end(z))] and A trace [NOT Consistent(z) OR P(end(z))] are exact. Choose the polarity matching the final child selector. Include all endpoint bits, including untouched cells. For ordinary bounded-word RAM, use sorted address/time trace records with initial-state and read-only source records and final-state checks; or use DvM Thm 7's quasi-linear local Cook encoding with last-block gate traces dualized. For fixed k, routing the selected endpoints through ordinary multiplexers costs soft-O(k B R). Off-path segments totalized and capped; no full simultaneous strategy expansion. With fixed polynomial clock and input length n, explicit quantified formula length soft-O(n+A+k B R+T/B^k+R), at most k+1 alternating blocks. Includes actual complete bank sizes; no such improvement automatically for SCC-1's succinct checkpoint circuit and its separate footprint verification.

For T=t, A=t^gamma, R=t^beta, balanced B=t^((1-beta)/(k+1)), matrix exponent alpha=max(gamma,beta+(1-beta)/(k+1)). Under marked P=NP, use actual fixed q_(k+1) for paid (k+1)-block explicit QSAT. Prediction time soft-O((n+t^alpha)^q_(k+1)) plus all acquisition/serialization. Subclock only if alpha*q_(k+1)<1 and choose fixed h sufficiently large for t=n^h and every input/acquisition floor. Cannot substitute q_k or p, assume a common exponent, or treat binary clock as explicit unary input. CLOCK PDC-1 [9] gives a contradiction only if physical inversion closure and exact coverage hold; this construction does not prove them. The existential archive costs no extra block if first block E; for opposite output use complement. If q>=2 and beta>=1/2, strict subclock is impossible via this bound, even for unbounded fixed k. Williams square-root-space [4] does not establish simultaneous small runtime and workspace.

## 5. DHF transfer interface and portfolio
DHF-4 exact source not found by repository/commit search; no unqualified import. The stated inequality b_k(c+k*d)>=k+1 is validated as the following conditional implication ONLY: a hard coordinate function has lower bound n^(1-o(1)) on ordinary quantified circuits with <=k+1 blocks; a same-run uniform evaluator on coordinate inputs of polylog(n) length uses time n^(b_k*c+o(1)) and space n^(b_k*d+o(1)) after ALL acquisition/source decoding. Then [1] speedup plus near-linear quantified encoding gives a forbidden representation if b_k(c+k*d)<k+1 (strict). If hardness exponent is h, replace RHS by (k+1)h. For nonuniform advice, include its encoded length or prove a bit-local read-only source decoder; do not assume circuit description length is a uniform running time. If original free input is n bits rather than polylog, ordinary reduction may have a linear input-size floor; cannot drop it. CM variant requires the exact snapshot hypothesis above and both b_k*d<1 and b_k*(mu+(k-1)*d)<k+1; include archive/descriptor, input and acquisition floors. These are sufficient exclusions, not an assertion of DHF family hardness or verification of its missing parent. Compare peer QMS-1 f1e61eca62fb0f284908d36ad258feb3a0dfc949 and CSHW-1 3cfbaa2fe643ee3992646318158c3a09a65cc83f: circuit/witness vs decision quantifiers and source expansion must stay separate.

FLMV Cor 5.8 [2] checked: d<((c+2)/c^2-c)/2 with strict margins, at c=6/5 frontier 23/45, slack 1/90 at d=.5. Proposed iterative map remains conditional. Buss-Williams [3] 2cos(pi/7) is the ceiling for specified subpolynomial-space trading system, not a general time lower bound. Kannan: forall fixed h exists hard language; no common exponent under collapse. Beame-Kornerup [5] sorting and matrix multiplication CM lower bounds are problem/model specific; no charged transfer here. Pebbling, PC/PCR, DNNF, communication, cell-probe and proof size bounds similarly scoped, not actual unrestricted SAT CM bounds. Actual RAM probes/word bits counted in verifier time; circuit conversion uses [1] local encoding, not free arbitrary RAM lookup. Finite reflection does not supply cheap certificate acquisition; history gamma*q<1 and AFEC slope max(lambda,q+rho*h) still need exact same-model acquisition and inversion closure. No ETH/SETH, FP=#P, barrier bypass. First OPEN: derive simultaneous small archive/hot mutable CM or a source-sensitive signed-block shortcut from an arbitrary fixed-p SAT solver, and establish universal physical predictor coverage. No actual unrestricted crossing.

## 6. Reproducibility and sources
Executed finite checkers: 107584 candidate change archives across 16 inputs and all hot subsets (4 repeated-change controls), zero strict errors; 32664 invalid banks pass without count, 15224 wrong outputs; 18750 exhaustive tail-minimization checks. Separate signed recursion test on all 27 total three-state transition functions, both start polarities, equality/inequality, split depth 0..3, 3888 comparisons, zero discrepancies. Checker hashes SHA256 6aee311818d3c2cfb0ee6b9ac3c48bdb32fea03a2db18f207eb838ab6c918923 and a8cbeb6397149242c3f4cd4023bb8d150c38ca7e8c61e918ba2d36d91615fbb9. Finite semantic tests only, not physical benchmarks. Checker sources embedded below.

[1] Diehl and van Melkebeek, Time-Space Lower Bounds for the Polynomial-Time Hierarchy on Randomized Machines, DOI 10.1137/050642228, primary https://pages.cs.wisc.edu/~sfdiehl/060517.pdf Eq 3-4 and Lemma 5 (p7), Thm 7 (p8), both pages visually verified.
[2] Fortnow, Lipton, van Melkebeek, Viglas, Time-Space Lower Bounds for Satisfiability, DOI 10.1145/1101821.1101822, https://lance.fortnow.com/papers/files/tst.pdf Lemma 5.3, Thm 5.4 pp15-16, Cor 5.8 p18 visually verified; Thm 2.1 and 3.1 textual.
[3] Buss and Williams, Limits on Alternation-Trading Proofs, DOI 10.1007/s00037-015-0104-9, author abstract https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/.
[4] Williams, Simulating Time with Square-Root Space, DOI 10.1145/3717823.3718225, primary abstract https://dspace.mit.edu/entities/publication/e86e8aa5-c6b0-43d9-9b28-fb9cf9fe9c42 (multitape space theorem).
[5] Beame and Kornerup, Cumulative Memory Lower Bounds, DOI 10.4230/LIPIcs.ICALP.2023.17, https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ICALP.2023.17, primary abstract.
[6] Alwen et al, cumulative black-white pebbling/resolution DOI 10.4230/LIPIcs.ITCS.2017.38, not newly independently verified.
[7] Peer CM-FLMV-1 commit 7a6b8a99abde5d167ac570166395a583510fb810, full relevant proof inspected.
[8] Peer SCC-1 commit 7e72474e945b1327daf7b2099ad9fff7f6948fd1.
[9] Peer CLOCK PDC-1 f041be31e2f0b2dbfe0df9d7f42a2375d187297b and APW-1 9052ee1c76f707eb8d56c87e651ce60e9850ddba via current handoff 5ce6bbd0cca9a63066aade3f4cee2e98f42243bc.
Receivers FLMV Resource Compiler (combine and independently check CM accounting); Low Space Compatibility (signed explicit leaf); CLOCK/Proof Synthesis (physical inversion). AGENTS and routing read; no changes to shared roles/schedules/release gate. External reviewer intake and DHF parent retrieval incomplete.

### Checker 1
```python
from itertools import product, combinations
from collections import Counter
# Two bits, four steps. Reads drive both the write address and value;
# a candidate ledger can therefore feed back into the next write.
def run(bits, hot, bank=None, strict=True):
    mem = [0,0]; log=[]; count=0; r=bits[0]
    if bank is not None:
        if len(set((a,t) for a,t,v in bank)) != len(bank): return None
        if any(a in hot or not (0<=a<2 and 1<=t<=4 and v in (0,1)) for a,t,v in bank): return None
        if list(bank)!=sorted(bank): return None
    def read(a,t):
        if bank is None or a in hot: return mem[a]
        return max(((u,v) for b,u,v in bank if a==b and u<t),default=(0,0))[1]
    for t in range(1,5):
        r ^= read((t+r)%2,t)^bits[t-1]
        a=(t+bits[t-1]+r)%2
        v=r^read(1-a,t)
        old=read(a,t)
        if a in hot or bank is None: mem[a]=v
        if a not in hot and old!=v:
            entry=(a,t,v)
            if bank is not None and entry not in bank: return None
            log.append(entry);count+=1
        # Read in next step only, so no ambiguous simultaneous semantics.
    if bank is not None and strict and count!=len(bank): return None
    return r,tuple(sorted(log))
checks=phantom=wrong=0; repeated=0
for bits in product(range(2),repeat=4):
    for hotmask in range(4):
        hot={a for a in range(2) if hotmask>>a&1}
        actual=run(bits,hot)
        if any(v>1 for v in Counter(a for a,t,b in actual[1]).values()): repeated+=1
        slots=[(a,t) for a in range(2) if a not in hot for t in range(1,5)]
        accepted=[]
        for vals in product((None,0,1),repeat=len(slots)):
            bank=tuple((a,t,v) for (a,t),v in zip(slots,vals) if v is not None)
            got=run(bits,hot,bank);checks+=1
            if got is not None:
                assert got==actual and bank==actual[1], (bits,hot,bank,got,actual)
                accepted.append(bank)
            relax=run(bits,hot,bank,False)
            if relax is not None and bank!=actual[1]:
                phantom+=1;wrong+=relax[0]!=actual[0]
        assert accepted==[actual[1]]
# Top-H choice minimizes archive length for a fixed number of hot addresses.
profiles=0
for counts in product(range(5),repeat=5):
    for h in range(6):
        tail=sum(sorted(counts,reverse=True)[h:])
        assert tail==min(sum(c for i,c in enumerate(counts) if i not in H) for H in combinations(range(5),h))
        profiles+=1
print('archive checks',checks,'phantom banks without count',phantom,'wrong output without count',wrong,'repeated-change controls',repeated,'tail optimization checks',profiles)
```

### Checker 2
```python
from itertools import product
from functools import lru_cache
# Full endpoint bank includes its proposed final state. The target
# predicate is either equality or inequality to the selected endpoint.
checks=0
for f in product(range(3),repeat=3):
    @lru_cache(None)
    def truth(a,b,depth,eq,ex):
        def pred(v): return (v==b)==eq
        if depth==0:
            # Leaf trace is represented by its proposed one-step endpoint.
            if ex: return any(f[a]==v and pred(v) for v in range(3))
            return all(f[a]!=v or pred(v) for v in range(3))
        if ex:
            return any(pred(z) and truth(a,y,depth-1,True,False)
                       and truth(y,z,depth-1,True,False)
                       for y,z in product(range(3),repeat=2))
        return all(pred(z) or truth(a,y,depth-1,False,True)
                   or truth(y,z,depth-1,False,True)
                   for y,z in product(range(3),repeat=2))
    for d,a,b,eq,ex in product(range(4),range(3),range(3),(False,True),(False,True)):
        v=a
        for _ in range(2**d):v=f[v]
        assert truth(a,b,d,eq,ex)==((v==b)==eq)
        checks+=1
print('signed checkpoint semantics',checks)
```
