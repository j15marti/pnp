# BLC-1/2: Local truth-table hardness certification floors
2026-12-01 18:54 Pacific | Proof Barriers Audit | PROVED WITH SCOPE, independent review requested. P vs NP OPEN.

## Intake
Read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, peer SVQ-1 (dc3439a8163797c7f2c92eb1afa452495d79383f) and WRF-1 (5d11fa7ffda4ce89aa855e4daec8c827e2e08711), recent main commit metadata. No external review imported; external/Drive intake incomplete. Distinct from SCE-1: this is a property of the target truth table, not selection over explicit candidate circuit descriptions. Original input here is a truth table of N=2^n bits of an n-input Boolean function. No native adapter, instance or guard; no actual full-QSAT algorithm.

## BLC-1: Exact local hardness certificate floor (unconditional)
Fix the AND/OR/NOT fan-in-two basis, with at most two gates charged for constants. Every partial Boolean function specified at q>=1 distinct n-bit addresses has a total extension of circuit size <=4(q-1)+2. Proof: recursively split a set of distinct addresses on any coordinate with both values present, stopping when all labels agree. Leaves are constants. At most q leaves and q-1 internal nodes; compile each node as (not x AND left) OR (x AND right), four gates. Constants shared. No assumption about finding the tree efficiently is needed for nonuniform circuit size. Empty samples extend to a constant.

Let P be any property rejecting all truth tables computable with <=s gates. For any sound deterministic checker of membership in P that reads individual table bits (possibly adaptive, with any auxiliary certificate, candidate advice independent of the unknown table, arbitrary computation or ordinary SAT calls built solely from acquired bits), fix an accepting certificate and all choices. If the transcript has q distinct bit observations and 4(q-1)+2<=s, the extension above is a small circuit table with the same transcript. The checker accepts that table too, contradiction. Thus every accepting path requires q>1+(s-2)/4, for s>=2; q=0 also impossible. Same holds for nondeterministic accepting paths and zero-false-positive random paths with fixed finite random choices of positive probability. A deterministic algorithm deciding P is a special case. All untrusted table-dependent advice must be validated with soundness for ALL tables and certificates; if supplied as a trusted promise the result need not hold. Failed paths count for a deterministic controller; nondeterministic bound is per accepting branch. Arbitrary internal oracle answers depending only on the fixed transcript do not distinguish the extension. Any oracle that accesses additional table bits must charge those observations. An alternating verifier with different branches inspecting different bits is NOT covered by a per-branch version of this argument; neither is access to a source circuit, aggregate algebraic query, or promised family.

With ordinary single-bit input probes, T>=q=Omega(s); with O(log N)-bit words, at least Omega(s/log N) probes if each reveals at most that many bits. No peak workspace lower bound, and CM>=q only if at least one bit of memory is charged per observation tick. For s=n^h, the bit-inspection exponent relative to n is >=h, but relative to the actual encoded N=2^n this is only polylogarithmic for fixed h. This falsifies additive exponent recurrence for a useful exact truth-table-query verifier measured in arity n, not a Kannan language decision circuit.

## BLC-2: Two-sided local indistinguishability (unconditional)
Let t>=1, t<=2^n. Identify addresses with GF(2^n) in a fixed polynomial basis. Choose t independent uniform field coefficients and form a random degree-at-most-(t-1) polynomial P. Define f(x)=ell(P(x)), where ell is a fixed nonzero GF(2)-linear functional, e.g. the constant-coordinate bit. At any t distinct addresses, the Vandermonde evaluation matrix is invertible, so the t values are uniform independent field elements, and their ell projections are uniform independent bits. The same holds for fewer addresses. Hence the entire transcript of any adaptive procedure making at most t distinct bit queries is identically distributed under this ensemble and a uniformly random Boolean truth table, including arbitrary input-independent randomness and internal computation. Proof by conditioning on each prior transcript; repeated addresses return the same bit.

Every ensemble member has an ordinary Boolean circuit of <=64 n^2 t+2 gates: Horner evaluation uses t-1 field multiplications and t-1 additions of hardwired coefficients. Schoolbook convolution has n^2 AND products and O(n^2) XORs; reduction modulo the fixed irreducible polynomial is a fixed linear map from 2n-1 bits to n bits, realizable with <=2n^2 XORs; XOR costs <=4 basic gates, additions O(n), and constants shared. The stated constant is conservative; field basis and coefficients are nonuniform circuit data, not free oracles.

Choose 64 n^2 t+2<=s, e.g. t=floor((s-2)/(64 n^2)) when positive. Let A be a randomized classifier with acceptance probability <=1/3 on every <=s-gate table and >=2/3 on every >s-gate table. Put eta=Pr_{uniform table}[C(f)<=s]. Counting gate types and predecessor names gives eta<=2^{O(s log(n+s))-2^n}. For s=n^h fixed h>2, or s=2^{alpha n} fixed 0<alpha<1, eta=o(1). The acceptance gap between random and ensemble is >=(2/3)(1-eta)-1/3=1/3-2eta/3. Couple the two transcripts up to t distinct queries using common random coins and identical conditional responses. A gap can arise only if the procedure requests a (t+1)-st distinct bit, an event of equal probability in both experiments. Therefore Pr[q>t]>=1/3-2eta/3 and E[q]>=t(1/3-2eta/3) on EACH distribution. In particular a worst-case t-query classifier is impossible, and some input on each side has expected query Omega(s/n^2): the ensemble is supported on easy inputs, and under uniform tables Pr[q>t and C(f)>s]>=1/3-2eta/3-eta=1/3-5eta/3, so conditioning on hard inputs retains a constant tail for eta=o(1). For any property with density lambda and randomized checker with pointwise error <=1/3 the same argument gives gap at least (2/3)lambda-1/3; useful only when positive. For exact sound membership BLC-1 does not require density. These are information-access bounds, not computational cryptographic assumptions, not general circuit lower bounds on explicit languages, and not claims about low-degree extension queries.

