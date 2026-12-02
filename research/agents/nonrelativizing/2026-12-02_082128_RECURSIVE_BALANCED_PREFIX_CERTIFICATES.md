# BPC-1 | Balanced-prefix certificate access obstruction
2026-12-02 08:21 Pacific | Recursive Interface Gluing | PROVED WITH SCOPE; no novelty priority claim; independent reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; read LCD-1 (150bddd577fd364ce07aa562e028ef6ec44e47ec) and MPS-1 (1743c33ba3b98fc2dc508cccf838f42972e6b7d4); recent SDU commit metadata. Gemini Drive folder lists two docs last modified Nov29; no fresh relevant import. Other external reviewer/native benchmark intake incomplete; abstract family, native IDs N/A. No AGENTS edit needed.

## Theorem 1: exact prefix probe floor
Let M be even and P any nonempty subset of {0,1}^M whose members all have exactly M/2 ones. For 0<=ell<=M define E_ell to be the set of ell-bit prefixes extendable to P. For every x in E_ell, EVERY sound accepting bit-query certificate fixes at least max(0,2ell-M) distinct prefix coordinates. At ell=M it fixes every coordinate. This includes arbitrary adaptive deterministic decision or existential certificate verification with all auxiliary computation (including actual SAT executions) allowed, provided all access to the arbitrary prefix is by charged bit probes and the fixed witness/advice cannot change during counterfactual replay. Soundness is on ALL ell-bit prefixes, not a promise of already-eligible inputs.

Proof: fix an accepting witness and transcript. Every completion of the unqueried input coordinates has the same accepting transcript, so is in E_ell. Let a,b be fixed ones and zeros. Setting all free positions to one gives ell-b ones, which cannot exceed M/2; setting all to zero gives ell-a zeros, which cannot exceed M/2. Thus a,b>=max(0,ell-M/2). The total number fixed is a+b>=max(0,2ell-M). For P the full balanced slice this is sharp: for ell<=M/2 every prefix is extendable, and otherwise specifying ell-M/2 positions of each color suffices. Adaptive access, cached answers and virtual CNF accesses do not evade the replay if their prefix provenance is charged. Independent witness values can be arbitrarily long; unsound witnesses on a counterfactual prefix cannot be ignored.

## Theorem 2: randomized and alternating variants
At ell=M every one-bit flip of a yes table x is a no instance. For two-sided error e<1/2, fix x and couple a randomized run on x with the same coins on the j-flip. Acceptance probability changes by at least 1-2e, and can change only if coordinate j is queried on x. Hence expected distinct probes on EVERY yes table >=(1-2e)M. The same holds for MA-style fixed yes witness with pointwise soundness for every fixed witness. Not an AM/interactivity claim.

For a sound exact alternating verifier fix a winning existential strategy on an accepted prefix. Collect the union of prefix coordinates queried on all plays against that strategy. Replaying the fixed strategy and every universal play on a prefix agreeing on the union proves that entire subcube accepted. Thus if at most u binary universal choices and q distinct prefix probes occur along a branch, including preprocessing, q*2^u >= max(0,2ell-M). This is a support bound, not an alternating-time lower bound independent of universal choices. Matching escape at ell=M for pure balance: existentially supply M-bit balanced word, universally select an address and compare one bit. Writing/checking the guess is charged; exact per-branch probe count is one. No free global guess or universal branch evaluation.

## Theorem 3: a balanced fixed-depth hard family
For m sufficiently large set M=2^m and g=floor(M/(64m)). Count ordinary fan-in-two circuits with <=g gates by (g+1)(m+g+2)[16(m+g+2)^2]^g; log2 count <= M/4 for large m. The balanced slice has binom(M,M/2)>=2^M/(M+1) members (maximum binomial coefficient). Hence a balanced truth table not represented by any <=g-gate circuit exists. Choose lex-first such table f_m, with any finite small m exceptions. Explicit table eligibility is coNP relative to M (balance is deterministic polynomial time, non-hardness has circuit witness checked across all rows); arbitrary-prefix extension is Sigma_2. Lex-first selection via M paid prefix queries is Delta_3. For each fixed integer h use m=min(N,floor(h log2 N)) and F_h(x)=f_m(first m bits). This is uniform in N for fixed h; ordinary circuit size >=g by setting padding zero, <=O(mM) by DNF. Thus b(h)=limsup log C/log N=h. h is distinct from PH depth k. Theorem 1 applies to its exact arbitrary-prefix feasibility interface, not to every F_h evaluator. For parent F_2h, M=Theta(N^(2h)) and every accepted prefix of length ell>=3M/4 requires >=M/2 distinct probes. This includes exact explicit-table validation at ell=M. Any controller insisting on even one such generic verifier invocation cannot have charged time O(N^(h+A+o(1))) when h>A. This is an unconditional restricted architecture exclusion, not a SAT decision lower bound.

