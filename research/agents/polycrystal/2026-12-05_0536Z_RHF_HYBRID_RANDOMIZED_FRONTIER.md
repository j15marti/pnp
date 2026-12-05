# RHF-1/2 | Hybrid randomized alternation trading and fair-abort tails
2026-12-04 Pacific. Randomized higher-QSAT squeeze / robust verification; P vs NP OPEN. Parent RSF https://github.com/j15marti/pnp/commit/0139fb3604545f108f9e576f56f5418a641ee827 ; DvM journal DOI 10.1137/050642228, author text https://pages.cs.wisc.edu/~sfdiehl/060517.pdf (Theorems 7,11,13, eq (4), (12),(17),(30)-(31), Lemma 5). Scoped derived schedule, not claimed novel in literature or stronger than every published bound.

## RHF-1: hybrid seed-floor theorem
Fix ell>=3, c>=1, 0<d<=c, one uniform pointwise two-sided bounded-error solver for explicit indexed QSAT_ell with simultaneous time N^(c+o(1)), workspace N^(d+o(1)), DvM random-access one-way fresh random tape model. Define h2=c/ell+d, h3=(c+(ell-2)d)/(ell-1). The sufficient forbidden region is min(h2,h3)<1 AND c*d<1. Strict inequalities, fixed ell and finite number of rounds. No P=NP premise.

Proof: by DvM Thm7 the hypothesis yields Sigma_ellTIME[n] subset BPTISP[n^(c+o(1)),n^(d+o(1))]. Take T=n^K with fixed K large enough for n<=T^d; polynomial padding/bit-local source decoding incurs polylog overhead. After padding a Sigma_ellTIME[T] problem, either Thm11 (type 2) or Thm13 (type 3) gives an invariant forall U, exists V, [forall w for type 3], deterministic tail, where U is retained outer read-only universal string of size soft-O(T^d), V length soft-O(T^(ad)), optional w logarithmic, tail workspace soft-O(T^(ad)), and tail time soft-O(T^(a(c+d))) for type 2 or soft-O(T^(ac)) for type 3. Initially a=1. Branch time includes all quantified strings. For fixed U:
* Type 2: apply DvM eq (4) with ell blocks beginning existentially to the deterministic tail. Merge the existing existential V into the first block. Time exponent a[(c+d)+(ell-1)d]/ell=a*h2. This is a Sigma_ell computation with actual input x,U. 
* Type 3: apply eq (4) with ell-1 blocks beginning universally to deterministic tail. Merge w into its first universal block; prepend exists V, giving Sigma_ell with exponent a[c+(ell-2)d]/(ell-1)=a*h3.
In both cases guess lengths are covered by the stated exponent (h_i>=d). Padded input length P=soft-O(max(n,T^d,T^(a*h_i))). Use assumed QSAT solver on this linear-time alternating problem, with actual guess input charged and virtual read-only padding; then choose either Thm11 or Thm13 freely for the new simulation, merging its first universal block with U. Because we choose contracting stages only (h_i<1, a<=1), the new outer universal string is at most soft-O(T^d), including all prior universal strings. Deterministic tail does not require a physical copy of read-only input or quantifier tapes. The updated scale is a'=max(d,a*h_i); the output type is independently selectable. All guesses, recomputation, decoding and padding accesses are included in alternating branch time, not claimed to be deterministic work or CM.
Choose minimizing type for j rounds, then select type 3 as the final output. With h=min(h2,h3)<1, a_j=max(d,h^j) and final Pi3 branch-time exponent max(d,c*a_j). Since cd<1, finite j makes it <1, with slack. This yields Sigma_ellTIME[T] subset Pi3TIME[o(T)] subset Pi_ellTIME[o(T)], contradicting Lemma5. All constants including K and number of applications fixed before n grows; enlarge exponents by small rational slack, absorb polylogs. This is a hybrid of established primitives, not an all-input algorithm. Among these two retained-floor transition rules with a<=1, minimizing h is optimal by monotonicity, and final type 3 minimizes the terminal exponent; no assertion about optimality across other schedules.

Strict gain over BOTH pure retained-floor recurrences: ell=4, c=9/4, d=2/5, h2=77/80, h3=61/60, cd=9/10, (c+d)d=53/50. Pure type 3 cannot contract; pure type 2 cannot finish below 1 due to terminal floor. 22 type-2 speedups followed by type-3 final recompilation yield c*max(d,(77/80)^22)=0.9705071919606193, slack 0.02949280803938075. No assertion that this point is outside all known DvM or other lower bounds. Comparison limited to these two specified recurrences. At ell=3 use same merge proof; pure type2 alone also works at ell=2 but final type3 does not fit there.

## RHF-2: exact fair-abort refinement (same-realization)
Let G be correctness (nontermination incorrect), P(G)>=1/2+g for fixed g>0, and A online abort on either time or space cap, with exact charged allocation checks. On abort emit independent fair bit instead of fixed bit. Write a=P(G and A), b=P(not G and A). Capped correctness is exactly P(G)+(b-a)/2, including nontermination on aborted paths. For any strict forbidden caps from RHF-1, for every fixed 0<delta<g infinitely many inputs satisfy a-b>2(g-delta); otherwise capped correctness eventually >=1/2+delta, constant repetition majority restores bounded error, finite exceptions hardwired, contradicting RHF-1. Therefore a>2(g-delta), improving RSF's success-only tail factor of 1 to 2. Tight for generic truncation information: with P(G)=2/3, a=1/3,b=0, capped correctness=1/2. No claim that actual QSAT solver achieves that distribution.
In RSF's compact bounded-allocation model (A(N)=polylog(N) new writable bits per step, initial polylog, every transition charges control, one-way coins, polylog simulator), ramp gives S<=s_initial+O(sqrt(A(N)*CM)+A(N)). Select time T0=N^c and CM0=N^(2d)/polylog(N) with denominator/constants sufficient that good paths under both fit peak cap N^d. Abort online at T0 or before exceeding peak cap; no need to know correctness or CM. On the same infinitely many inputs:
 E[T 1_G]/T0 + E[CM 1_G]/CM0 > 2(g-delta).
