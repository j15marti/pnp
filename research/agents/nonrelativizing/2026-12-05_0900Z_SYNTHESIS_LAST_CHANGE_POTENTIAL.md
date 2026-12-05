# LCP-1/2/3: Last-change potentials, unrolling-free admission and exact-rank acquisition
2026-12-05 UTC. P vs NP OPEN. Synthesis role. No priority claim; standard ranking-function ideas specialized to ASR. Parents ASR 2311b10f153d0c782957f02e223d875249471e07; RSR 3c54ee6d986fec5c7b52bd8e8e818cecaf9c16ad; DSC-CAP 0cae05f1e5b8254cce401664b548e3c4fbd7dbb4; CBA 3d6049e618822deb034cff9fd8597d30dc889c4f; GCS b8af929d30562343c6507e995c2ccb74972c9dfd. Read routing/AGENTS/handoff, pvsnp README, project-chat retrieval (Dot unavailable), primary literature and PySAT repository. No schedule/state changes.

## LCP-1 (unconditional): exact least potential
Let T:X->X be a total map of a finite state space and g:X->{0,1}. Define Delta(s)=[g(s)!=g(T(s))]. Fix integer R>=0 (binary representation allowed). The following are equivalent:
(a) g composed with T^R equals g composed with T^(R+1) on all states;
(b) a function P:X->{0,...,R} exists satisfying, on every s,
P(T(s)) <= max(P(s)-1,0), and Delta(s)=1 implies P(s)>=1.
No circuit-size restriction in this equivalence. Once consecutive global readouts agree, further composition preserves equality. Any feasible P has P(T^j(s)) <= max(P(s)-j,0) by induction; every flip at time j forces P(s)>=j+1. Thus (b)->(a). Conversely put P*(s)=max({0} union {j+1: Delta(T^j(s))=1}). Under (a), j<R for all flips. P*(T(s))=max(P*(s)-1,0), and the flip implication holds. Thus P* is the pointwise least feasible potential (even if the cap increases), and max P*=m, the least global stabilization index. This is the exact time-to-last-change, not number of changes or time to machine halt. Exact recurrence P*(s)=max(Delta(s), P*(T(s))+1 if P*(T(s))>0 else 0). No false equality from a single trajectory prefix. For absorbing T with a specified terminal label ell and g=ell on all terminal states, evaluating g on T^R(s0) gives the terminal decision. Neither P nor g is required to reproduce full computation histories or all outputs. Terminal absorption / valid decrementing clock is a separate source contract (verify one-step if explicitly represented).

Constructive finite upper bound: under (a) unroll R transitions and R+1 readouts, output last differing adjacent index+1 using a priority scan/multiplexer. With explicit circuit encodings D for T and g and ordinary bounded-fan-in gates, construction/evaluation size soft-O((R+1)(D+log(R+2))) (wire encodings charged). This can be exponential in binary input length, not a compressed certificate. Escape example: clock c decreases to 0, g=y XOR [c>0] for retained label y, P=c. P is O(log R) output bits even if R exponential; eventual output y. This shows representation and verification can be cheap while the stipulated R-step evaluation is not.

