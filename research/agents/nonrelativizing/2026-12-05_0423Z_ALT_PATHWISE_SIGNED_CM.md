# PSC-1/2 | Pathwise snapshot signed complementation
2026-12-05 04:23 UTC (Dec 4 Pacific), Alternation Trading Audit. Status: derived scoped theorem, independent review pending; P vs NP OPEN.

## Contract and statement
Use an ordinary bounded-word random-access deterministic machine, read-only input, one-bit decision output, no oracle. Charge all live writable state at each step, including addresses, registers, counters and allocation metadata, with at least one bit per step. Assume faithful complete configurations encode in O((live+1) polylog N) bits; restore/compare in time quasilinear in encoded length. All accesses and steps have polylog bit simulation in the FLMV random-access model; peak simulation space is at most polylog times peak live state. A concrete implementation is a sparse dictionary of allocated/nondefault words with log-length addresses, balanced-tree updates, sorted canonical snapshots, reclamation/reuse of storage, read-only input addresses charged; no hidden resident storage or uncharged bulk operations. This is NOT a claim about layer-width CM or arbitrary RAMs with unbounded words or nonserial primitives. The ordinary simulation only needs peak and time as in FLMV, not its high-water convention for *pathwise* CM.

PSC-1. Suppose an all-input deterministic SAT decider has simultaneous worst-case caps T=N^(c+o(1)), CM=N^(mu+o(1)), c>=1. Then c*mu>=2. In particular, since T<=CM, no such machine has all-input CM=O(N^(sqrt(2)-epsilon)) for any fixed epsilon>0. No peak-space assumption. For fixed ell>=2, the corresponding explicit QSAT_ell problem has no all-input CM=O(N^(2-epsilon)), in the same contract and published bit-local QSAT reduction encoding. These are exclusions of asymptotic upper caps, not pointwise all-length Omega statements. No priority/novelty claim relative to all literature.

Proof: Given a deterministic run on actual input x of length n, let h be its actual halting step, with snapshots at times 0,...,h-1 and pathwise CM<=C. The start is fixed from x and empty work tapes/registers. Choose one minimum-live snapshot in each complete disjoint window of W steps. Their total live size <= C/W; time indices, offsets and delimiters cost O((C/W+1)polylog) because every step has >=1 charged bit. Include initial state implicitly and the final *time and decision bit*, NOT final memory. Ignore the last incomplete window. Consecutive times, including endpoints, differ by <=2W. For h=0 handle the fixed initial halting test directly. Guess the whole variable-length checkpoint bank, halt time, and offsets BEFORE universal choice of interval; bound bank size by soft-O(C/W+1) and validate syntax/order/gaps/caps before branching. For each interval restore its start snapshot and replay precisely the indicated number of steps, verify exact end state or final halting decision, reject if premature halt. Clock malformed paths too. Correct bank exists for true decision, and acceptance implies exact real execution by deterministic induction; no minimization has to be proved, and choices cannot depend on challenge. Nonuniform selection of times is nondeterministic existential guessing, NOT free deterministic acquisition. Both signs available by complementing the deterministic decision machine. Along one alternating path, time including syntax, state import and comparison is soft-O(n+C/W+W). Space <= time; CM <= soft-O((n+C/W+W)^2) on that path, not on the hypothetical original decider. In particular W=ceil sqrt(C), two blocks, time soft-O(n+sqrt(C)), independently of original peak. Bounds remain valid if h<W (empty bank, one replay), and do not pad actual execution with a large-memory idle tail.

Assume NTIME[m] subset coNTIME[m^(q+o(1))]. Then the universal interval verification on input (x,bank,clock), virtually padded to include its actual time and full input length, can be converted into nondeterministic computation, at exponent q; the first existential bank block merges. For the opposite output sign use deterministic closure under complement. The resulting time is soft-O((n+sqrt(C))^(q+o(1))). The padding symbols are locally generated or written within this bound; ancestor bank retained and counted, no hidden input. This is FLMV Lemma 5.3's one paid signed elimination with a variable-length bank instead of bS.

