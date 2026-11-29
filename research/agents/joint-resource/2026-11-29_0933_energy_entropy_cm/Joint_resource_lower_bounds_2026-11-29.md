# Joint lower bounds from time, space, energy, entropy, and cumulative memory

Date: 2026-11-29, Pacific time. Track: user-directed joint-resource lower-bound investigation.

## 1. Findings and evidence status

The useful common quantity is **necessary information integrated over charged computation time**. Energy specifies the decision or search target; distinguishable future responses establish an information requirement; space stores that information; cumulative memory measures how long it remains necessary. Time-space theorems and bottleneck arguments supply additional constraints on the same execution.

This investigation obtains four precisely scoped results:

1. **PROVED WITH SCOPE:** In a forward-only serial bit-stream model, the earlier INDEX-style entropy argument strengthens from a record-boundary cumulative-memory bound of order N²/log² N to a sharp bound of order N²/log N. Every bit-reading step must be charged. The family is easy with another access order.
2. **PROVED WITH SCOPE:** For a fixed stationary stochastic search process, a bottleneck together with resident-state entropy gives simultaneous expected-time, space, and cumulative-memory lower bounds. A Gibbs specialization incorporates both energy barriers and the number of basin and exit states.
3. **PROVED WITH SCOPE:** Strict 3SAT reduces to repairing a supplied assignment with exactly one violated clause. Every satisfiable image has a short sequence of single-bit flips that never increases energy. Finding whether such a repair exists is nevertheless NP-complete. This is a hardness reduction, not a numerical time lower bound.
4. **KNOWN RESULT REVALIDATED / MODEL-QUALIFIED COROLLARY:** The earlier FLMV-to-CM conversion is valid under explicit bounded-growth and machine-simulation conditions. It excludes particular polynomial resource regions, not all polynomial time.

Finite checks support the constructions and formulas. The asymptotic statements rest on the proofs below. There is no unrestricted superpolynomial SAT lower bound in this report and no P-versus-NP resolution claim.

The results extend the November 20–22 CM and entropy notes [1–3]. The FLMV conversion is a revalidation of the earlier work, not a new historical theorem. The stochastic result is a direct specialization of standard stationary-flow reasoning combined with elementary coding inequalities [5]. No historical priority is asserted for these derivations.

## 2. Resource definitions and the single-execution rule

Let F be an explicitly encoded instance of N bits. Fix one algorithm and one execution. Let T be its number of charged elementary steps, and s_t its charged resident auxiliary storage before step t, including usable addresses, control, metadata, and retained advice. Define

\[
S_{\max}=\max_{0\le t<T}s_t,\qquad
C_{\rm aux}=\sum_{t=0}^{T-1}\max\{1,s_t\}.
\]

The baseline one-bit charge gives

\[
T\le C_{\rm aux}\le T\max\{1,S_{\max}\}.
\]

The second inequality is an upper bound. A time-space product lower bound does not automatically become the same cumulative-memory lower bound, because a machine might use its peak memory briefly. Cumulative memory is a recognized measure of the entire space profile [6].

If the complete N-bit input remains physically resident for every charged step, then, up to fixed control conventions,

\[
C_{\rm total}=NT+C_{\rm aux}.
\]

That identity is not assumed when an external input can be discarded or compressed. For a conventional finite-tape machine, the physical ceiling S_max=O(N+T) also yields C_total=O(T(N+T)). A lower bound contradicting this ceiling would require a correspondingly large time bound or reveal a mismatch of definitions.

Minimum-description CM is a separate quantity. A deterministic state can be described by the original input, the program, and the elapsed time in O(N+log T) bits, but reconstructing it can require substantial computation. Existence of a short description does not provide a cheap compressor, decompressor, or resident implementation. Likewise, the work to discover a symbolic representation must be charged.

For a CNF formula, use the logical violation energy

\[
E_F(x)=\sum_{C\in F}\mathbf 1[C(x)=0].
\]

Then SAT is equivalent to min_x E_F(x)=0. These units are violated constraints, not joules. A physical energy statement needs an additional hardware assumption. No Landauer or thermodynamic assumption is used in the computational theorems.