Extension to APD-style families: if the fixed descriptor's exceptional event after auxiliary projection has uniform density <=2^(-L-2m-4), union over descriptions lengths 0..M gives <=(M+1)/(16M^2)<1/(M+1), so good tables remain inside the exactly balanced slice. Use only the actual weighted-path APD statement, or pad all predictor paths to uniform distinct-probe count before using unweighted accuracy. Bare max depth alone does not identify actual path-weighted accuracy.

## Structural escape / attempted nonrelativizing bridge
Given source circuit for g(u), a circuit for f(z,u)=g(u) XOR z is exactly balanced by Boolean source semantics; a syntactic check of the complement-pair representation need not query the expanded table. Restrict z=0 to recover g, so this escape is compatible with large circuit hardness of g. It proves balance only, not full hard-table eligibility. Requiring the same complement identity recursively down to dimension zero produces parity or its complement, hence cannot yield the hard family at every dimension. This is an ordinary Boolean structural shortcut, not a nonrelativizing separation. G must discover an independently justified succinct representation of the entire eligibility/decision obligation, not simply bypass explicit table access under an unstated promise.

## MARKED CONTRADICTION ARGUMENT
Assume ordinary P=NP and fix one uniform deterministic explicit SAT solver with arbitrary finite exponent p>=1 before h,k. A fixed absolute c bounds the explicit-table prefix-extension verifier input and witness lengths and terminal work by M^c, independently of h; choose c with slack for ordinary polynomial encoding. Two paid Cook-Levin/SAT collapses give a polynomial bound in M with exponent depending on p and c; conservative quadratic tableau accounting yields soft-O(M^(4 c p^2)) per query, M such queries for greedy selection, and N^(h(1+4 c p^2)+o(1)) time for fixed h. No same exponent for all h; no independent low-space cap. With a hypothetical genuinely succinct common additive contraction b(2h)<=b(h)+A(p), choosing fixed h>A(p) contradicts b(h)=h. However the exact arbitrary-prefix point-access route is already excluded by Theorem 1 at ell>=3M/4. Need a source-dependent evaluator or promised representation avoiding this generic interface, plus all charged acquisition. P=NP supplies neither a succinct prefix nor a proof that the generic eligibility check can be replaced. END MARKED ARGUMENT.

CLOCK: original N; distinguish expanded M, actual query lengths Q_i, every distinct/repeated bit probe, bit address costs, source/decoder construction, all failed routes, discovery, auxiliary data, communications and final decoding. For one deterministic bit-machine implementation let A include all non-SAT work; under the marked assumption time <=O(N+A+sum_i(1+Q_i^p)) if ordinary query construction and accesses are included; virtual calls charge actual bit generation cost too. Peak S<=O(N+T) if inclusive, CM<=O((T+1)(S+1)), ordinary fixed deterministic branch simulation gates O((N+T+1)^3) conservatively; no gate bound claimed for full alternating search. Theorem 1 gives T>=Omega(M) on explicit long yes prefixes, not a lower bound on CM or peak space independently. Exact pure balance has a sequential linear-probe counter escape (logarithmic counter bits, bit costs charged). No forced enumeration of arbitrary SAT.

Primary DvM PDF pp7-9 visually checked: Eq(3)-(4), Lemma5, Thm7 bit-local transfer imply strict tau_k+(k-1)sigma_k<k forbidden for same-run uniform all-input deterministic random-access QSAT_k. FLMV excludes c<golden ratio with sufficiently small space, not arbitrary p. Cai-Watanabe explicit Sigma2 fixed-h lower bound >N^h with O(N^(h^2+h)) alternating evaluator; consistent with hardness-dependent upper exponents. Natural-proofs: explicit table property is large (balanced slice density >=1/(M+1), minus exponentially small circuit set) and useful at given gate budget, no unconditional P recognition established. Point-query theorem works with fixed external oracle independent of prefix and fails for uncharged input-dependent aggregate queries (weight oracle); no algebrization bypass. No ETH/SETH/FP=#P, no cryptographic premise. Actual unrestricted forbidden-region entry NONE.

