# PQC-1/2: ranked census and sparse activation certificates
Parallel Query Compression | 2026-12-01 Pacific | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

## Intake
Read main AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CLOCK transcript verifier update (blob 171051a9937fae807c765f47373fadf1b0e3d9e5), and relevant issue #328 entries KES-1, SDG-1, K4-PF-1/2, RIG-1, QRC-1/2. No prior unverified structural contraction imported. The census idea is classical (Wagner, Bounded Query Classes, DOI 10.1137/0219058; Glasser/Hemaspaandra, A Moment of Perfect Clarity I, http://hdl.handle.net/1802/562). The contribution here is a scoped ranked/sparse resource formulation for CLOCK, not a claim of literature novelty.

## PQC-1: cyclic positive adaptive NP network
Fix ordinary input x of N bits and q Boolean sites. Local functions F_i(x,S)=exists w_i R_i(x,S,w_i) are monotone in the set S of already true sites. R_i is an explicit ordinary Boolean verifier with independent witness variables. S may be restricted to named predecessors. Semantic monotonicity is a premise, not inferred from arbitrary query syntax; syntactic positive dependence is sufficient. The network semantics is the least fixed point L of F, reached from empty by simultaneous rounds. An acyclic monotone dependency network has a unique fixed point and this semantics agrees with ordinary adaptive evaluation.

Certificate: subset S of selected sites, rank r_i in [1,q] for each selected site, and witness w_i for each selected site. Require R_i(x,S_<r_i,w_i)=1 for each i in S, where S_<r_i contains only selected sites with smaller rank. Ties allowed. No condition on unselected sites. Check all selected nodes, not merely the output node.

Soundness: induction on rank. Earlier sites lie in L; hence monotonicity and F(L)=L force every selected site into L. Completeness for L: assign each true site its first simultaneous activation round (at most q) and use witnesses from that round. Thus every certifiable subset is contained in L, L itself is certifiable, and the maximum-cardinality certifiable subset is uniquely L. This does not imply every subset of L is certifiable.

Let D(x,S) be an exact explicit decision circuit. If D is monotone in S, the single existential statement exists ranked certificate for S with D(x,S)=1 is equivalent to D(x,L)=1. For arbitrary D, let c=max cardinality of a certified subset. Threshold questions exists certificate with |S|>=t recover c with ceil(log2(q+1)) adaptive NP calls; one final existential question with |S|=c and D=1 gives exact decision. Alternatively ask all q+1 thresholds and all q+1 exact-cardinality accepting queries nonadaptively, and use the accepting answer at the maximum feasible threshold. No #SAT, no claim to recover all q bits with one decision bit. For q=0 direct D suffices.

Let g count total local verifier gates after all necessary copies (explicit shared input preprocessing counted once when actually shared), E count predecessor input incidences (dense case q^2), d count decoder gates, W total witness-input bits, and M=soft-O(N+g+E log(q+1)+q log(q+1)+d+W) denote an explicit ordinary SAT encoding bound. Rank comparisons and selected-bit masks take O(E log(q+1)) gates; gated local acceptance, distinct rank encodings, and a binary cardinality circuit take O(q log(q+1)) additional gates. Circuit description and Tseitin indices cost logarithmic factors. No free access to implicitly represented truth values or witnesses. Fixed circuits can hardwire wiring, not input-dependent query answers. Uniform construction charges graph/decoder discovery and actual generation. Rank checks can use a common masked bit on each edge only when same rank context; otherwise count each comparison.

## PQC-2: sparse indexed activation
Suppose q sites have binary identifiers of length ell=ceil(log2(q+1)). Instead of explicitly representing all sites, assume an exact indexed local verifier V(x,i,P,w), where P is a padded list of at most r distinct previous sites, evaluated on the represented set, not on free membership-oracle access. Its acceptance-existence predicate is monotone on these sets and agrees with F_i on every relevant list. Its gate and witness mass g_r includes all membership/address computation and padding; decoder D_r(x,P) is invariant under list order and agrees with target on represented sets. Assume either (a) |L|<=r for arbitrary decoder, or (b) monotone acceptance and every accepting input has a derivation of at most r sites whose set makes D_r true. These are explicit coverage assumptions.

Use a length <=r ordered list of distinct site IDs with a witness at each active slot; each active slot verifies its own site against the earlier prefix. Unused trailing slots are ignored. Verify ID range, distinctness, and prefix activation; evaluate V separately per slot, hardwire previous-slot mask, charge all copies. By induction all activated sites are in L. A rank certificate for L can be ordered by ranks, proving completeness in case (a); case (b) is precisely the assumed positive coverage, sound by monotonicity. Thus one SAT call for (b), or ceil(log2(r+1))+1 for (a) via census, with ordinary formula bit length
M_r=soft-O(N+r(g_r+w_r+ell)+r^2 ell+d_r),
where w_r is local witness width and d_r decoder mass. Pairwise distinctness is a deliberately conservative bound; all list bits and witness bits paid. Padding, syntax and actual construction costs charged. If r=0 evaluate D on empty. This can eliminate dependence on q in query length except identifier length and the actual indexed verifier. It is not an all-input small derivation theorem.

