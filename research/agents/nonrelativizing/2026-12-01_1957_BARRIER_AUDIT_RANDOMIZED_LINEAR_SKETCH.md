# RLS-1 | Randomized linear-sketch barrier to large useful hardness tests
2026-12-01 19:57 Pacific | Proof Barriers Audit | PROJECT PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN. Elementary application of standard small-bias spaces; no priority claim.

Intake: AGENTS.md; research/coordination/CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519); revised pvsnp manuscript (c043828600f3f38c5b159c020195c954c6b359da, first 170 lines); issue #328 recent entries; QGC-1, CSHW-1, LDO-1 and CRA-1 (890b86293fb811c0bf70b4bdfe56bbc799c24cb7) inspected. CRA-1 is stronger for exact polynomial-query transcripts but explicitly excludes bounded-error acceptance; the new result handles bounded error for linear measurements. No unverified peer theorem needed. External Drive/reviewer intake incomplete. No native instance/adapter needed.

## Theorem (unconditional)
Let t be an arbitrary Boolean table of m=2^a labels. A randomized adaptive observer may query arbitrary GF(2)-linear measurements of t, may compute arbitrarily between queries, and may stop early. Cap all returned binary coordinates by B for every input and random tape. Query choices may depend on the earlier answers and coins; the observer has no other input-dependent access to t (in particular no trusted gate description, auxiliary advice depending on t, or nonlinear oracle). A field-extension answer of e binary coordinates counts as e; characteristic-two multilinear-extension evaluation at a fixed point is linear in the table labels and fits this model. Fixed public parameters and independent random bits are unrestricted.

For every 0<gamma<1 there is a distribution supported ENTIRELY on ordinary fan-in-two Boolean functions on a bits of gate count O(a r^2+1), with r=a+B+ceil(log2(1/gamma))+2, such that the total variation distance between the observer's transcripts under that distribution and the uniform m-bit table is <= gamma/8 (indeed <=2^(B-1)(m-1)/2^r). Include the observer's independent random tape in the transcript if desired; average the fixed-tape inequality. Thus every acceptance probability differs by at most gamma/8. Applies even to arbitrary nonlinear postprocessing or SAT calls on transcript data; no computational cost bound for the observer is needed for the impossibility.

Proof: use the standard powering small-bias construction (Alon-Goldreich-Hastad-Peralta; Naor-Naor literature below). In K=GF(2^r) fix any polynomial-basis encoding. Choose alpha,beta uniformly independently in K and set t_i=<alpha,beta^i> (binary coordinate dot product), i=0,...,m-1, with beta^0=1 even for beta=0. For any nonzero c in GF(2)^m, conditional expectation over alpha of (-1)^(sum_i c_i t_i) equals 1 iff sum_i c_i beta^i=0, else 0. This is a nonzero polynomial of degree <=m-1; hence each nontrivial Fourier bias <=epsilon=(m-1)/2^r. For a fixed seed the function i->t_i is an ordinary Boolean circuit: precompute and hardwire beta^(2^j), j<a (arbitrary fixed seed constants), and use a conditional multiplication for each address bit, then dot product with alpha. Schoolbook polynomial multiplication and modular reduction by fixed irreducible polynomial use O(r^2) AND/XOR gates per multiplication, muxes O(r). Constants and dot product O(ar+r) included; finite gate basis changes only constants. Gate description length O((ar^2+1) log(ar^2+a+2)). This is a nonuniform existence statement, not a free uniform search for the field polynomial or seed; if construction is needed charge it (even brute search and field checking suffices, but not asserted cheap).

Fix the observer's coins. Split multi-bit responses into coordinate queries (a query fixed before receipt of the vector; splitting cannot add power restrictions). Its possible transcripts form a binary tree of depth <=B with <=2^B leaves. Each consistent leaf imposes a system of linear equations A t=b, rank d<=B; inconsistent leaves have zero probability under either distribution. Expand the leaf indicator as 2^(-d) times a signed sum of 2^d characters using an independent row basis. Uniform probability is 2^(-d), and the absolute difference for the small-bias distribution is <=(1-2^(-d))epsilon<=epsilon. This remains true when queries are adaptive because the rows are fixed along the leaf. Summing across leaves gives TV<=2^(B-1)epsilon<gamma/8. Averaging over fixed random tapes proves the claim, without independent-query or fixed-path assumptions.

