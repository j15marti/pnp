# CQE-1: symbolic quadratic block projection and the hereditary compiler obstruction

2026-11-30 Pacific. **PROVED WITH SCOPE / COMPUTATIONAL / FALSIFIED REPRESENTATION CLOSURE. P versus NP OPEN.** Independent compiler red-team.

## Intake and independent review

Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md including the new FOCE entry, the originating charged recursive compiler manuscript (publication commit 850044273d5be707aa8c4bc48fa956cd05dfb398), CTCC-1/2/3 report at research/agents/causal-tetrahedral-compiler/2026-11-30_1811_causal_helly/report.md, and FOCE-1 through FOCE-5 at pinned commit a541f3d2924bda8376832d35ddb30fe8647193be. Independently inspected peer QCR-01 at 40fc151d55dce930daff524faf4a48d180fef4cd, ERT01 at c66b5896d394045cd0b84ad83f96790dff760a46 and WPD-1/2, CMC-1 at 627ca9fa29b80d8221dce6c3cd7667aaa674edc1. The separate cooperative-kernel-closure role directory was not found at intake; the most recent accessible native cooperative results above were inspected instead. No external Drive, Claude branch or common native/BAL-NEAR root replay this run. No native quantified adapter assumed.

CTCC-1's private-existential gluing is sound: restricted local strategies use earlier local universal moves; the converse fixes external universal histories. CTCC-2's pair test is sound only pointwise under the Boolean-box promise, with shared universal labels unchanged; ordinary affine consistency is not pairwise Helly. Its polynomial child construction is a one-step exact oracle reduction, not hereditary. CTCC-3's image test requires independent history supports and fixed normals. FOCE terminal A correctly budgets all positive first-block witnesses and uses a single universal answer challenge; terminal B eliminates the witness bank by spending one more alternation. Both require explicitly stored query strings, uniformly clocked replay on erroneous transcripts, full configuration serialization, and both start polarities via complementation. No contradiction is derived from P=NP alone. The scoped FOCE CM extension still requires the stated serialization and replay contract; no independent implementation or physical resource measurement here. The weighted clock may not be silently replaced by the unweighted CM of the controller.

QCR-01's pair-elimination identity and finite Fourier sum are exact, including singular forms. WPD-2's regular augmented matroid argument is sound for nonnegative costs: an inclusion-minimal zero-sum subset containing the target is a circuit, and an integral TU LP solution reduces to a feasible binary support of no greater cost. ERT01's independent nonpacking observations yield ordinary 2-CNF after parity closure. Its bounded-radius packing obstruction is a method diagnostic with the fixed-rainbow escape, not a universal obstruction. These are analytic audits of the stated lemmas, not independent replay of all native benchmarks.

Primary deterministic hierarchy foundation: Diehl--van Melkebeek, 2006 Dagstuhl version, pp. 7--9, equations (3)--(4), Lemma 5 and Theorem 7 visually checked in this run:
https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf .
The strict exclusion tau+(k-1)sigma<k follows for full locally complete QSAT_k in the matched random-access model. Their local construction is quasilinear, uses polylogarithmic per-bit time and logarithmic workspace, and is regenerated on demand rather than stored. An arbitrary polynomial native reduction does not inherit these exponents. No new unrestricted lower bound or published exponent is claimed.

## CQE-1A: uniform symbolic elimination of a terminal quadratic block

Let v in F2^h be ALL preceding variables (any legal quantifier history), u in F2^m the final block, and the matrix be a conjunction q_i(v,u)=0 of Boolean multilinear polynomials of degree at most two. Use the original explicitly indexed input length N, including the prefix, all variable labels and coefficient records. Row-reduce the full polynomial coefficient vectors, including constant and affine terms, obtaining a basis q_1,...,q_d. This preserves the common zero set on every history; d is the acquired full coefficient rank, NOT merely the polar rank without affine saturation.

**Theorem.** There is a uniform exact symbolic circuit for
  C(v) = |{u : q_i(v,u)=0 for all i}|
of construction time and explicit circuit length 2^d poly(N), without enumerating histories. For every fixed history, the count is exact. A final existential block is replaced by the predicate C(v)>0; a final universal block by C(v)=2^m. Quantifier order of the prefix is unchanged. When d=O(log N), this single-block elimination is polynomially acquired. No low-RAM or hereditary claim.

**Proof.** Expand the zero indicators:
  C(v)=2^(-d) sum_{lambda in F2^d} sum_u (-1)^(sum_i lambda_i q_i(v,u)).
For a fixed lambda, write f(v,u)=sum_i lambda_i q_i(v,u). Choose any internal u-pair with coefficient one; coefficients of u_i u_j are constants, independent of history. Write
  f = xy + x L + y M + R,
where L and M are affine in v and the other u variables. Sum over x,y to get 2(-1)^(R+LM). The product is Boolean multilinearized, still degree at most two. Iteratively remove t pairs. Every pivot is chosen symbolically, independently of v. In the remaining polynomial there are no internal quadratic u terms, so write
  f_remaining = R_lambda(v) + sum_{j=1}^{m-2t} u_j L_{lambda,j}(v)