All lower bounds below specify one model, one distribution or worst-case quantifier, and one execution. Independently minimized time, space, energy, entropy, and CM values cannot be multiplied together as if one machine attained all of them.

## 3. The information principle

Suppose a machine has read a prefix and later must correctly answer any one of a specified set of continuation queries. Two prefixes are future-equivalent if every allowed common continuation gives the same answer. If q equivalence classes must remain distinguishable and the source prefix cannot be reacquired, a complete continuation state needs at least log₂ q bits in the fixed-length worst case.

For a distribution over prefixes and a prefix-free faithful state code B(C), the sharper statement is

\[
\mathbb E|B(C)|\ge H(C)\ge H(R),
\]

when the required response class R is determined by C. Side information must be conditioned on or charged. In particular, a read-only random tape, a variable-time clock, output that can be reread, and work-head positions cannot carry free information.

If these requirements apply at distinct charged steps, their expected lengths can be added:

\[
\mathbb E C_{\rm state}\ge\sum_p H(R_p).
\]

This adds information residence at different times, not independent information created anew at each cut. The same bit can legitimately contribute once per charged step while it remains resident. It is invalid to count the same step repeatedly under overlapping descriptions of one cut.

The unrestricted obstacle is already visible: a machine may reacquire the original input, change the interface, or compute the needed answer without maintaining the proposed response class. A lower-bound proof must justify why that class is compulsory for the allowed model.

## 4. A sharper serial-input entropy and CM theorem

### 4.1 Family, encoding, and exact energy

For a in {0,1}^k, an index j in {1,...,k}, and b in {0,1}, define

\[
F_{a,j,b}(x)=\bigwedge_{i=1}^k(x_i=a_i)\ \land\ (x_j=b).
\]

The query clause occurs last. The formula is satisfiable exactly when a_j=b. Its energy is

\[
E(x)=d_H(x,a)+\mathbf 1[x_j\ne b].
\]

Consequently the minimum is either zero or one. Its complete energy-generating polynomial is

\[
G_{\rm SAT}(z)=(1+z)^{k-1}(1+z^2),\qquad
G_{\rm UNSAT}(z)=2z(1+z)^{k-1}.
\]

Both cases have mean energy (k+1)/2 under a uniform assignment. Ground-state degeneracy is one in the SAT case and two in the UNSAT case. Thus mean energy alone does not distinguish even these elementary instances.

Use an Elias-gamma header for k, followed by k data records and one query record. Each record has w=ceil(log₂(k+1)) identifier bits and one sign bit. Write q=w+1. The exact encoded length for this convention is

\[
N=2\lfloor\log_2 k\rfloor+1+(k+1)q=\Theta(k\log k).
\]

The data identifiers are 1,...,k. Their order is fixed and known. They still occupy input cells that a serial machine must traverse. This distinction is essential to the strengthened bound.

### 4.2 Model and theorem

The input is a forward-only read-only bit stream. There is no reread, no uncharged multi-bit advance, and no external storage of the consumed stream. Each elementary advance reads at most one bit. Any work between advances is additionally charged. The continuation-state encoding is faithful and prefix-free and counts all information available to the future computation, including any readable variable-time clock or random tape.

After input position p in the k-record data prefix, the number of independent signs already read is

\[
r(p)=\lfloor p/q\rfloor.
\]

For uniform independent a, the expected state length at this cut is at least r(p). Therefore

\[
\boxed{
\mathbb E C_{\rm state}\ge
\sum_{p=1}^{kq}\lfloor p/q\rfloor
=\frac{qk(k-1)}2+k.
}
\]

In particular, for a conventional charged physical implementation with only logarithmic encoding overhead per state,

\[
\boxed{
T=\Omega(N),\qquad
S_{\rm aux}=\Omega(N/\log N),\qquad
C_{\rm aux}=\Omega(N^2/\log N).
}
\]

The CM statement is an expectation over the same uniform a distribution and implies a worst-case lower bound. It is not asserted for every a. At the final data cut, the same distribution gives expected state length at least k. Time is at least the serial distance to the final query.

### 4.3 Proof

