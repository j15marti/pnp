# CRPI-1 | Circuit range avoidance, partial interpolation and randomized probe obstruction
2026-12-02 00:04 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; UAT-1 c3e755486f6cc43cc20c5e5dd1785d7ed4be72a2 and LDO-1 2db9ac1cf320e8b33b9f01a977e68a32c51045a8; recent commit metadata. External reviewer intake incomplete, no external claims imported; native IDs N/A.

## 1. Exact deterministic partial-interpolation bound (unconditional)
Use ordinary AND/OR/NOT gates, free Boolean constants, m input bits. Let s be a gate cap, M=2^m, and w=ceil(log2(m+s+2)). A topologically ordered, padded s-slot circuit has a fixed-length code of D=s(2+2w)+w bits (two type bits, two wire indices, one output index; invalid codes ignored). Thus at most 2^D different functions have size <=s. All gate/wire/constant costs are explicit.

For ANY t distinct addresses and ANY labels, a decision tree with <=t leaves interpolates those labels: if all labels agree, return the constant; otherwise choose a coordinate on which two opposite-labelled addresses differ and recurse on the two nonempty sets. Internal nodes <=t-1. Each multiplexer uses at most four gates, so an interpolant has <=4(t-1) gates. This does not require discovery of an optimal interpolant. Explicit deterministic construction by scanning sublists and coordinates costs O(m t^2) elementary bit accesses plus polynomial indexing overhead; no free source access.

Consequently, for any function f with C(f)>s, every set of <=floor(s/4)+1 observed labels has a size-s interpolant. A deterministic exact tester of C(f)<=s accessing f only through Boolean point probes must make at least floor(s/4)+2 distinct probes on EVERY hard f: otherwise run it on an interpolant of the observed samples and the complete transcript, including any adaptive local computations or SAT queries derived only from observations, is identical. Same for zero-error algorithms with a worst-case bound (fix coins; finite family permits simultaneously almost-sure correctness). No claim if queries have independent succinct semantic access to f. Local tests can all return extendible even if their union is not; retaining separate witnesses is not global compatibility.

If M>=D+1, choose ANY fixed D+1 distinct points. Some label word is outside the range of all s-gate codes, by pigeonhole. Let t_min(m,s) be the least support size for which any unextendible labelling exists. Then floor(s/4)+2 <= t_min <= D+1. Thus for m=O(log s), in the regime M>=D+1, the obstruction is sharp to logarithmic factors. This lower bound is on explicit sample count/Boolean point probes, NOT on unrestricted SAT or succinct circuit analysis.

## 2. Randomized bounded-error extension (unconditional)
Let t=min(M,1+floor(s/(20m^2))) for m>=1. Identify addresses with GF(2^m) under a fixed polynomial basis. Choose t independent uniform coefficients a_0,...,a_(t-1) in the field, define f_a(x) to be the first binary coordinate of sum_j a_j x^j. For any j<=t distinct addresses the Vandermonde evaluation map has rank j over the field: its first j columns are invertible. Hence their field values are independent uniform, and their selected Boolean bits are independent fair bits. This distribution is exactly t-wise independent.

Each f_a is small: hardwire coefficients and a fixed irreducible degree-m binary polynomial, use Horner with t-1 field multiplications and constant additions. Schoolbook convolution uses m^2 ANDs and <=m^2 XORs, reduction by the monic modulus uses <=m^2 XORs, addition <=m NOTs; XOR <=4 AND/OR/NOT gates. Thus <=20m^2(t-1)<=s gates (constant polynomial when t=1). Hardwiring is nonuniform, legitimate for the small-circuit promise. If uniform construction is required, the modulus can be found by testing all 2^m monic binary polynomials for irreducibility in poly(m) work each; this cost is not assumed free. Coefficients use tm bits; field arithmetic has explicit m-bit words and no large integer operations.