Sources: https://doi.org/10.4230/DagSemProc.06111.20 ; https://doi.org/10.1145/1101821.1101822 ; https://doi.org/10.1137/S0097539703422716 ; https://doi.org/10.1145/1490270.1490272 .

## Executed finite checks
132 nonempty balanced properties (all subsets for M=2,4; full slice plus 32 seeded random subfamilies at M=6,8); 18,821 accepting subcubes; 38 sharp pure-balance prefix cases; 13,634 single-bit flips; zero discrepancies. Reproduction:
```python
from itertools import product
from random import Random

rng = Random(328)
checks = sharp = flips = properties = 0
for M in (2,4,6,8):
    balanced = [x for x in product((0,1), repeat=M) if sum(x)==M//2]
    if M<=4:
        families = [[x for j,x in enumerate(balanced) if mask>>j&1]
                    for mask in range(1,1<<len(balanced))]
    else:
        families = [balanced] + [rng.sample(balanced,rng.randint(1,len(balanced))) for _ in range(32)]
    for P in families:
        properties += 1
        Pset=set(P)
        for x in P:
            for j in range(M):
                assert x[:j]+(1-x[j],)+x[j+1:] not in Pset
                flips += 1
        for ell in range(M+1):
            prefixes = {x[:ell] for x in P}
            counts={}
            for x in prefixes:
                for mask in range(1<<ell):
                    key=(mask,tuple(x[j] for j in range(ell) if mask>>j&1))
                    counts[key]=counts.get(key,0)+1
            lower=max(0,2*ell-M)
            for (mask,values),number in counts.items():
                q=mask.bit_count()
                if number == 1<<(ell-q):
                    assert q>=lower
                    checks += 1
            if len(P)==len(balanced):
                assert min(mask.bit_count() for (mask,values),number in counts.items()
                           if number==1<<(ell-mask.bit_count())) == lower
                sharp += 1
print(dict(properties=properties, accepting_subcubes=checks, sharp_prefix_cases=sharp, single_bit_flips=flips, discrepancies=0))
```
Checker SHA256 5343647f10d83ec8576e210191307701803c28e8e3d0ed1e86bd7ff4d7087f3f (Python file with trailing newline).
First OPEN: extract from actual fixed ordinary SAT source a succinct decision/eligibility representation with charged common additive exponent that avoids the explicit-prefix verification bottleneck; or a separate all-input QSAT compiler with simultaneous caps. Delta_k tracks actual prefix access; Sigma_k proposes succinct encodings; Theta_k compiles semantic checks; Pi_k verifies promise and causal scope; G seeks source-dependent escape, CLOCK charges all. Receiver FLMV Resource Compiler and Kannan Exponent Squeeze: independently reconstruct. Registry ID RLB-BPC-BALANCED-PREFIX, update pending until confirmed. No public release.

## Scope addendum: KPP comparison and a constructive coverage escape
The prior KPP result (RLB-KPP-PREFIX-PROBE) concerns promised robust GOOD vs SMALL point-query classification and gives N^(h-o(1)) probe bounds with polylog losses. BPC instead concerns exact arbitrary-prefix extendability for a balance-constrained property, yielding the sharp full-length M and late-prefix 2ell-M floors, including fixed-witness/alternating scope. Different input promises; no upgrade of KPP's promise problem is claimed.

The simple balanced exact-hard family in Theorem 3 is NOT hard for positive-density abstaining prediction. For large m, force first M/4 entries zero, next M/4 entries one, and balance the remaining M/2 entries. This yields binom(M/2,M/4)>=2^(M/2)/(M/2+1)>2^(M/4) tables, more than the number of <=g-gate circuits. Therefore some eligible table starts with M/4 zeros; the lex-first eligible table necessarily does too. A uniform predictor checking the first two active input bits and returning zero only for 00 certifies exactly one quarter of active inputs with constant gates (charged input indexing). This is an unconditional constructive escape from any proposed constant-density hardness claim for Theorem 3's simple family. It is not a full evaluator or a counterexample to the APD extension with tightened descriptor thresholds. Preserve robust/partial-coverage hardness separately from exact hardness.

Verified registry entry: https://github.com/j15marti/pnp/blob/601abffc07856732b98ee7bc6aab7e2025da7afe/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md (RLB-BPC-BALANCED-PREFIX).