Fix a cut after r signs. Suppose distinct sign prefixes produce the same complete continuation state. Choose a coordinate on which they differ. Give the machine the same remaining data signs and the same final query asking for that coordinate. One full input is SAT and the other UNSAT, so the machine must eventually produce different answers. Identical states with identical future input cannot do so. Hence the 2^r prefixes induce distinct continuation states.

Uniform signs therefore induce state entropy at least r bits. Prefix-free coding gives the expected-length bound. Every input-position cut corresponds to a distinct charged step of each execution. These cuts need not occur at the same elapsed time on different inputs. Summing their expected lengths proves the exact formula.

For a fixed number of conventional work tapes, a complete state can be encoded using c s_t+O(log(N+T)) bits when heads, addresses, and all meaningful metadata are properly included. Under polynomial time, the additive overhead is O(log N). Restrict to the latter half of the data prefix, where r is Ω(k); the overhead is negligible compared with k. There are Ω(k log k) such bit positions, proving the physical auxiliary-CM bound. Alternatively one can adopt the fully charged state-code measure directly, without this translation. An uncharged enormous clock or uncharged blank-tape head position is outside the stated model.

A matching asymptotic implementation stores the k signs, reads the query, and scans to the selected coordinate. It uses O(k log k) time, O(k) space, and O(k² log k) CM. This establishes sharp order within the named model and encoding.

Counting only the k record boundaries gives k(k+1)/2 and hence the previous Ω(N²/log² N) result. Counting the residence of the stored signs while the next identifiers are traversed supplies the missing logarithmic factor. This is an access-cost refinement, not a stronger unrestricted SAT theorem.

### 4.4 Randomization and a direct escape

For worst-case error ε<1/2 on every query, the same argument yields an expected bound multiplied by 1-h₂(ε), where h₂ is binary entropy. Each previously read bit can be decoded from the state using its corresponding future query. The chain rule and the binary decoding-entropy inequality give H(a_1,...,a_r | state, public coins)≤r h₂(ε). Consequently the state conveys at least r(1-h₂(ε)) bits. Coins independent of the input do not provide free input information; reusable stored randomness remains subject to the stated encoding convention.

Move the query clause to the front. The Boolean formula, E(x) for every assignment, the entire spectrum, and every partition function remain identical. The one-pass machine can now retain j and b and compare them with the relevant later sign, using O(log k) space and O(N log k) CM. Random access also allows the last query to be inspected first.

This is a checked escape on precisely the same logical energy function. Energy geometry by itself does not determine a streaming lower bound. Input access and compulsory information residence do.

## 5. A joint bound for fixed stochastic dynamics

### 5.1 General theorem

Fix a finite Markov chain K with stationary distribution π. Let A have positive stationary mass, and let

\[
\Phi_A=\frac{Q(A,A^c)}{\pi(A)},\qquad
Q(A,A^c)=\sum_{x\in A}\pi(x)K(x,A^c),\qquad
0<\Phi_A\le1.
\]

Start at X_0 distributed as π conditioned on A, and let τ be the first exit time. If this is a search process, assume every target lies outside A. Define conditional min-entropy

\[
h=\log_2\frac{\pi(A)}{\max_{x\in A}\pi(x)}.
\]

At every step use a faithful prefix-free encoding of the resident chain state. The fixed chain and fixed instance may be known to the decoder. Input, external randomness, or a transcript cannot be available as an uncharged substitute for the encoded state. Let s_t be its length, C_τ=Σ_{t<τ}s_t, and S_max=max_{t<τ}s_t. Then

\[
\boxed{
\mathbb E\tau\ge\frac1{4\Phi_A},\qquad
\mathbb E C_\tau\ge\frac{(h-1)_+}{4\Phi_A},\qquad
\mathbb E S_{\max}\ge h.
}
\]

The baseline max(1,s_t) convention can only increase C_τ. These are averaged statements for the specified initial distribution. Reversibility is not required. This is a direct stationary-flow argument, related to standard bottleneck lower bounds [5], with an explicit information-residence charge.

### 5.2 Proof

Initially μ_0(x)≤π(x)/π(A). Stationarity preserves this domination under K. The probability of a directed exit at any one step is therefore at most Φ_A. A union bound gives

