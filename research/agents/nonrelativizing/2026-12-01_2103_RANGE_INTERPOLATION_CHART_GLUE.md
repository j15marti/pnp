# RICG-1 | Range interpolation and shared-chart gluing obstruction
2026-12-01 21:03 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; conditional acquisition; independent review requested. P vs NP OPEN. No novelty/priority claim.

Intake: AGENTS.md, CURRENT_HANDOFF.md, revised pvsnp manuscript blob c043828600f3f38c5b159c020195c954c6b359da, GCPQ-1 (commit b665350276ab62734a27cae5f024fdcf94ef739e), recent commit metadata through that commit. The incremental contribution is a simultaneous arbitrary-local-chart interpolation versus global circuit hardness counterexample, including fixed-shape multioutput row-generator cost. This is not a new general circuit lower-bound technique. Native EB IDs/adapter N/A (abstract ordinary Boolean function). External Drive/reviewer intake incomplete.

## 1. Exact partial-table interpolation

Use ordinary fan-in-two gates from all 16 two-input Boolean functions, free constants and input/output wires. For any m distinct points in {0,1}^n and arbitrary prescribed labels, there exists a consistent total circuit with <=3 max(0,m-1) gates. For m=0 choose zero. Otherwise construct a decision tree: if labels agree return the constant; if not, choose a coordinate differing between two points, split and recurse. Each split has two nonempty children; at most m leaves, at most m-1 internal nodes. A mux requires three gates (AND, ANDNOT, OR). The resulting circuit agrees on all prescribed points and imposes no constraint elsewhere. Algorithm from explicit list: scanning implementation O((nm+1)^4) time and O((nm+1)^2) workspace is conservative, includes all split discovery, copying, gate encoding and emission. No SAT. A complete partial-label transcript of <=floor(s/3)+1 points therefore cannot certify absence of an s-gate completion. This is a point-query/explicit consistency statement, not a source-aware algorithm bound.

## 2. Local-to-global exponent gap, including arbitrary overlapping charts

Fix any integer h>=1. For sufficiently large n let a=ceil(log2(n^h ceil(log2 n))), m=2^a, L=m^2, and s=floor(L/[64(2a+1)]). Then 2a<=n, m=n^(h+o(1)), L=n^(2h+o(1)), and s/n^(2h) tends to infinity. Count circuits on 2a inputs with <=s gates: at most (s+1)(2a+s+2)[16(2a+s+2)^2]^s choices, including output and variable gate count. For all sufficiently large n its base-2 logarithm is <L/2: put D=2a+s+2<=L and log2 count <=2 log2 L+s(4+2log2 L), with log2 L=2a. Thus at least one L-bit table is outside the range. Choose lexicographically first missing table t_h,n, with ordinary fixed address order. Define f_h(x)=t_h,n[x_1...x_(2a)] ignoring remaining input bits; for finitely many small n choose zero. Any n-input circuit of <=s gates for f_h restricts by fixing unused inputs to zero to a <=s gate circuit on 2a inputs, impossible. Thus C(f_h)>s, in particular f_h outside SIZE(O(n^(2h))). Naive mux evaluation uses O(L) gates, giving leading exponent 2h exactly (infimum exponent).

Yet EVERY subset of at most m points of the n-cube, not just a predetermined partition, has a consistent total circuit of <=3(m-1)=n^(h+o(1)) gates, by section 1. In particular every affine chart of dimension <=a has an inexpensive pointwise-correct local evaluator; all these restrictions agree on overlaps. On an affine chart, its coordinate-parametrized table can also be evaluated with <=3(m-1) gates using a local mux tree. These local circuits need not be discoverable without obtaining labels. This proves that existence of a full cover by small mutually compatible charts, even all such charts, cannot alone imply a common global evaluator with exponent h+O(1) as h varies. Any exact gate-level gluing, shared library plus router, or evaluator for this function has >s total gates once all input-dependent hardwired advice, lookup mechanisms and selected gate paths are implemented as ordinary gates. The scope is global Boolean evaluation, not a lower bound on QSAT decision.

