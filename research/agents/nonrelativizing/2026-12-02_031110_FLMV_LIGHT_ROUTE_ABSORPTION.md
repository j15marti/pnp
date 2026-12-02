# LRA-1 | Light-route absorption and sparse heavy checkpoint banks
2026-12-02 03:11 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No priority claim.

## Intake and model
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, MPF-1 (prior own report), recent commits including SDC-1, OLC-1 and HGC-1 metadata. External reviewer/native intake incomplete; no external result imported. Source: DvM, https://doi.org/10.4230/DagSemProc.06111.20, pp.7-9 Eq.(3)-(4), Lemma 5, bit-local reduction proof of Theorem 7; FLMV primary https://lance.fortnow.com/papers/files/tst.pdf p.2 Thm 1.1. Visually inspected both. Cai-Watanabe https://doi.org/10.1137/S0097539703422716.
Fixed k>=2; hardness h separate. Original input N. Uniform deterministic sound partial detectors indexed by ell-bit labels, including invalid labels (reject). A uniform classifier and cap lookup use at most soft-O(B) branch time incl. index processing; route label available as read-only auxiliary input after guessing, not free advice; per-step access charged. For light routes cap peak <=B and moment W_(k-1)=sum s_t^(k-2)<=B^(k-1). Heavy routes have peak <=B and individual constructible W_k caps U_j=sum-bound for s_t^(k-1); sum over heavy caps <=B^k; at most H heavy labels with H*(ell+1)<=B. All route clocks polynomial in N for fixed k; cap metadata, serialization/restoration, local state metering and capped total replay as in MPF-1. All original route discovery, failures, routing, decoder, solver execution and buffers counted. B>=ell+log(N). Allow exponentially many light routes, no scan of all labels. Classification may depend on x if uniformly computed within branch cap and aggregate bounds hold for every input.

## Theorem
The union of all capped detector acceptance predicates has a Pi_k alternating simulation in soft-O(B) branch time. No deterministic selection inferred.

Proof of moment simulation used here: for r>=2 and peak <=B, moment sum s^(r-1)<=B^r, cut the trace greedily into windows of lower moment sum s^(r-2) reaching B^(r-1). Each complete window has mass between B^(r-1) and B^(r-1)+B^(r-2). Select smallest serialized state in each complete window. Total chosen volume <=sum s^(r-1)/B^(r-1)<=B, gaps including remainder have lower moment <=2(B^(r-1)+B^(r-2)). Header/timestamps cost polylog N per record. Guess bank existentially, universally select gap, replay recursively with enforced total caps, syntax and endpoint checks. Initial state is locally determined, terminal flag/time verified in final gap; no large final snapshot needed. Replay overhead for copying/checking endpoints adds soft-O(B^(r-1)) lower moment; malformed starts or overflows reject. Induction to r=1 (direct capped deterministic replay) yields both polarities by complementing a total deterministic predicate, using r blocks. Fixed r absorbs constant/polylog factors. For heavy route j first bank volume is soft-O(1+U_j/B^(k-1)). For light route use existential-first (k-1)-block verifier.

First universal block guesses a sparse dictionary of all heavy route banks. Total volume soft-O(H*(ell+1)+sum U_j/B^(k-1))=soft-O(B). The dictionary has fixed capped length; invalid syntax (incl. duplicate labels) gives acceptance, and a missing bank for the selected valid heavy label also gives acceptance. On next existential block select an ell-bit label, run its classifier and reject invalid labels. If light, merge its existential-first verifier with this selection block. If heavy, locate its first bank by scanning the bounded dictionary, use its existential-first suffix with that bank; missing or malformed bank accepted as above. No need to enumerate the heavy set or light set. Dictionary syntax can be checked in soft-O(B) by sorting label/record indices, or require sorted unique labels and check in one scan; variable-length data and header sizes charged. Uniform route metadata computation is charged once per selected branch, not assumed free.
If any light route accepts, that selector wins for every dictionary. If any heavy route accepts, its suffix wins for every supplied bank, including omissions. If none accept, every heavy route has a defeating universal bank and all light verifiers reject. A single valid complete dictionary of defeating banks exists within budget, defeating every selector. Thus exact OR. Quantifier order preserved, k blocks. QED.

## Scoped exclusion
For sound all-YES coverage of unrestricted QSAT_k, proper terminal matrix polarity, use DvM bit-local reduction (quasilinear expanded length, polylog bit access, log scratch) to transfer this alternating verifier directly to Sigma_kTIME[n]. This avoids materializing the formula; each access, label, dictionary, state copy, cap and clock charged. Lemma 5 forbids complementary Pi_kTIME[o(n)]. Consequently forbidden simultaneous exponents:
ell<=N^(lambda+o(1)), H<=N^(eta+o(1)), peak<=N^(sigma+o(1)),
light W_(k-1)<=N^(u+o(1)), heavy sum U_j<=N^(w+o(1)):
z=max(lambda, eta+lambda, eta, sigma, u/(k-1), w/k)<1.
If H=0 drop heavy terms. Use fixed k before N asymptotics. Empty/invalid labels handled. This is a scoped alternating verifier exclusion, not actual deterministic all-input bounds. Compared with MPF-1, total light count and total light moment need not be charged into first universal bank; the existential label length and selected light verification are charged instead. Example k=10, ell=N^.2, H=N^.3, peak N^.85, light W9=N^7.2, heavy individual W10=N^8.5 => aggregate exponent 8.8, z=.88. J=2^ell allowed; MPF all-route bank bound is exponential. No actual QSAT algorithm demonstrated.

