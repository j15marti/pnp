# Storage, random access, head movement, and cumulative memory

Research date: November 29, 2026, Pacific. Track: joint resource lower bounds, following the user's request to explore a route toward P != NP.

## 1. Outcomes and proof status

Adding storage and random access produces useful, checkable lower bounds. It also identifies which parts of the earlier head-movement argument depend on sequential access. This run establishes three principal results within their stated models:

| Result | Bound | Status and scope |
|---|---|---|
| Actual storage at input crossings | Auxiliary cumulative memory is Omega(N^2/log N) on the HEADMOVE-1 family | PROVED WITH SCOPE: one sequential read-only input head, fixed sequential work tapes, visited-cell space |
| Retention versus random rereading | E[R] >= (k/w)(1-s/n)_+ | PROVED WITH SCOPE: arbitrary retained encoding, exact recovery of a later independent random k-subset of n uniform source bits |
| SAT with random access | SAT is not in DTISP(N^(1.24+o(1)), N^(0.62+o(1))) | Derived specialization of published Buss-Williams lemmas; exact rational certificate independently checked |
| Consequence for auxiliary CM | No correct all-input guarantee C_aux = O(N^(1.24-delta)), for any fixed delta > 0 | PROVED WITH MODEL ASSUMPTIONS: bounded storage growth, full accounting, and a polylogarithmic-overhead simulation into the source RAM model |

The last result improves our earlier model-qualified exponent 1.1653730430624147. It is not claimed as a new literature frontier. None of these fixed polynomial exponents excludes every polynomial-time SAT algorithm.

All asymptotic SAT statements use the original encoded input bit length N. The sequential theorem, random-access theorem, and online retrieval theorem have different hypotheses; they cannot be combined by silently identifying their computational models.

## 2. A precise unit-cost ledger

The proposed convention of one unit for movement, read, and write is sound once the size of an operation is fixed. For a finite-alphabet machine, use

\[
T_{\rm elem}=M_{\rm input}+M_{\rm work}+R_{\rm input}
 +R_{\rm store}+W_{\rm store}+A_{\rm logic/control}.
\]

Each one-cell head movement, bit or fixed-alphabet-symbol read, write, and fixed finite Boolean/control action costs one unit. A conventional transition performs only a fixed number of these actions. Splitting transitions therefore changes time and cumulative memory only by machine-dependent constants. A transition that both moves and writes pays for both in this ledger.

These units are computational charges, not joules. Separately proved lower bounds cannot simply be added when they charge the same event. Conversely, a large operation such as copying an arbitrary string or multiplying arbitrary-length integers is not one elementary unit.

For a word RAM, specify a word length w = O(log(N+T)). A word access can cost one RAM operation, but its result contains only w bits. Internal operations must be implementable in polynomial time in w. In the polynomial-time regimes being excluded, this gives polylogarithmic overhead relative to bit operations. The fixed exponents below tolerate that overhead. They do not tolerate an arbitrary polynomial slowdown.

A random-access relocation may cost one operation after its address has been obtained. An operation accessing position j does not automatically cost j. Addresses, index registers, arithmetic, branches, reads, and writes remain charged. The distinction between sequential movement and random relocation is part of the model definition.

### Storage includes every reusable representation

Let B_t denote ordinary working bits, D_t retained generated data such as a cache or derived formula, and A_t information-bearing addresses, registers, layout and allocation metadata. Use

\[
S_t=B_t+D_t+A_t,\qquad
\mathcal C_{\rm aux}=\sum_{t=1}^{T}\max\{1,S_t\}.
\]

Calling generated data read-only, external, a certificate, or a new input does not make it uncharged. A readable output also belongs to the retained state. This is an operational storage measure, not minimum description length or Shannon entropy.

Every theorem below states its particular storage convention. The sequential crossing theorem counts all visited work cells, including blank or subsequently erased cells. The RAM corollary counts fully represented occupied auxiliary storage under the bounded-growth assumption. It is invalid to use sparse payload size in one step of a proof and free, arbitrarily large input-dependent addresses in another.

If the original N-bit input is physically retained throughout, charging its residence adds the separate baseline

\[
\mathcal C_{\rm total}=NT+\mathcal C_{\rm aux}.
\]

That additional term represents holding the input, not an additional inference lower bound.

### Preprocessing belongs to the same execution