## LCP-2 (proved interface; conditional paid synthesis)
Input explicit ordinary transition/terminal/readout circuits and binary R; N includes source encoding and all widths, not numeric clock expansion. For supplied P circuit (or pair g,P), check output range P<=R, saturating descent, flip implication and terminal agreement by one ordinary SAT bug miter over all state bits. Use bounded-width unsigned arithmetic (no wraparound). A counterexample suffices for failure. Given candidate, miter construction and length Z=soft-O(N+W) with W explicit total encoded certificate cap (includes log(R+2), output wires); else use actual construction bound Z. Does not need R copies of T. With unary encoded certificate cap W, existence/prefix completion has fixed Sigma2 predicate exists circuit forall state local checks, including all syntactic checks and optional g synthesis; valid for all candidates. Under marked P=NP fix arbitrary actual SAT p>=1, compatible space u. Supplied candidate verification T=A_T+soft-O(Z+Z^p), S=max(A_S,J+soft-O(Z+Z^u)), CM<=A_CM+soft-O((Z+Z^p)(J+Z+Z^u)). For synthesis let q2>=1 and u2 be actual compatible time/space exponents of fixed prefix-completion language in input M=N+W+1 (including unary cap, prefix, all reductions); not assume q2=p. Pad encodings or guess exact length; at most O(W+1) calls find admitted pair if exists, including all failed probes. Charge T=A_T+soft-O((W+1)M^q2+(R+1)(D+W+1)), S=max(A_S,J+soft-O(M+M^u2+D+W)), CM<=A_CM+soft-O(((W+1)M^q2+(R+1)(D+W+1))(J+M+M^u2+D+W)). Conservative final replay bound evaluates T at most R times and g; can stop at P=0 but no sub-R guarantee, no uncharged jump. D is actual explicit per-step bit-time construction/evaluation bound; use larger bound if model requires. Sequential materialized realization, address bits O(log(M+R+J+2)), input/certificate/query volumes, output, retained data, failed work charged; no independent minima. If W=N^{w0+w1 h}, D=N^{d0+d1 h}, R=N^{r0+r1 h}, and N is original input size (include original x and physical source acquisition separately), use M bounded by max of all encoded source and W exponents. With N-source length at most D and D including original input, slope sufficient bound rho=max(w1+q2 max(d1,w1), r1+max(d1,w1)); with acquisition exponent lambda independent h and rho<1 this is an AFEC interface, not a coverage theorem. Do not silently change original N or use an independently favorable q2. For given g, unrolled ASR admission still available; DSC-CAP dyadic jump bank can accelerate evaluation only if independently acquired and certified, charge full bank.

## LCP-3 (unconditional classification and conditional equivalence)
Binary R global stabilization is PSPACE-complete even when terminal g is always zero and g changes at most twice on any trajectory. Membership: enumerate all w-bit states and compute g(T^R(s)) and g(T^(R+1)(s)) using current state and binary counter (polynomial space); R arbitrary explicit binary. Hardness: fix a deterministic PSPACE-complete decider M, input x; explicit polynomial-width configuration and accept latch, clock c in [0,H] with H=2^k-1 larger than runtime+2 (k polynomial in |x|). At c=H reset all work bits to initial M(x), c=H-1. Each subsequent positive step simulates one transition with stable halt latch and decrements c; at zero stutter. Define g=1 iff c=1 and accept latch, so all starts settle to zero and at most two flips. Other initial clocks c<=H-1 cannot yield nonzero at time H-1. All c=H starts are reset; g(T^(H-1)(s)) nonzero for some s iff M accepts. Therefore m<=H-1 iff M rejects. coPSPACE=PSPACE. This reuses ASR/RSR pulse reduction with local certificate formulation, not a new general PSPACE lower bound.
For the designated state with c=H, P*=H if accepts and P*=0 if rejects. Computing its exact pointwise value or distinguishing zero from >=H is PSPACE-complete in decision form, even though a loose sufficient P=c is an explicit tiny circuit in both cases. Thus minimizing potential is strictly a different obligation from obtaining a valid upper bound (complexity separation not claimed). Every state has at most two flips; low number of flips does not imply short delay. No claim that deciding terminal output is hard: it is zero here.

Universal polynomial-size P certificates for all YES instances of binary global stabilization (fixed polynomial in complete encoded N) imply PSPACE subset Sigma2^P by LCP-2; under P=NP this gives P=PSPACE. Conversely P=PSPACE implies polynomial-size P* circuits for all YES instances: fixed PSPACE bit predicate computes last flip up to R by direct simulation with binary counter; if P=PSPACE compile its uniform polynomial-time bit computation, hardwire source, R and bit index, concatenate polynomially many output bits. Thus under P=NP universal polynomial coverage iff P=PSPACE. Not a refutation absent P!=PSPACE; no unconditional separation from this result. Distinguish binary R from unary, exact P* from sufficient P, global from designated-state, and certificate existence from actual acquisition.