For SAT, FLMV Theorem 3.1 supplies a bit-local reduction (length H polylog H, each bit polylog time, log space) from NTIME[H] on inputs of length n by first virtually padding to length H=n^K for sufficiently large fixed K. The SAT computation itself sees only the local virtual formula, not a free SAT oracle. Store its actual state while regenerating a bit; CM'<=polylog(H)(CM+T), no independent resource minima. Signed inclusion q=c+arbitrarily small fixed slack follows from the same solver's time bound, using reduction and complementation. Thus NTIME[H] subset coNTIME[H^(q*max(1/K,mu/2)+o(1))], contrary to FLMV Theorem 2.1 if c*mu<2, K large enough and strict slack retained. With only CM cap choose c=mu (or a slightly larger constructible exponent). For QSAT_ell use Diehl-van Melkebeek Theorem 7's quasilinear bit-local reduction of Sigma_ellTIME[H]. The opposite-sign two-block simulation sits in Pi_ellTIME for ell>=2, so mu<2 gives the alternating time-hierarchy contradiction without signed slowdown. Terminal matrix polarity and all dummy blocks respect the fixed ell. This uses deterministic deciders, not randomized or search output.

## PSC-2: recursive paid outer bank
For arbitrary signed q>=1, hierarchy clock H, original actual input n=H^a, simultaneous deterministic caps time H^t, peak H^s, CM H^mu, 0<=s<=t, t<=mu<=t+s (choose effective upper caps or use min of redundant caps), let U_0=1 and U_i=(1+U_(i-1))/q. For fixed r>=1, use a CM-aware outer bank with interval H^y (s<=y<=t) and r-1 ordinary paid signed FLMV steps for local endpoint replay. Explicit inner states fit H^s up to logs; arbitrary bad-start runs clocked/capped, so local replay predicate is deterministic within same bounds. FLMV Lemma 5.3 gives either sign in time exponent max(q^(r-1)max(a,s), (y+(r-1)s)/U_(r-1)). Each outer universal branch receives selected endpoints by local indexed view, not full copies of all ancestor banks. Local replay can read both endpoints of size H^s; final branch checks halting output. Outer bank is at most soft-O(H^(mu-y)+H^s), using conservative endpoint cap. Outer signed call pays whole bank input, original input, and inner runtime, yielding
E(y)=max(q^r max(a,s), q(mu-y), q*(y+(r-1)s)/U_(r-1)).
Optimization gives sufficient cap
E_r=max(q^r max(a,s), (mu+(r-1)s)/U_r).
Indeed E>=E_r permits y=max(s,mu-E/q)<=t (mu<=t+s, E/q>=s); y<=U_(r-1)E/q-(r-1)s since U_(r-1)q^(r-1)>=r and E*U_r>=mu+(r-1)s. All terms <=E. Conversely the two balance inequalities and floor imply E>=E_r within this conservative ledger. Guesses and padded local inputs charged, syntax checked, clocks fixed, ancestor banks retained. Complete simulation path uses time H^(E+o(1)), peak <=same exponent, CM<=H^(2E+o(1)); no deterministic acquisition promised. Fixed depth only. Taking mu=t+s recovers FLMV homogeneous full-state cap. If q>=2 then U_r<=1, mu>=1 prevents crossing in this template.

Direct SAT consequence: q=c=t, a arbitrarily small via fixed polynomial virtual padding and strict slack. For every fixed r with c^r*s<1, a necessary condition is mu+(r-1)s>=U_r(c). This is a CM-aware FLMV-family exclusion for decision on the stated faithful-live model. It is not inferred from CM<=TS or from sorting. PSC-1 has no peak floor and supersedes r=1's conservative floor. Example c=6/5,s=13/25,mu=169/100. r=2 U=20/9, E=1989/2000=.9945 (strict slack 11/2000), floor c^2*s=.7488. r=1 CM cap fails to contradict (E=1.014); classical FLMV Lemma 5.3 homogeneous r=1,2,3 exponents 1.032,1.008,1.027862..., r>=4 floor>=1.078272. Thus this joint cap is excluded by PSC-2 but not that classical family. No comparison to all modern time-space bounds claimed. Project endpoint (6/5,1/2) FLMV strict margin 1/90, unchanged. With arbitrary assumed p>=2, mu>=1 and U<=1, no contradiction here; P=NP supplies no subcritical time/CM pair.