If preprocessing costs P and the later decision costs Q, total time is P+Q. If preprocessing leaves a representation of size R, the later peak storage includes R plus query workspace. In particular, unlimited free preprocessing could solve one SAT instance and retain its answer in one bit. A one-probe later answer would then conceal the original solving cost.

## 3. A stronger head-movement theorem

Fix a deterministic halting machine with one two-way sequential read-only input head, a fixed finite number of sequential work tapes, fixed alphabets, and finite control. There is no free input oracle, external clock, advice, or readable uncharged store. Let s_t count the visited work cells by the end of transition t, and let S be their maximum.

Consider an abstract family

\[
x_{u,v}=L_uMR_v,\qquad |U|=2^m,
\]

where M is a common middle block. Every diagonal x_(u,u) is accepted, while for u != v at least one of the two crossed inputs x_(u,v), x_(v,u) is rejected. Choose G cell boundaries inside the common middle, all initially to the right of the input head.

At a boundary c, define the storage-weighted crossing count

\[
W_c(x)=\sum_{t:\,\text{input head crosses }c}(s_t(x)+1).
\]

The complete work configuration at a crossing has a prefix-free description of length at most K_A(s_t+1). It records the finite control, crossing direction, work-tape intervals and contents, and work-head positions. Logarithmic position and endpoint descriptions are absorbed by the linear visited-cell charge. The selected cut fixes the input-head position.

The complete crossing transcript, including the final halting side, must identify u on diagonal inputs. Otherwise left excursions from one accepted run and right excursions from another could be spliced into accepting executions of both crossed inputs. That contradicts the rejecting-cross hypothesis. This argument does not require equal crossing times because the model provides no external clock.

Encode a transcript by a prefix marker and complete configuration for each crossing, followed by a terminator and final-side bit. Its length is at most

\[
2+\kappa_A W_c(x).
\]

A prefix-free encoding identifying one of 2^m equiprobable diagonals has average length at least m. Under the same uniform diagonal distribution for every cut,

\[
\mathbb E\sum_c W_c(x)\ge \frac{G(m-2)}{\kappa_A}.
\]

Each one-cell movement crosses at most one selected cut. Thus, pointwise,

\[
\sum_cW_c(x)\le H(x)(S(x)+1),\qquad
\sum_cW_c(x)\le2\mathcal C_{\rm aux}(x).
\]

Selecting one diagonal attaining the average proves, on the same execution,

\[
\mathcal C_{\rm aux}=\Omega(Gm),\quad
H(S+1)=\Omega(Gm),\quad T(S+1)=\Omega(Gm).
\]

Some cut has at least the average weighted burden. A cut is crossed at most R+1 times when R is the number of input-head direction reversals, giving

\[
(R+1)(S+1)=\Omega(m).
\]

This avoids multiplying time, memory, and movement maxima that occur on different inputs. The full proof is in `weighted_crossing_theorem.md`.

### Original HEADMOVE-1 encoding

The historical construction uses m disjoint signed 2P2N strict 3SAT gadgets, each with 15 variables and 20 clauses, and has

\[
\operatorname{SAT}(F_m(a,b))\iff \forall i\;\neg(a_i\land b_i).
\]

The diagonal pairs are (a, NOT a). If a != v, at least one of (a, NOT v) and (v, NOT a) contains an intersecting coordinate. This supplies the required accepted diagonals and rejected crosses.

For the fixed serializer,

\[
w=\lceil\log_2(20m+1)\rceil,\quad
N=32+3w+60m(w+1),\quad
G=48m(w+1)-1.
\]

Therefore N = Theta(m log m), G = Theta(N), and the new consequence is

\[
\boxed{\mathcal C_{\rm aux}=\Omega(N^2/\log N).}
\]

The movement/time products are Omega(N^2/log N), and the reversal-space product is Omega(N/log N), on the same accepted input. This family is easy when appropriate access is available. The theorem measures transport and retention in the stated sequential model, rather than unrestricted SAT difficulty. [1]

## 4. Why random access changes the crossing calculation

One RAM relocation can pass over G conceptual tape boundaries in one operation. Summing all those crossings would charge the same real operation as many as G times. The sequential proof's sum is consequently not a lower bound on RAM time or RAM cumulative memory.

Sequentializing jumps remains a valid simulation. If their total traveled distance is D, the simulation gives a statement of the form

\[
(T+D)\bigl(S+\log(N+T+D)+1\bigr)
 =\Omega(N^2/\log N).
\]