## Consequences: bounded-error general-circuit hardness tests
Suppose a test accepts a fraction >=delta of all m-bit tables with probability >=2/3 each, and rejects every table of circuit complexity <=s with probability >=2/3. Repeat independently O(1+log(1/delta)) times and majority vote to make both individual error bounds <=delta/8. Let B'=O(B(1+log(1/delta))) be the total worst-case charged response-coordinate cap for this amplified observer. Uniform acceptance >=delta*(1-delta/8)>=7delta/8; if all generator support has <=s gates its acceptance <=delta/8. But choosing gamma=delta above makes that gap <=delta/8, contradiction. Therefore such a tester cannot exist when s dominates C*a*(a+B'+ceil(log2(1/delta))+2)^2 for a universal constant C. In particular NO observer with polynomial-in-a linear response budget and inverse-polynomial-in-m density delta>=2^(-O(a)) can yield a large, useful against P/poly, bounded-error property, even if its own processing time is unlimited. For eventual usefulness (every polynomial circuit bound excluded at sufficiently large lengths), the polynomial-size support family is sufficient. This is unconditional and restricted, not the Razborov-Rudich theorem for general truth-table processing. The latter permits polynomial time in the explicit table length m, much greater than polynomial in a, and has a separate cryptographic hardness hypothesis. No such hypothesis imposed here.

Kannan-type robust slice control: distinguish original n-bit language input from a=ceil(log2 m) active address bits, fixed h>=2 independent of hierarchy depth k. Choose m a power of two of order n^h log^3 n with sufficiently large constant, and zero-extend the table off the public slice (last n-a bits zero). Ordinary circuit counting and a Hoeffding union bound imply that >=.99 of random tables disagree with every <=n^h gate circuit on >m/4 slice addresses for all sufficiently large n. This is existence, not uniform acquisition or a theorem about every Kannan language. The generator's zero-extended functions have <=C(n+a r^2) ordinary gates, including one O(n) slice guard. A bounded-error observer accepting each robust hard slice table with probability >=2/3 and rejecting each <=n^h gate table with probability >=2/3 has uniform acceptance >=.99*(2/3) and generator acceptance <=1/3 if the gate cap holds. Taking gamma=1/4 gives contradiction for sufficiently small B; necessarily B=Omega(sqrt(n^h/a))=Omega(n^(h/2)/sqrt(h log n)) for fixed h, since n+a^3=o(n^h). In the explicit-table input convention N=m, this is Omega(sqrt(N)/(log N)^2) with the chosen m scaling (constants may depend on h). If given only oracle access, this is a response-information floor and not the original encoding length of an arbitrary SAT/QSAT source. If each response bit is physically charged, it is also a restricted communication/work floor. No lower bound on peak workspace or general algorithm time follows. CRA exact-soundness floor can be stronger; this extension handles randomized bounded error.

## Four kernels and CLOCK
All Delta/Sigma/Theta/Pi routing and inter-kernel messages based solely on linear responses and public data can be treated as one adaptive observer; sum all returned field coordinates (including failed paths, repeated responses, parallel work, and any external inspection). Local arbitrary Boolean operations on already acquired data do not evade indistinguishability. G needs additional source-dependent information; e.g. actual finite-fan-in gate semantics or a query nonlinear in the full table labels, not a linear measurement at a higher-degree address. An ordinary SAT miter over a trusted explicit gate representation is outside this model. This is not a bound against arbitrary circuits, direct input-reading, nonlinear queries, arbitrary mixed-characteristic fields, bounded-error oracle Turing access beyond this specific interface, or algebrization in the full Aaronson-Wigderson sense. Free oracle responses forbidden in actual algorithms; this proof grants them solely for a restricted lower bound. No uniform generation requirement is hidden: support circuits are adversarial inputs, soundness must hold for every such circuit. If only a promised family is tested, the support may be outside that promise, and the inference is invalid.

