# PTI-1 | Prefix-free transcript information bound
2026-12-02 05:54 Pacific | Proof Barriers Audit | PROVED WITH SCOPE; self-checked; independent reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md and research/coordination/CURRENT_HANDOFF.md read; recent CPF-1 (8ff50cec3216fcb88081ad7c4936f072b60b6238) and SPT-1 (ee285b33fe6fc6b13e15137a42a6847cafed7dcf) inspected, SRO-1 registry excerpt read. External reviewer intake incomplete. Abstract truth-table model; native source IDs not applicable.

## Theorem (unconditional)
Fix m>=1, M=2^m. A deterministic controller description of L<=M bits starts with only m and target-independent data (everything table-dependent other than replies must be encoded in L). It receives arbitrary adaptive Boolean aggregate answers about a table f in {0,1}^M. Each bit of a response is counted; request length, time, memory and query evaluation are separate costs. After q answer bits, the controller stops and outputs a partial Boolean prediction on A distinct addresses, explicitly or by an ordinary circuit with abstention, and makes e errors. No direct table access outside the answer channel. A terminal transcript is prefix-free for a fixed controller; timing, lengths or side channels must be encoded as replies if they reveal information. One global transcript across the entire predicted set, not q per address.

There exists a table t_m for which every such controller simultaneously satisfies
    A - log2(sum_{j=0}^e binom(A,j)) <= L + q + D,
where D=2m+4. This holds even if controller descriptions are acquired nonuniformly and aggregate queries are arbitrary nonlinear functions. For A=0 the left side is zero.

Proof: For a fixed controller and a terminal transcript z of q bits, the output subset and predictions are fixed. On a uniform random table, without conditioning on actually reaching z, the probability of <=e errors is P_e=2^(-A) sum_{j<=e} binom(A,j). The event P_e < 2^(-L-q-D) has unconditional probability at most 2^(-L-q-D) (choose the largest integer e meeting the strict threshold, or empty event). Intersecting with actually reaching z cannot increase probability. Sum over z using Kraft inequality sum_z 2^(-|z|)<=1. Failure probability per controller <=2^(-L-D). Sum over at most 2^L controllers per L=0,...,M: <=(M+1)2^(-D)<1. This proves existence. Arbitrary nonlinear query predicates require no rank or affine-posterior assumption. Countable prefix-free leaves allowed; for canonical recognition use the restricted clock below.

For bounded-horizon output selection at any of H observation times, apply the same argument to the controller truncated at each fixed observation index, totalized on failures. With deterministic stopping at that index, each transcript is again prefix-free. Union bound adds ceil(log2 H) to D. Thus selecting a successful horizon after seeing the actual truth table does not remove the bound. A selection made solely from observed replies already fits the original theorem.

For e<=A(1/2-epsilon), 0<epsilon<=1/2, the binomial entropy estimate gives A[1-H_2(e/A)] >= 2 A epsilon^2/ln 2. Exact soundness gives A<=L+q+D.

## Canonical placement and resource exponents
For the canonical family restrict to a fixed universal polynomial-clock interpreter, e.g. M^10 primitive bit steps including simulation, ordinary circuit query evaluations on the explicit table, parsing and expansion of the output prediction circuit at all M addresses. Fix the encoding to admit ordinary gate-list evaluators of length <=M with this clock. Invalid codes totalize to empty prediction; arbitrary expensive nonlinear predicates are allowed in the counting result but not this PH placement. Failure of the exact inequality is NP relative to an explicit table: guess controller, simulate, compute integer binomial sum and compare it times 2^(L+q+D) with 2^A. q <= M^10, integers polynomial width. GOOD is coNP; prefix extension is Sigma2; lex first GOOD table gives a uniform Delta3^P padded family F_h for each fixed positive integer h, m=h floor(log2 N) for sufficiently large N, active m-bit prefix and ignored remaining bits. No hereditary extension constraint needed. Ordinary circuits of size o(M/log M) with q=0 and exact complete predictions would violate the bound. Truth-table multiplexer upper O(M) gates. Thus b(h)=h (infimum asymptotic circuit exponent). PH k stays fixed independent of h.

For L<=N^(d+o(1)), q+1<=N^(v+o(1)), A>=M N^(-beta+o(1)), epsilon>=N^(-gamma+o(1)), nonnegative exponents, necessary max(d,v)+beta+2gamma>=h; for F_(2h) replace h by 2h. H polynomial in M only adds O(log M) bits. This includes imperfect selective prediction and nonlinear aggregate answers. q is global preprocessing/answer transcript (including side channels); per-address q does not imply it. For a concrete escape, ask f(x) for each x; q=M globally, and the bound is tight in exponent. An arbitrary aggregate can encode target information; short query syntax alone proves nothing.