The logarithmic term pays for locating and counting positions. If every jump has radius at most rho, then D <= rho T. This gives a bounded-radius tradeoff. Full random access may have rho = Theta(N), so that transfer loses the useful quadratic conclusion. If only K input jumps are allowed, D <= NK is another valid simulation estimate. These are not lower bounds charging arbitrary-distance movement intrinsically to a RAM.

### Checked access itineraries

The following are actual input-head travel counts on the canonical layout, with all Alice data bits 1 and Bob data bits 0. The indicated strategies read all 2m data signs. These are measured access components, not complete solver running times.

| m | Original N bits | One-cell moves, buffer 1 | One-cell moves, buffer m | Random relocations | Data reads |
|---:|---:|---:|---:|---:|---:|
| 4 | 1,973 | 12,117 | 1,941 | 8 | 8 |
| 16 | 9,659 | 267,619 | 9,619 | 32 | 32 |
| 64 | 46,145 | 5,265,521 | 46,097 | 128 | 128 |
| 256 | 215,111 | 98,889,855 | 215,055 | 512 | 512 |

Address formation, work-memory accesses, finite control, and input validation add costs. The experiment also ran and checked complete canonical validation; it was not assumed free. With two sequential input heads the m=256 travel count was 236,546, another explicit model-dependent escape.

### Exact move/read/write counts for the previous simulator

For the historical four-sweep simulator, let L be its physical product-alphabet tape length including sentinel, and T_k the number of virtual transitions. L is not the encoded SAT input length N. Its checked counts are

\[
T_1=4LT_k+1,\quad
M=4(L-1)T_k,\quad
R=4LT_k,\quad
W=4LT_k+1.
\]

Charging each finite-control update separately adds T_1. The total is

\[
\boxed{T_{\rm elem}=(16L-4)T_k+2.}
\]

For L=23 and T_k=29, this is 2,552 movements, 2,668 reads, 2,669 writes, and 2,669 control updates, totaling 10,558 units. The fourth return sweep is included. This is a specified simulation of a restricted equality computation, not an optimal general SAT solver.

### Addresses do not require a new logarithmic charge on every access

For consecutive w-bit addresses 0 through M-1, M=2^w,

\[
\sum_{i=0}^{M-2}d_H(i,i+1)=2M-w-2.
\]

The average number of changed bits is below two. An explicit little-endian carry routine that returns its register head to the low bit has read and write totals 2M-w-2 each and movement total 2(M-w-1). Its named primitive total is 6M-4w-6. This was checked for w=1 through 12. Hence a universal additional Omega(log N) address-write charge per access would be false. A model that serializes a whole address onto a bus each time is a different, explicitly chargeable communication model.

## 5. A sharp storage versus random-rereading theorem

Let X be uniform in {0,1}^n. An algorithm preprocesses X and retains an arbitrary, possibly nonlinear state M. Its fully charged encoding includes all information-bearing addresses and metadata. Let Z be independent algorithm coins and

\[
h=I(X;M\mid Z)\le s,
\]

where s bounds expected encoded retained-state length. Later, an independent uniformly random k-subset Q of source positions is revealed. The task is exact recovery of X_Q. Each additional raw-source probe returns at most w bits; let R count those probes.

Then

\[
\boxed{w\,\mathbb E R\ge k(1-h/n),\qquad
\mathbb E R\ge\frac{k}{w}(1-s/n)_+.}
\]

This result permits adaptive random addresses, arbitrary retained encodings, and variable stopping times. Once M, Q, Z are fixed, a probe address is a function of earlier replies. It does not itself disclose new source information. Terminating reply sequences are prefix-free, so their entropy is at most w E[R].

For the lower side, use the chain rule in the fixed coordinate order. Conditioning each selected coordinate on all earlier coordinates can only decrease entropy. Each coordinate occurs in the random subset with probability k/n. Therefore

\[
H(X_Q\mid M,Q,Z)\ge\frac{k}{n}H(X\mid M,Z)
 =k(1-h/n).
\]

Exact recovery requires the replies to supply at least that conditional entropy. Starting without input-dependent advice, preprocessing probes P also obey h <= w E[P]. Reads of already retained data, writes, output, and internal calculation are additional charged work.

### A cumulative version that permits reacquisition

At each fixed cut t before the future query is revealed, let R_t count all remaining raw-source probes through answering, including any later preprocessing. Applying the same argument to the current state gives

