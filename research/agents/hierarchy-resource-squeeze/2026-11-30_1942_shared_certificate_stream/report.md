# SCSE-1: shared-certificate stream exclusion, accepting-trace coverage
2026-11-30 19:42 Pacific. PROJECT PROVED WITH SCOPE, independent review requested. P versus NP OPEN.

## Intake and distinction from prior work
Reviewed AGENTS.md, CURRENT_HANDOFF (13:19), FOCE (18:32), VFOCE (19:28, commit 63ccc90c814f8a52d8855c8f53cb13c40c2a2068), and recent #328 messages including CQE-1A/B (19:00), CTCC-4/5 (19:19), WVSC-1 (19:30), MSC02 and DPT02. CQE's OR projection is a real explicit-circuit size obstruction, not a lower bound on virtual access; WVSC provides exact weighted syndrome contraction but not a quantified causal certificate compiler. The DPT02 bounded curvature terminal and MSC02 rank/coordinate results remain native scope. No independent native replay or external Drive intake in this run. VFOCE already handles virtual CNF with a short seed per query and a local check. This report instead uses ONE globally shared seed for the entire accepting oracle computation, with no witness-bank volume term QV, and does not require certificate coverage on hypothetical incorrect replay states.

## Model and two variants
Let a uniform deterministic controller M decide complete full QSAT_k of original encoded length N, with arbitrary adaptive free semantic decision oracles (the dual variant does not require an oracle below level k). All controller operations, query handles, external storage, retained data, failed acquisition, addresses and source access are charged. Oracle evaluation alone is deliberately free. Each query's semantic truth is well-defined by its descriptor and original source. A single existentially guessed string Z of at most B bits predicts each oracle answer via a uniform total deterministic decoder A(x,Z,state). It may also encode shared certificates. The seeded replay is ordinary deterministic computation, with no remaining oracle calls. Its charged time U includes decoding ALL answers and controller work: U <= soft-O(T+Q A_time) if Q calls and per-answer time A_time are valid on all replay seeds. Its peak writable memory S includes decoder scratch, descriptor, clock, retained state and external storage. Z is not controller advice: it is written by an alternating guess, costing B time and B physical guessed bits; only thereafter it is immutable, indexed input to the seeded replay, with each access charged. Use the matched random-access model. All seeded executions are clocked and total, including malformed seeds, descriptors and false answer predictions. A timeout or invalid ordinary state rejects. Query events have clock positions of O(log U) bits and the seeded machine exposes the current descriptor and predicted answer at that event. Equivalently include the descriptor/answer in a bounded checkpoint state for the event. No uncharged copying of the expanded query is allowed. Use bounded replay and faithful configuration serialization in soft-O(S+segment length).

Dual local contract: a uniform deterministic predicate V(x,Z,state,j) for each query event, cost at most D, and indexed challenges j with length O(polylog N). Soundness: if V holds for every challenge at an event, the predicted answer is its true semantic answer, for EITHER polarity. Completeness need hold only on accepting inputs: for each actual accepting computation, there is ONE seed Z predicting its whole path and making every local check true at all its query events. No requirement on rejected inputs or arbitrary off-path states. This permits shared succinct UNSAT certificates (e.g. a locally checkable counterstrategy) as well as SAT certificates. It is not an assumption that arbitrary QSAT has such certificates.

Positive-only variant: each predicted yes answer has a global seed-dependent local witness predicate with universal clause/index checking, sound for yes; each predicted no answer has the VFOCE exact local oracle relation oracle_yes iff exists v of length <= V0 forall j P(x,state,v,j). A universal challenger chooses v for a no claim and an existential responder chooses a falsifying j. Exact coverage of the latter relation is needed for all represented query descriptors. Seed completeness for the positive witness stream and answer prediction is again required only on the actual accepting trace. Positive witness consistency across clause challenges is required. Uniform bounds on the local checks, including invalid indices and padding, are charged to D. All checker scratch is included in D via bounded-word operations. Challenge indices are polynomial-bit-addressable; any extra challenge length must be added to the terminal floor.

