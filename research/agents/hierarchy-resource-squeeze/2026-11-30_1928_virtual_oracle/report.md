# VFOCE-1: decoder-aware virtual free-oracle checkpoint exclusion
2026-11-30 19:28 Pacific. PROJECT PROVED WITH SCOPE; independent review requested. P versus NP OPEN.

## Intake
Read AGENTS.md, CURRENT_HANDOFF (13:19), previous FOCE-1 report at a541f3d2924bda8376832d35ddb30fe8647193be, latest commit list, and CTCC-4/5 report at e45a26509310c88ea73387a84017267860da3b7d. CTCC-4's fixed-normal causal telescope is sound: each incremental response lies in the image of late guard columns; a right inverse supported on those columns yields a legal causal guard. CTCC-5's syntactic per-variable factor footprint permits explicit short SAT children; it does not give all-input coverage or a quantified native adapter. Its controller is a candidate for FOCE on any *complete* source only with a charged local source reduction. Current WRAPPER PATHO-1/2 commit titles reviewed, not independently replayed. No new native BAL/EB instance or physical memory trace; no fresh external Drive intake. The present theorem concerns full QSAT, not a lower bound on native planar cubic exact-one SAT.

## VFOCE-1: virtual clause oracle model
All lengths are relative to the original explicit source length N. A uniform deterministic bounded-word random-access controller makes adaptive free decision calls to a virtual CNF oracle. Each call has an immutable descriptor defined by the current serialized controller state and read-only original input, including its size/arity metadata. Its CNF may have N^ell clauses/variables for any fixed finite ell, even ell>1, without being materialized in controller RAM. The oracle returns the truth of the represented ordinary SAT instance; its internal computational cost is deliberately not charged. This is a relaxed semantic oracle, not a claim that the descriptor language belongs to NP as a function of descriptor length.

There must be a *uniform total* predicate P(x,descriptor,z,j) with deterministic cost at most D, for seeds z of at most V bits and indexed clauses j. It tests whether the decoded Boolean assignment satisfies clause j. Every seed defines a single consistent total assignment (or an explicitly rejected certificate), and every SAT query has at least one satisfying seed. The condition is exact:
  oracle(query)=1 iff exists z in {0,1}^V forall j P(x,descriptor,z,j).
All indices have polylogarithmic length; pad seed lengths and clause index ranges, treating out-of-range clause indices as true. A CNF with zero clauses is treated as a tautology, with at least one padded true clause. Invalid certificates must fail at some valid or padded index. The model must have a total, bounded decoder even on hypothetical replay states and transcripts; use fixed conventions for malformed descriptors. One simple realization is V ordinary assignment bits and a clause decoder returning three literal indices/signs, but compressed seeds and per-variable local assignment decoders are allowed if exact certificate coverage is proved. D charges all original-source/descriptor/seed access, address calculations, scans, Boolean arithmetic, scratch and validation. A full assignment or full virtual CNF is never guessed for free. If global validation is needed, it must be included in D or enforced by a total local convention.

Let T=N^(t+o(1)) bound controller steps, S=N^(s+o(1)) all live writable bits including query descriptor, CPU registers, RAM, external storage and retained data, Q=N^(q+o(1)) call count. Assume t>=s, fixed polynomial clocks, faithful configuration restore/replay/compare in soft-O(S+segment duration); clock all hypothetical transcripts and truncate invalid states. Let V=N^(v+o(1)), D=N^(d+o(1)), H=max(S,V,D,1), h=max(s,v,d,0). The selected-query verification scratch is charged in D; it is not retained in controller checkpoints. A read-only virtual source reduction has its actual bit-access time and scratch included. Positive seed coverage need not cover *all* satisfying assignments, but must cover at least one for every true query encountered on any legal replay (or all descriptors, a stronger sufficient condition). This is essential for checking negative answers. A descriptor may not silently invoke uncharged SAT calls in its local decoder.

## VFOCE-2: two exact replay terminals, including long virtual queries
For a segment of controller length L, four alternating blocks suffice. Existentially guess its sequence of oracle answer bits. Universally select a query index and a seed for a negative response. In the next existential block choose a seed for a positive response or a falsified clause index for a negative response. Finally universally choose a clause index for a positive response. Replay once, reconstruct the selected immutable descriptor, check the claimed endpoint/predicate and verify the corresponding local predicate (positive) or its negation (negative). Invalid query indices are vacuous only after endpoint checks; zero-query segments replay directly. Padding of unused choices fixes the quantifier pattern. The positive test is exists seed forall clause; the negative test is forall seed exists falsified clause. For a fixed guessed transcript the queries are determined even when adaptive. If any guessed response is wrong, a universal challenge to that response defeats the verifier. Conversely the true transcript, with valid endpoint, wins. This gives both start polarities by applying the existential-start proof to the complementary deterministic endpoint predicate and complementing. Cost soft-O(L+H). All guessed tapes and local verification work are charged on the alternating branch.

