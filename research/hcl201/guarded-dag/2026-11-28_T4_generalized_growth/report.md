# T4 generalized growth laws | 2026-11-28 Pacific

Status: SCOPED THEOREMS AND ROOT STRUCTURAL AUDIT; P versus NP OPEN; public release BLOCK.
User redirection: focus on generalized equations and generalized lower bounds. Retain constructive-only objective. This is a focused mathematical follow-up, not a fresh full five-lane decision run.

## G1: exact additive growth
In the group Z^m x F_2^g let v_i=(A_i,G_i), where x_i in {0,1} is independently selectable. Start S_0={0}. S_(i+1)=S_i union (S_i+v_(i+1)). M_i=|S_i| and rho_i=|S_i intersect (S_i+v_(i+1))|/M_i give M_n=product_i(2-rho_i). For 0<=rho<=1, (1-rho)/2 <= ln(2-rho) <=1-rho. Thus polynomial-size unfiltered signatures are equivalent to sum_i(1-rho_i)=O(log N). A constant rho<1 across linearly many bits is exponential in their number; its comparison with N requires the actual encoding growth. This is a support-count identity, not a cheap oracle for rho.

## G2: two-sided lattice rank bound
Let A be an integer matrix with each original row the sum of at most k signed physical Boolean contributions, constants omitted; G binary. Let q=rank_Q(A). Take a basis H of the integer column lattice of A; A=HC with integral C whose columns generate Z^q. Reducing C modulo 2 has rank q, since its columns generate Z^q and therefore generate its mod-2 quotient. Set s=rank_F2([C mod 2;G])-q. Choose s rows J of G extending the C-mod-2 row span. The exact key (Ax,Jx mod 2) determines (Ax,Gx mod 2): recover Cx uniquely from Ax, then all tags from its parity and Jx. Select q+s independent columns of the stacked binary matrix; their 2^(q+s) subsets have distinct binary images and hence distinct full keys. Conversely q independent ORIGINAL rows of A determine Ax, each with at most k+1 integer values; additional tag coordinates have at most 2^s words. Hence
2^(q+s) <= |{(Ax,Gx): x in {0,1}^n}| <= (k+1)^q 2^s.
For fixed k and polynomial explicit input, exact unfiltered dictionary size polynomial iff q+s=O(log N). HNF/SNF and rational solve with polynomial bit complexity suffice for acquiring the lattice coordinates, using Kannan-Bachem 1979 (https://doi.org/10.1137/0208040). No arbitrary nonlinear affine substitution over integer sums, feasibility filtering, or universal low-rank acquisition assumed. For k=4 the bound is 2^(q+s)..5^q*2^s. Prefix supports inject into final support by choosing a fixed suffix, hence output-sensitive direct dictionary construction takes O(n M poly(N)) bit work with exact deterministic key comparison. Explicit enumeration must output at least M records. This is not a lower bound on algorithms avoiding the dictionary.

## G3: fixed-target continuation equivalence
For independent disjoint blocks P,Q of additive signatures let S_P,S_Q be their exact attainable supports, target b, and L=S_P intersect (b-S_Q). Under exact continuation testing over ALL suffix assignments, live keys in L induce nonempty, disjoint continuation sets, hence distinct equivalence classes. Every dead key induces the same empty continuation set. Exact number of deterministic residual-response classes is |L|+1[S_P minus L nonempty]. At least log2 of this number bits are needed to identify such an exact response class. For the matching submatrix indexed by live keys and one complementary suffix representative per key, the matrix is an identity; at least |L| separable rank-one factors are needed for exact real-valued matrix representation, and |L| monochromatic 1-rectangles for exact cover. This is a lower bound for a specified interface protocol, not unrestricted decision. A fixed UNSAT target may have no live keys. Exact live-count acquisition itself is not asserted cheap.

## Authenticated canonical root audits (no new decision claims)
Source pins: compiler 21b9d53fb8166c819b24e708656c742cd3c24f10; corpus e315349cd6c1fe3fa696504859f28312f6aab69a; registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c.
Native and CNF and map SHA-256 bytes recomputed using a faithful Python translation of the pinned compiler; all matched. Reproduction checker reads exact compiled bytes and checks hashes before processing. Source-only rank acquisition (map hashed, contents not used). Exact signed union-find, global-complement-equivalent balance row deduplication, exhaustive unary occupancy closure per original row. High carrier = more than two physical port occurrences after exact row deduplication. This is a root-scoped claim about the output of the deterministic structural audit, not a transported residual decision or new UNSAT proof. No gauge fixed. Affected original IDs all native vertices/ports/edges. No parents imported. Checker derives all carrier maps from native bytes.

problem_id: STRICT-EB4-v1
instance: EB-JOINT-24@e84a0ab6dc6f
instance_id: STRICT-EB4-v1:sha256:e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209
original_N_bits: 5363624
CNF SHA256 68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b
map SHA256 dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998
guard_id: EMPTY; residual_id: ROOT; original_ids: vertices 0..18930, ports 0..75723, edges 0..37861; parents: []
carriers=643; distinct balance rows=394; high carriers=25; unary deletions=0; occupancy word checks=6304; rank_Q=25; raw rank_F2=25. Exactly 2^25 distinct UNFILTERED global high-carrier demand keys, since all 25 integer columns independent. Not materialized.

problem_id: STRICT-EB4-v1
instance: EB-RANDOM-3CNF-40@8a18e86479df
instance_id: STRICT-EB4-v1:sha256:8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb
original_N_bits: 5027816
CNF SHA256 cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67
map SHA256 3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3
guard_id: EMPTY; residual_id: ROOT; original_ids: vertices 0..17764, ports 0..71059, edges 0..35529; parents: []
carriers=593; distinct balance rows=368; high carriers=41; unary deletions=0; occupancy word checks=5888; rank_Q=41; raw rank_F2=40. Exactly 2^41 distinct UNFILTERED global high-carrier demand keys, since all 41 integer columns independent. Not materialized. Raw parity rank misses one lattice direction.

## Executed controls and reproduction
300 seeded synthetic integer/parity systems (seed 271128, 1..8 free coordinates, row contribution limit 4); 1380 prefix recurrence checks; zero discrepancies against direct Boolean assignment enumeration and both rank bounds; lattice-normalized tag rank strictly improved over raw parity-row extension in 19 systems. These are finite structural controls, not solver completeness or SAT/UNSAT decision experiments.
Checker (executed locally against both authenticated native inputs; SHA256 of checker bytes e40ebed1b85ffb05d9f2988ae8cc32b0502d5af1d8319b64a7f0d78706b2d598):
https://github.com/j15marti/pnp/blob/d9fcfb57716023b8a70750409d995d39a8462934/research/hcl201/guarded-dag/2026-11-28_T4_generalized_growth/replay.py
To reproduce: recover pinned corpus and compiler from source pins; generate each case with node compile.js benchmarks.json CASE CASE; write that case's exact stored dimacs string to CASE.cnf; retain .eb.json and .map.json. Run python replay.py DIRECTORY with sympy installed. Hash validation stops on mismatch. Structural rank work polynomial by exact GE and bounded row supports; measured occupancy checks above, no physical cumulative memory or unified full bit tariff measured. Synthetic enumeration deliberately bounded; not used in proof. No fresh native/CNF decision attempt, five-way experiment, spectral run, peer import, or manuscript change in this focused follow-up.

## Next universal constructive target
Use G1-G3 to distinguish growth of new exact information from syntax compression. Seek paid cut-specific logarithmic effective width or a complementary contraction/terminal, with deterministic decomposition acquisition and all branches charged. In particular do not confuse the global unfiltered rank with the exact live interface count; do not use arbitrary favorable decomposition as free advice. Partner Closure Cooperative Contraction: derive source-computable bounds on live compatibility classes after each verified projection or joint period quotient, and show all failed probes and reconstruction fit original-N reserve. First OPEN arrow: universal polynomial acquisition of one productive alternative. No public release, no task or schedule change.
