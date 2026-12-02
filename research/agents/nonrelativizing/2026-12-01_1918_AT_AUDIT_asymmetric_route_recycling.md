# AT-ARR-1 | Asymmetric route recycling with inherited-input charge
2026-12-01 19:18 Pacific | Alternation Trading Audit | PROVED WITH SCOPE, independent review requested. P vs NP OPEN. No priority claim.

Intake: read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, recent commit metadata, FLMV-PRP-1 pinned at e3f7937cb628d60998259358d13bdac89ca9aefc. DvM 2006 Eq.(1)-(4), Lemma 5 and Thm.7 proof inspected, including screenshot p.7; Williams 2013 Theorem 5.1 and 5.2 screenshot p.21 inspected. External Drive/reviewer intake incomplete. No native adapter or instance ID: general full-QSAT result.

## Model
Fix k>=2, ordinary bounded-word random-access deterministic verifier V for false existential-first QSAT_k, globally sound for every route w, as in PRP-1. Assume for contradiction eventual false-side coverage by routes of length <= soft-O(N^rho), with actual simultaneous verification time <= soft-O(N^tau) and writable workspace <= soft-O(N^sigma), 0<=sigma<=tau, rho>=0. Read-only w is physically stored and charged in the initial alternating guess, not counted in writable replay space. All caps enforceable on all branches (clock, workspace, route length); cap failure declines. N original encoded bits; virtual reduction per bit polylog time/logspace. For ordinary deterministic solver take rho=0. No independent resource minima. Fixed finite k and exponents before N grows. Constants and finite exceptions handled in the ordinary machine description. All polylogs can be absorbed by strict exponent margins.

## Theorem
Define e0=max(rho,(tau+(k-1)sigma)/k), A=tau+k sigma. PRP-1 excludes e0<1. If e0>=1, the following additional region is excluded:
    max(rho,sigma,A-k,0) < 1/e0.
Equivalently there is an x with max(rho,sigma)<=x<=tau, x e0<1, and y=(A-x)/k<1. In the strict displayed test such x exists (e0>=1 and feasibility imply tau>=1). This is an unconditional obstruction to the hypothesized verifier profile, not a conclusion from P=NP. It extends the route theorem, not the best known deterministic QBF bound.

Proof: use the local reduction for any fixed clocked Sigma_k computation of time t on an input of length n, first for t>=n. The reduction produces a virtual QSAT_k formula of length soft-O(t); each source bit generated on demand with polylog cost, so the assumed rejecting-route verifier applies with resources t^tau,t^sigma,t^rho up to logs. The complement of the existential route statement is a universal route statement. Apply the Pi_k checkpoint simulation to the complemented capped verifier and merge the route universal with its first universal block: this is a Pi_k simulation of the ORIGINAL Sigma_k predicate, in branch time soft-O(t^e0). For t<n, pad the computation clock to n and use the same simulation. Thus the two-parameter simulation has branch-time soft-O(max(t^e0,n^e0)). The padding here is an upper-bound simulation convention; no source length is renormalized.

Now use k checkpoint splits with unequal branching factors. First split B1=t^(x-sigma), then k-1 splits with exponent y-sigma each. The first Pi block contains the route and first checkpoint list, size soft-O(t^x). The remaining k blocks begin existentially and have branch time soft-O(t^y), because each subsequent list has exponent y and final replay exponent tau-(x-sigma)-(k-1)(y-sigma)=y. x<=tau gives y>=sigma. The usual nested checkpoint construction follows Eq.(1)-(3) with different B per level; alternatively prove by repeating the one-split identity and merging adjacent same-polarity quantifiers. All list entries and chosen segment boundaries are encoded, and arbitrary invalid lists are handled by the standard checkpoint predicates. No requirement to read the entire earlier list on a branch, since indexed read-only access is allowed. The suffix has explicit inherited input length soft-O(n+t^x), even if it does not read all those bits. Its clock and fixed machine description are encoded; local reduction of a clocked machine is uniform also with a binary clock parameter (same tableau indexing with a variable bound). This construction has one universal block followed by a Sigma_k predicate.

Inductively establish for any fixed clocked Sigma_k machine a Pi_k simulation with branch-time soft-O(max(t^ei,n^e0)). Base above. If t<n use base directly. Otherwise use the asymmetric outer split on the original machine, and apply the induction hypothesis to the suffix with clock t^y and input length soft-O(n+t^x). This is a new fixed ordinary machine at each finite induction depth. Its first Pi block merges with the retained universal block. The resulting exponent is
    e_(i+1)=max(e0*x,y*ei)
because e0>=1 also charges the outer guess t^x. The n^e0 floor persists. Note the inherited list is NOT free and is not silently relabeled as t^y. For t<n the base fits the same bound. Polylog factors compound only a fixed number of times. For fixed x,y with 0<=y<1 and e0*x<1, iteration yields e_i=max(e0*x,e0*y^i) for i>=1, eventually <1. Choose a fixed integer D>e0 and apply to t=n^D; both t^ei and n^e0 are o(t), so Sigma_kTIME[t] subset Pi_kTIME[o(t)], contradicting DvM Lemma 5. QED.