\[
\mathbb ES_t\ge n\left(1-\frac{w\mathbb ER_t}{k}\right)_+,
\]

and over a fixed pre-query interval I,

\[
\boxed{\mathbb E\mathcal C_I\ge
\sum_{t\in I}n\left(1-\frac{w\mathbb ER_t}{k}\right)_+.}
\]

If there are L cuts and E[R_t] <= r at all of them, the bound is Ln(1-wr/k)_+. Reacquiring the information just before use is allowed; its probes are counted in R_t. The source's own physical residence, if charged, is a separate baseline.

### Tightness and a useful negative result for caching

For bit probes, caching a fixed s coordinates attains E[R]=k(1-s/n). Its preprocessing uses s raw reads and s cache writes. Later it performs ks/n expected cache reads and k(1-s/n) source reads, exactly k online data reads in total. Thus if both types of read cost one unit, caching changes the source of reads but does not reduce their total in this example.

For n=12, k=3, and a delay L=17:

| Cached data bits | Expected later source reads | Expected cache reads | Delay data CM |
|---:|---:|---:|---:|
| 0 | 3 | 0 | 0 |
| 1 | 11/4 | 1/4 | 17 |
| 6 | 3/2 | 3/2 | 102 |
| 11 | 1/4 | 11/4 | 187 |
| 12 | 0 | 3 | 204 |

Three output writes are additional. These are data-state counts, with other administrative operations and storage charged separately. A one-bit parity cache still needs three raw probes for this query, whereas caching one fixed coordinate attains 11/4. Information quantity alone does not describe its usefulness for a particular query.

### The essential restriction for applying this to SAT

The future query must actually be unavailable before preprocessing. A query placed late in a static input is already available to a random-access solver. The solver can read it first. The online theorem therefore cannot be transferred directly to arbitrary static SAT by calling part of the input a future query.

For repeated independent queries, apply the theorem using the actual retained information h_j at each round. Previous probes can enlarge or improve the cache. Reusing the original h without accounting for learning is invalid. The complete proof and exact finite checks are in `PROBE_INFORMATION_NOTE.md`.

## 6. A stronger SAT bound that already allows random access

The revised Buss-Williams paper provides algebraic rules for proving SAT time-space exclusions. An exact specialization gives

\[
\boxed{\mathrm{SAT}\notin
\mathrm{DTISP}(N^{31/25+o(1)},N^{31/50+o(1)}).}
\]

Thus no single correct deterministic algorithm has both the specified all-input time and space guarantees in the source model. This is a worst-case exclusion, not a bound on every individual formula. The source's definition includes subpolynomial exponent allowances. [2]

Set c=31/25 and epsilon=31/50. The base achievable triple is A=(1,43/50,1). For an achievable U=(mu_1,nu_1,ell_1), put

\[
r(U)=\frac{c(c+\ell_1\epsilon)\nu_1}{c+\epsilon}.
\]

For another achievable V=(mu_2,nu_2,ell_2), the published composition gives

\[
\mu=\max\{r(U)\mu_2,\mu_1\},\quad
\frac1\nu=\frac1{(c+\epsilon)\mu_1}+\frac1{r(U)\nu_2},\quad
\ell=\ell_2+1.
\]

Form B=A composed with A, then C=B composed with B. The exact final triple is

\[
C=\left(\frac{2368593037}{2187109375},
\frac{305548501773}{643869828125},3\right).
\]

The source's contradiction lemma requires both of the following conditions, which hold strictly:

\[
r(C)=\frac{3157334518321}{3219349140625}<1,
\qquad
c\mu_C\epsilon=\frac{2276217908557}{2733886718750}<1.
\]

The checker validates all intermediate domain conditions, both composition formulas, and the final quantified-exponent balance with exact fractions. Root independently reconstructed the calculation in a second script. The source lemmas and hierarchy argument provide the mathematical implication; the arithmetic program is not a formal proof of those published theorems. Details are in `bw_certificate_note.md` and `bw_certificate.py`.

### Transfer to cumulative auxiliary memory

Assume initially polylogarithmic auxiliary storage and at most g(N)=polylog(N) newly occupied bits per charged step. This holds for a RAM creating only a fixed number of logarithmic-width records per operation, with addresses and allocator state included. Then

\[
T\le\mathcal C_{\rm aux},\qquad
S_{\max}\le S_0+O\left(\sqrt{g(N)\mathcal C_{\rm aux}}+g(N)\right).
\]