with quadratic R_lambda and affine L_{lambda,j}. Its sum is zero if any L is one and otherwise equals 2^(m-2t)(-1)^R. Including eliminated pairs,
  W_lambda(v) = 2^(m-t) (-1)^R_lambda(v) [all L_{lambda,j}(v)=0].
Thus C(v) is a signed sum of 2^d explicitly acquired, affine-guarded quadratic phases. The amplitude exponents and pivots are fixed by the input, not by the history. A Boolean circuit evaluates each guard and phase, adds signed integer terms, divides exactly by 2^d (or compares the undivided integer directly), and outputs the count or decision predicate. All partial signed accumulators need at most m+d+O(1) bits. This is a single uniform circuit, not a different circuit chosen for each history. No evaluation on all 2^h histories is used in acquisition. QED.

Conservative accounting: n=h+m<=N for explicit prefix records. Dense GF2 polynomial row storage O(N^3) bits, acquisition polynomial (e.g. soft-O(N^5) bit work via ordinary coefficient elimination), each phase transformation at most n pair steps each updating O(n^2) coefficients. All 2^d phases are charged; circuit output length and construction time at most soft-O(2^d N^5) including indexed gate labels. The compiler may stream phase records with polynomial scratch, but materialized circuit/phase output is additional retained storage. A conservative simultaneous peak cap for explicit compilation and evaluation is soft-O(2^d N^5), and CM at most the time-space product. Neither dense acquisition nor materialization gives sublinear workspace. A virtual output requires separately charged access and cannot assume free random access to eliminated coefficients.

**Causal response synthesis.** On histories with C(v)>0 a legal winning final existential response can be represented by a circuit DAG: choose the first terminal bit zero iff the count with that bit pinned to zero is positive, otherwise one; repeat using the selected earlier response bits as inputs to the next suffix-count circuit. Each pin restriction cannot increase the number of basis equations; for the j-th step treat earlier chosen bits as additional history variables. Construct at most m count circuits, then wire outputs in causal order. Total acquisition and circuit length at most 2^d poly(N). This does not recursively synthesize earlier winning strategies. A losing final universal response is obtained dually by choosing a bit branch that is not universally satisfying. Full strategy tables are not materialized.

This improves on fixed-history QCR evaluation by producing a single symbolic history predicate and a causal terminal response, regardless of the cross-block bilinear rank. It is compatible with exact native SAT QCR kernels if the prerequisite polynomial matrix has been acquired, but no native-to-full-QSAT preservation is inferred. Related peer work on bounded guarded quadratic-phase atoms at a5a916f510ca4aef862c074ab64a653b5fe4e403 uses larger Boolean closure and is a complementary escape; this report is the rank-sensitive single-block compiler and its explicit nonheredity certificate.

## CQE-1B: rank-one hereditary representation closure is false

For each m>=3 consider the one-equation sparse indexed matrix
  q(v,u)=1+sum_{i=1}^m v_i u_i = 0.
Its original encoded bit length is Theta(m log(m+1)) under explicit fixed-width indexed prefix/monomial records. The full equation rank is exactly d=1; there are no affine equations to eliminate. At v=0 the count is zero; at every nonzero history the count is 2^(m-1). Hence
  exists u q(v,u)=0  iff  OR_m(v)=1.
The paired constant-zero equation has a feasible terminal response on every v, so forall v exists u with the two constants gives a false/true pair of the same shape. These are abstract quadratic QBF controls, not authenticated native cubic or balanced CNF instances.

**Degree obstruction.** The only nonzero Boolean polynomial function supported on the singleton {0^m} is delta_0(v)=product_i(1+v_i), whose unique multilinear representation has degree m. Therefore no conjunction of polynomials of degree <m over the original v can define the set v!=0: every defining polynomial must vanish on every nonzero v; each is identically zero or delta_0, and the latter is too high-degree. This applies to arbitrary numbers of equations, regardless of their discovery algorithm.

**Universal auxiliary obstruction.** Even if arbitrary fresh universal bits w are allowed, a formula forall w AND_j r_j(v,w)=0 with degree(r_j)<m cannot represent OR_m(v) pointwise. For every fixed w, all the r_j(v,w) must vanish on every nonzero v; by the degree argument all vanish identically, making v=0 accepted too. Thus merely introducing universal auxiliaries to merge with a preceding universal block does not repair quadratic conjunction closure. Existential auxiliary gates, a general Boolean circuit, a disjunction, or a complemented matrix are legitimate escapes; their polarity, encoded length and resource costs must be accounted for. In particular the ordinary universal Tseitin trick uses an implication/disjunction, not conjunction of low-degree equalities. This obstruction is only about this exact representation class, not a lower bound for QBF algorithms.