A randomized adaptive tester with at most t Boolean point probes has IDENTICAL transcript distributions on this easy distribution and on a uniformly random truth table (condition on coins, and induct on each new queried address; repeated queries reveal no new bit). Any ordinary local computation, inter-agent communication, or SAT computation that uses only observed bits and fixed auxiliary data preserves this identity. On the easy distribution a 1/3-error size tester rejects with probability <=1/3. On a uniform table it rejects with probability >=(2/3)(1-2^(D-M)), since at most 2^D tables have size <=s. If M>=D+2 this is >=1/2, contradiction. Therefore worst-case bounded-error Boolean point-probe count exceeds t, i.e. Omega(s/m^2) in this regime. This is an information-model result, robust to adaptive routing and arbitrarily expensive computation between probes; it does not hold by this proof for low-degree extension queries, global SAT queries involving the unknown function, or source-aware algorithms.

## 3. Fixed-depth canonical partial hard family
For fixed positive integer h and original padded evaluator input length N let s=floor(N^h), m=ceil((h+1)log2 N), D as above and r=D+1. For large N, r<=M and m<=N. Take first r addresses in binary order. Let y_h,N be lexicographically first missing r-bit word in the range of s-gate codes evaluated on these addresses. Define F_h on N-bit strings: use first m bits as address; return the corresponding missing-word bit on this support and zero elsewhere (ignore padding). Finitely many exceptional small N may be assigned zero.

Every ordinary circuit for F_h must use >s gates by fixing padding to zero. Conversely equality tests for all labelled-one addresses and an OR give O(rm) gates. Thus b(h)=limsup log_N C(F_h)=h, not h+1 for this NEW family. The range-avoidance prefix question is exists y extending prefix forall Dcode [invalid or output word !=y], a Sigma2^P predicate on explicit lengths. Greedy lex search uses r prefix queries; both output bits are in Delta3^P=P^Sigma2^P for fixed h (thus Sigma3 intersect Pi3). No claim to improve published Cai-Watanabe Sigma2 depth. The canonical hard function need not be hard for NP-query circuits; contrast UAT-1, which covers those static banks as well. Quantifier order is forall fixed h exists family, not one language for all h.

## 4. Marked ordinary P=NP contradiction attempt
Assume P=NP only here, choose one ordinary uniform deterministic multitape SAT solver with arbitrary fixed p>=1 and bit time O(Q^p). d=max(2,ceil(p)). For each full label word, ordinary synthesis SAT uses one shared circuit code and r evaluation rows; binary index selection among preceding wires via explicit multiplexers gives Q0=soft-O(r(s+1)(m+s+2)). All witness code, routing and gate indices are included. Uniform query-template generation is polynomial; sequential indexed loops suffice, conservatively soft-O(Q0^2) bit work. To ask whether a prefix extends to a missing word, use variable suffix bits as inputs to the explicit inner query template and unroll the FIXED ordinary SAT solver on that template (ordinary deterministic multitape quadratic circuit simulation, O(T0^2) gates for T0=soft-O(Q0^d)); constrain its rejection and prefix, Tseitin encode. Outer query length Q1=soft-O(Q0^(2d)). One fixed paid SAT solver decides it; greedy search performs <=r such calls, including failed branches. A serial implementation reading initial N bits has simultaneous upper caps T=soft-O(N+r Q0^(2d^2)), S=soft-O(N+Q0^(2d^2)), CM<=(T+1)(S+1), ordinary simulation gates O((N+T)^2), encoded gates/query buffers charged; conservative caps, not independent optima. For s=N^h, Q0=N^(3h+o(1)), tau<=(1+6d^2)h, sigma<=6d^2 h. Even this source-aware unrolling is only an explicit construction at the sample scale. It does not derive an h-independent bit-evaluation cost. In particular the desired recurrence b(2h)<=b(h)+A(p) for THIS family would give 2h<=h+A(p), impossible for h>A(p). A universal black-box bounded-horizon test using o(N^(2h)/polylog N) point probes at the doubled cap cannot succeed even with randomized or SAT-assisted local computation. The scaling N here is the original evaluator input length, not an assertion that arbitrary black-box truth tables are encoded in N bits: explicit truth-table input length is M, and succinct source availability changes the probe model. End marked assumption.