\[
\Pr(\tau\le t)\le t\Phi_A.
\]

Also, the killed process obeys

\[
\Pr(X_t=x,\tau>t)\le\pi(x)/\pi(A).
\]

For 0≤t≤1/(2Φ_A), survival probability p_t is at least 1/2. Conditional on survival, no state has probability more than 2^{1-h}. Thus

\[
H(X_t\mid\tau>t)\ge(h-1)_+.
\]

Coding requires at least this expected number of bits on surviving runs. Put L=floor(1/(2Φ_A))+1. The distinct times 0,...,L-1 each contribute survival probability at least 1/2. Hence Eτ≥L/2≥1/(4Φ_A), and EC_τ≥L(h-1)_+/2≥(h-1)_+/(4Φ_A). At time zero alone, ES_max≥Es_0≥H(X_0)≥h. This proves all three inequalities on the same process.

The constants include the initial state at t=0. Omitting that state or changing the cost convention requires the corresponding endpoint adjustment.

### 5.3 Gibbs energy and entropy specialization

Take π(x) proportional to 2^{-βE(x)}, with β≥0. Let E_0=min_{x∈A}E(x). Suppose A contains B states at energy E_0. Let its internal exit boundary

\[
\partial A=\{x\in A:K(x,A^c)>0\}
\]

have at most D states, every one with E(x)≥E_0+Δ. Then

\[
\Phi_A\le\frac{D}{B}2^{-\beta\Delta},\qquad h\ge\log_2 B.
\]

Define

\[
\mathcal B=\beta\Delta+\log_2 B-\log_2 D.
\]

Combining the inequalities gives

\[
\boxed{
\mathbb E\tau\ge\tfrac14 2^{\mathcal B},\qquad
\mathbb E C_\tau\ge\tfrac14(\log_2 B-1)_+2^{\mathcal B},\qquad
\mathbb E S_{\max}\ge\log_2 B.
}
\]

This combines the requested five quantities: the energy barrier Δ, the entropic basin-to-boundary ratio B/D, expected time, required state space, and integrated memory. The proof uses the INTERNAL exit boundary. An external boundary requires a separate flow argument, often reversibility.

A large basin alone is insufficient if its exit boundary is comparably large. Likewise an energy barrier is relevant only for dynamics whose transition flow respects that barrier. Arbitrary symbolic SAT reasoning, different moves, a quotient chain, or a different initialization need not satisfy these hypotheses. Initialization and preprocessing costs are additional nonnegative costs, not supplied free by this theorem. The finite chain examples do not establish such a basin for every SAT algorithm.

For physical energy, an independently justified cost of ε joules per update would imply expected physical expenditure at least εEτ; a resident-memory cost of p joules per bit-step would imply at least pEC_τ. Neither ε nor p is a universal computational constant.

## 6. Exactly one violation can conceal arbitrary strict 3SAT

### 6.1 Construction and identity

Let F be any strict 3CNF on n variables with m clauses, each clause using three distinct variables. Write clause j as (a_j OR b_j OR c_j). Introduce a selector z, a private y_j for every clause, and u,v. Replace each original clause by

\[
(z\lor a_j\lor y_j)\land(\neg y_j\lor b_j\lor c_j).
\]

Add all four clauses

\[
(\neg z\lor \pm u\lor\pm v).
\]

Call the result G. It has n+m+3 variables and 2m+4 strict 3-clauses. For fixed x,z,

\[
\boxed{\min_{y,u,v}E_G(x,z)=z+(1-z)E_F(x).}
\]

When z=1, choosing every y_j=0 satisfies every transformed source clause. Exactly one of the four guard clauses is false, regardless of u,v. When z=0, all guards are true. Each private pair can be satisfied unless its original clause is false, in which case exactly one member of the pair must be false. The y_j are independent, proving the identity.

Consequently

\[
\min E_G=\min\{1,\min E_F\}\in\{0,1\},\qquad
G\text{ is SAT}\iff F\text{ is SAT}.
\]

A known energy-one assignment is z=1, y=0, x=0, u=v=0. In fact fixing z=1,y=0 leaves an energy-one plateau containing at least 2^{n+2} assignments.