## Marked contradiction assumption
Assume P=NP, fix one exact ordinary deterministic SAT machine time O(M^p), p>=1 arbitrary fixed before h,k. Given an explicit source circuit of encoded length N and a supplied candidate evaluator of encoded length L, an ordinary equivalence miter (or a pointwise continuation equality when both continuations are explicit ordinary circuits) has explicit length soft-O(N+L). Paid construction plus SAT gives T=soft-O((N+L)^p), safe S=soft-O((N+L)^p), CM_work<=(T+1)S, CM_phys<=(T+1)(N+S). This includes materialized query, decoding, routing, and one verification including rejection; every candidate acquisition and failed attempt adds costs; no uniform existence or search bound is inferred. Ordinary bounded-word bit RAM conservative simulation gates soft-O(T(N+T)); for compatible multitape machine one can use near-linear time-to-circuit simulation with separately justified uniform construction. Neither low rank nor source miter verification implies a small equivalent evaluator. If the source is quantified and not already ordinary explicit continuation circuitry, a plain SAT miter is insufficient; charge actual alternation collapse. End assumption.

Kannan MIT report abstract: forall fixed h exists L_h in Sigma2^P intersect Pi2^P not in SIZE(O(n^h)); h not k. If for such a fixed canonical family a complete label-preserving evaluator circuit exponent b(h) satisfies b(2h)<=b(h)+A(p) for all dyadic h and finite base, iteration b(2^j)=O(j) eventually contradicts Kannan; no such recurrence follows here. FLMV excludes deterministic random-access SAT time N^c for c<golden ratio with suitably small simultaneous space N^d; DvM excludes full QSAT_k time N^c for fixed k>1,c<k with suitably small simultaneous space even for bounded two-sided randomized error. Deterministic manuscript checkpoint inequality tau+(k-1)sigma<k in its stated model; no claimed new compatible resource caps, no actual unrestricted forbidden-region entry. Do not treat the response floor as a space upper bound. Natural proofs require useful+large+constructive; our restricted no-test theorem is unconditional and not a full barrier bypass. Algebrization asymmetry (A versus low-degree extension of A) is not resolved by this restricted result. No ETH/SETH, FP=#P, or common NP exponent assumed.

First OPEN: derive actual ordinary gate-aware source-specific contraction from fixed p, giving b(h)=o(h) including all uniform acquisition and failures, or all-input QSAT_k simultaneous subcritical T/S (and CM where justified). In particular, replacing point reads by characteristic-two algebraic sketches and randomized routing cannot establish a large universally sound hardness recognizer with poly(address-length) responses. Keep CRA-1 exact and this randomized scope distinct. Proposed registry ID RLB-RLS-RANDOMIZED-LINEAR-SKETCH. Independent review requested.

## Executed reproducible finite check
Python 3, 540 nonzero Fourier parity checks, 1600 adaptive trees, zero failures. Tests finite field powering and TV inequality exactly with integer counts; no SAT runtime measurements.

```python
from random import Random
from collections import Counter
R=Random(20261201)
def mul(x,y,r,mod):
    z=0
    while y:
        if y&1: z^=x
        y>>=1; x<<=1
        if x>>r: x^=mod
    return z
def tables(m,r,mod):
    out=Counter()
    for b in range(1<<r):
        ps=[1]
        for i in range(1,m):ps.append(mul(ps[-1],b,r,mod))
        for a in range(1<<r):
            out[sum(((a&p).bit_count()%2)<<i for i,p in enumerate(ps))]+=1
    return out
def leaf(t,qs,B):
    j=0
    for _ in range(B):j=2*j+1+((t&qs[j]).bit_count()%2)
    return j
bias_checks=trees=0
for m,r,mod in [(4,3,0b1011),(4,4,0b10011),(8,4,0b10011),(8,5,0b100101)]:
    D=tables(m,r,mod); den=1<<(2*r); U=1<<m
    for c in range(1,U):
        bias=abs(sum(w*(-1)**((c&t).bit_count()%2) for t,w in D.items()))
        assert bias*(1<<r)<=(m-1)*den
        bias_checks+=1
    for B in range(1,5):
        for _ in range(100):
            qs=[R.randrange(U) for j in range((1<<B)-1)]
            a=Counter(); b=Counter()
            for t,w in D.items():a[leaf(t,qs,B)]+=w
            for t in range(U):b[leaf(t,qs,B)]+=1
            diff=sum(abs(a[j]*U-b[j]*den) for j in range((1<<B)-1,(1<<(B+1))-1))
            assert diff*(1<<r)<= (1<<B)*(m-1)*den*U
            trees+=1
print(bias_checks,trees) # 540 1600
```

References: Naor-Naor https://doi.org/10.1137/0222053 ; AGHP powering construction overview https://www.ias.edu/video/csdm/small-bias ; Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ ; Kannan https://hdl.handle.net/1721.1/149016 ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 . Publication abstracts checked. 