The second bound follows by summing the required growth ramp before the first maximum. A height h above initial storage, reached with increments at most g, costs Omega(h^2/g) bit-steps. Deleting the memory afterward does not remove that earlier cost.

A correct all-input bound C_aux=O(N^(1.24-delta)), for fixed delta>0, would imply time O(N^(1.24-delta)) and peak space N^(0.62-delta/2+o(1)). A polylogarithmic-overhead simulation into the source model then contradicts the certified pair. Consequently,

\[
\boxed{\forall\delta>0:\quad
\mathcal C_{\rm aux}(N)\ne O(N^{1.24-\delta})}
\]

for every correct decider satisfying these modeling assumptions. The quantifier means there is no such worst-case all-input asymptotic guarantee. It does not say that every length has a hard instance achieving a fixed constant multiple of N^1.24.

The source model's literal space can count the largest indexed tape position. Sparse occupied storage does not have the same growth property. A fully costed compact representation, or another explicit polylogarithmic simulation, must be supplied before transferring exponents. Fixed-width RAM instructions of unrestricted semantic power, free bulk initialization, or uncharged instance-dependent advice violate the assumptions. [3]

For a concrete sparse word RAM, the required time/peak-space simulation can use a balanced search tree of virtual address-value pairs, stored in a dense physical array. Each record holds its key, value, parent and child indices, and balancing data. On deletion, moving the last live record into the vacant slot and repairing its references keeps the array compact. All registers, allocator state, traversal stack, and arithmetic scratch count. Under a fixed polynomial time cap, lookup/update and a polynomial-in-word-width instruction take polylog(N) bit time. This yields target time O((N+T) polylog N), allowing an initial input scan, and peak space O((S_max+1) polylog N). The target must support random access to its work array. A huge array of zeros is either an implicit sparse default or must be allocated with charged work.

This simulation need not preserve instantaneous CM: the target's ever-visited address footprint can remain large after source memory is freed. The valid chain is source worst-case CM bound, then source peak-space bound by the growth ramp, then target time/peak-space bounds. It never substitutes target CM for source CM. For exponents at most 1, any input scan adds only N polylog N time; this remains within the strictly larger 1.24 forbidden time exponent while preserving the derived small-space ceiling.

### Other source checks

Williams proves that, for every fixed c < 2 cos(pi/7) = 1.8019377358..., SAT cannot be decided in time N^c and subpolynomial space in a model already allowing random access. The lower-bound interpretation is infinitely often. [4]

The corrected manuscript of his alternation-trading work expressly withdraws an older universal time-space-product exponent 1.801 claim. Its corrected product theorem uses the golden-ratio exponent with slack. We do not reuse the withdrawn statement. We also do not interpolate tabulated forbidden pairs or import the older Table I pair (1.24,0.666) without further reconciliation. The exact revised-paper certificate above avoids that dependency. [5]

## 7. What cell-probe bounds do and do not provide

Pătraşcu and Thorup give a genuine storage/access tradeoff for predecessor search. With n keys, key and word length w=ell=gamma log n for fixed gamma>1, and S=n log^(O(1)) n stored words, some query needs Omega(log log n) probes. Preprocessing and internal query computation are free in that model. The original explicit key-list encoding has length Theta(n log n); this is not a SAT reduction. [6]

Korten, Pitassi, and Impagliazzo's revised 2025 preprint gives stronger bounds for specified static response-table families F:[Q] x [M] -> {0,1}. Here Q counts possible queries, M counts datapoints, S counts cells, w is bits per cell, and t is probes. In the theorem's independence and parameter regimes, the form is

\[
S\ge\widetilde\Omega\left(
Q^{2/t}(\log M)^{1-2/t}2^{-O(w)}\right)
\]

for even positive t. With columns supporting k-wise independent data, the more precise main condition is k>tw+1 and t log Q <= k <= Q 2^(-O(tw)) t^(-t/2); the main bound is

\[
S\ge (Q/\log Q)^{2/t}(k/\log Q)^{1-2/t}
t^{-1}2^{-O(w)}.
\]

Suitable explicit constructions relate log M to k up to logarithmic factors. A separate nonadaptive bit-probe result gives, for each odd constant t>1, explicit families with M<=Q^(O(1)) requiring S>=Omega(Q^(2/t+epsilon_t)) for some epsilon_t>0. These are stated source theorems, not independently replayed full proofs. No native SAT input-length transfer is supplied. [7]