## Marked contradiction argument
Assume ordinary P=NP. Fix a single deterministic ordinary SAT implementation running in O(Q^p), arbitrary finite p>=1, before choosing h,k. If a source-dependent G derives for F_(2h) a global transcript and partial prediction circuit with max(d,v)+beta+2gamma <= h+C(p), sound or with stated bias, for every sufficiently large fixed h, then choose h>C(p) and contradict PTI-1. This is not derived from P=NP. A pointwise polynomial SAT evaluator does not guarantee a common batch description, transcript, or bias cap. If G must explicitly output M predictions, writing them already costs Omega(M); an implicit output map is allowed but must actually be evaluated and acquired. End marked assumption.

## Ledger and barriers
Actual ordinary serial multitape implementation T=O(N+A0+sum_i(1+Q_i^p)) within marked assumption, where A0 includes all discovery, failure, query construction and aggregate evaluation not paid by SAT, routing, communication, decoder generation, and evaluation when required. S=O(N+T), CM<=(T+1)(S+1), conservative circuit simulation O((N+T+1)^3) gates for this same tape model. q<=T for bit-serial external answers, but q is not a cap on ordinary time; no free oracle execution. No independent minima. Explicit-table verification polynomial in M, not common exponent in N. Natural proofs: largeness and usefulness for specified budget, no unconditional P recognition or fixed h-independent recognition exponent. Counting works for opaque nonlinear query oracles; no relativization/algebrization bypass. Need ordinary source-dependent compression of actual answers, not just short requests.

Primary literature: Cai-Watanabe DOI 10.1137/S0097539703422716 (fixed polynomial circuit hardness, evaluator exponent dependent on hardness); FLMV DOI 10.1145/1101821.1101822 (restricted simultaneous time/space); Diehl-van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 Eq(3)-(4), Lemma 5, Theorem 7 visually checked, compatible deterministic all-input k>=2 QSAT exclusion tau+(k-1)sigma<k with strict slack and bit-local reduction, padding diagonal scale as needed. No PTI transfer to all-input uniform QSAT caps. Aaronson-Wigderson ECCC TR08-005 (algebrization). No ETH/SETH, FP=#P, or crypto assumption. Actual unrestricted forbidden-region entry: NONE.

## Reproducible finite check
Python 3, fixed seed 328. 500 arbitrary nonlinear adaptive trees of max depth 5, 7319 terminal leaves, 128000 exhaustive table/tree runs, 4500 exact tail-bound tests, max failure at D=1 = 3/16, zero discrepancies. Tests support probability calculation, not asymptotic claim.
```python
from random import Random
from math import comb
from fractions import Fraction
from collections import Counter
rng=Random(328)
M=8; U=1<<M
def tree(depth=0):
    if depth==5 or (depth and rng.randrange(4)==0):
        A=rng.sample(range(M),rng.randrange(M+1))
        return ('leaf', A, rng.randrange(1<<len(A)))
    return ('query',rng.getrandbits(U),tree(depth+1),tree(depth+1))
def leaves(t,q=0):
    if t[0]=='leaf': yield q,t
    else:
        yield from leaves(t[2],q+1);yield from leaves(t[3],q+1)
def run(t,f):
    q=0
    while t[0]=='query':
        t=t[2+((t[1]>>f)&1)];q+=1
    _,A,z=t
    e=sum(((f>>a)&1)!=((z>>i)&1) for i,a in enumerate(A))
    a=len(A)
    return q,a,e,sum(comb(a,j) for j in range(e+1))
checks=0; leafcount=0; threshold_checks=0; max_fail=Fraction(0)
for _ in range(500):
    t=tree(); ls=list(leaves(t));leafcount+=len(ls)
    assert sum(Fraction(1,1<<q) for q,_ in ls)==1
    for q,(_,A,z) in ls:
        cnt=Counter(sum(((f>>a)&1)!=((z>>i)&1) for i,a in enumerate(A)) for f in range(U))
        assert all(cnt[e]==comb(len(A),e)*(1<<(M-len(A))) for e in range(len(A)+1))
    rs=[run(t,f) for f in range(U)];checks+=len(rs)
    for D in range(0,9):
        bad=sum(tail*(1<<(q+D)) < (1<<a) for q,a,e,tail in rs)
        assert Fraction(bad,U)<=Fraction(1,1<<D)
        threshold_checks+=1
        if D==1: max_fail=max(max_fail,Fraction(bad,U))
print(leafcount,checks,threshold_checks,max_fail)
```
First OPEN implication: derive actual ordinary source-dependent shared transcript/decoder contraction (or compatible uniform deterministic QSAT caps) from the fixed-p premise alone. No proof closure.