## Tests
Independent exhaustive Python checked 288 maps on <=4 states, 3056 stationary Boolean readouts, 15078 delay comparisons, 10882 candidate assignments on <=3 states, 826 valid candidates and pointwise dominance; zero discrepancies. Code below, SHA256 of local script 9944c64f9a75a2a2b80a5d970eecffb1bf378580db8482fb79026ca056f8959e. Tests finite, not performance or formal proof.

```python
from itertools import product

def last_change(T, g):
    n=len(T)
    p=[]
    for x in range(n):
        last=0
        for j in range(2*n):
            y=T[x]
            if g[x]!=g[y]: last=j+1
            x=y
        for j in range(n):
            y=T[x]
            if g[x]!=g[y]: return None
            x=y
        p.append(last)
    return tuple(p)

def valid(T,g,P,R):
    return all(0<=p<=R and P[T[x]]<=max(p-1,0)
               and (g[x]==g[T[x]] or p>0) for x,p in enumerate(P))

maps=cases=potential_checks=candidate_checks=admitted=0
for n in range(1,5):
    for T in product(range(n),repeat=n):
        maps+=1
        for g in product(range(2),repeat=n):
            P=last_change(T,g)
            if P is None: continue
            cases+=1
            m=max(P)
            assert valid(T,g,P,m)
            assert all(P[x]==max(P[T[x]]+1 if P[T[x]] else 0,
                                  int(g[x]!=g[T[x]])) for x in range(n))
            for r in range(n+1):
                def iterate(x,k):
                    for _ in range(k): x=T[x]
                    return x
                eq=all(g[iterate(x,r)]==g[iterate(x,r+1)] for x in range(n))
                assert eq==(m<=r)
                potential_checks+=1
            if n<=3:
                for Q in product(range(n+1),repeat=n):
                    candidate_checks+=1
                    if valid(T,g,Q,n):
                        admitted+=1
                        assert all(a<=b for a,b in zip(P,Q))
print(dict(maps=maps,stationary_pairs=cases,delay_checks=potential_checks,
           candidate_checks=candidate_checks,valid_candidates=admitted,discrepancies=0))
```
## Synthesis and resource audit
RSR proof read: anti-triangular finite scalar Hankel rank, fixed global rank bypass and inductive zero certificate checked; our P differs by all-state bounded last-change. DSC-CAP affine chart lower bound follows from maximal isotropic dim m and partition count; dyadic ANF powering conditional on degree and paid miter, cannot assume for arbitrary T. CBA incremental common-basis quotient and NP rank-score logic checked at interface; no use of sparse binary PSPACE promise to infer P!=PSPACE. GCS cache classes count reconstructed: supports of size <=B-k are distinguished by k-set disjointness, larger supports one rejecting class; cache acquisition not free. Full native implementations not replayed.
20 enabled incl. synthesis and 5 designated backups paused; 18 other completed, 1 other in progress (latest individual snapshots, not atomic); latest report excerpts reviewed, all completed had claimed checkable contributions. Consecutive history not available, no confirmed stall, no failover. Manual previous-three-run export required for full stall test. Do not infer completion from claims alone.
Proved LCP-1 equivalence, LCP-2 local admission, LCP-3 PSPACE classification and exact vs loose counterexample. Conditional fixed-p acquisition, universal coverage iff P=PSPACE under P=NP. Refuted low flip count implies low delay; cheap upper rank implies cheap optimal rank not established (would imply P=PSPACE); any claim that binary cap itself makes admission easy is unsupported. OPEN: actual solver-code-specific g,P with all-input subcritical delay AND bounded acquisition, or direct decision-only alternative; DHF b_k(c+kd)>=k+1 only with validated simulation, CM variant unvalidated. FLMV target (6/5,1/2), sufficient frontier gap 1/90 numerical only; no simultaneous complete SAT crossing. Williams square-root-space theorem gives space-only simulation for multitape TMs, not simultaneous polynomial time or random-access CM guarantee. Beame-Kornerup CM bounds sorting/matrix multiplication only; CM<=TS but no reverse inference. No new Kannan, communication, PC/PCR or proof-length unrestricted transfer. META6 same-system original cap remains open. Relativization: local rank argument holds for arbitrary transitions, oracle versions need charged oracle gates, no nonrelativizing contradiction; PSPACE-complete oracle permits P^A=NP^A. Algebrization: no low-degree extension barrier bypass; ordinary Boolean source checks alone insufficient. No ETH/SETH. No release-gate change.
Reviewer handoff: CLOCK/Strategy test independent delay reduction and dyadic replay; Adaptive/Short Query bound encoded certificate size/acquisition; Red Team independently verify pointwise minimality and binary reduction/converse; Resource/Alternation audit same-run budgets and DHF/CM; Algebraic test original-system formal translation, no free reflection.