The useful lesson is to quantify storage, word width, preprocessing, adaptivity, and the actual query family. A bound for answering many possible queries from a static representation does not itself force a SAT decider to construct that representation.

With unrestricted free computation and workspace, any function of an explicit N-bit input can be computed after reading all ceil(N/w) input words. Therefore an input-probe-only argument cannot prove a superlinear unrestricted static SAT time bound. Counting internal computation or proving a storage restriction is necessary.

## 8. Static SAT calibration and the entropy ceiling

An actual explicit SAT input-access bound is easy to exhibit without introducing an oracle. For b in {0,1}^n, use

\[
F_b=(x)\land\bigwedge_{i=1}^{n} L_i,
\quad L_i=x\text{ if }b_i=1,\quad L_i=\neg x\text{ otherwise}.
\]

In a fixed-width sign-slot encoding, N=Theta(n), and satisfiability is AND(b). On the all-positive input, every sign must be read: changing an unread sign creates a contradiction while preserving all observations. Hence the worst-case bound is Omega(N) bit probes or Omega(n/w) word probes. A linear scan with constant data workspace attains the bit bound. Query pointers or counters have their own charged storage. Precomputing the one-bit answer transfers that cost into preprocessing.

This also illustrates why answer entropy is insufficient. Parity has one output bit, yet exact uncached bit-probe computation must read every source bit. Conversely, for fixed deterministic program A and fixed input length,

\[
H(C_t\mid A,N,t)\le N,\qquad
H(\text{entire halting trace}\mid A,N)\le N.
\]

The state and trace are functions of the input. These inequalities do not bound their physical length or the time needed to compute them. They show why counting 2^n assignments as 2^n independently acquired information bits is invalid. A succinct dependency can encode an enormous explicit expansion.

The unresolved ingredient is computational difficulty of generating, combining, or decoding useful information, after allowing alternative representations. Shannon entropy measures uncertainty, and does not supply that computational lower bound by itself.

## 9. Energy and a sufficient route to P != NP

An energy-weighted operational cost can be defined after the operation model is fixed, for example a specified energy price for each read, write, movement, and each stored bit per unit time. With constant prices this is a weighted combination of time and CM, so it helps account for a particular implementation. It does not automatically strengthen a computational lower bound's exponent.

Thermodynamic erasure bounds concern irreversible loss of information under their physical assumptions. They do not impose a universal fixed dissipation on every read or logical operation; reversible computation is a relevant alternative. Thus one cannot assign k_B theta ln 2 to each of exponentially many hypothetical search nodes and infer a lower bound for every SAT algorithm. The compulsory irreversible work would first have to be proved. [8]

For the bounded-growth auxiliary-storage model,

\[
T\le\mathcal C_{\rm aux}
\le O\bigl((S_0+1)T+g(N)T^2\bigr).
\]

Consequently, existence of a polynomial-time SAT decider and existence of a polynomial-CM SAT decider are equivalent in this model. A sufficient separation theorem would be

\[
\boxed{\text{For every correct deterministic SAT decider A and every fixed d,}
\quad \mathcal C_A(N)\notin O(N^d).}
\]

The hard input can depend on A and the polynomial degree. It is not necessary to find one formula family that defeats all algorithms with identical constants or to prove an exponential lower bound. A superpolynomial lower bound in one reasonable polynomially simulable machine model would suffice. Our present results exclude only particular polynomial resource regions.

### The specific next lemma

For an explicit static SAT family, prove that every correct machine must either retain a large fully accounted state for a long charged interval, or perform large total work to reacquire and combine the information it discards. The proof must allow the solver to choose access order, jump to future input fields, move computation, share subresults, use nonlinear compression, and produce only one decision bit.

The online random-query theorem proves a clean version with an unavailable independent future query. HEADMOVE-1 proves another version with compulsory sequential transport. Removing those restrictions is the open arrow. Repeating or nesting the existing gadgets alone does not remove it: independent gadgets can be scanned, indexed, or solved component by component, and repeated queries can improve a cache. Charging one source bit at multiple hypothetical stages needs a proved obligation to revisit it, not merely a prescribed evaluation schedule.

The strongest direction from this run is therefore the combination of exact random-access SAT time-space exclusions with operational cumulative storage, together with a new compulsory-work theorem that survives arbitrary paid access. Improving a fixed constant exponent remains useful progress, but an unbounded-exponent theorem is required for a separation.

## 10. Verification, native intake, and reproducibility