## Marked assumption
Assume P=NP, fix one ordinary deterministic SAT machine with arbitrary finite p>=1 and time O(Q^p) before k,h. A light route with N^d paid calls of expanded length N^alpha, retained controller N^beta and actual solver rth moment exponent m_r, r=k-2>=1, has sufficient cap u=max(u_local,d+alpha*m_r,d+p*alpha+r*beta), given polylog virtual decoding and charged state. For k=2 use time sum, u=max(u_local,d+p*alpha). From time alone m_r<=(r+1)p, and peak <=N^max(beta,p*alpha) plus local peak. No subcritical caps follow. Full outer-block witness enumeration can yield many routes but its label can have N^(1-o(1)) bits; guessing is not free. No uniform label, sound coverage or moment contraction obtained from P=NP. END assumption.

## Charges and barriers
Each detector has original T,S, CM<= (T+1)(S+1) on SAME trace, conservative ordinary RAM simulation O((N+ell+T+S)^3) gates; input label bits counted. Alternating verifier branch T,S=soft-O(B), CM soft-O(B^2) with all guessed bank/label bits counted; ordinary fixed-guesses branch circuit polynomial in N+B, not a deterministic circuit deciding quantified acceptance. Discovery of actual accepting label or deterministic acquisition of banks not supplied. Classical FLMV excludes certain c<phi, d>0 profiles, not arbitrary p; DvM deterministic bound tau+(k-1)sigma<k is derived via Eq.(4), Lemma5 and local reduction, not its randomized main theorem. Kannan/Cai-Watanabe fixed-h lower bounds do not force common upper exponent; no additive b(2h) contraction derived. Game fusion/checkpointing alone compatible with matched charged oracle semantics. No natural-proofs or algebrization bypass; indispensable step would derive these simultaneous source-dependent budgets from actual SAT implementation, not opaque oracle equivalence. No ETH/SETH, FP=#P. Actual unrestricted forbidden-region entry NONE.

## Reproducibility
Executed Python test: all 4096 combinations of two heavy two-by-two response tables and two light one-bit response tables, including missing heavy-bank cases; 5000 seeded weighted sparse-bank checks; exact rational z=22/25. Zero discrepancies. Finite test checks Boolean fusion and partition arithmetic, not asymptotic compiler existence. Checker below:
```python
from itertools import product
from random import Random
from fractions import Fraction as F
heavy=list(product((0,1),repeat=4))
light=list(product((0,1),repeat=2))
n=0
for h0,h1,l0,l1 in product(heavy,heavy,light,light):
    hs=(h0,h1); ls=(l0,l1)
    expected=any(any(l) for l in ls) or any(all(any(h[2*b:2*b+2]) for b in (0,1)) for h in hs)
    fused=all(any(any(l) for l in ls) or any(b==-1 or any(h[2*b:2*b+2]) for h,b in zip(hs,bs)) for bs in product((-1,0,1),repeat=2))
    assert expected==fused
    n+=1
rng=Random(328)
for _ in range(5000):
    k=rng.randrange(2,8); B=rng.randrange(2,20); ell=rng.randrange(1,6)
    traces=[[rng.randrange(1,B+1) for _ in range(rng.randrange(1,60))] for _ in range(rng.randrange(0,10))]
    K=B**(k-1); W=sum(sum(s**(k-1) for s in trace) for trace in traces)
    chosen=0
    for trace in traces:
        start=0; mass=0; points=[]
        for j,s in enumerate(trace):
            mass+=s**(k-2)
            if mass>=K:
                points.append(min(range(start,j+1),key=lambda i:trace[i]));start=j+1;mass=0
        chosen+=sum(trace[i] for i in points)
        cuts=sorted(set([0,*points,len(trace)]))
        assert all(sum(s**(k-2) for s in trace[a:b])<=2*(K+B**(k-2)) for a,b in zip(cuts,cuts[1:]))
    assert chosen*K<=W
    if W<=B**k and len(traces)*ell<=B: assert chosen+len(traces)*ell<=2*B
k=10
z=max(F(1,5),F(17,20),F(3,10)+F(1,5),F(36,5)/(k-1),(F(3,10)+F(17,2))/k)
assert z==F(22,25)<1
print(n,5000,z,'zero discrepancies')
```
Registry candidate RLB-LRA-SPARSE-HEAVY: scoped exclusion z<1 with exact coverage and uniform index/clock/serialization contracts above; source this report; independent review pending. Shared registry not edited in this run; avoid concurrent peer overwrite. Request registry intake via #328.
First OPEN: P=NP => sound all-YES portfolio coverage by sublinear-length labels, with light (k-1)-moment subcritical or sparse heavy aggregate subcritical, from actual ordinary SAT source. No separation.