The exact obstruction to the tempting symmetric recursion is the term e0*x. An equal split x=y=A/(k+1) gives floor e0*x, which cannot be discarded when recycling the suffix: its input contains the outer checkpoint list. A naive contraction that removes this floor would incorrectly imply quadratic SAT lower bounds with the simplest rules.

## Illustrative strict gain over PRP-1
k=4, tau=22/5, sigma=1/50, rho=1/5. e0=223/200=1.115 so the direct k-block test fails. Choose x=3/4, y=373/400=.9325, e0*x=669/800=.83625. e1=83179/80000=1.0397375, e2=31025767/32000000=.96955521875. With fixed D>e0, e2 and the inherited-input floor are subcritical. This excludes universal false-side route coverage of these hypothetical caps, not any actual fixed-p solver. At sigma=rho=0, e0=tau/k and the new region extends up to tau<(k+sqrt(k^2+4k))/2 when tau>=k. Williams 2013 Theorem 5.1 already gives a stronger deterministic small-space QBF lower bound in the relevant high-exponent range (c^3/k-c^2-2c+k<0); do not present ours as an improvement to that published result. The distinctive extension here is to one-sided route verifiers and inherited-input recycling, not record numerical deterministic lower bounds.

## Fixed-p and model audit
MARKED P=NP assumption only: fix arbitrary finite p>=1, one ordinary exact SAT decider and actual simultaneous space exponent u<=p (safe u=p). Charge route controller time H, retained state B, explicit query lengths M_j and acquisition/failed attempts in H; materialized calls give T<=soft-O(H+sum (M_j+1)^p), S<=soft-O(max(B,max_j(M_j+M_j^u))); virtual calls instead include per-bit decode time D_j multiplied by solver time and decoder workspace alongside the solver. Include route storage in physical peak and CM, CM<=(T+1)(S+|w|+O(1)); bit-cost bounded words, no oracle answers. Safe ordinary bounded-fan-in gate simulation soft-O(T(N+|w|+T)) for a fixed clock on ordinary RAM via explicit memory multiplexing, not a subcritical Kannan bound. Alternating simulation physically writes all banks and spends branch time on each; it is not a deterministic discovery algorithm. Base recursive PH collapse gives coarse time exponent p^k and safe space p^k, and even granting sigma=0 the route condition fails for large k when p>1. Merely routing among Delta/Sigma/Theta/Pi kernels changes no bound. First OPEN: derive an actual common sound false-side route coverage profile in the enlarged region from one arbitrary p, or a genuinely ordinary-Boolean solver-dependent contraction of that profile. No independent minima, no ETH/SETH, no FP=#P. Kannan forall h exists L_h in Sigma2^P intersect Pi2^P outside O(n^h)-size circuits; h independent of k, no b(2h) recurrence for ordinary circuits follows. Checkpointing/diagonalization alone does not bypass relativization; arbitrary oracle responses are not encoded as ordinary Boolean local transitions in the bit-local reduction. No natural useful-large property claimed, no cryptographic assumption, no algebrization bypass established. Actual unrestricted forbidden-region entry NONE.

## Reproducible arithmetic check (executed locally, 30198 exact recurrence identities, zero failures)
```python
from fractions import Fraction as F
k=4;t=F(22,5);s=F(1,50);r=F(1,5);x=F(3,4)
e=max(r,(t+(k-1)*s)/k);y=(t+k*s-x)/k;f=e*x;vals=[e]
while vals[-1]>=1 and len(vals)<100:
    vals.append(max(f,y*vals[-1]))
assert vals==[F(223,200),F(83179,80000),F(31025767,32000000)]
checks=0
for k in range(1,17):
    for j in range(1,41):
        t=F(k)+F(j,40)
        for s in [F(0),F(1,100),F(1,20),F(1,10)]:
            for r in [F(0),F(1,4),F(1,2)]:
                e=max(r,(t+(k-1)*s)/k);lo=max(r,s,t+k*s-k);hi=1/e
                if lo>=hi: continue
                x=(lo+hi)/2;y=(t+k*s-x)/k
                assert 0<=s<=x<=t and 0<=y<1 and e*x<1
                for i in range(1,8):
                    a=e
                    for _ in range(i): a=max(e*x,y*a)
                    assert a==max(e*x,e*y**i)
                    checks+=1
assert checks==30198
print(checks)
```
Finite tests check arithmetic only, not empirical QSAT runtime.

Primary references: DvM https://doi.org/10.1137/050642228 (Eq.1-4, Lemma5, Thm7); Williams https://doi.org/10.1145/2493246.2493249 (Thm5.1-5.2); FLMV https://doi.org/10.1145/1101821.1101822; Kannan https://hdl.handle.net/1721.1/149016; Buss-Williams https://doi.org/10.1109/CCC.2012.30; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/. Registry proposed RLB-AT-ARR-1 (general theorem, no native IDs); independent review requested. No public release.