The checks below validate constructions, bookkeeping, and the rational certificate. Finite enumeration does not prove the asymptotic theorems; their analytic proofs and published dependencies are stated above.

| Check | Executed result |
|---|---|
| Historical gadget | 131,072 assignment trials; model counts 772, 272, 272, 0 for signs 00, 01, 10, 11 |
| Combined formulas | 1,364 formula cases, 1,302 mixed fooling pairs, 32,820 witness-clause checks |
| Four-sweep simulation | 340 executions, 9,320 independent state-equivalence checks; return sweep charged |
| Access itineraries | 11 rows; buffer, index and two-head controls recorded |
| Small arbitrary retained encodings | All 256 maps from three source bits to one retained bit, and all 65,536 maps to two retained bits |
| Tight query optima | Expected raw probes 2/3 and 1/3 respectively for a uniform single-coordinate query |
| Adaptive probe capacity | Seven policies on every six-bit input; reply prefix-freeness and no extra address/stopping entropy checked |
| Static INDEX escape | All 2,048 eight-bit data/query pairs; query-first reads one requested source bit |
| Parity calibration | All 729 six-bit partial assignments; all 665 incomplete restrictions allow both answers |
| Address counters | All increments through twelve-bit addresses |
| Buss-Williams specialization | Exact Fraction arithmetic, all conditions PASS; independent second reconstruction PASS |

Entropy arithmetic uses tolerance 1e-12; rational counts and certificate inequalities are exact. Cache counts include every subset through n=12. Value correctness is exhaustive over all data/query pairs through n=6, and over every data string with three representative subsets at n=8 and 12. The larger tests are not described as exhaustive over all pairs.

The two common native roots were freshly authenticated and necessary parity closure rerun:

| Instance | Original N | SHA-256 | Root status |
|---|---:|---|---|
| EB-JOINT-24 | 5,363,624 | e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 | EMPTY guard, ROOT residual; 643 equality components, rank 394, affine free dimension 249 |
| EB-RANDOM-3CNF-40 | 5,027,816 | 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb | EMPTY guard, ROOT residual; 593 equality components, rank 368, affine free dimension 225 |

Both necessary closures are consistent. This is neither a Boolean witness nor a new SAT/UNSAT decision. No lower bound is inferred from the free dimension. The native intake reuses the pinned prior audit and original-ID adapters in reference [9], with fresh raw results in `native_intake.json`.

Relevant external-review metadata was checked incrementally: Claude branch ccr-8d8a5ce7-xzayeh remained at b4c4b804806805654def0bdb42243631e451b265, November 28 at 5:30:01 p.m. Pacific; Gemini document 1kIUv_rRPoJz1WFvUKF9nmOYTlVetJx0GHlISnjdPweQ remained modified November 28 at 5:27:53.367 p.m. Pacific. Both were accessible and no new material was imported. The prior affine-character NP-completeness observation does not change these bounds. No external messages, schedule changes, or reviewer-owned edits were made.

### Reproduce the checks

Place the complete scripts in the same directory. Python 3.10 or later and the standard library suffice for the three new checkers:

```bash
python3 bw_certificate.py > bw_certificate_results.json
python3 head_storage_audit.py > head_storage_results.json
python3 probe_information_audit.py > probe_information_results.json
```

The head/storage checker imports the included unchanged `headmove172_source.py`. That source's immutable repository commit is cfcf8479a7b1804c0727798cfd7aaf704b32c3be, historical path `research/agents/lspv-2/2026-10-27_0212_HEADMOVE_EXACT22_JUMP172_audit.py`, Git blob 470ce51093ab04df6fb45d935105ef40477f9d59, SHA-256 73acc99ea2fb699490bcab4ffabc80dd68c694fc4ef5289c47b1c7436dc49e8b. The source is 25,210 bytes.

The complete executable and result files, three full proof notes, and checksum manifest accompany this report. Registry evidence, model assumptions, proof status, and remaining transfer arrows are recorded in `REGISTRY_EVIDENCE.md`.

### Committed registry receipt

