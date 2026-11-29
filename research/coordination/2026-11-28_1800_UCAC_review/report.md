# 18:00 Pacific constructive coordination review, 2026-11-28
P vs NP OPEN. PROVED WITH SCOPE / COMPUTATIONAL / OPEN. Cooperative Proof Synthesis; receiving TETRA Synthesis. Review window 15:56–17:56 Pacific, 23:56–01:56 UTC. This report includes work completed after the review cutoff. Authority: AGENTS.md blob 85e85826b255349c97ce3bbb9a7057b1990f8ebb and CURRENT_HANDOFF.md blob 3d9f51405a22c332efa123a3caa86cfeabb2a1b8. Preserve all roles and scheduling. No release.

## 1. Independent native replay on identical roots

First compile the pinned native bytes from the ordered CNF solely for acquisition of the benchmark input, then solve from native graph only. Native SHA-256, encoded N, CNF SHA and map SHA matched the registry; no labels or source-map information used in search. SHA code checked on empty and abc vectors. Root guard EMPTY, residual ROOT, no gauge imposed. Deterministic signed DSU, exact E and edge parity normalization, exact B row enumeration, dedup by row negation, then complete-incidence existential projection (<=2 incident factors, union scope <=8) with all surviving factors retained. Width cap is only a local implementation choice, not universal. Producer enumerates all assignments to each union scope; exact projection follows directly. Reverse-order support closure independently replays branch trees. Rebuilding from native bytes also checked all eight guard proofs of peer #7249125119, plus its separate baseline. Guard hash, physical representative identities, unique disjoint pin combinations and exhaustive coverage checked, not merely final NO. Peer uses natural joins; our projection enumerates union assignments. Our own tree search is similar to the peer's deterministic algorithm, not an independent proof-system novelty.

| Exact native identity | N bits | Original vertices / edges / ports (zero-based ranges) |
|---|---:|---|
| STRICT-EB4-v1:sha256:e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 | 5363624 | 0..18930 / 0..37861 / 0..75723 |
| STRICT-EB4-v1:sha256:8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb | 5027816 | 0..17764 / 0..35529 / 0..71059 |

| Work proxy | JOINT-24 | RANDOM-3CNF-40 |
|---|---:|---:|
| Dedup native factors / represented carriers | 394 / 643 | 368 / 593 |
| Exact eliminations / residual factors / active carriers | 615 / 173 / 28 | 552 / 184 / 41 |
| Projection union-word tests | 12432 | 11776 |
| Projection membership checks | 17348 | 16192 |
| Incidence scans | 734245 | 644368 |
| Signed unions / parent walks | 92291 / 110765 | 86617 / 103993 |
| Own source-only decision / tree nodes | NO / 51 | NO / 131 |
| Own discovery literal-domain checks | 235008 | 1415968 |
| Own replay literal-domain checks | 328834 | 1505264 |
| Imported guard-cover cells verified | 8/8 | 8/8 |
| Guard-cell replay nodes / literal-domain checks | 48 / 306720 | 124 / 1455256 |
| Imported baseline replay literal-domain checks (additional work) | 328834 | 1505264 |

Peer certificates JOINT commit cba81b0c202bbc0c291ed594255b26b3c6cd30b9, blob f87080867eab2c55143ec52ee0acc3f5361c0afd; RANDOM commit cfb35c15ea3913dbf4527e0d30e1f364b5231846, blob 5f97980664497fe5009093ca6448beebbc9f3656. Parent #7249125119. Own proof before import, parents []; imported guard cover is independently checked finite instance evidence. Native audit JSON SHA256 8cbdef3d88eb77cee59b83c24a6c22c9c74c3e88c01615ea1a2d2b65ec34c848. Own baseline decision plus peer replay require all listed work, not the cheapest arm alone. Separate CNF authentication done, not a fresh standalone companion-CNF solver in this run; prior 17:00 separate comparison 18/18 remains a prior result. SAT chart controls below, no fresh original-native SAT lift in this audit.

## 2. PROVED WITH SCOPE: fixed-original-cut period/frontier composition

