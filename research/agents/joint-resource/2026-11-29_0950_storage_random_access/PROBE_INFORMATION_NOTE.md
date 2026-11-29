# Retained information, random access, and cumulative memory

Status: proved information-theoretic tradeoffs for the explicit retrieval model below, with exact small checks. These are not universal SAT time lower bounds. The complete checker is `probe_information_audit.py`; its output is `probe_information_results.json`.

## 1. Model and accounting

Let X be uniform on {0,1}^n. A preprocessor accesses this explicitly represented source by raw-input probes. Each probe returns at most w bits. Query addresses, writes, stopping decisions, and computation are functions of the retained state, previous replies, and input-independent coins. There is no advice depending on an unread source.

The eventual query Q is a uniformly random k-subset of {1,...,n}, chosen independently of the source, all pre-query states, and all coins. Q is revealed only after preprocessing. The required exact output is the subvector X_Q. This is an online retrieval task. A query merely placed at the end of a static input does not satisfy the delayed-revelation premise when random access can read it early.

Let Z denote input-independent coins, which can be conditioned on throughout. Let M be all reusable working retained state just before Q is revealed, apart from the designated raw source, and put

    h = I(X; M | Z).

The representation of M is arbitrary. Its fully charged fixed-length or prefix-free encoding includes information-bearing addresses, layout, registers, and accessible metadata. If its expected length is s, then h <= s. A sparse memory cell at an input-dependent address is not charged only for its payload while treating its address as free information.

The displayed memory inequalities concern this working/summary state. If the physical accounting also charges the n-bit raw source for remaining stored throughout the interval, its storage-residence cost must be added. That baseline does not establish extra inference difficulty, and it must not be counted twice as both raw source and working summary.

Let P be the number of preprocessing raw-source probes and R the number of further raw-source probes through answering. Query-field reads, retained-memory reads and writes, address construction, output writes, and internal computation are additional costs. Giving them free in this particular lower-bound calculation only strengthens the model against which the lower bound holds. It does not make them free in a proposed complete solver.

## 2. Prefix-free reply capacity, including adaptive addresses

Condition on M, Q, and Z. The algorithm now follows a deterministic decision tree whose edge labels are the w-bit probe replies. The stopping reply strings form a prefix-free code. Addresses and stopping times are functions of the previous replies and therefore add no independent information beyond that reply string.

If Y is the reply string, the source coding bound gives

    H(Y | M,Q,Z) <= w E[R].

This handles adaptive addresses and variable stopping times. It does not assume all paths have the same number of probes. Writes and reads of already retained values do not acquire new source information.

Similarly, starting with no input-dependent retained information,

    I(X; M | Z) <= w E[P].

If an initial state M_0 already contains h_0 = I(X;M_0 | Z) bits of source information, the bound becomes h <= h_0 + w E[P]. The acquisition and retention costs of M_0 must be charged somewhere; it is not free instance-dependent advice.

## 3. Representation-independent retrieval theorem

The exact bound is

    w E[R] >= H(X_Q | M,Q,Z) >= (k/n) H(X | M,Z)
             = k (1 - h/n).

In particular,

    E[R] >= (k/w) (1 - s/n)_+,

and preprocessing must acquire h at a cost of at least h/w expected probes.

### Proof of the subset-entropy step

For a fixed retained state m and coin value z, use the coordinate order 1,...,n. For every subset Q,

    H(X_Q | m,z)
      = sum over i in Q of H(X_i | X_(Q intersect {1,...,i-1}),m,z)
      >= sum over i in Q of H(X_i | X_1,...,X_(i-1),m,z).

The inequality follows because additional conditioning cannot increase entropy. Averaging over uniformly random k-subsets includes every coordinate with probability k/n. The chain rule therefore gives

    average_Q H(X_Q | m,z) >= (k/n) H(X | m,z).

Now average over m,z. Independence of Q from the retained state and source identifies the left side with H(X_Q | M,Q,Z). Exact recovery makes X_Q a function of M,Q,Z,Y, so its conditional entropy is no greater than H(Y | M,Q,Z). The prefix-free capacity argument proves the result.

No linearity or coordinate-wise storage assumption is made. The retained encoding can be nonlinear, compressed, or adaptively constructed.

## 4. Cumulative-memory consequence and a stronger cut-by-cut version