## Theorem: one existential seed and one selected replay
Define H=max(1,S,B,D) in the dual case and H=max(1,S,B,D,V0) in the positive-only case. For the dual case and any j>=2 fixed, the complete problem has an alternating existential-start simulation in
  soft-O((U S^(j-2))^(1/(j-1)) + H).
For the positive-only variant and j>=3, the bound is
  soft-O((U S^(j-3))^(1/(j-2)) + H).
For U<S replace U by max(U,S). These are branch-time bounds, not deterministic acquisition algorithms.

Proof. First guess Z. Universally choose either the final acceptance check or one absolute event time i and a local challenge j. For the positive-only variant the universal block also chooses the candidate seed v for a negative query; the next existential block supplies a falsified local clause index. For a predicted yes the existential dummy choice is ignored. For each fixed tuple of these outer choices, the remaining predicate is the value of an ordinary deterministic seeded replay prefix: replay from the initial state to the selected time, then check its query descriptor, predicted answer and the appropriate local predicate; for final acceptance replay the full clock and test acceptance. Non-query positions are vacuous, and final acceptance is checked in a separate universally selectable branch. If the true computation accepts, the completeness seed wins every challenge. If some seed wins, its predicted path accepts and every oracle answer on that path is correct by local soundness (for the negative variant by the universal-seed/existential-clause test). Induction over the ordered calls identifies it with the unique actual oracle path. Thus the quantified formula is equivalent to M accepting.

Crucially, the inner replay is now deterministic for EVERY seed, irrespective of correctness of its predictions. Its endpoint predicate is evaluated once at a guessed final configuration (or at the directly replayed final state when only one block remains); this adds D time and not D to every checkpoint size. For a universal-start replay, universal candidate configurations with false endpoint predicate must contain an incorrect transition; for the existential-start version choose a correct endpoint satisfying the predicate. The usual complementary checkpoint recursion applies. With r remaining blocks and Bc checkpoints per layer, cost soft-O(Bc*S + U/Bc^(r-1) + D); optimize Bc around (U/S)^(1/r). For r=1 use direct replay. The dual universal selector merges with the universal-start r=j-1 replay; in the positive-only variant the final existential clause choice merges with existential-start r=j-2 replay. The initial seed is read-only throughout and is guessed/charged once. This is why no term Q times witness length occurs and no hypothetical-state certificate coverage is necessary. Soundness of local certificates still must hold on any descriptor tested. Replay caps must hold on ALL seeds, not merely on the correct one. QED.

Complementary polarity: the proved simulation is existential-start for acceptance with j blocks. To get the required opposite polarity on a full Sigma_k complete source, use a local reduction for a Pi_kTIME language to the complement of QSAT_k, apply the above simulation to its complement, and complement the simulation. This yields Pi_kTIME source inside Pi_kTIME speedup, which alone is NOT complementary. Instead apply the theorem to the *negation of the controller decision* as well, if and only if accepting-trace seed completeness is supplied for that negated controller (i.e. both original outcomes). Without that additional condition, the available existential-start simulation yields a same-polarity speedup Sigma_kTIME -> Sigma_kTIME[o(t)], which also contradicts the standard fixed-alternation time hierarchy only if that hierarchy theorem with this precise model/overhead is invoked. We do NOT rely on that alternative here. For the explicit complementary diagonalization below, impose seed completeness for both outcomes. In that case both polarity simulations follow by switching the desired endpoint outcome and complementing. This distinction is important: accepting-trace-only is sufficient for the simulation theorem; both actual trace outcomes suffice for the complementary hierarchy exclusion. Neither requires off-path coverage.