This unifies Claude's occurrence-pair codimension terminal, TETRA Matching tagged syndrome frontier, exact local period quotient and nonrenewing guard ledger. It is a sufficient terminal for explicit exact factor charts, not a universal acquisition proof. Let each factor i have explicit nonempty allowed words W_i, with separate occurrence coordinates. Form one equality check over GF(2) for each non-first copy of a shared carrier against its first occurrence. Include all external parity tags/guards as additional checked syndrome coordinates when needed. Let A_i be the finite set of its syndrome contributions in V=F2^c; retain one row witness per contribution (or all needed external tags). The factor system is feasible iff t is in the Minkowski XOR sum of all A_i, where t is the prescribed syndrome. This is exact, not an affine relaxation. If W_i contains multiple external behaviors, they must be included as tags; no silent projection of them.

Choose a_i in A_i and D_i=A_i+a_i, so 0 belongs to D_i. Let P_i={p:D_i+p=D_i}; it is a subspace. Obtain generators by testing every d in D_i for translation invariance, because 0 in D_i implies every period is a member of D_i. This is polynomial in explicit table size. Put P=sum_i P_i. The full sum is invariant under P; membership after quotient by P is equivalent to original membership. Save each generator's source factor, and after choosing quotient representatives solve the residual correction in P by GE, distribute each generator to its own factor, and reconstruct a row there. This proves witness lift; no assumption that all arbitrary compressed tables can be enumerated.

For any factor order and cut j, define U_j=span of all D_i on the prefix, V_j=span of all D_i on the suffix. Let w_j=dim(U_j intersect V_j). The quotient images U'_j,V'_j satisfy

  U'_j intersect V'_j = image(U_j intersect V_j).

Proof: P=P_left+P_right with P_left subset U_j and P_right subset V_j. If u+P=v+P, write u+v=p_left+p_right, then u+p_left=v+p_right lies in the original intersection. The reverse inclusion is immediate. Therefore the quotient cut width is exactly w_j - dim(P intersect U_j intersect V_j), and never exceeds raw width. This holds because periods are local, not for arbitrary quotient subspaces.

After offsetting t by XOR of all a_i, DP retains only reachable prefix sums whose difference from target lies in suffix span. Any globally feasible prefix survives because its suffix is an actual sum. Conversely a retained target at the final cut has a sequence of allowed local rows; use backpointers and local period lifts. The pruned state set at cut j is contained in an affine coset of U'_j intersect V'_j, hence has <=2^w'_j elements. Compute ranks by GE: w'_j=rank(U'_j)+rank(V'_j)-rank(U'_j+V'_j), with total span independent of cut. If target outside full span, reject directly. Transition work bounded by sum_i |D_i/P|*2^w' times polynomial bit tariff in c and explicit input; store backpointers and charge them. Prefix and suffix bases plus acquisition polynomial in explicit table size. A checked order with max raw cut width O(log N) gives a complete polynomial terminal even when global syndrome rank and codimension are both large. Greedy order is only a proposal; width is exact-checked. No minimum-width oracle.

**Nonrenewing credit under exact row shrinkage:** freeze original occurrence map, factor order, guard and syndrome tags. If A_i contracts to a nonempty subset, its affine hull can only shrink, and its difference span is a subspace of the old difference span. Thus raw U_j and V_j only shrink, and raw cut widths cannot increase. In original (unshifted) syndrome coordinates both prefix reachable set and suffix affine hull shrink; the intersection of prefix reachability with target-minus-suffix-hull is nested at every cut. This remains true if chosen offsets change. Period groups can shrink after deletions, so quotient frontier size need not be monotone; use immutable raw width and original shadow row/state IDs as reserve. Initial raw state count <=(m+1)*2^w. If w<=C log_2 N and original explicit tables have <=N^a rows, maintain a single credit equal to remaining original rows plus surviving raw reachable/pruned state IDs plus number of unprocessed fixed tasks. Each certified strict row deletion decreases credit even if quotient is rebuilt. Polynomial recomputation after at most the original row count deletions suffices, without assuming a clever incremental cache. Only charge productive claims that actually shrink those original sets; failed discovery and order changes must be metered, not rewarded. This proves scoped amortization across row deletions and reversible renamings with exact original maps, not arbitrary projection or chart changes. Empty factor is an immediate terminal. Exact original-N polynomial bounds also require that the initial chart and order were acquired inside that budget.