More explicitly split the first 2a bits as (u,v). Each row u has a fixed complete mux tree on v with m leaf labels. If an ordinary multioutput circuit J(u) emits these m bits (even with arbitrary sharing internally), a fixed mux decoder on v costs <=3(m-1), and J plus decoder computes f_h restricted to 2a inputs. Consequently G(J)>s-3(m-1)=n^(2h+o(1)) in leading exponent and >Omega(n^(2h) log n) asymptotically up to h-dependent constants. This bound holds even with nonuniform generation circuits and free output wires; it does not assume enumeration of all row tables. A different joint decoder must be charged in the total, and no assertion is made about a free ROM model. The gluing inequality gives an actual obstruction to the specific local-chart inference, not a derivation of the desired recurrence for designated Kannan families.

## 3. Uniformity and marked P=NP acquisition

The family above has a uniform description for each fixed h in Sigma3^P intersect Pi3^P. To decide a designated bit b, existentially guess the L-bit table t with that bit, universally require no valid size-s code matches it, and for every t'<t require existence of a size-s code matching t'. Combine both universal quantifiers and use a final existential code. Matching is polynomial in L via explicit evaluation of every address. Unique lex-first missing table implies the same formula for b=0 and b=1. k=3 is independent of h; witness and predicate lengths are not. This is a simpler but weaker PH placement than the known Kannan/Cai-Watanabe result, and does not purport to improve it.

MARKED CONTRADICTION ASSUMPTION ONLY: P=NP, with one fixed ordinary multitape SAT implementation time O(M^p), arbitrary fixed p>=1. To test a proposed full t for missingness, build SAT for a single shared circuit code and its evaluations at all L addresses. Straight selectors over earlier gates give size soft-O(L(s+2a+2)^2)=soft-O(L^3); construct, parse, verify and run the SAME SAT solver. Let R=ceil(max(8,4p+4)); conservative time and workspace O(L^R) cover that explicit verifier including malformed codes, bit operations and encoding. To test whether a prefix extends to a missing table, guess its remaining bits and use this deterministic missingness verifier. Uniform quadratic Cook tableau for the fixed verifier has query size soft-O(L^(2R)), emitted in that time. Execute the SAME fixed SAT solver on the resulting query. Starting from empty prefix, at each bit try 0, extend by 1 on failure, preserving the existence of a missing completion. At most L outer calls, including failed tests; stop after L. Thus T=soft-O(L^(1+2Rp)), S=soft-O(L^(2Rp)), CM<=(T+1)(S+n) and ordinary fixed-multitape circuit simulation soft-O((T+n)^2) gates (if materialized, charge emission separately). Includes explicit hard-table acquisition, prefix, copying, routing, bit addressing, decoding and verification. Original bit-evaluation input N=n (h fixed in machine); L is an expanded length and not the original input. Hence conditional bit-evaluation time upper exponent (2h)(1+2Rp), not common in h. No FP=#P, no free oracle.

## 4. Barrier and resource audit