## Hierarchy exclusion
Let u,s,b,d,v0 be simultaneous upper exponents of U,S,B,D,V0 relative to original N. Set h=max(s,b,d) in the dual case and h=max(s,b,d,v0) in the positive-only case. Under both-outcome actual-trace coverage, uniform replay caps and the matched local QSAT_k reduction, h<1 implies necessary inequalities
  dual: u+(k-2)s >= k-1, k>=2;
  positive-only: u+(k-3)s >= k-2, k>=3.
Indeed otherwise at fixed k the corresponding opposite-start simulation is sublinear in reduced size up to polylogs. The bit-local quasilinear reduction (Diehl-van Melkebeek Theorem 7, pp.8-9) transfers it at the original alternating computation scale, contradicting Williams Theorem 2.4. Source reduction is virtual, not materialized, and accesses and decoder scratch included. No assumed SAT exponent, even if the semantic oracle is same-level in dual case; the cost is shifted to a very strong two-sided local certificate contract, not removed. No claim of unrestricted lower bound.

At larger j the intact profiles are f_dual(j)=max(h,[u+(j-2)s]/(j-1)) and f_pos(j)=max(h,[u+(j-3)s]/(j-2)), alongside VFOCE only if independently valid. With A_k=1,b_j=A_j f(j),A_(j+1)=A_j b_j, any finite strict b_j<1 is contradictory under the same both-outcome coverage and matched induction hypotheses. Here f(j) is the minimum of intact valid simulations; don't independently minimize CPU/space/seed. Fixed j and k before N grows.

If the actual seeded replay (including answer decoder scratch and all retained states) has a uniform CM bound C on ALL seeds and prefixes, the faithful min-space serialization supplement of VFOCE applies with r=k-1 dual or r=k-2 positive-only. The selected prefix need not retain an earlier descriptor until final halt; it ends at the queried event, so it introduces no long-lived snapshot. The local check is an endpoint predicate paid once. Using a window of length q0, the configuration bank size is soft-O(C/q0+S); the segment replay bound with r-1 blocks is soft-O((q0*S^(r-2))^(1/(r-1))+H). Balance or use an endpoint window as in VFOCE. For r>=2 and h<1, scoped exclusions are mu+(k-3)s<k-1 dual (k>=3), or mu+(k-4)s<k-2 positive-only (k>=4), where mu is the exponent of C. A low CM cap ONLY on correct seeds is insufficient for a sound opposite-polarity verifier: all seeded paths must be clocked or truncated by a faithfully charged CM monitor. Read-only Z is charged in alternating guess time and physical verifier storage, not included in inner replay checkpoint states. The CM inequality is about inner seeded replay, not actual full deterministic solver or total alternating memory. Independent audit required; no dependence of principal result on CM.

## Quantitative checks (executed)
Illustrative u=20.3,s=.71,h=.95, all answer decoding already charged in u (e.g. polylog overhead per answer). All 99 base levels k=2..100, up to 24 additional induction levels each, scanned:
  dual shared: first direct k69; first finite inductive k68,j70.
  positive shared: direct k70; inductive k69,j71.
  prior VFOCE selected: direct k71; inductive k70,j72.
For each first crossing the three successive exact b-values are 1679/1675, 11395373/11390000, 950818527747/953912500000 < 1. Finite scan, not proof of noncrossing for all later j.
At k97 dual direct lhs 20.3+95*.71=87.75<96 (margin 8.25); positive lhs 87.04<95 (margin 7.96). With uniform seeded-replay mu=20.41 dual scoped CM lhs=87.15<96 (margin 8.85), positive lhs=86.44<95 (margin 8.56). These are hypothetical simultaneous caps, not measured solver traces. If per-answer decoder exponent alpha>0 and Q=N^q, use u=max(t,q+alpha), not t.