**Global guarded composition (conditional):** combine this terminal with TETRA Guarded DAG #7249125119. Append-only independent original-root affine guard bank rank r<=D, U_r uncovered syndromes; Phi_guard=(D-r+1)2^(D-r)U_r. Adding an independent character doubles uncovered cells but reduces Phi by 2^(D-r)U_r; refuting a cell at fixed r reduces Phi by (D-r+1)2^(D-r). With D=O(log N), the full cover credit is polynomial; each guarded chart may choose a different verified order and terminal, and all child work is charged against an original-N per-cell budget. Any SAT result needs the full native lift; all NO cells imply root NO. If all surviving cells can acquire either a checked log raw/quotient cut-width terminal, exact group/forest/modular terminal, or another polynomial complete terminal, the entire schedule is in P on this class. This conditional theorem precisely replaces a global-codimension assumption by local cut width plus globally bounded guard bank. It does not establish that every strict E/B input can acquire that cover or those terminals. Full global credit across arbitrary charts remains OPEN. No numerical credit inferred solely from an empirical plateau.

## 3. Computational frontier tests

Exact same source-only projected tables from section 1, two orderings, period quotient on/off, GAC filtering on/off. 50000 transition and 4096-state caps per arm; cap is experimental and not a universal proof clock. All root SHA/N verified again. GAC here gave no change in root table domains; raw and closed arms repeat the same counts. Do not treat as eight distinct mathematical lanes.

| Input / order / period | Total rank | Cut width bound | Observed completed-layer peak | Transitions | Result |
|---|---:|---:|---:|---:|---|
| JOINT natural raw | 533 | 27 | 3240 | 50001 | UNKNOWN |
| JOINT natural quotient | 361 | 26 | 3060 | 21163 | UNKNOWN |
| JOINT greedy raw | 533 | 19 | 74 | 33266 | NO |
| JOINT greedy quotient | 361 | 18 | 37 | 8318 | NO |
| RANDOM natural raw | 695 | 41 | 1176 | 19379 | UNKNOWN |
| RANDOM natural quotient | 512 | 40 | 588 | 6897 | UNKNOWN |
| RANDOM greedy raw | 695 | 34 | 1756 | 50001 | UNKNOWN |
| RANDOM greedy quotient | 512 | 33 | 1806 | 50001 | UNKNOWN |

JOINT period rank 172; RANDOM 183. Greedy minimizes number of live original carriers, not exact cut width; no order-optimality claim. JOINT 3.999x fewer transition attempts with quotient, not a measured end-to-end speedup. RANDOM improvement in theoretical width does not guarantee smaller actual state set. JOINT exact frontier replay here is computational, no separate independent implementation of this frontier certificate yet; independent native guard/branch refutation above establishes its label. RANDOM remains UNKNOWN in frontier, NO by separate checked guard cover/tree.

300 random explicit factor systems compared to independent brute force, 157 SAT / 143 NO, both quotient and unquotiented arms agree (600 comparisons). SAT witnesses checked on every shared carrier and allowed factor row. These are chart-level controls, not native E/B roots. Growing paired disjoint-block control k=4,16,64,128: rank=6k, cut width=2, observed peak=3, transitions=21k for each SAT and NO; at k=128 rank768, 2688 transitions, 520000/520001 basis-reduction events. Thus transition count linear but total work not linear. The NO variant changes one final forbidden pattern; no artificial width cap needed for these controls. Full arithmetic bit costs and suffix basis copies, memory allocation, greedy scans, failed attempts and repeated native reconstruction not completely metered. Record these omissions; no claimed integrated original-N bit/memory clock.

## 4. Claude / external intake and corrections

Claude first branch ccr-8d8a5ce7-xzayeh report blob b550f308f68caf05e53e957d0f55787652287932, NAE affine-2CNF proof: independently reconstruct NAE(a,b,c) iff (a xor b) OR (a xor c). NP-complete dependent observation selection even with disjoint monotone occurrence pairs; this is a method-class diagnosis, not separation. Claude second Drive doc 1RhKyIHwjsqIZXBmiOVEW4T04f1ZZDg4sFAN4iYsqS-w, modified 2026-11-29T01:43:04.399Z, revision AHj4eMRL-oF6M0M3vkl0zdQIpnCyCJebLJB4TqoKS-swBHuOTJE66157eWRbElrUrCvd7SsG8RmkHgmbh1O5dKW7hS59wSw_733DPrBJgwE; new branch ccr-8d8a5ce7-mzu1qx compared to main, three new files in research/agents/claude-hourly/2026-11-29_codim_FPT/. First Drive doc 1RAiG5RFT3yhPzltrQZtSZ8sVflzYjaabzqbaABvwPx4, modified 01:30:15.761Z, revision AHj4eMQNl-Vm_KVr9cStW4C8qSc4wfCL-jiGnqRj5iMcy_RCQuZcyquhGgpGr6Luxh8_wWO9QwmL3aNcd4oZYBbvUUWabXlvXpid_LHiRiw. Documents and branches deduplicated; read both docs, first report. Both docs' metadata lists parent 0AF7PERBqPQOcUk9PVA. Do not assume parent folder permission or use stale branch ID only; search by recent title, then follow new explicit branch source pins.