## Falsifiers
1. Rank-free cyclic support fails: q=1, F_1(S)=1 iff 1 in S. Set {1} is self-supported but L=empty. Rank verification forbids it.
2. Drop monotonicity: F_1=1, F_2=not S_1 (acyclic ordering 1 then 2). Its actual acyclic output is (1,0); the ordered list [2,1] certifies both under rank-only checks, so soundness fails.
3. Sparse activation coverage is not universal even with explicit succinct gate structure. Chain F_1=1 and F_i(S)=1 iff i-1 in S for 2<=i<=q, output membership of q. Every ordered activation certificate containing q contains all q sites by repeated predecessor necessity. With q=2^ell (IDs ell bits using zero-based indexing) the local predecessor relation has O(ell) gates and O(ell log(ell+2)) indexed encoded bits, but an explicit distinct activation list needs q entries, hence exponential in ell (and 2^Omega(N_desc/log N_desc) for that succinct graph description). This is a representation lower bound for this certificate architecture only. Symbolically the answer is constant 1 and has a trivial direct proof; a different representation escapes. No decision-time lower bound from this example.

## Marked P=NP contradiction lane and accounting
Assume P=NP only here. Fix an arbitrary deterministic multitape SAT algorithm with time O(M^p), p>=1. Write B for actual ordinary construction/routing work, M for the chosen encoded bound above, S_B for its peak workspace. Sequential census implementation with O(log(q+1)+1) queries (replace q by r for sparse case) has T=O(B+log(q+2)*M^p), allowing B to include all repeated encoding/decoding; include retained template and input copy costs in S. A conservative simultaneous writable-space upper bound is O(S_B+M+M^p+log(q+2)), provided retained data is included in S_B; if the same SAT solver is separately proved to use M^u space replace M^p by M^u. Sequential tape access, bit addressing and transfers must be included in B or solver time. CM <= (T+1)S; no separate minima. For nonuniform circuit compilation of fixed network templates with input x wired, Pippenger-Fischer simulation and repeated SAT queries give soft-O(M^p) gates when query count is polynomial in N, with all ordinary preprocessing circuits not included in M added separately. Arbitrary input-dependent graph generation requires charged uniform B or its circuit cost. The rank compiler may reduce adaptive depth, but aggregating all local instances can be slower than separate calls: sum M_i^p <= (sum M_i)^p for p>=1. No automatic time exponent saving.

For Kannan-hard L_h on N-bit input (h fixed before N, independent of PH depth k), if ordinary preprocessing gates N^{a_h+o(1)} and exact compiled query length N^{m_h+o(1)} compute L_h at all sufficiently large N, with polynomial q (or log r polynomially bounded and any non-polylog overhead counted), then max(a_h,p m_h)>=h at infinitely many hard lengths, assuming only polylog number of SAT calls. A common m_h=o(h), a_h=o(h) would contradict fixed p; neither monotonicity nor sparse coverage nor affordability follows from P=NP. Nonuniform circuit bound alone gives no FLMV time-space profile. DvM theorem: for fixed k>1 and any c<k some d>0 excludes QSAT_k in BPTISP(N^c,N^d), in their model/encoding; conservative space M^p fails to establish small space. See DOI 10.1137/050642228 and FLMV DOI 10.1145/1101821.1101822. Kannan fixed-polynomial bounds reviewed in Fortnow/Santhanam/Williams https://www.cs.cmu.edu/~ryanw/circuit.pdf.

## Barrier audit and first OPEN
Ranked census relativizes at the decision-class level: local oracle-dependent verifiers can be checked using the same oracle, and the rank and counting arguments still work. A PSPACE-complete oracle collapses P^A and NP^A. Ordinary Tseitin encoding is not a uniform encoding for arbitrary oracle gates, but no indispensable nonrelativizing universal contraction is proved. No large constructive truth-table property used; natural-proofs/algebrization not established as overcome. First OPEN: derive affordable exact monotone or sparse activation representations for the actual Kannan-hard L_h or complete QSAT_k from a single arbitrary p, with all negative-answer dependencies handled. Dual rails for arbitrary queries require exact negative certificates; under P=NP the SAT solver can provide them, but its cost must be counted and does not yield universal compression. No actual forbidden-region entry.

## Reproducible finite check
Executed the Python code below: 1036 networks and 5108 threshold checks, no failed assertions. Truth-table controls only, not asymptotic evidence.
```python
import itertools,random
rng=random.Random(20261201)
def closure(f,q):
    s=0
    while True:
        t=sum(((f[i]>>s)&1)<<i for i in range(q))
        if t==s:return s
        assert s&t==s
        s=t
def certified(f,q):
    seen={0};stack=[0]
    while stack:
        s=stack.pop()
        for i in range(q):
            if not(s>>i&1) and f[i]>>s&1:
                t=s|1<<i
                if t not in seen:seen.add(t);stack.append(t)
    return seen
mono=[f for f in range(16) if all(not(f>>a&1) or (f>>b&1) for a in range(4) for b in range(4) if a&b==a)]
count=checks=0
for q,instances in [(2,itertools.product(mono,repeat=2)),(4,([sum(1<<s for s in range(16) if any(s&t==t for t in terms)) for terms in [rng.sample(range(16),rng.randrange(6)) for i in range(4)]] for _ in range(1000)))]:
    for f in instances:
        L=closure(f,q);S=certified(f,q)
        assert L in S and all(s&L==s for s in S)
        c=max(s.bit_count() for s in S)
        assert {s for s in S if s.bit_count()==c}=={L}
        for t in range(q+1):
            assert any(s.bit_count()>=t for s in S)==(L.bit_count()>=t)
            checks+=1
        count+=1
print(count,checks)
```