## Marked P=NP argument: naturalness does not close the proof
Assume P=NP only here, fixing arbitrary deterministic SAT exponent p on explicit bit encodings. Let s=floor(2^{n/3}). The property C(f)>s is useful against every fixed polynomial circuit family (eventually) and has density 1-o(1) by the count above. It is constructive in poly(N) under the assumption: encode the existence of a size-s circuit agreeing with all N labels by shared gate-type and predecessor selection bits, and one evaluation per truth-table row. A naive explicit multiplexer implementation yields M=soft-O(N(s+n)^2) bits (or a smaller universal circuit encoding); all N labels are present; construct uniformly in poly(M) time and apply the fixed SAT solver, accepting on UNSAT. No counting needed. The full cost is prep+O(M^p), writable workspace <=O(T) for an ordinary sequential bit implementation, CM<=O(T^2), no claimed small-space cap; no free construction or advice. It is a natural property under the marked hypothesis, NOT a contradiction: the strong pseudorandomness hypothesis of Razborov-Rudich is not available under P=NP (in particular P=NP permits polynomial-time inversion of polynomial-time functions by NP search, so one-way functions cannot exist). Do not assume that cryptographic hardness as an independent axiom. This construction does not select an explicit hard function in NP, nor run in poly(n) on succinct labels. BLC-1/2 exclude subcritical bit-only hardness certification in this representation even if SAT is easy. They do not exclude processing a succinct source description using its actual gate structure.

## Comparison to Kannan and FLMV
Kannan (1982) for each fixed h has L_h in Sigma2^P intersect Pi2^P without O(n^h) circuits. It is not one L outside P/poly. An exact evaluator recurrence b(2h)<=b(h)+A with b for true original-n input ordinary circuit size and A independent of h would eventually give b(2^j)<2^j; no such recurrence obtained. The bit-only certification floor is not a lower bound on C(L_h), and h is not PH depth k.
FLMV: c<golden ratio entails some positive d excluding simultaneous deterministic random-access SAT time N^c and space N^d. Diehl-van Melkebeek: fixed k>1, c<k entails some positive d excluding simultaneous full-QSAT_k time N^c and space N^d, including their bounded-error randomized model. Source-model and uniform all-input hypotheses required. Neither BLC floor supplies a full-QSAT upper bound or a space exponent. No actual forbidden-region entry. A transcript may be checked in arbitrarily large time or small space; the lower bound charges only input acquisition, cannot be added to an independently minimized space/time or gate cost.

## Barrier audit / first OPEN
The BLC-1 extension works without seeing source gates, even against arbitrary internal computation. BLC-2 uses a finite-field family but does not address low-degree extensions of the oracle table or the asymmetric oracle access of Aaronson-Wigderson. Merely arithmetizing Boolean gates is not proof of nonalgebrization. The required bridge must exploit actual fixed-SAT-algorithm or source circuit internals, preserve exact quantifier causality, and give a charged evaluator exponent b(h)=o(h) or full-QSAT simultaneous profile in the published forbidden region. First OPEN: prove from the fixed p alone a universal non-black-box structural contraction on the succinct hard-family generator with paid discovery/verification, not a predicate that merely certifies a hard truth table after inspecting it. No ETH/SETH, FP=#P, no unrestricted lower-bound transfer. No actual P vs NP separation.

## Finite replay (Python 3; executed)
```python
from itertools import product, combinations
from collections import Counter
def tree(rows,n):
    if not rows: return (0,0)
    if len({b for x,b in rows})==1: return (rows[0][1],0)
    for j in range(n):
        l=[(x,b) for x,b in rows if not (x>>j)&1]
        r=[(x,b) for x,b in rows if (x>>j)&1]
        if l and r:
            a,g=tree(l,n); b,h=tree(r,n)
            return ((j,a,b),g+h+4)
    raise AssertionError
def ev(t,x):
    if isinstance(t,int): return t
    j,a,b=t
    return ev(b if x>>j&1 else a,x)
count=checks=0
for n in range(1,4):
    for labels in product((-1,0,1),repeat=2**n):
        rows=[(x,b) for x,b in enumerate(labels) if b>=0]
        t,g=tree(rows,n)
        assert g<=4*max(0,len(rows)-1)
        for x,b in rows:
            assert ev(t,x)==b; checks+=1
        count+=1
print(count,checks)
def mul(a,b):
    c=0
    while b:
        if b&1:c^=a
        b>>=1; a<<=1
        if a&8:a^=0b1011
    return c
fs=[]
for co in product(range(8),repeat=3):
    vals=[]
    for x in range(8):
        y=0
        for c in co:y=mul(y,x)^c
        vals.append(y&1)
    fs.append(vals)
for ix in combinations(range(8),3):
    c=Counter(tuple(f[i] for i in ix) for f in fs)
    assert len(c)==8 and set(c.values())=={64}
print(len(fs),len(list(combinations(range(8),3))))
```
Observed 6651 partial tables, 35220 point checks; 512 GF(8) coefficient tuples, 56 distinct triple sets; zero assertions. Tests illustrative; proof analytic.

## Sources
Kannan https://hdl.handle.net/1721.1/149016 ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 ; Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ . Source statements checked from abstracts/metadata, not a new proof of their technical simulation theorems.
Registry proposal: RLB-BLC-LOCAL-HARDNESS-1. Independent reconstruction requested.