### 6.2 No uphill barrier and a short path

If x* satisfies F, start from the known assignment. Flip original variables to x* while z=1,y=0. Energy remains one. Then set y_j=1 exactly for clauses whose first literal a_j is false under x*. Since the original clause is satisfied, at least one of b_j,c_j is true, so these flips preserve energy one. Finally flip z to zero. The resulting energy is zero.

The path has at most n+m+1 single-bit flips, less than the number n+m+3 of variables in G, and never increases energy.

Define SHORT NONINCREASING REPAIR as follows: given a strict 3CNF G and an assignment of energy one, decide whether at most |Vars(G)| single-bit flips can reach energy zero without an energy increase. A proposed path has polynomial length and is polynomially checkable, so this problem is in NP. The reduction above proves NP-hardness. It is therefore NP-complete.

This rules out an inference from a small initial energy, small minimum gap, flat plateau, absence of an uphill barrier, or existence of a short successful trajectory to an efficient general repair method, unless P=NP. The difficult step can be discovering the correct trajectory.

This does not prove an unconditional superpolynomial repair time. The clause construction is not occurrence-bounded or planar. After renumbering variables that occur, its indexed encoding has N_G=O((n+m)log(n+m))=O(N log N). A transfer to STRICT-EB4-v1 would need a separate faithful and costed adapter; no such quantitative native transfer is asserted here.

## 7. Revalidation of the FLMV cumulative-memory region

### 7.1 Published starting point

Fortnow, Lipton, van Melkebeek, and Viglas prove a deterministic time-space exclusion for nondeterministic linear time. Their Corollary 5.8 uses

\[
\beta(c)=\frac12\left(\frac{c+2}{c^2}-c\right),\qquad
\operatorname{NTIME}[n]\not\subseteq
\operatorname{DTISP}[n^c,o(n^{\beta(c)})].
\]

The formula is useful while β(c)>0, approximately 1≤c<1.52138. Their stronger iterative results extend farther; this particular formula must not be extended to the entire golden-ratio range. Quasilinear completeness transfers strict interior exponent exclusions to SAT, absorbing polylogarithmic overhead by choosing a slightly larger time exponent. Thus no all-input deterministic SAT algorithm in the matching model has T=O(N^c), S=O(N^s) with s<β(c), under strict slack [4].

### 7.2 Peak from cumulative memory under bounded growth

Assume initial auxiliary storage s_0 is polylogarithmic in N and one charged elementary step can increase it by at most g(N), also polylogarithmic. All addresses, registers, metadata, preprocessing, and reconstruction are charged. A simulator into the FLMV model must have at most polylogarithmic time and space overhead.

If peak S is first attained at t*, the preceding profile cannot rise faster than g. For r=ceil((S-s_0)_+/g), the sum of the last r values up to that first peak is at least

\[
rS-\frac{gr(r-1)}2.
\]

This yields

\[
S_{\max}=O(s_0+\sqrt{gC_{\rm aux}}+g).
\]

Bulk deletion does not defeat the argument: only bounded upward growth is used. This applies directly to an appropriate sequential multitape bit model. It does not apply literally to a space convention defined by the largest indexed address, which can jump in one step, without a separate simulation or encoding argument.

### 7.3 Consequences and exact limits

If an all-input SAT algorithm had C_aux=O(N^γ) in this bounded-growth model, then T=O(N^γ) and S=O(N^{γ/2} polylog N). Combining these with the strict FLMV region forbids γ below the positive root γ_0 of

\[
\gamma/2=\beta(\gamma),\qquad
2\gamma^3-\gamma-2=0,
\]

namely

\[
\gamma_0=1.1653730430624147169563584345\ldots.
\]

Precisely: for every fixed ε>0, no such all-input deterministic SAT algorithm has C_aux=O(N^{γ_0-ε}). No boundary claim at γ_0 is made, and this is not a lower bound on every instance.

With near-linear time T=N^{1+o(1)}, the same argument rules out C_aux=O(N^{2-ε}) for every fixed ε>0. At a specified time cap N^c, the direct forbidden CM region is γ<2β(c). The independent γ_0 exclusion can be stronger for some c.