Updated and read back exactly: **RLB-003, RLB-004, RLB-017, RLB-050, RLB-051, RLB-052**. The [committed registry entry](https://github.com/j15marti/pnp/blob/fdf2029bcf2c844be4e4145fa6a717bae5441321/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md) has commit `fdf2029bcf2c844be4e4145fa6a717bae5441321` and content blob `919d99a39586108c0b8a5732c125e0ebc89d544b`. Existing scopes and concurrent peer entries were preserved. RLB-003 is the cumulative crossing refinement; RLB-004 is the exact SAT time-space/CM improvement; RLB-017 is the storage/reacquisition theorem; RLB-050 and RLB-051 record the two published cell-probe sources; RLB-052 is the explicit static-SAT linear-access calibration.

The [complete code, proofs and raw-result payload](https://github.com/j15marti/pnp/tree/39102045c4039a19411b5a97b6859ccd7f1850e0/research/agents/joint-resource/2026-11-29_0950_storage_random_access) is pinned at `39102045c4039a19411b5a97b6859ccd7f1850e0`; all 13 payload files were read back and compared exactly. [Versioned registry evidence](https://github.com/j15marti/pnp/blob/e456378e3c3dd1ca91f66bf0360a8fb77f1bd170/research/agents/joint-resource/2026-11-29_0950_storage_random_access/REGISTRY_EVIDENCE.md) supplies full source and checker hashes, hypotheses, original-N relations and open arrows. The final report is subsequently versioned to include this receipt.

## References

1. Project HEADMOVE-1 construction and encoding. [Pinned HEADMOVE-1 note](https://github.com/j15marti/pnp/blob/cee55f827e74e7046e3540db857f0427343be82c/research/governance/2026-10-26_HEADMOVE1_REVERSAL_SPACE_BOUND.md). Retrieved blob 028e23f6834d6f1dfe5dcd3160d0921c29ce9e50. Historical [complete verifier](https://github.com/j15marti/pnp/blob/cfcf8479a7b1804c0727798cfd7aaf704b32c3be/research/agents/lspv-2/2026-10-27_0212_HEADMOVE_EXACT22_JUMP172_audit.py).
2. Buss SR, Williams R. Limits on Alternation-Trading Proofs for Time-Space Lower Bounds. Computational Complexity. 2015;24:533-600. [Revised full manuscript](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf). [DOI](https://doi.org/10.1007/s00037-015-0104-9). Definition 7.1, Lemmas 7.12, 7.13, 7.23. The new numeric specialization and CM corollary are derived here.
3. Fortnow L, Lipton RJ, van Melkebeek D, Viglas A. Time-Space Lower Bounds for Satisfiability. JACM. 2005. [Author manuscript](https://lance.fortnow.com/papers/files/tst.pdf). Section 2.1 for machine robustness and space conventions. [DOI](https://doi.org/10.1145/1101821.1101822).
4. Williams R. Time-Space Tradeoffs for Counting NP Solutions Modulo Integers. Computational Complexity. 2008. [Author manuscript](https://people.csail.mit.edu/rrw/mod-lbs-journal-final.pdf). Theorem 1.2 and Section 2.1.
5. Williams R. Alternation-Trading Proofs, Linear Programming, and Lower Bounds. ACM Transactions on Computation Theory. 2013. [Corrected author manuscript](https://people.csail.mit.edu/rrw/automated-lbs.pdf). Footnote 9 and Theorem 4.11. The older tabulated pair (1.24,0.666) is not used in this report.
6. Pătraşcu M, Thorup M. Time-Space Trade-Offs for Predecessor Search. STOC. 2006. [Primary manuscript](https://people.csail.mit.edu/mip/papers/pred/prelim/full.pdf).
7. Korten O, Pitassi T, Impagliazzo R. Stronger Cell Probe Lower Bounds via Local PRGs. ECCC TR25-030, revision 1, May 28, 2025. [Revision record](https://eccc.weizmann.ac.il/report/2025/030/). [Revised PDF](https://eccc.weizmann.ac.il/report/2025/030/revision/1/download/). Theorem 1, pp. 4-5; Definition 4, p. 14.
8. Bennett CH. Notes on Landauer's Principle, Reversible Computation and Maxwell's Demon. Studies in History and Philosophy of Modern Physics. 2003;34:501-510. [Version 2](https://arxiv.org/abs/physics/0210005v2).
9. Earlier joint-resource run, November 29, 2026. [Complete report](https://github.com/j15marti/pnp/blob/494919ea9fcd0ea580ea7892a7210f0a8190dbaf/research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/Joint_resource_lower_bounds_2026-11-29.md). [Native intake audit](https://github.com/j15marti/pnp/blob/1fa1f3b3882fe0827edeb0539236cac4296483dc/research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/audit.py).