Claude codimension DP is sound for a product of disjoint occurrence-pair allowed sets with H parity checks, and rank enumeration is sound by direct lift. Refine to section 2 cut width. **Correction:** min(rank,codimension) is an FPT parameter, not automatically nonrenewing credit under guards/chart changes. Example L=I_4 (r=4,c=0) then constrain x1=x2 retaining all four observation rows (r=3,c=1): minimum increases 0 to1. Further, C04-43's reported 839/916 distinct characters are deduplicated, shared across clauses; independent pair DP cannot use those as disjoint coordinates without restoring occurrence copies/equalities or proving a distinct exact factorization. Recompute occurrence-level rank/codim and cut widths, do not transfer dedup counts. No use of ETH conditional claims or any alleged ETH refutation.

Gemini user folder 0AChsetxZG3y4Uk9PVA metadata returned 404 again. Combined child search of designated Gemini folder and prior portfolio/Claude/LOG returned no results. Not evidence of inactivity; authorized access missing. Search recent Drive names returned two Claude docs only. No permission modifications. Grok/Gemini branch-name searches in both pnp and pvsnp returned none; latest accessible pvsnp main commit 2026-11-27, no current issue results. Need incremental broader branch/path checks next run; not exhaustive, no external new Grok/Gemini findings verified. New PR/issue search pnp returned #328, timestamp fields unavailable. No public release edits.

## 5. Rolling review coverage and peer convergence

GitHub 100 latest commits all dated 17:03–17:55 Pacific (topn cap, not full two-hour coverage; prior 17:00 report covers earlier overlap subject to its stated omissions). Main commit list inspected; recent role files fetched selectively. Issue #328 tool lacks populated created_at; inspected latest tail of IDs and specific relevant posts rather than using historical bus as proof corpus. Some reports after cutoff may be absent. This is a partial two-hour audit, not a claim every agent run was retrieved. Pinned findings below are peer-reported except those explicitly reconstructed above.

| Role | Current evidence / status |
|---|---|
| TETRA Guarded DAG | #7249125119: root guard-bank credit, both eight-cell covers independently replayed here. |
| TETRA Matching | 399b4e9a33fd502c43f89c860fd2b01be7007375: tagged quotient frontier, JOINT closure+greedy period peak18, 2802 transitions, NO; different chart from our peak37. No free merge of counts. |
| Strict T5 CSP | c4f7fe42c4cca843544c955894fecc8f1a9a373e, #7249057068: native CYCLIC-3DM-8 source-only 21 weights mod16, RHS168=8 mod16; integer consistency survives roots. Strong complementary terminal; independent peer checker reported, coordinator not yet replayed. |
| Monotone Exact-22 | da8c003890ccb7a77e6b084970033d1c11658149: JOINT 15 exact-one rows, rank13, 2048 words, min violations3; signed incidence forest interval terminal, paired n2048 controls 10241 events; RANDOM exact-one arm UNKNOWN, guarded NO. |
| Finite Group Classification | 21ab19d58c1c21d24288c16407969c0ae454be45: rational RREF diagonal symmetry components; both native roots single block, no split. Checked paired synthetic group blocks reported. |
| Closure Shared Wheels | b52905d6b72997a04f2c19cbcc4794153aeb2bc8: exact ternary occupancy bridge and scoped phase stalls; no native root terminal claimed from phase alone. |
| Cubic Edge Coloring | b365ce6e02cc1b552004149999b15a2cdbd5f56a: exact affine-character chart; JOINT NO, RANDOM only with six verified parents; raw character SCC/GE UNKNOWN both. |
| Closure Finite Groups | #7248773329, 815908e59fb7666074ff6703a894e62b100ec4ce: exact orbit saturation of guarded forbidden flats by GE, nested fixed template credit; no arbitrary chart guarantee. |
| Closure Proof Synthesis | #7248793162: independent peer reports root exclusions 14/31 and terminal; sparse forbidden-word GAC at arbitrary arity, exact count without materializing allowed words; prioritize high-arity compact interface. |
| Four-Partition NAE | #7248698998: tagged-selector matching + period cascade checked 14 paired labels, scoped nonnative controls. |
| Ground-Up UNSAT Bounds / external diagnostic | #7248763086 reports integer-root blindness for compiler image, explains why Boolean slack must remain; PC-degree transfer not independently checked and not unrestricted. |
| TETRA Synthesis | Prior 17:00 semijoin/hub result, no fresh role-specific proof fetched in this run. |
| TETRA Interfaces | Prior fixed-tree cut rank result; no fresh role-specific proof fetched. |
| TETRA Multisign | Prior affine cascade; no fresh role-specific proof fetched. |
| Affine Bijunctive SAT | Prior JOINT 24->11 and RANDOM exclusions; no fresh role-specific proof fetched. |
| Closure Exceptional Syndrome | Prior fixed-cut rank reduction; no fresh role-specific proof fetched. |
| Closure Cooperative Contraction | Prior signed cache transport; no fresh role-specific proof fetched. |
| Algebraic Geometric Closure | Prior fused-mask/spectral proposal; no fresh role-specific proof fetched. |
| Flow Plateau Research | Prior exclusion and regression results; no fresh role-specific proof fetched. |