## 5. Executed reproducible checks (Python)
Enumerated truth-table states for AND/OR/NOT circuits of up to 3 gates, m=2 and 3. Constants free, arbitrary earlier wires, redundant gates allowed. Exact reachable table counts for s=0,1,2,3: m=2: 4,8,14,14; m=3: 5,14,40,84. Exhaustive support search yielded minimal unextendible sizes 2,3,4,4 for both m. Also checked exact field projection histograms on GF(4), GF(8) for degrees <t, t=1,2,3: 668 coefficient tuples in aggregate, 164 support/projection histogram checks, all uniform. Code:
```python
from itertools import combinations, product
from collections import Counter
def tables(m,s):
    M=1<<m; mask=(1<<M)-1
    base=(0,mask)+tuple(sum(((a>>j)&1)<<a for a in range(M)) for j in range(m))
    states={frozenset(base)}
    for _ in range(s):
        ns=set(states)
        for st in states:
            vals={mask^x for x in st}
            for x in st:
                for y in st: vals.update((x&y,x|y))
            for v in vals-st: ns.add(st|{v})
        states=ns
    return set().union(*states)
for m in (2,3):
    for s in range(4):
        fs=tables(m,s)
        r=next(j for j in range(1,(1<<m)+1) if any(
            len({sum(((v>>a)&1)<<i for i,a in enumerate(I)) for v in fs})<1<<j
            for I in combinations(range(1<<m),j)))
        print(m,s,len(fs),r)
for m,mod in [(2,7),(3,11)]:
    M=1<<m
    def mul(a,b):
        z=0
        while b:
            if b&1: z^=a
            b>>=1; a<<=1
            if a&M:a^=mod
        return z
    for t in (1,2,3):
        fs=[]
        for co in product(range(M),repeat=t):
            vals=[]
            for x in range(M):
                y=0
                for a in reversed(co): y=mul(y,x)^a
                vals.append(y&1)
            fs.append(vals)
        for j in range(1,t+1):
            for I in combinations(range(M),j):
                hist=Counter(tuple(v[i] for i in I) for v in fs)
                assert len(hist)==1<<j and set(hist.values())=={M**t//(1<<j)}
```
Finite tests not an asymptotic performance claim.

## 6. Network and barriers
Delta records point support and actual source structure; Sigma proposes shared interpolant; Theta joins all samples under ONE shared circuit; Pi checks global mismatch; G must exploit actual ordinary SAT implementation to avoid materializing hard labels; CLOCK charges each sample, acquisition, failed paths, all encoded solver calls and gates, not free parallelism. Deterministic and randomized local blindness is independent of PH depth k. No inference from point probes to ordinary algorithm lower bounds. The field construction is an explicit easy distribution, not cryptographic pseudorandomness. Natural-proofs largeness/usefulness from counting does not establish unconditional polynomial constructivity or succinct evaluation. Algebrization not bypassed: Boolean point access differs from extension access (Aaronson-Wigderson). LOCC/LDO remain countermodels to black-box collapse. No ETH/SETH or FP=#P.

Published comparisons: Cai-Watanabe https://doi.org/10.1137/S0097539703422716 gives fixed-h Sigma2 language with alternating time O(N^(h^2+h)), not a uniform exponent. FLMV https://doi.org/10.1145/1101821.1101822 excludes specific c<golden ratio with matching workspace caps. Diehl-van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 Eq 3-4, Lemma 5, Thm 7 visually checked: on compatible random-access machine, all-input explicit QSAT_k simultaneous caps tau+(k-1)sigma<k would contradict opposite-polarity time diagonalization. Our compiler has no sublinear-space guarantee and is not QSAT_k compiler. Actual unrestricted forbidden-region entry NONE. Range avoidance context https://arxiv.org/abs/2303.05044; natural proofs https://eccc.weizmann.ac.il/report/1994/010/; algebrization https://eccc.weizmann.ac.il/report/2008/005/.

First OPEN: derive source-dependent succinct bit evaluator/common h-independent charged bound from one fixed ordinary SAT solver, or actual simultaneous explicit QSAT compiler; mere sample consistency cannot supply it. P vs NP OPEN.