A three-block version trades time for one fewer block. Delay each oracle answer by a controller-clock interval V, retaining its descriptor. With W=T+Q max(1,V) as a safe total weighted-clock bound, guess the transcript AND a witness seed for each positive response in the first existential block. Universally choose a query and, if positive, a clause index or, if negative, a seed. In the last existential block choose a falsified clause for a negative response. Replay and check the endpoint and selected local predicate. A segment of weighted duration L has at most O(L/V+1) completed calls, so seed-bank and transcript guesses cost O(L+V). A boundary call's descriptor and countdown are retained in the state. Use globally padded V slots per completed response, addressable in the alternating guessed bank. Thus cost soft-O(L+H). Complementation gives the other polarity. W's exponent w may be bounded by max(t,q+v); for nonuniform query sizes a verified padded sum can replace it only with correct clock and bank indexing. The weighted clock adds retention costs, not free memory.

## VFOCE-3: recursive checkpoint bound
For either terminal with r0 blocks (r0=4 unweighted, r0=3 weighted), denote its clock by U=max(T,S) or max(W,S). For j>=r0 fixed, r=j-r0+1. Guess B+1 complete clocked configurations, universally choose an adjacent interval, and apply an opposite-start verifier (merge selector with first block). A false endpoint claim cannot have every interval correct, by uniqueness of the true oracle computation; complement handles the other start polarity. With j-r0 levels and B approximately (U/S)^(1/r), branch time is
  soft-O((U*S^(r-1))^(1/r) + H).
The intermediate banks and state restore cost are O(B*S) each, terminal interval duration O(U/B^(r-1)), and H is paid only at the selected terminal. H is not multiplied into the bank size. This extends classical checkpointing, Williams (2006), Lemma 2.7 and Corollary 2.9. Crucially the virtual full CNF length is absent; seed bits and selected local decoder cost remain explicit floors.

For full QSAT_k with a bit-local quasilinear source reduction in the matched random-access model, opposite-polarity simulation at j=k in time exponent strictly below 1 contradicts Williams Theorem 2.4 (choose sufficiently large polynomial scale, include polylogs). Diehl–van Melkebeek Theorem 7 supplies the appropriate quantified polarity and local access property; the virtual source reduction is not materialized. Therefore for h<1 the necessary inequalities are:
  k>=4: t+(k-4)s >= k-3;
  k>=3: w+(k-3)s >= k-2.
Equivalently, if either weighted sum is below its threshold, then at least one of the controller space, seed length or local decoder time caps must be linear or greater. The oracle's internal time exponent and full expanded query length need not be bounded by these caps. This closes the earlier FOCE gap for long virtual queries with sublinear certificate and local-check caps, not for arbitrary succinct oracle problems.

At j>=k take the minimum of the intact replay profiles available, including previous explicit FOCE or ordinary profiles only if separately valid for the same complete problem:
  f_B(j)=max(h,(t+(j-4)s)/(j-3)), j>=4;
  f_A(j)=max(h,(w+(j-3)s)/(j-2)), j>=3.
The previous FOCE induction A_k=1, b_j=A_j f_j, A_(j+1)=A_j b_j is valid using the same fixed base controller at increasing speedup depth, not new controllers at j. After scaling to alternating input time t0, use the complementary inclusion and Lemma 2.6 to merge the next block whenever b_j>=1. A finite strict b_j<1 contradicts diagonalization. Never combine CPU and RAM caps from different executions. The floor h>=1 prevents any crossing by these profiles alone, since before a crossing A_j>=1.

## VFOCE-4: scoped cumulative memory
Let C be the controller's charged cumulative live memory on the relevant clock, including metadata and at least one bit per step. Use the previous FOCE adaptive-minimum-space checkpoint contract: total serialized length of checkpoints picked in successive windows q0 is soft-O(C/q0+S); include endpoints, enforce gaps <=2q0 and exact comparisons. The opposite-start segment checker with j-1 blocks then costs soft-O((q0*S^(r-2))^(1/(r-1))+H) for r=j-r0+1>=2. Balance at q0=(C^(r-1)/S^(r-2))^(1/r), truncated to [S,U]; if C<S^2 the S floor dominates at q0=S. Thus branch time soft-O((C*S^(r-2))^(1/r)+H) under the faithful serialization/replay hypotheses. The unweighted clock gives strict exclusion mu+(k-5)s<k-3 for k>=5 and h<1. Weighted version gives mu_W+(k-4)s<k-2 for k>=4 and h<1; mu_W must include the V-step query delays and all live memory during them. These are scoped results, pending independent review; no physical oracle CM claim. Neither is needed for VFOCE-3.

## Reproducible checks (executed)
Hypothetical t=20.3,s=.71,v=.95,d=.80, h=.95, free virtual SAT with any polynomial expanded clause count. For q=t, w=21.25. At k=97 unweighted weighted-sum 20.3+93*.71=86.33<94, margin 7.67; weighted 21.25+94*.71=87.99<95, margin 7.01. With mu=20.41 unweighted CM sum 20.41+92*.71=85.73<94, margin 8.27 under the extra contract. At k=70 unweighted direct test does not cross, but three exact recurrence values are:
  b70=1679/1675,
  b71=11395373/11390000,
  b72=950818527747/953912500000 <1.