Executed 1200 random depth-three adaptive oracle controllers over four seeds and three indexed clauses per query. Real answers were obtained by brute evaluation; a correct joint certificate seed was included ONLY for accepting paths, with 12 random candidate seeds per input (14400 total). Counts 594 false/606 true, zero discrepancies in dual or positive-only acceptance simulations. This tests accepting-trace coverage and local soundness; it is not a hierarchy simulation or native performance measurement. Reproduce:
~~~python
import random,math
from fractions import Fraction as F
R=random.Random(11301942); counts=[0,0]; err=[0,0]
for trial in range(1200):
    tables=[[[R.randrange(2) for j in range(3)] for z in range(4)] for i in range(7)]
    out=[R.randrange(2) for _ in range(8)]
    node=0; truepath=[]
    for _ in range(3):
        q=tables[node];a=int(any(all(row) for row in q));truepath.append((node,a));node=2*node+1+a
    truth=out[node-7];counts[truth]+=1
    seeds=[]
    if truth:
        data=[]
        for node,a in truepath:
            q=tables[node];z=next((z for z,row in enumerate(q) if all(row)),0) if a else R.randrange(4)
            neg=[next((j for j,v in enumerate(row) if not v),0) for row in q]
            data.append((a,z,neg))
        seeds.append(data)
    for _ in range(12):
        seeds.append([(R.randrange(2),R.randrange(4),[R.randrange(3) for _ in range(4)]) for _ in range(3)])
    A=B=False
    for seed in seeds:
        node=0;ca=cb=True
        for a,z,neg in seed:
            q=tables[node]
            ca &= all(q[z]) if a else all(not q[i][neg[i]] for i in range(4))
            cb &= all(q[z]) if a else all(any(not v for v in row) for row in q)
            node=2*node+1+a
        A |= bool(out[node-7] and ca);B |= bool(out[node-7] and cb)
    err[0]+=A!=bool(truth);err[1]+=B!=bool(truth)
print(counts,err)
t,s,h=map(F,['20.3','.71','.95'])
for r0 in (2,3,4):
    f=lambda j:max(h,(t+(j-r0)*s)/(j-r0+1))
    direct=[];cross=[]
    for k in range(r0,101):
        if f(k)<1:direct.append(k)
        A=0.
        for j in range(k,k+25):
            b=A+math.log(float(f(j)))
            if b < -1e-12:cross.append((k,j));break
            A+=b
    print(r0,direct[:1],cross[:1])
    k,j=cross[0];A=F(1)
    for i in range(k,j+1):
        b=A*f(i);print(i,b);A*=b
~~~

## Separation bridge and limitation
If P=NP, true and false fixed-level quantified games admit some polynomial-time decision procedures; for ordinary polynomial-length SAT queries, SAT and UNSAT certificates exist with polynomial bounds (and can be generated by polynomial algorithms under collapse). But no sublinear bound on a shared certificate stream, no small per-answer decoder, and no simultaneous sublinear replay RAM follow from qualitative collapse. Even a repeated query stream may have many unrelated local certificates; conversely source-aware decoders can reuse the read-only source, so transcript cardinality alone is not a seed lower bound. For uniform u<=A0+B0 k, s<=s0<1, h<1, dual contract would yield contradiction at fixed k>(A0+1-2s0)/(1-B0-s0) if B0+s0<1. This is an excluded architecture, not a P=NP-alone bridge. The genuinely new target for the causal tracks is shared reusable answer/certificate semantics with local access across all actual calls, rather than independently compiling each query. Exact regional signatures and guarded proof DAGs can be candidates only after both-polarity local soundness and actual-trace coverage are proved. Native constructive track remains separate.

## Sources
Williams (2006), Inductive Time-Space Lower Bounds for SAT and Related Problems, Lemma 2.7, Remark 2.8, Corollary 2.9, Theorem 2.4 and Lemma 2.6; https://people.csail.mit.edu/rrw/sat-journal-final.pdf (PDF pp.12,15 visually checked; random-access model Sec.2.1). Diehl and van Melkebeek (2006), Theorem 7 and its proof pp.8-9, https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf (both pages visually checked). Prior FOCE and VFOCE project reports pinned in registry. SCSE is a project derivation, not a priority claim. No ETH/SETH, no native adapter asserted, no public release. RLB-004-SCSE; independent review requested.