| Time exponent c | β(c) | Direct forbidden CM exponents γ<2β(c) |
|---|---:|---:|
| 1.05 | 0.8582199546 | 1.7164399093 |
| 1.10 | 0.7309917355 | 1.4619834711 |
| 1.15 | 0.6159262760 | 1.2318525520 |
| 1.20 | 0.5111111111 | 1.0222222222 |

These results were present in the November 22 work [3] and have been rechecked here. They do not exclude higher-degree polynomial algorithms. They do not justify multiplying arbitrary time-space, energy, and entropy bounds.

## 8. Executed verification and native intake

The complete executable is audit.py; results.json records its outputs. Logical checks use integer or rational arithmetic, except displayed logarithms and a nonessential numerical comparison of the entropy bound. The Markov transition matrices, stationary checks, survival distributions, and expected hitting times use exact fractions. High-precision decimal bisection brackets γ_0. These counters are verification operations, not measurements of an optimal machine's bit complexity.

| Check | Executed coverage | Outcome |
|---|---:|---|
| INDEX family, k=1,...,8 | 7,172 formulas | Exact energy formulas passed |
| Assignment energy | 1,339,848 assignments | Passed |
| Query-first reordering | 1,339,848 assignment comparisons | Identical energies |
| Strict 3SAT selector | All 256 subsets of the 8 signed clauses on 3 variables | 255 SAT, 1 UNSAT |
| Selector assignment checks | 419,904 transformed assignments | Passed |
| Conditional selector identities | 4,096 fixed-(x,z) checks | Passed |
| Short nonincreasing paths | 255 paths, 1,084 states | Passed |
| Bounded-growth peak lemma | 10,000 generated profiles | Passed |
| Stochastic flow and CM | 12 finite chains | Passed |
| Canonical source UNSAT proof | 63 nodes, 32 leaves, 21,194 clause scans | Replayed |

The finite entropy-residence counts illustrate the refinement:

| k | Encoded N in bits | Record-cut sum | Every-bit-cut sum |
|---:|---:|---:|---:|
| 8 | 52 | 36 | 148 |
| 32 | 242 | 528 | 3,504 |
| 128 | 1,176 | 8,256 | 73,280 |
| 256 | 2,587 | 32,896 | 326,656 |

One exact stochastic calibration has B=8 ground states per basin, a portal gap of 3, and β=1. The actual conductance is 1/1170; conditional min-entropy is approximately 3.02237 bits; expected exit time is 85266/65; a fixed five-bit state implementation has expected CM 85266/13. The proof's inequalities are lower bounds, not predictions of equality. This is a toy chain, not a SAT hardness experiment.

The requested common native instances were regenerated from pinned source and compiler bytes, authenticated, and subjected to necessary signed-equality and balance-parity closure:

| Native instance | Original N bits | Equality components | Balance-parity rank | Affine free dimension |
|---|---:|---:|---:|---:|
| EB-JOINT-24 | 5,363,624 | 643 | 394 | 249 |
| EB-RANDOM-3CNF-40 | 5,027,816 | 593 | 368 | 225 |

Both use guard EMPTY and residual ROOT. The native SHA-256 values are respectively e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 and 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb. Necessary parity closure is consistent for both. A large affine free dimension is not evidence that every algorithm must enumerate those assignments. No new native decision or native asymptotic lower bound is inferred from these counts.

Separately, the stored source-CNF UNSAT tree for RANDOM-3CNF-40 was independently replayed. Its 40 variables and 184 clauses transform to a 227-variable, 372-clause G with a supplied energy-one state. The source proof and the general reduction certify min E_G=1. The exact transformed DIMACS encoding is 37,648 bits, SHA-256 b5e82711555d9b7a41e352a455361ca74385d836ad2cf7f0f9e69fed74453ad0. Removing clause 372 gives a paired SAT control satisfied by the supplied assignment. This is a source-CNF control, not a claimed native energy-preserving adapter.

Source RANDOM-3CNF-40 DIMACS SHA-256: cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67. Checker SHA-256: a6beeff07e8e949d69ea7519cbc5c1a19ea3132902f8244ba79bd70a404c1c04.