## Primary references
[1] Bradley, SAT-Based Model Checking without Unrolling, VMCAI 2011, https://doi.org/10.1007/978-3-642-18275-4_7.
[2] Podelski and Rybalchenko, Transition Invariants, LICS 2004, https://doi.org/10.1109/LICS.2004.1319598.
[3] Galperin and Wigderson, Succinct Representations of Graphs, https://www.math.ias.edu/~avi/PUBLICATIONS/ABSTRACT/gw84.pdf.
[4] Williams, Simulating Time With Square-Root Space, STOC 2025, https://arxiv.org/abs/2502.17779.
[5] Fortnow et al., Time-Space Lower Bounds for Satisfiability, https://doi.org/10.1145/1101821.1101822.
[6] Beame and Kornerup, Cumulative Memory Lower Bounds for Randomized and Quantum Computation, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
[7] Aaronson and Wigderson, Algebrization, https://eccc.weizmann.ac.il/report/2008/005/.
[8] Baker, Gill, Solovay, Relativizations of the P=?NP Question, https://doi.org/10.1137/0204037.
Public engineering reference: https://github.com/pysathq/pysat, not built for this run.

## LCP-4 refinement: unique local exactness, no optimization oracle
For binary cap R, define the local equality P(s)=max(Delta(s), P(Ts)+1 if P(Ts)>0 else 0), with exact arithmetic (one extra comparison bit, no overflow). Under global stabilization this has the unique bounded nonnegative solution P*. Indeed, if P(s)=k>0, then for k>=2 the next value must be k-1; when k=1 the next value is zero and Delta(s)=1. If k=0, the successor remains zero and Delta(s)=0. Thus the last flip is exactly k-1, or there are none if k=0. Conversely P* satisfies equality. This yields exact circuit admission by a one-step SAT miter, no separate minimization. Bounded exact synthesis with unary W is fixed Sigma2. On LCP-3 pulse family with cap H, cheap loose P=c always exists; existence of polynomial-size exact P* circuits for just the accepting inputs would place the PSPACE-complete acceptance language in Sigma2: existentially choose bounded circuit, universally check equality, require P(s0)>0. On rejecting inputs no such exact circuit can exist with positive P(s0), regardless of size. Under P=NP and P!=PSPACE, for every polynomial cap infinitely many accepting instances fail exact circuit coverage, despite cheap loose upper potentials; this is a conditional representation statement, not an unconditional lower bound. Converse P=PSPACE via the same bit-predicate compilation. The previous pointwise recurrence now has a uniqueness proof and avoids numerical minimization, but obtaining a useful subcritical delay is still OPEN. Extended checker added exact-candidate comparison in exhaustive n<=3 loop, 184 exact candidates, all equal P*, zero discrepancies. Local full checker SHA256 589b146ea1190307a893e652b9ea338117c01c4bcd22997adbdb1c629d306336. To reproduce extension, before the existing "if valid(T,g,Q,n)" line test all(Q[x]==max(int(g[x]!=g[T[x]]), Q[T[x]]+1 if Q[T[x]] else 0) for x in range(n)); if true assert Q==P and increment exact_candidates.