Suppose there are L pre-query steps with no additional source access. At every one of those steps the source information in retained memory must be at least h, since later computation using only independent coins cannot increase it. If S_t is the complete encoded resident state length,

    E[CM_gap] = sum_t E[S_t] >= Lh
              >= Ln (1 - w E[R]/k)_+.

The expected peak resident state also satisfies

    E[S_peak] >= n (1 - w E[R]/k)_+.

This is a joint persistence-or-reacquisition inequality. For k=1 and w=1, one post-query raw bit probe allows the right side to be zero. Random access is therefore a genuine escape from mandatory retention in INDEX.

### Source access need not be prohibited

At any fixed cut t before Q is revealed, let R_t count **all** raw-source probes remaining from that cut through answering, including further preprocessing before the query. The same proof, applied to the current memory M_t, gives

    E[S_t] >= n (1 - w E[R_t]/k)_+.

Consequently, over any fixed pre-query interval,

    E[CM_interval] >= sum_t n (1 - w E[R_t]/k)_+.

This stronger form permits source access throughout. Reading data again just before the query is charged in R_t and can legitimately reduce the required earlier retention. If the expected remaining probes at every cut are at most r, the simpler bound is Ln(1-wr/k)_+.

The hidden independent future query remains essential. If Q was available in a static input, the algorithm could read Q first and retain only X_Q. In that setting the n/k factor is not justified.

## 5. Tightness for raw-bit probes

Take w=1 and cache a fixed s coordinates. Their locations are fixed public parameters, so the input-dependent state has exactly s bits and h=s. Preprocessing performs s raw-source reads and s retained-bit writes.

For a uniformly random k-subset, the expected further raw probes are

    E[R] = k (1 - s/n).

The expected retained-bit reads are ks/n. Therefore the total number of online data reads is exactly k in this implementation, regardless of s. When raw and retained memory reads have identical unit cost, caching does not remove those reads. It changes which storage is read and adds preprocessing and residence costs.

Retaining this cache for L steps costs exactly Ls input-dependent bit-steps, attaining the information-theoretic delay bound. Other administrative state only adds to this cost.

For n=12, k=3, L=17, the checker gives:

| Retained data bits | Preprocessing raw reads | Expected later raw probes | Expected retained reads | Delay data CM |
|---:|---:|---:|---:|---:|
| 0 | 0 | 3 | 0 | 0 |
| 1 | 1 | 11/4 | 1/4 | 17 |
| 6 | 6 | 3/2 | 3/2 | 102 |
| 11 | 11 | 1/4 | 11/4 | 187 |
| 12 | 12 | 0 | 3 | 204 |

Each query also writes its three output bits. These counts specify this cache model and do not claim complete Turing-machine execution counts.

## 6. Why an arbitrary retained bit can be less useful

A parity cache uses n preprocessing reads and one retained bit, with h=1. To retrieve a k-subvector optimally requires min(k,n-1) raw bit probes. If fewer probes are made, an unread requested bit can still be flipped together with another unread bit while preserving the cached parity.

For n=12,k=3, a parity cache requires three raw probes. The general lower bound is 11/4; a fixed-coordinate one-bit cache attains 11/4. Thus one bit of global information need not be distributed usefully for the requested retrieval task.

The nonlinear cache AND(X_1,...,X_n) has one storage bit but only h=H_2(2^-n) information bits under uniform data. For k<n, its optimal expected raw probes are k(1-2^-n). For k=n, they are n-(n+1)/2^n. For n=12,k=3, the measured expectation is 12285/4096 = 2.999267578125; its information bound is approximately 2.999179533758, while the capacity-only bound is only 2.75. The selected AND preprocessing implementation scans all n bits; an AND-specific short-circuit implementation could instead reduce its average preprocessing reads. No n-read average lower bound is claimed for AND.

The AND query implementation also reads its retained bit, so its total expected online data reads are one greater than its raw probes. For n=12,k=3 this makes it worse than simply reading the three requested source bits under identical read costs. The parity cache can be ignored for k<n; for k=n, one retained read plus n-1 raw reads still totals n. Output writes are counted separately.

The complete checker enumerates all 256 encodings of three source bits into one retained bit, and all 65,536 encodings into two retained bits. For a single uniformly random requested coordinate, the best expected raw probe counts are respectively 2/3 and 1/3. Every encoding obeys both the capacity and information bounds. Floating entropy arithmetic is checked to tolerance 1e-12; all rational counts are exact.

## 7. Repeated independent queries

For fresh independent query rounds j, let h_j = I(X;M_j | Z) describe the retained state before that query is revealed. Then

    E[total raw probes] >= sum_j (k/w)(1-h_j/n).