Native parity acquisition uses source-only structure. The reference UNSAT tree is explicitly provenance-assisted and charged by its recorded scan count. No new credit or changed residual is asserted. Reference labels and maps are not supplied as uncharged advice to a proposed solver.

## 9. Reproduction, cost boundaries, and review

Run the generic checks with a current Python 3 interpreter:

```sh
python3 audit.py
```

To reproduce the canonical intake, place the following exact pinned originals next to audit.py under the named local filenames and install Node.js, then run python3 audit.py --canonical. The script regenerates the native files and verifies their hashes and bit lengths against the registry.

| Local filename | Repository source | Commit |
|---|---|---|
| canonical_registry.json | research/coordination/shared-eb-2026-11-27/instance-registry-v1.json | 0c14cdc57925788cf7a451dcd5aa171dce860f2c |
| canonical_compile.js | research/coordination/shared-eb-2026-11-27/compile.js | 21b9d53fb8166c819b24e708656c742cd3c24f10 |
| canonical_benchmarks.json | research/coordination/shared-unsat-2026-11-27/benchmarks.json | e315349cd6c1fe3fa696504859f28312f6aab69a |

All paths are in j15marti/pnp. The script is complete and uses only the Python standard library for generic checks. The optional canonical stage additionally invokes the pinned JavaScript compiler.

The finite checker is an exponential truth-table audit of small controls. It is not proposed as an efficient general SAT solver. No end-to-end physical bit-operation, peak-space, or cumulative-memory measurement is claimed for the Python/Node audit itself. Costs omitted from selected counters include interpreter management, serialization, source transfer, arbitrary-precision arithmetic, and auxiliary allocations. They cannot be treated as a free preprocessing step in an algorithmic theorem. Asymptotic costs of the constructions are stated separately under their declared machine models.

The serial theorem and selector construction received independent mathematical derivation checks within this run. A separate audit checked the stationary-distribution theorem, its constants, initial-state charge, and internal-boundary convention. The selector reduction was also independently reviewed by the source-audit track. These are internal checks, not external peer review or formal proof-assistant verification.