**Explicit-size obstruction.** Every bounded-fanin-2 Boolean circuit computing the exact history predicate OR_m has at least m-1 internal gates. All m distinct input vertices occur in the output cone, which is weakly connected; if it has g internal gates, it has at least m+g-1 edges and at most 2g incoming edges. Hence g>=m-1. Even ignoring labels, the explicitly retained ordinary circuit representation has Omega(m)=Omega(N/log N) bit length. For every fixed beta<1 this is not O(N^beta). This excludes power-size shrinkage of the *single explicit exact history residual* in this family, not arbitrary closed-QSAT decision kernels, virtual generators, compositional circuits or small children with a shared decoder. It is not a superpolynomial runtime lower bound. The actual OR has a linear circuit, a streaming scan and a trivial closed-game solution. For this family CQE-1A obtains the simple count 2^(m-1)(1-[v=0]) symbolically, so no forced enumeration of histories is justified.

This gives a specific failed implication: low terminal quadratic rank does NOT imply hereditary quadratic-conjunction representation, nor an N^beta explicit history representation. It refutes those automatic progress rules already at rank one. It does not refute every possible semantic compiler.

## Audit of the common resource recurrence

For explicitly materialized same-domain children length <=N^beta, at most N^q calls, controller nonrecursive time N^a, workspace N^b and CM N^c, with retained parent+child space N^h, h=max(b,beta), the serial upper envelope
  tau'=max(a,q+beta*tau),
  sigma'=max(h,beta*sigma),
  mu'=max(c,q+beta*mu,q+beta*tau+h)
is correct under the stated accounting contract. It is not correct if the controller silently retains all children or memo tables beyond h; simultaneous branches require summed work and workspace. The third term in mu' must remain even if a child itself uses small average memory. The fixed point of these maximum maps is (max(a,q/(1-beta)),h,max(c,q/(1-beta),q+beta*tau_*+h)); the maximum-norm Lipschitz factor is beta. A finite strict crossing of a known exclusion is valid with slack. Neither C(v)>0 circuits nor the CTCC pair compiler prove this recurrence's all-input premises. In particular replacing the terminal with a general Boolean circuit may enlarge the matrix and restores the very acquisition/representation problem that the recurrence would need to remove.

If a genuinely uniform exact same-language short-child reduction with these caps is supplied unconditionally for ALL lengths above a fixed threshold, it can recurse to constant-size exact terminals without P=NP. With fixed beta<1, recursion depth is O(log log N), the weighted work exponent at level j is at most q(1-beta^j)/(1-beta)+a beta^j, and a serial stack's retained sizes sum to O(N^h polylog N) for h>0. For bounds with o(1) slack use beta+epsilon<1 and q+epsilon,a+epsilon,b+epsilon, then choose sufficiently small fixed epsilon before applying a strict hierarchy exclusion. The lower bound thus rules out the claimed favorable hereditary compiler itself, independent of how slow a starting SAT solver might be. This is a scope check of the existing proof spine, not a new P=NP implication.

## Executed differential checks

The exact JavaScript checker is pinned at ddb8deb76479ea8d77e5ec43852c1ecfc815ff2e, check.js in this directory. Executed its same function body in a V8 isolate, deterministic seed 20261130. For small abstract GF2 systems (history and terminal blocks 1..5 bits each, 1..4 equations), compiled symbolic phases before evaluating ANY history in the reference comparison, then compared counts against exhaustive u enumeration for every history. The code uses small bitmasks and exact integer values within safe finite bounds; the mathematical proof uses unbounded indexed coefficient vectors and exact integer arithmetic.

- 1,000 random systems, 7,526 compiled signed phase terms.
- 12,622 pointwise history count comparisons; 149,020 reference terminal words.
- 8,767 existential-winning, 3,855 losing histories; 488 histories where every terminal word satisfies the system.
- Rank-one OR obstruction m=3..7, 248 history checks.
- All 128 degree-at-most-two Boolean polynomials on three bits checked for a separator of the zero word from the seven other words.
- Zero discrepancies.

Reproduce: node check.js. This is a finite abstract symbolic compiler audit, not a native benchmark or physical CPU/RAM/CM/probe trace. No benchmark source hash from an unrelated native chart is asserted. Exact abstract generator, seed and code are pinned; no native instance IDs or guard certificates apply.

## Registry and next step

Registry proposal RLB-135 (CQE-1B), distinct explicit bounded-degree and explicit single-residual circuit-size obstruction, cross-reference RLB-017-H8 and causal quotient evidence. Its paired linear OR escape and CQE-1A prevent misclassification as unrestricted computation lower bound. RLB-004 published scope reaffirmed; RLB-004-FOCE analytic replay-terminal audit supports its explicit-query scope, no claimed virtual-query or same-level oracle extension. Registry update/readback handled separately using latest blob SHA; pending if write fails.

Receiver causal tetrahedral compiler: try preserving affine-guarded quadratic phases across the preceding opposite-polarity block WITHOUT turning all phase atoms into an exponentially larger explicit conjunction, and charge every resulting output gate and bit-access cost. Receiver resource squeeze: analyze a decoder-aware short-query model; an OR history circuit of near-linear size is not a sublinear materialized child. Receiver cooperative kernel closure: use the symbolic count circuit as an exact interface only when its acquired rank and aggregate cost are bounded; native unquantified terminals remain separate. First OPEN arrow: an all-input causal hereditary compiler with quantitative resource bounds derived solely from P=NP, or a constructive native universal polynomial closure. No ETH/SETH, public proof release, task changes or P-vs-NP resolution.