Kannan 1982 proves for each fixed h a language in Sigma2^P intersect Pi2^P outside SIZE(O(n^h)), and Cai-Watanabe gives explicit Sigma2 languages (https://doi.org/10.1016/S0019-9958(82)90382-5; https://doi.org/10.1137/S0097539703422716). The local/global example above is its own canonical Sigma3 family, not an assertion about those particular languages. Range avoidance as explicit construction framework: https://arxiv.org/abs/2303.05044 and https://arxiv.org/abs/2309.12912. No theorem novelty claim.

Dyadic recurrence b(2h)<=b(h)+A(p), with A independent of h and b an actual common charged gate upper exponent for designated hard families, would force O(log h) and contradict Kannan. Local chart bounds do not give it. FLMV https://doi.org/10.1145/1101821.1101822 forbids simultaneous c<golden ratio and corresponding sufficiently small d, not arbitrary p. DvM https://doi.org/10.4230/DagSemProc.06111.20 Eq (3)-(4), Lemma 5, Thm7 (PDF pp7-8 visually checked) yields compatible unrestricted QSAT_k exclusion tau+(k-1)sigma<k, requiring bit-local quasilinear reduction and correct polarity. Our construction is bit evaluation of one fixed family, not all-input QSAT; even conditional acquisition ledger has space exponent >=1. Actual unrestricted forbidden-region entry NONE.

Natural proofs: local consistency accepts arbitrary tables, so cannot alone be useful as a general small-circuit hardness test. Global range nonmembership is large and useful by counting, but constructivity under marked P=NP is in expanded explicit table length; no PRF premise introduced. The gate-count lower bound relies on finite bounded-fanin ordinary basis, not arbitrary oracle gates; an oracle with f_h hardwired gives a single opaque gate. This does not prove a nonrelativization/algebrization bypass. The existence of local chart evaluators is semantic and does not force a non-black-box contraction.

Network: Delta extracts charts, Sigma constructs local interpolants from paid labels, Theta builds shared generator and router, Pi verifies overlap and all-input agreement, G must perform actual ordinary-gate contraction of the shared computation, CLOCK charges every acquisition, failed path, routing, data and gate. First OPEN: exploit actual fixed-p solver internals to generate an exact global evaluator for designated hard families with a genuinely sublinear-in-h gate exponent, without assuming cheap hard-table bit labels, or derive all-input QSAT simultaneous subcritical resources. No peer files overwritten. Proposed registry ID RLB-RICG-LOCAL-GLOBAL-INTERPOLATION.

## 5. Executed finite checker

Python 3, exhaustive all 3^8=6561 partial truth tables on 3 variables, zero failures, maximum emitted gates 21. Independently enumerate all ordinary two-input gate functions with constants: reachable functions at <=0,1,2 gates respectively 5,38,152 out of 256; 104 missing at <=2. First missing numeric table mask 22 (exactly-one on 3 inputs). Every coordinate-parametrized two-variable chart can be evaluated by at most one arbitrary two-input gate, yet the global table needs more than two. Numeric mask order in this finite test is not the asymptotic lex order. Checker tests finite interpolation/counting, not asymptotic SAT runtime.

    from itertools import combinations, product
    def interp(points, labels, n):
        gates=[]
        def add(op,a,b):
            gates.append((op,a,b)); return n+1+len(gates)
        def rec(rows):
            if len({y for _,y in rows})==1: return n+rows[0][1]
            i=next(i for i in range(n) if len({x>>i&1 for x,_ in rows})>1)
            lo=rec([(x,y) for x,y in rows if not (x>>i&1)])
            hi=rec([(x,y) for x,y in rows if x>>i&1])
            return add('or',add('andnot',lo,i),add('and',hi,i))
        out=rec(list(zip(points,labels))) if points else n
        def ev(x):
            v=[x>>i&1 for i in range(n)]+[0,1]
            for op,a,b in gates:
                v.append(v[a]|v[b] if op=='or' else v[a]&v[b] if op=='and' else v[a]&(1-v[b]))
            return v[out]
        assert len(gates)<=3*max(0,len(points)-1)
        assert all(ev(x)==y for x,y in zip(points,labels))
        return len(gates)
    count=maximum=0
    for m in range(9):
        for pts in combinations(range(8),m):
            for labs in product((0,1),repeat=m):
                maximum=max(maximum,interp(pts,labs,3)); count+=1
    assert count==3**8
    print('partial tables',count,'maximum emitted gates',maximum)
    mask=255
    start=(0,mask)+tuple(sum((x>>i&1)<<x for x in range(8)) for i in range(3))
    def binary(a,b,t):
        return ((a&b if t&8 else 0)|(a&~b if t&4 else 0)|(~a&b if t&2 else 0)|(~a&~b if t&1 else 0))&mask
    def outputs(v): return {binary(a,b,t) for a in v for b in v for t in range(16)}
    one=set(start)|outputs(start); two=set(one)
    for g in one: two.update(outputs(start+(g,)))
    missing=sorted(set(range(256))-two)
    assert missing
    print('reachable at 0,1,2 gates',len(set(start)),len(one),len(two),'missing',len(missing),'first missing numeric table',missing[0])