Supplemental external-review intake was read-only. The latest Claude branch report was read at commit b4c4b804806805654def0bdb42243631e451b265, path research/agents/claude-hourly/2026-11-29_NAE_affine2cnf/report.md, Git blob b550f308f68caf05e53e957d0f55787652287932. Its relevant identity NAE(a,b,c) iff (a XOR b) OR (a XOR c) was checked on all 64 combinations of three variable values and three literal signs. This establishes that dependent affine observations can make monotone 2CNF NP-complete, consistent with existing RLB-020. It supplies no unconditional numerical runtime bound and does not change the results above. Additional proposed terminals and literature claims were not imported without proof. [Pinned Claude report](https://github.com/j15marti/pnp/blob/b4c4b804806805654def0bdb42243631e451b265/research/agents/claude-hourly/2026-11-29_NAE_affine2cnf/report.md).

The Gemini PNP Proof folder was accessible and contained one document, with no nested folders returned: P vs NP Hourly Proof Runs Summary (2026-11-27 to 2026-11-28), file 1kIUv_rRPoJz1WFvUKF9nmOYTlVetJx0GHlISnjdPweQ, modified 2026-11-28 17:27:53.367 Pacific. Its normalized readable-text SHA-256 was 293888f2d25759c75196e2ca050e6ee811021f4259df5329edb3e602f5e8cc9b. No provider revision ID was available; revision listing was empty. Candidates 119 and 120 explicitly leave an adaptive WordRAM rereading gate unresolved, and extension to polynomially many cell probes remains open. No complete proof/checker of a stronger unrestricted lower bound was supplied by that document, and none was imported. [Reviewed Gemini document](https://docs.google.com/document/d/1kIUv_rRPoJz1WFvUKF9nmOYTlVetJx0GHlISnjdPweQ).

The committed registry receipt is recorded below after publication. Existing peer work, role assignments, schedules, and release gates are unchanged.

## 10. The first unproved bridge for a general SAT lower bound

The five-resource formulation suggests a concrete next lemma:

> Construct a SAT family and prove that every allowed efficient representation must either retain a large amount of information that distinguishes future SAT outcomes for many charged steps, or pay a quantitatively sufficient cost to reacquire, reconstruct, or replace it.

This statement has to quantify over changing representations, arbitrary symbolic algebra, rereading, random access, preprocessing, shared computations, certificates, and reconstruction. It cannot assume that an assignment, a branch history, a chosen partition, an energy basin, or a particular proof language remains compulsory.

For fixed serial input, Section 4 proves such necessity. For a specified faithful stochastic process, Section 5 proves residence. Section 6 shows why low energy and a short monotone path do not provide the missing discovery theorem. Section 7 supplies genuine published time-space exclusions but leaves higher polynomial budgets possible.

The unresolved step is therefore a representation-independent persistence-or-reacquisition theorem on original encoded N. No such universal bridge is established by this report. The next useful experiment should test a proposed compulsory response class against a concrete symbolic or access-order escape before attempting to amplify it into a larger CM bound.

## 11. Committed registry and artifact receipt

The existing restricted lower-bound registry was updated with its current blob SHA and then read back at the resulting immutable commit. Exact full-content comparison passed. Concurrent peer additions were preserved, so the new stable IDs allocated to this run are RLB-045 and RLB-046.

| Registry ID | Recorded result |
|---|---|
| RLB-004 | Revalidated bounded-growth FLMV-to-CM corollaries and their additional model assumptions |
| RLB-017 | Strengthened serial bit-stream information-residence CM bound and query-first escape |
| RLB-020 | Supplemental pinned Claude provenance and 64-case NAE identity verification |
| RLB-045 | Fixed stochastic-process time, space, energy, entropy, and CM theorem |
| RLB-046 | Strict 3CNF energy-one short nonincreasing repair NP-completeness |

[Verified registry commit 1e47ffb60365f030f5330968e78074613ddea8a2](https://github.com/j15marti/pnp/blob/1e47ffb60365f030f5330968e78074613ddea8a2/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md). Registry blob SHA: 93be4098b941321a25a4bf2b00f01c7cd1dd912b.

[Complete checker at immutable commit](https://github.com/j15marti/pnp/blob/1fa1f3b3882fe0827edeb0539236cac4296483dc/research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/audit.py). [Raw results at immutable commit](https://github.com/j15marti/pnp/blob/a6c66d5728c7d1d2ccda3ac0aaa4eca9c4eb508c/research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/results.json). Both were read back and compared exactly with the local deliverables. The registry points to the initial committed proof report; this final report adds the publication receipt without changing the proofs or test results.

## References

1. Project research. *CM Budget Extension*, 2026-11-20. [Prior report](https://chatgpt.com/library?file_id=libfile_ce79026d8f448191a4f290d626b1bca7&account_id=personal).
2. Project research. *T5/Tq Entropy Lower Bounds*, 2026-11-22. [Prior report](https://chatgpt.com/library?file_id=libfile_8b0ae7ec0de48191916c56fe72c5cec4&account_id=personal).
3. Project research. *T_q FLMV and CM Forbidden Regions*, 2026-11-22. [Prior report](https://chatgpt.com/library?file_id=libfile_12e7c9e98f948191a775423cc98dcfc8&account_id=personal).
4. Fortnow L, Lipton R, van Melkebeek D, Viglas A. *Time-Space Lower Bounds for Satisfiability*. Journal of the ACM. 2005;52(6):835–865. [DOI](https://doi.org/10.1145/1101821.1101822). [Author manuscript, Corollary 5.8](https://lance.fortnow.com/papers/files/tst.pdf).
5. Levin DA, Peres Y, with contributions by Wilmer EL. *Markov Chains and Mixing Times*, second edition. American Mathematical Society, 2017. Chapter 7, bottleneck ratios. [Author-hosted text](https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf).
6. Beame P, Kornerup N. *Cumulative Memory Lower Bounds for Randomized and Quantum Computation*. ICALP 2023; LIPIcs 261:17:1–17:20. [DOI and primary proceedings version](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ICALP.2023.17).