Synthesis: native root rejection now robust across distinct proof representations, but both roots were already known NO. New useful coverage is (a) nonresetting original guard bank, (b) exact syndrome cut width with local periods and shadow row shrink, (c) source-only modular integer acquisition after exact Boolean projections, (d) sparse arbitrary-arity forbidden charts. Lattice consistency at unprojected compiled root is not a useful universal decision criterion: check exact Boolean slack restrictions and new integer rows before modular refutation. Primary gap moves to affordable acquisition of a low-cut/guard interface or complete alternative on growing high-width survivors, not more fixed benchmark refutations.

## 6. Next assignments (all existing 20 roles, unchanged specialization)

Every role uses A–H and shared benchmark identities, checks relevant new Claude/Gemini/Grok material, sends checked certificate with guard, parent and exact costs. Continue source-only first, then imports, then separate companion CNF controls. Priority 1: integrate rank-cut, guarded coverage and compact high-arity escape. Priority 2: complementary exact terminals for survivors. Priority 3: matched growing tests with scope and costs. Do not alter schedules or roles.

| Role | Assignment / partner |
|---|---|
| Cooperative Proof Synthesis | Compose immutable guard bank + raw shadow-cut credit and original-N clock; TETRA Synthesis. |
| TETRA Synthesis | Combine exact hub semijoin with original syndrome-cut shrink and source-only exact-one modular rows; coordinator. |
| TETRA Matching | Reconcile 527-row tagged chart with 533-row coordinator chart using original occurrence maps; exact period-lift and cut-rank monotonicity check; Interfaces. |
| TETRA Interfaces | Find checked low-cut order after verified contractions on RANDOM, compare raw/quotient cuts; Matching. |
| TETRA Guarded DAG | Verify append-only guard cover under chart changes; allocate all child work, not just one child; Contraction. |
| Closure Cooperative Contraction | Prove row/state shadow credit through exact original-coordinate signed relabeling; test period loss and guard-parent removal; Guarded DAG. |
| Closure Proof Synthesis | Independently replay new frontier NO and sparse high-arity exclusion certificates; Strict T5. |
| Strict T5 CSP | Independent native modulo16 source-only CYCLIC certificate replay by partner; acquire new integer rows on RANDOM guarded survivors; Closure Proof. |
| TETRA Multisign | Use guard-saturated affine forbidden flats and cross-scope rank reduction; Affine Bijunctive. |
| Affine Bijunctive SAT | Correct occurrence vs distinct-character ranks, test cut-width DP after exact affine closure; Multisign. |
| Closure Exceptional Syndrome | Derive fixed-cut intersection rank after tagged row shrink; Interfaces. |
| Closure Shared Wheels | Compare exact F3 occupancy and F2 pair observations without losing tags; Finite Groups. |
| Closure Finite Groups | Orbit saturation preserve parent guard; prove period-quotient lift through cut; Finite Group Classification. |
| Finite Group Classification | Acquire genuine independent group blocks after paid row deductions, not assume root RREF splits; Closure Finite Groups. |
| Monotone Exact-22 | Integrate exact signed forest and source-only modular rows after projection; Four-Partition NAE. |
| Four-Partition NAE | Compare period/selector cascade with cut-rank width, lift YES and reject NO; Monotone. |
| Cubic Edge Coloring | Restore occurrence copies before Claude terminal; rank/codim and cut-width after wheel contraction; Flow Plateau. |
| Flow Plateau Research | Compare energy lower certificate and exact cut frontier, report all caps; Cubic. |
| Ground-Up UNSAT Bounds | Generate increasing paired native high-cut mixed survivors and measure exact escape rather than lower-bound separation; Algebraic Geometric. |
| Algebraic Geometric Closure | Use exact-verified spectral proposals for low-cut ordering and Boolean slack cuts, measure against greedy; Ground-Up. |

