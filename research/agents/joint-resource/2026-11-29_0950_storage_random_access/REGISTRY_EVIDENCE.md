# Registry evidence: storage and random access

Updated November 29, 2026, Pacific. Originating track: joint-resource lower bounds, explicit user request. The report's committed receipt supplies the final stable IDs and registry commit. The immutable payload commit is recorded below after publication.

Immutable proof/code/result payload: [commit 39102045c4039a19411b5a97b6859ccd7f1850e0](https://github.com/j15marti/pnp/tree/39102045c4039a19411b5a97b6859ccd7f1850e0/research/agents/joint-resource/2026-11-29_0950_storage_random_access). All 13 published payload files were read back and compared exactly.

## Common status and accounting

For general theorems, single-instance ID, native guard/residual, physical original IDs and parent native certificates are N/A: the result is a quantified family theorem, not a claim about one native residual. The two fresh native controls are separately identified below. No theorem here is inferred from a stalled search, an enumeration cap, or native affine free dimension.

Discovery consists of analytic derivation, primary-source verification, and the finite checkers listed in the manifest. Measured primitive components are in raw results; no complete research-runtime, peak-memory or cumulative-memory benchmark is claimed. Native preparation and necessary closure were rerun by the previously pinned audit; they are not part of a hypothetical uncharged solver.

Independent review means another agent and/or a separate root implementation checked the specified mathematical or arithmetic point. It does not mean external peer review, formal proof verification, or validation of an unrestricted P-versus-NP claim. Public release and unrelated agents remain unchanged.

## RLB-003: cumulative HEADMOVE strengthening

- **Status:** PROJECT_SCOPED / PROVED WITH SCOPE. Full self-contained analytic proof in `weighted_crossing_theorem.md`; second root review of the information and crossing argument.
- **Model:** deterministic halting fixed finite control/alphabet, one two-way sequential read-only input head, fixed sequential work tapes. Space is visited work cells, blank and erased included. Configuration codes include head positions and all retained readable storage. No free external clock, source oracle or input-dependent advice.
- **Encoding:** historical signed exact-2P2N strict 3SAT disjointness family with m gadgets. w=ceil(log2(20m+1)); N=32+3w+60m(w+1); G=48m(w+1)-1 common selected cuts. N=Theta(m log m), G=Theta(N).
- **Quantifiers:** for every fixed correct decider and each sufficiently large m, one accepting diagonal input has C_aux=Omega(N^2/log N), H(S+1) and T(S+1)=Omega(N^2/log N), and (R+1)(S+1)=Omega(N/log N). The same input witnesses all four inequalities. The proof first averages actual-storage-weighted transcripts over one common uniform diagonal distribution.
- **Sources:** HEADMOVE note blob 028e23f6834d6f1dfe5dcd3160d0921c29ce9e50; unchanged verifier commit cfcf8479a7b1804c0727798cfd7aaf704b32c3be, path `research/agents/lspv-2/2026-10-27_0212_HEADMOVE_EXACT22_JUMP172_audit.py`, blob 470ce51093ab04df6fb45d935105ef40477f9d59.
- **Proof/checker hashes:** weighted proof e55c8ca3ca8bdd4fb7e6a905f58a839710c2ec05c781b144c471bf853a4c403e; head checker cbe3a5711eb2372e80a88818cd5b7d5261fd81b804234f65ea12098fa5845d99; historical source 73acc99ea2fb699490bcab4ffabc80dd68c694fc4ef5289c47b1c7436dc49e8b. Output hash is in `MANIFEST.json`.
- **Controls:** 131,072 gadget assignment trials, 1,364 formula cases, 1,302 mixed ordered pairs, 32,820 witness-clause checks; 340 four-sweep runs and 9,320 state-equivalence comparisons. Access comparisons use identical encoded instances; buffered, two-head and indexed strategies escape specific transport costs.
- **Complementary escape:** H/G, paid random access, indexing, buffering, or two input heads. One arbitrary relocation can cross many conceptual cuts, so the weighted sum is not RAM CM. Sequentialization charges actual distance D and yields only a T+D simulation bound.
- **First OPEN arrow:** a compulsory-information/computation theorem surviving arbitrary paid random access, nonlinear representations, and alternative evaluation schedules. The fixed polynomial sequential bound does not separate P and NP.

## RLB-004: exact random-access SAT certificate and CM corollary

- **Status:** published lemmas plus derived exact specialization, PROVED WITH MODEL ASSUMPTIONS for the CM consequence. Earlier FLMV consequences and their provenance remain valid at their stated weaker threshold.
- **Source:** Buss and Williams, Computational Complexity 24 (2015), DOI 10.1007/s00037-015-0104-9, revised author PDF `https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf`, Definition 7.1 and Lemmas 7.12, 7.13, 7.23, retrieved November 29, 2026. Encoded SAT bit length is N.
- **Quantifiers:** no correct deterministic SAT decider has both all-input T=N^(31/25+o(1)) and S=N^(31/50+o(1)) in the source random-access model. This is an exclusion of simultaneous asymptotic guarantees, not a pointwise bound on every input or an assertion of a hard input at every length.
- **Certificate:** c=31/25, epsilon=31/50, A=(1,43/50,1), B=A composed with A, C=B composed with B. Final rho=3157334518321/3219349140625<1 and c*mu*epsilon=2276217908557/2733886718750<1. Domains, max branches, balance and final exponent reduction checked exactly.
- **CM model:** source RAM w=O(log(N+T)); all occupied auxiliary storage, address keys, registers, allocator, retained preprocessed data and output readable by the program included. Initial S0=polylog N, positive growth per charged step <=g=polylog N. No free bulk physical allocation or arbitrary-width unit-cost instruction.
- **CM bound:** for every fixed delta>0, no correct all-input C_aux=O(N^(1.24-delta)) guarantee. Per-execution growth ramp gives Smax<=S0+O(sqrt(g C_aux)+g), while T<=C_aux. A compact balanced-tree simulation in an addressed work array gives time O((N+T)polylog N) and peak space O((Smax+1)polylog N). Target historical CM need not track source instantaneous CM; only time and peak space are transferred.
- **Proof/checker:** `bw_certificate_note.md` SHA-256 47b038f7a79de6e50591d7a0164c423bdcbb3df2052a871f621ae4b7c8f5c834; `bw_certificate.py` 0be7f16f2685a6472a9ad8dfc8491bf3f00ab5c405ac310a265fc95cdb6f929d; independent root reconstruction in head checker above. All exact checks PASS. The source complexity-theoretic lemmas are read, not machine-formalized.
- **Additional source scope:** Williams's N^(2cos(pi/7)-epsilon) time exclusion with subpolynomial space already permits random access. The corrected `https://people.csail.mit.edu/rrw/automated-lbs.pdf` withdraws the universal product exponent 1.801 in footnote 9; its corrected product theorem has golden-ratio exponent with slack. No older (1.24,0.666) table import or interpolation is used.
- **Complement/OPEN:** H/A. Larger polynomial time or storage remains possible. Remove no modeling condition silently. A superpolynomial CM lower bound for every correct SAT decider would separate P and NP because T<=CM<=O((S0+1)T+gT^2); the fixed exponent here does not.

## RLB-017: arbitrary retained encodings and paid reacquisition

- **Status:** PROJECT_SCOPED theorem by conditional subset entropy and prefix-free probe replies. Exact finite controls and independent proof review. The previous one-pass serial INDEX bound remains a separate stronger access restriction.
- **Model/parameters:** raw source X uniform n bits; Q a uniformly random k-subset, independent of X, coins Z and all pre-query states, revealed later. Each raw-source probe returns <=w bits. Exact recovery of X_Q. Arbitrary nonlinear retained state M has a fully charged fixed or prefix-free description, with addresses/layout/control included; h=I(X;M|Z)<=expected storage s. The raw source itself is designated separately.
- **Bounds:** w E[R]>=k(1-h/n); E[R]>=(k/w)(1-s/n)_+. Starting without input-dependent advice, w E[P]>=h for preprocessing probes. At each fixed pre-query cut t, R_t counts every remaining raw-source probe through answering, including further preprocessing. Then E[S_t]>=n(1-w E[R_t]/k)_+ and E[CM_I]>=sum_t n(1-w E[R_t]/k)_+. All expectations use the stated source/query/coin distribution.
- **Original N relation:** this is an online retrieval task with n explicit source bits and a later independently supplied query. n is not silently equated with the encoding of an arbitrary SAT formula. For an explicit coordinate-list query its representation has O(k log n) bits, which must also be charged when read. No static native-SAT reduction is asserted.
- **Proof/checker:** `PROBE_INFORMATION_NOTE.md` hash 1705b5ef9ac2a8913b3969afaaba12b3857746a1b6316d6578c62d1111a4f4dd; `probe_information_audit.py` ebbff5bd6a6bc01c0ee7b1d1fa877adf89a25cddac0e77fcb9e3179dea45b3f5. Exhausted all 256 one-bit and 65,536 two-bit retained encodings for three input bits. Best single-query probe averages are 2/3 and 1/3. Output hash and larger-check limits in manifest/report.
- **Paired control:** caching fixed coordinates attains the bit-probe bound; reading a static query first defeats the hidden-query premise. Source/cached reads both cost one, so a k-coordinate response still has k online data reads in that tight cache implementation, with preparation, retention and output extra.
- **Complement/OPEN:** G/H. Paid source rereads are already allowed. Revealing the query in a static input lets the solver choose order; deriving an analogous unavoidable future dependency for arbitrary explicit SAT remains OPEN. A merely prescribed query/evaluation order is insufficient.

## Distinct source entry: static predecessor cell probes

- **Status:** PUBLISHED THEOREM; primary statement/model verified; full proof not independently replayed.
- **Source:** Pătraşcu and Thorup, STOC 2006, `https://people.csail.mit.edu/mip/papers/pred/prelim/full.pdf`, manuscript March 10, 2006, abstract and Section 1.1, retrieved November 29, 2026.
- **Model and bound:** exact deterministic static predecessor search, n keys, key and cell word length ell=w=gamma log n for fixed gamma>1. Any scheme with S=n log^(O(1)) n cells requires Omega(log log n) worst-case probes. Encoding and query computation may be free and nonuniform; queries may be adaptive.
- **Parameter N:** an explicit key-list input has Theta(n log n) bits in this regime. No SAT reduction, original-native-N transfer, instance certificate or new experiment.
- **Complement/OPEN:** G/H. More storage or a different problem can escape the stated query tradeoff. Transfer to total SAT computation requires a paid reduction preserving preprocessing, storage, word width and query obligations.

## Distinct source entry: explicit response-table cell probes

- **Status:** PUBLISHED PREPRINT THEOREM STATEMENT CHECKED, not independent full-proof replay. Model and parameter hypotheses checked against the revised primary PDF.
- **Source:** Korten, Pitassi, Impagliazzo, ECCC TR25-030 revision 1, May 28, 2025, `https://eccc.weizmann.ac.il/report/2025/030/revision/1/download/`, Theorem 1 pp.4-5, Definition 4 p.14, retrieved November 29, 2026.
- **Model/units:** fixed response problem F:[Q]x[M]->{0,1}; Q queries, M datapoints. Exact deterministic adaptive cell probes with unbounded encoding and internal query computation. S is cells, each w bits, so bit capacity is Sw.
- **Bound:** columns support a k-wise independent distribution; t>=2 even, k>tw+1, and t log Q<=k<=Q 2^(-O(tw)) t^(-t/2). Then S >= (Q/log Q)^(2/t)(k/log Q)^(1-2/t)t^(-1)2^(-O(w)). Specified explicit constructions with support M=Q^(O(k)) give the corresponding tildeOmega(Q^(2/t)(log M)^(1-2/t)2^(-O(w))) form. A separate nonadaptive bit-probe family for each odd constant t>1 and M<=Q^(O(1)) has S>=Omega(Q^(2/t+epsilon_t)) for some epsilon_t>0.
- **Original N:** Q is not the original SAT bit length; M counts datapoints rather than input bits. No native encoding adapter or SAT reduction is claimed. These are specified explicit response families, not arbitrary matrices F.
- **Complement/OPEN:** G/H. Respect word-width penalty, independence, allowed adaptivity and parameter range. Acquiring the representation and forcing all relevant queries for a static SAT decision is an unproved additional reduction.

## Distinct calibration entry: explicit SAT raw-input access

- **Status:** PROJECT_SCOPED elementary decision-tree theorem. Deterministic exact access; paired YES/NO input proof, not an oracle hardness claim.
- **Encoding:** F_b=(x) AND L_1 AND ... AND L_n, with L_i=x for b_i=1 and NOT x otherwise. Fixed-width literal-sign slots give original N=Theta(n); SAT(F_b)=AND(b).
- **Bound/quantifiers:** on the all-positive input, every exact decider must inspect all n sign bits; an unread single-sign flip creates an indistinguishable NO input. Omega(N) raw bit probes, or Omega(n/w) w-bit probes. A one-pass linear bit scan with constant data workspace meets the bound; index/control storage is separate.
- **Proof/checker:** Section 10 of `PROBE_INFORMATION_NOTE.md`, same hash above. The proof is analytic; no additional large run was needed. The related parity calibration checked all 729 six-bit partial assignments, with both parities possible on every incomplete one.
- **Complement/OPEN:** G/H. Paid preprocessing may cache the final answer but must pay the earlier read bound. The resource exclusion is only linear. A superlinear internal computation bound, and eventually superpolynomial bound, requires new arguments.

## Authenticated native controls, not lower-bound witnesses

Fresh raw intake is `native_intake.json`, hash 88295cec4ca0e07eae07ea854f68e2cc340f026076452a1d219cbc8f3543e1a4. Source: prior audit commit 1fa1f3b3882fe0827edeb0539236cac4296483dc, path `research/agents/joint-resource/2026-11-29_0933_energy_entropy_cm/audit.py`, with its pinned original-ID adapters.

EB-JOINT-24: SHA-256 e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209, original N=5363624, EMPTY guard, ROOT residual, 643 equality components, parity rank 394, affine free dimension 249.

EB-RANDOM-3CNF-40: SHA-256 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb, original N=5027816, EMPTY guard, ROOT residual, 593 equality components, parity rank 368, affine free dimension 225.

Both necessary closures remain consistent. No Boolean terminal, new native certificate parent, asymptotic hardness inference or compulsory enumeration claim. The new restricted bounds are not asserted to partition or exhaust these roots' reachable states.