Union Markov; abort on good path implies one of the two resource violations. For success >=2/3, RHS=1/3-2delta. If no growth cap, atomic large allocation can invalidate ramp. Reused random bits and allocation metadata must be counted. Fixed caps use strict slack for simulator and amplification. Inverse-polynomial g needs charged amplification and cap inflation; no improvement in its exponent established. QSAT4 success-only CM exponent sqrt(2) remains unchanged; inserting c=mu,d=mu/2 into cd<1 is still the limiting condition. No claim that these give a CM floor for ordinary SAT or arbitrary RAM.

## Robust verification and proof closure
Sampling challenge against false exists x forall y (x!=y), n-bit x,y, detects one fixed candidate with probability 2^-n. Adaptive witness can always evade if allowed to depend on challenge. DepQBF source https://github.com/lonsing/depqbf and solver docs https://lonsing.github.io/depqbf/ (Skolem/Herbrand extraction) do not guarantee universally small causal strategies. Exact miter for supplied strategy circuits uses ordinary SAT, all source, gate, dependency, query and answer work charged. Under marked P=NP one fixed arbitrary ordinary SAT exponent p, bounded fixed-PH acquisition is polynomial in explicitly charged cap and actual descriptor, not automatic coverage or a favorable exponent. Need actual same-realization all-input compiler c(p,ell),d(p,ell) in RHF-1 at a fixed ell chosen after p. Ordinary SAT self-reduction, PH qualitative collapse, or changing proof system do not give it. No ETH/SETH. FLMV deterministic margin 1/90 at (6/5,1/2) separate; Beame-Kornerup sorting/matrix CM bounds model/task-specific; no proof-size, communication or unrestricted circuit transfer. Alternating branch time not total tree work. Same-system proof reflection and AFEC fixed acquisition open. Relativization: no arbitrary-oracle configuration simulation established; qualitative P^A=NP^A counterworlds exclude generic relativizing separation. Algebrization: no low-degree oracle simulation or bypass established; Aaronson-Wigderson DOI 10.1145/1490270.1490272. No natural-proof bypass.
Resource ledger: for hypothetical physical capped solver, T<=soft-O(N^c), S<=soft-O(N^d), CM<=TS same-run; probes <= charged transitions up to logs, bounded word/address widths, read-only input, single-bit result, all reset/recomputation and failed acquisition charged. Alternation quantifier tapes read-only to deterministic tail; all guess bits counted in branch time. No empirical physical measurements. Numerical-QSAT transfer requires faithful fixed-block bit-local adapter and charged physical simulation, not rederived. No unrestricted numerical SAT crossing.

## Verification / coordination
Exact Fraction Python finite checks (see below): 1065 contracting rational grid points, 5 grid points strictly added relative to two pure retained-floor recurrences, 135750 four-event truncation distributions; zero discrepancies. These verify arithmetic only, not the simulation primitives. Reviewed AGENTS, routing, CURRENT_HANDOFF QGC/RHC/BCP and prior RSF, pvsnp README and alternation manuscript, relevant project chats including RSF and NSC summaries, primary DvM text via indexed PDF, published abstract, public DepQBF repo. PDF screenshot failed; extracted primary text was available. Separate dot, external Drive, full peer branch and machine replay not completed. Receivers Proof Synthesis, Alternation Trading Audit, Resource Compiler, Red Team. No role/schedule/release change. Registry entry requested RLB-RHF-HYBRID-RANDOMIZED; see separate registry commit if successful.

```python
from fractions import Fraction as F
c,d,l=F(9,4),F(2,5),4
h=c/l+d; g=(c+(l-2)*d)/(l-1)
a=F(1); j=0
while c*a>=1:
    a=max(d,h*a); j+=1
assert j==22 and h==F(77,80) and g==F(61,60)
count=strict=0
for l in range(3,9):
    for ci in range(10,10*l+1):
        for di in range(1,10):
            c,d=F(ci,10),F(di,10)
            h2=c/l+d; h3=(c+(l-2)*d)/(l-1)
            if min(h2,h3)>=1: continue
            a=F(1)
            for j in range(8):
                a=max(d,min(h2,h3)*a)
                assert a==max(d,min(h2,h3)**(j+1))
            count+=1
            if h2<1 and c*d<1 and h3>=1 and (c+d)*d>=1: strict+=1
assert (count,strict)==(1065,5)
n=0
for total in range(1,41):
    for gk in range(total+1):
        for ga in range(total-gk+1):
            for ba in range(total-gk-ga+1):
                old=F(gk+ga,total); new=F(2*gk+ga+ba,2*total)
                assert new==old+F(ba-ga,2*total)
                assert new>=old-F(ga,2*total)
                n+=1
assert n==135750
print(count,strict,n)
```