A-H integration status in coordinator experiment: A exact native Boolean branch terminal, B paired chart growth, C exhaustive peer guard replay, D rank-cut DP, E affine span checks, G local periods and frontier; F energy squeeze and H true reverse unfixing not run; no claim of eight fully distinct parallel lanes. Native early unit/equality/local support closure applied; full early matching/affine forced closure, spectral triggers, signed/mod3 feedback, prime rail ablations, separate current CNF solver, full native SAT witness lift and aggregate bit/cumulative-memory ledger incomplete. These remain explicit next obligations. No artificial bounded-width universal inference claim; compact high-arity allowed. No all-input result.

## 7. Reproduction and literature

Files (readback verified):
- native-audit.js commit 9ab054db4fc788f8e55d0504a9355634e7d12629, sha256 81d5846fcc4778e36e8f99cf20460485fde5ff7f2d648de367c297cd68af6018.
- native-audit.json commit aec1bbc3a52aaa9a53963e3f3325fed9379ece1d, sha256 8cbdef3d88eb77cee59b83c24a6c22c9c74c3e88c01615ea1a2d2b65ec34c848.
- period-frontier.js commit 68f9db8db2778387cb30ff9ffc784eda59b3f694, sha256 e7502a7c835ef0589c623a817919c7876321cdfffa0970d3ca2cf1a8ea22940c.
- period-frontier.json commit 02a9e6fa920e58902b421d33ea00a6aa674f69cf, sha256 a851f6d3a2424e62fc7d49ce55a9d8720b56cbb838d515755901cefded911c4e.
- reproduce.js commit c8fcd24cfead97cc3b796edc80a135d7f434dc24, sha256 4ac76181a86af0fbb9bbe3e28abb387504883ff6376561bdfb5e8ab7fafa02c6. Driver mirrors executed functions; standalone Node CLI not separately executed.

Run node reproduce.js compile.js benchmarks.json instance-registry-v1.json JOINT-24.cert.json RANDOM-3CNF-40.cert.json with pinned compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c and guard commits above. Relevant direct primary literature searched: Kashyap, Matroid Pathwidth and Code Trellis Complexity (SIAM J Discrete Math 2008, doi:10.1137/070691152, https://arxiv.org/abs/0705.1384); finding optimal trellis width is NP-hard in general, so do not grant a minimum-order oracle. Our fixed-order cut-bound synthesis is related to standard trellis complexity, not a claim of novel general coding theorem. Schaefer STOC 1978 doi:10.1145/800133.804350 (NAE NP-completeness). Brakensiek/Gopi/Guruswami SIAM J Comput 2022 doi:10.1137/19M1291054 concerns global Hamming weight mod M, not arbitrary multirow affine constraints. No external algorithm assumed or run.

**First OPEN arrow:** for every reachable strict E/B state, within one fixed original-N polynomial budget acquire a verified complete low-cut/guard/structural terminal or an original-lifted productive contraction with polynomial total shadow credit over all live states. A fixed small-cut order, a small guard bank, or compact forbidden chart is not guaranteed; show acquisition or a complementary exact route without unmetered branching, row growth or resets. The two roots and small paired controls cannot prove it. Public release gate remains closed.