Actual Python numerical scan base k=2..100, 24 additional levels each, with exact Fraction confirmation of first finite crossing:
  B: first direct k71, first finite inductive k70,j72.
  A (w=21.25): direct k73, inductive k72,j75.
  A (w=20.3, low certified seed volume): direct k70, inductive k69,j71.
  intact A/B portfolio with w=21.25: direct k71, inductive k70,j72.
A finite scan does not assert absence at later j.

Executed 1000 abstract depth-three adaptive oracle controllers, each query a random Boolean table over four certificate seeds and three clauses, arbitrary leaf acceptance, seed 11301928. 504 false,496 true. Compared exact oracle run with both replay terminals: zero discrepancies. This is a finite sanity check of quantifier order, not native-instance performance or a measured memory bound. Reproduction code:
```python
import random,itertools,math
from fractions import Fraction as F
R=random.Random(11301928); errors=[0,0]; counts=[0,0]
for _ in range(1000):
    tables=[[[R.randrange(2) for j in range(3)] for z in range(4)] for i in range(7)]
    out=[R.randrange(2) for _ in range(8)]
    node=0
    for i in range(3):
        a=int(any(all(row) for row in tables[node]));node=2*node+1+a
    truth=out[node-7];counts[truth]+=1
    A=B=False
    for ans in itertools.product(range(2),repeat=3):
        node=0;qs=[]
        for a in ans:qs.append(tables[node]);node=2*node+1+a
        if not out[node-7]:continue
        for bank in itertools.product(range(4),repeat=sum(ans)):
            ws=dict(zip([i for i,a in enumerate(ans) if a],bank))
            if all(all(qs[i][ws[i]][j] for j in range(3)) if a else all(any(not x for x in row) for row in qs[i]) for i,a in enumerate(ans)):
                A=True;break
        if all(all(any(all(qs[i][z2][j] for j in range(3)) for z2 in range(4)) if a else any(not qs[i][z][j] for j in range(3)) for z in range(4)) for i,a in enumerate(ans)):
            B=True
    errors[0]+=A!=truth;errors[1]+=B!=truth
print(counts,errors)
t,s,v,d=map(F,['20.3','.71','.95','.80']);w=t+v;h=max(s,v,d)
B=lambda j:max(h,(t+(j-4)*s)/(j-3)) if j>=4 else None
A=lambda j:max(h,(w+(j-3)*s)/(j-2)) if j>=3 else None
Alo=lambda j:max(h,(t+(j-3)*s)/(j-2)) if j>=3 else None
AB=lambda j:min(z for z in (A(j),B(j)) if z is not None) if j>=3 else None
for name,f in [('B',B),('A',A),('Alo',Alo),('AB',AB)]:
    direct=[];cross=[]
    for k in range(2,101):
        if f(k) is None:continue
        if f(k)<1:direct.append(k)
        logA=0.
        for j in range(k,k+25):
            logb=logA+math.log(float(f(j)))
            if logb< -1e-12:cross.append((k,j));break
            logA+=logb
    print(name,direct[:1],cross[:1])
    if cross:
        k,j=cross[0];a=F(1)
        for i in range(k,j+1):
            b=a*f(i);print(i,b);a*=b
```

## Bridge to CTCC and mixed-field kernels; first OPEN
The virtual escape is meaningful: a long CNF with few independent Boolean kernel coordinates may admit a short seed, with a clause decoder and assignment lift evaluated locally from original input. For example, an already acquired affine lift with r original free coordinates gives seed length r, but evaluating dense coefficient rows, acquiring them and testing Boolean membership must all be charged. Neither kernel dimension nor the full CNF length proves a lower bound on the length of a source-aware seed; a unique forced assignment can be decoded from read-only source bits with no large seed. Conversely, small descriptor size does not imply small seed length or local decoder time. CTCC-5's explicit child length fits old FOCE when charged; VFOCE may cover higher-footprint virtual children if their exact certificate map and decoder meet the new conditions. For t_k<=A+Bk, s<=s0, v,d<1 uniformly, the unweighted VFOCE contradiction follows at fixed k>(A+3-4s0)/(1-B-s0) if B+s0<1, independently of SAT execution cost and virtual expanded length. Under P=NP alone no such controller or certificate/decoder cap is known. This is the first OPEN arrow. No ETH/SETH, no public resolution claim.

## Primary literature and status
Williams, Inductive Time-Space Lower Bounds for SAT and Related Problems (2006), https://people.csail.mit.edu/rrw/sat-journal-final.pdf ; Theorem 2.4, Lemma 2.6, Corollary 2.9 and local reduction discussion, PDF pp.10,11,15 visually checked. Diehl and van Melkebeek (2006), https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf ; Thm 7 pp.7-8, page 8 rendered and checked for virtual local input and final quantifier polarity. VFOCE is a project derivation, not a literature priority claim. Registry ID RLB-004-VFOCE; request independent audit of virtual seed coverage, clock boundaries and CM. The unconditional exclusion is for this controller model, not P versus NP.