The h_j can increase as the cache learns from earlier probes. Replacing all h_j by the initial h is unjustified for a mutable cache. Conversely, if the retained state always has capacity at most s bits, each h_j <= s and the sum yields a valid r(k/w)(1-s/n)_+ bound over r rounds.

The query stream and previous outputs must not become uncharged auxiliary storage. Output reconstruction, query decoding, retained reads, and writes remain additional operations.

## 8. Static input entropy and the limitation for SAT

For a fixed deterministic algorithm, fixed N-bit input length, and fixed time t, the machine state and complete halting trace are functions of the input. Therefore their Shannon entropy is at most N bits under any input distribution. With random coins, the corresponding statement holds after conditioning on the coins, or for mutual information about the input.

This does not upper-bound physical storage, trace length, intermediate representation length, or computation time. An extremely long computation can still be a deterministic function of a short input.

With unrestricted free internal computation and workspace, any static N-bit function has a raw-input probe upper bound of ceil(N/w): read all input and then compute. Consequently no superlinear lower bound on unrestricted static input probes can establish a superpolynomial SAT running-time lower bound. A stronger theorem must constrain space, charge internal computation, or prove an unavoidable dependency structure that survives alternative representations.

Parity supplies a useful opposite warning: its answer has only one entropy bit, yet every exact raw-bit decision tree must probe all n bits. The checker exhausts all 3^6=729 partial assignments for n=6; all 665 noncomplete restrictions permit both parities. Caching the answer makes later raw probes zero only after the n preprocessing reads have been paid.

## 9. Address-update accounting

For consecutive binary addresses 0,...,M-1, where M=2^w, the exact total number of changed address bits is

    2M-w-2.

Thus the average is below two changed bits per increment. It is not valid to impose an additional Omega(log M) address-write charge on every sequential increment.

For an explicitly specified little-endian increment routine that starts at the low bit, reads and flips each carried bit, and returns the head to the low bit, the totals are:

    bit reads = bit writes = 2M-w-2,
    carry-and-return head moves = 2(M-w-1),
    named primitive total = 6M-4w-6.

For w=12, this is 8,178 changed bits across 4,095 transitions, 8,166 register-head moves, and 24,522 named primitives. These are address-register counts only. They do not count target-tape travel, all control instructions, or full-machine execution. Arbitrary jumps can have different costs.

## 10. Static SAT calibration with an explicit formula

There is a simple genuine SAT input-access lower bound that does not substitute an oracle for a formula. For b in {0,1}^n, construct

    F_b = (x) AND L_1 AND ... AND L_n,
    where L_i = (x) if b_i=1 and L_i = (NOT x) if b_i=0.

This is an explicitly represented unit-CNF with one variable. Use a fixed-width slot for each literal sign and its constant-size syntax, giving encoded length N=Theta(n). Its satisfiability answer is exactly AND(b_1,...,b_n).

On the all-positive formula, an exact deterministic algorithm must inspect every sign position: changing any unread sign produces a contradiction with the anchor (x) while preserving the algorithm's observations. Thus its worst-case raw bit-probe cost is Omega(n)=Omega(N). A w-bit raw probe can reveal at most w sign bits, giving Omega(n/w) word probes. These are access bounds on this explicit family, not assumptions about an oracle representation of arbitrary SAT.

A one-pass scan attains linear bit time with constant data workspace; with word probes it reads O(ceil(N/w)) words and performs the corresponding within-word checks. All internal checks and head or address operations must be charged in the chosen machine model. A retained precomputed answer can make subsequent source probes zero, but obtaining that answer on the all-positive instance already requires the preprocessing scan. This family calibrates the accounting and supplies no superpolynomial hardness claim.

## 11. Verification scope

The checker uses only the Python standard library. It checks seven adaptive reply policies on every six-bit input, every data/query pair of the eight-bit INDEX example, all six-bit partial parity assignments, fixed-cache cases through n=12, symmetric parity and AND caches on all data strings through n=12, all small retained encodings listed above, and every consecutive address transition through 12-bit addresses.

For fixed caches, every k-subset is enumerated for exact probe averages. Value correctness is checked on every data/query pair through n=6. For n=8 and n=12, every data string is checked on three representative query subsets; probe counts for all subsets remain exact because those counts are independent of data values.

All assertions passed. The established results concern the stated retrieval and access models; they do not establish P != NP.