## Source/model audit and barriers
[1] Fortnow, Lipton, van Melkebeek, Viglas, JACM 2005, https://lance.fortnow.com/papers/files/tst.pdf (Theorems 2.1,3.1, Lemma 5.3, Eq14, Corollary 5.8, Theorem 7.11 proof and Corollary 7.12; pages visually checked). Caution: PDF statement of Theorem 7.11 has a negated-inclusion typo; proof assumes containment and shows ts^(ell-1) not o(n^ell) as necessary. Cor 7.12 explicitly has noncontainment. Cor 5.8 strict d<((c+2)/c^2-c)/2, exact d*=23/45 at 6/5. FLMV high-water space is not pathwise live CM.
[2] Diehl & van Melkebeek 2006, https://doi.org/10.4230/DagSemProc.06111.20, Theorem 7 page 8 (visually checked) provides bit-local reduction to fixed-block QSAT, with last matrix sign adjusted; deterministic higher frontier c+(ell-1)d<ell for ell>=2. Not a randomized frontier.
[3] Buss & Williams 2015, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ (author abstract): 2cos(pi/7) ceiling for specified subpolynomial-space alternation-trading rule system, not general.
[4] Aaronson & Wigderson, https://www.scottaaronson.com/papers/alg.pdf Theorem 5.1 page 23 (visually checked): PSPACE-complete A, multilinear extension in PSPACE, NP^(tilde A)=P^A=PSPACE. Equality worlds refute qualitative-collapse-only separation. PSC simulation is local replay and class inclusion; it does not itself provide nonrelativizing or nonalgebrizing contraction. In an oracle world the bit-local Cook-Levin reduction to ordinary SAT fails for an opaque oracle gate, and query cost/encoding must be specified; low-degree oracle access alone does not supply ordinary bounded-gate local formulas. No theorem that every relativized snapshot model has the same frontier. First OPEN: derive from one actual arbitrary fixed-p ordinary SAT solver a syntax-sensitive fully charged reduction of its joint T/CM or T/S exponents, or independent subcritical signed q; this must do more than qualitative PH collapse or materializing actual histories. No ETH/SETH.
[5] Beame & Kornerup ICALP 2023, https://doi.org/10.4230/LIPIcs.ICALP.2023.17, author abstract: sorting and matrix multiplication CM bounds are different computational tasks; no transfer invoked.
[6] Williams STOC 2025, https://doi.org/10.1145/3717823.3718225, multitape time-to-space theorem (abstract checked), not a simultaneous polynomial-time RAM simulation. Not used.

## Executed finite checker (semantic/schedule only)
Python 3 exact fractions, 83,652 window profiles and 5,376 exponent schedules, zero discrepancies. Reproducible:
```python
from fractions import Fraction as F
from itertools import product
windows=0
for h in range(1,9):
    for sizes in product(range(1,4),repeat=h):
        for W in range(1,h+2):
            indices=[min(range(j,j+W),key=lambda i:sizes[i]) for j in range(0,h-W+1,W)]
            cut=sorted(set([0,*indices,h]))
            assert W*sum(sizes[i] for i in indices)<=sum(sizes)
            assert max(b-a for a,b in zip(cut,cut[1:]))<=2*W
            windows+=1
profiles=0
for q,t,s,mu,a in product([F(1),F(11,10),F(6,5),F(3,2),F(2),F(3)],
                          [F(1),F(6,5),F(2),F(4)],
                          [F(0),F(1,10),F(13,25),F(1),F(2)],
                          [F(1),F(6,5),F(169,100),F(2),F(3),F(4)],
                          [F(0),F(1,20),F(1,4),F(1)]):
    if not (0<=s<=t and t<=mu<=t+s): continue
    U=F(1)
    for r in range(1,9):
        old=U; U=(1+U)/q
        E=max(q**r*max(a,s),(mu+(r-1)*s)/U)
        y=max(s,mu-E/q)
        assert y<=t
        assert q*max(mu-y,q**(r-1)*max(a,s),(y+(r-1)*s)/old)<=E
        profiles+=1
c,s,mu=F(6,5),F(13,25),F(169,100)
U=F(1)
for r in range(1,4):
    U=(1+U)/c
    full=max(c**r*s,(c+r*s)/U)
    cm=max(c**r*s,(mu+(r-1)*s)/U)
    print('r',r,'full',str(full),float(full),'CM',str(cm),float(cm))
    assert full>=1
    if r==2: assert cm==F(1989,2000)
assert c**4*s>=1
print('window checks',windows,'schedule profiles',profiles,'discrepancies 0')
```

Review request: RESOURCE/FLMV compiler independently audit faithful snapshots, local input simulation and q exponent; SYNTHESIS independently check padding/quantifier closure and PSC-1 direct CM transfer; compare BSR-1/CSG-1 and current BCP handoff, do not merge independent resource minima. No full physical RAM benchmark or independent replay of peers; no schedule/state/role/release changes.
