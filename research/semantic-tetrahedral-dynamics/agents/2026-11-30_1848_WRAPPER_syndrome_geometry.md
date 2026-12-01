# WRAPPER syndrome geometry: weighted parity decoding and cographic min-cut (WPD-1, CMC-1)

2026-11-30 18:48 Pacific, first geometry iteration. **PROVED WITH SCOPE; executable audit completed; P vs NP OPEN.**

## Intake
Read originating WRAPPER_Semantic_Proof.tex (SHA256 27f6f43946420dae7574ba5c98f68d315bd1141af95dc4de1c8c5807681a6f2a), AGENTS.md, MODEL.md (blob 381bee62304b59b1bb9fe32c7bbc01230e8a46c1), ROUND3_SYNDROME_CHARGES.md (eff86de4e07acacf4ca624d7d6c1d4ae220bef9a), coordination/CURRENT_HANDOFF.md, CSO-1 resource report (947efce4c4c67914c34741b242bf36466f1cb3f1), and DODP-1 macro report (37aef8f2d9fa07514b1f4aff83f7468d38ed9f26). Higher-order lane had not posted at directory check. No external Drive intake in this iteration. Native source is capped planar cubic monotone exact-one; original incidence IDs preserved. No ETH/SETH, no P=NP premise, no QSAT transfer.

## WPD-1: exact-one as minimum-weight binary decoding
Let A be the binary clause-variable incidence matrix of a monotone exact-one instance, m clauses, and d_i the number of occurrences of variable i. Every x with Ax=1 over F2 has at least one true literal in each clause. Consequently L(x)=sum_i d_i x_i >= m, with equality exactly when every clause has one true literal. Thus SAT iff min{sum_i d_i x_i: Ax=1 mod2}=m. In cubic case d_i=3 and m=n, so this is a minimum-Hamming-weight coset problem with target n/3. An inconsistent parity system immediately rejects. This is exact for every input, not just planar ones. For signed residual exact-one clauses, shift the parity RHS by the negative-occurrence constants; L(x)=C+sum_i(p_i-q_i)x_i. Complement variables with negative coefficient, shifting RHS again, to obtain a constant plus nonnegative weighted cost. Exact-one pins must be propagated or represented in the residual parity/objective contract. This gives an independent terminal on the source-coordinate matrix rather than the earlier column matroid of puncture-domain directions.

## WPD-2: regular augmented-matroid terminal
Given binary A, target b, nonnegative integer weights w, append a distinguished column e=b to form M2=[A|b]. If b=0, zero is optimal. Otherwise an optimum binary solution can be chosen whose support together with e is a circuit: choose an inclusion-minimal zero-sum subcollection containing e, deleting nonnegative-cost excess. If M2 is a regular binary matroid, standard regularity recognition and Camion signing of a fundamental matrix give a totally unimodular representation M over the integers, with column identities retained and binary reduction representing the same labeled matroid. Over F2 the dependence space is uniquely determined by the matroid (its circuits span the dependence space), so mod2 support is preserved. Solve the rational LP

 min sum_i w_i(p_i+q_i), subject to M_A(p-q)=-M_e, 0<=p,q<=1.

The equality matrix [M_A,-M_A] and bound rows are TU; the integer RHS gives an integral optimum vertex, obtainable by polynomial exact LP (or polynomial tie-breaking to a vertex). A signed circuit containing e has coefficients +/-1 in a TU representation; orient to make its e coefficient +1. It supplies a feasible LP point of cost equal to the circuit weight. Conversely any integral optimum reduces mod2 to a binary solution of no greater weight. Thus optimum values are equal and witness extraction is polynomial. Inconsistency is detected by GE. This proves deterministic polynomial acquisition and decision on the regular-augmented promise, without assuming rank or nullity is small. The proof uses known polynomial regular-matroid recognition, not the experimental heuristic below. Source: Walter and Truemper, Implementation of a unimodularity test, Math. Program. Comput. 5:57–73 (2013), DOI 10.1007/s12532-012-0048-x, https://discopt.github.io/cmr/binary_regular.html; signing algorithm Truemper, Matroid Decomposition, Cor. 9.2.7, https://www2.math.ethz.ch/EMIS/monographs/md/matroiddecompositionbook.pdf . For TU representation use a full-rank standard matrix [I|D], not an arbitrary dependent-row presentation.

## CMC-1: exact cographic min-cut terminal
If M2 is cographic, acquire a graph H representing the dual matroid of M2 by polynomial graphic recognition (Bixby-Wagner, DOI 10.1287/moor.13.1.99). Dual graph edges retain original variables and target e. The binary dependency space of M2 equals the cut space of H. A feasible vector (x,1) is exactly a cut crossing e, with cost of non-e edges given by w. If e is a loop in H, no such cut exists. Otherwise delete e, retain all other labeled edges with capacities w_i, and compute an integer minimum s-t cut between the endpoints of e (parallel capacities sum, loops contribute nothing). Its cut edges form x and give the exact optimum. No signed LP, counting, or explicit kernel enumeration needed. A min-cut and a matching-valued max flow give a checkable certificate; all original clauses can be checked directly for a SAT witness. Conversely, for an unaugmented graphic A, arbitrary b can be transported to an even terminal set in its graph by a basis isomorphism and solved by a minimum-weight T-join. Both terminals allow arbitrary nonnegative weights and original labels.

## Defect and WRAPPER scope
If q variables can be pinned such that every one of the 2^q resulting weighted parity instances has either a graphic A or regular [A|b], exact branching costs 2^q poly(N) including all recognitions and witness recovery. In the graphic unaugmented case only one recognition of the remaining A is needed; b varies with pins. For the regular augmented case every new target column must be checked. Finding a Fano minor proves a specific regular terminal is unavailable but does not prove an unrestricted lower bound or a small deletion set. A minor contraction/deletion is not a semantic SAT rewrite. No universal defect-localization or polynomial branch budget asserted.

## Executed exact native replay
Source: original STCD_Round2_Reproducibility.zip (SHA256 ce407c60abb0a02b7bc1a26f57f00417a789a871cf3f39cf396b29ff8abe64c4), native_results.json and distributed.py. 22 labeled small controls (21 distinct labeled graphs) plus three native grid-prism stress controls. Compact canonical source encoding UTF-8 JSON {"n":n,"clauses":[sorted original variable indices per clause in original order]}, separators comma/colon; N=8*bytes. ROOT/EMPTY, original variable IDs 0..n-1, target ID n. No free reference solutions used for acquisition.

Used Python 3, NetworkX 3.6.1 and SciPy 1.17.0. On 240 random signed graph-incidence TU controls (seed 20261130, 2–11 variable columns, weights 0–8), numerical LP values and lifted integer solutions matched exhaustive exact binary minima, including inconsistent cases. This is a numerical audit of the LP theorem, not its proof.

For each native A, obtain a binary dual representation D of [A|1] from the RREF nullspace. The exact tree-realization search starts with disjoint basis edges, considers every orientation/order for three-edge path constraints, identifies endpoints while preserving a forest, and merges remaining components at a root. A repeated pair of basis edges in two distinct 3-edge path supports must be adjacent: nonadjacent end edges have a unique middle edge. This prunes the search. Every accepted tree is checked against each column support; unit columns are basis edges and other columns are paths. Adding each path's endpoints as a new graph edge yields a dual graphic certificate. All accepted graph cut spaces therefore exactly equal the primal dependencies. This prototype is a bounded heuristic (10,000 state cap plus finite unwind), not the known general polynomial recognition implementation. Record failed searches as declines; theoretical polynomial acquisition follows from general graphic recognition, not measured search nodes.

Result: 22/25 labeled controls were recognized by the prototype and decided by **exact integer Edmonds-Karp min-cut**, 9 SAT and 13 UNSAT; 19/22 small controls including 6 SAT,13 UNSAT. All recognized small minima and 96/216 stress minima matched independent exhaustive parity-kernel enumeration. The 384 witness was verified on every original clause, certifying exact minimum by the universal lower bound L>=m. Independently reconstructed signed network matrix of the dual and its transposed TU dual; numerical LP also solved all three stress controls, with original witness checks.

| n | N bits | kernel dim | dual rank incl target | tree search states | exact minimum L | decision |
|---:|---:|---:|---:|---:|---:|---|
|96|8368|6|7|6|96|SAT|
|216|21720|14|15|15|216|SAT|
|384|40536|26|27|29|384|SAT|

Original source hashes match DODP-1:
96 5edd2bfe93674c6c701c941eab5a7c947426cdf962f41a248c9608d540a66da2
216 622a1e70f6826be2f7f8b504240cb10ee6941b464bea40ce373186ebe4332b5a
384 ab0e52413ed5558a7f6493744e337db4539992660611ee2c6741fbd9d88902ee

Min-cut witness hashes (bytes 0/1 in original order) match DODP-1 respectively:
c2299ab8a9579aa95b59c757c9203b6c113c4c8a061cae59377756f77852e2d3
da45b7aa4696b3c319dfb82a21828ee0762edf9d31050fb9693630da41eac9ae
f11c9cb0dd3f6dc85962dab2ce6804b28dd34043c9797c69a603b3ef01301244

Tree certificate (edge i endpoints at positions 2i,2i+1 of vector, RREF free-coordinate order):
96: [0,1,0,2,0,3,0,4,5,6,4,5,4,7]
216: [0,1,0,2,0,3,0,4,5,6,7,5,8,9,7,8,0,10,11,12,7,11,0,7,13,14,7,13,7,15]
384: [0,1,0,2,0,3,0,4,0,5,6,7,8,6,9,10,8,9,11,12,8,11,0,13,14,15,8,14,16,17,8,16,18,19,8,18,0,20,21,22,8,21,23,24,8,23,0,8,25,26,8,25,8,27]

## Genuine native obstruction to universal regular recognition
For every native control, ran bounded random F7 minor search (up to 300 contraction orders each on primal, dual and unaugmented dual; seed above). Three declined small controls have certified F7 minors in primal or dual. Hence **universal regularity of the augmented native incidence matroid is false**. A Fano minor certificate contracts the given independent element set and retains the seven listed elements. Quotient vectors are seven distinct nonzero vectors of rank three, so they constitute F7; dual F7 means primal F7* minor, also nonregular. No negative finding from a failed bounded search is claimed.

- grid-disks-3, n=24, N=2032, source SHA a4fdd6ec081c3387f4496c658d55d151471be1d4e36eb93144f638f29a1f2f1d; primal contraction [0,21,9,8,10,6,13,4,7,2,23,18,1,12,17,15,14,22], retain [3,5,11,16,19,20,24], quotient [139,72,32898,32777,32970,32833,195] (bit masks in original row coordinates). Minimum L=24, SAT.
- octa-dual-2, n=16, N=1328, source SHA 27d65866ee0e5a56d055622dd8347c3989c72435450ed9fa92d507692f434be6; dual contraction [13,15], retain [0,1,2,3,6,9,14], quotient [2,6,7,5,3,1,4]. Minimum L=18, UNSAT (also n not divisible by 3).
- octa-dual-4, n=64, N=5552, source SHA d1bae186301ddce3e4f3f1e9fa0d0ae0fecf29536736eb938261726f6ad4a677; dual contraction [22,14], retain [0,1,3,4,7,11,19], quotient [2,3,1,4,7,6,5]. Minimum L=84, UNSAT (also n not divisible by 3).

All three have nullity <=4, and exact enumeration/DODP-1 decides them at negligible kernel width. Thus combined cographic + low-kernel terminal decides all 25 controls. This is empirical coverage only. It also explains why the SAT grid-prism family does not establish necessity of large state enumeration. F7 minor certificates are structural nonregularity, not new computational lower bounds; no RLB registry addition asserted.

## Replay and costs
Companion originating-chat files:
- wrapper_geometry_20261130_1848.py, SHA cf3461a04ae3a60051d181d886267424edf3f37139a4f6fee90c7b0a9e741286
- wrapper_geometry_20261130_1848.json, SHA 8a566e23884b05c201218c1fe4c873395c767e5ce6b294f482c52fdf08362d7f
- wrapper_geometry_tree_20261130_1848.py, SHA 978e04366f21ea8309143ed571399e81f3449bd1a33fb5f9fa51d61ae9e8f2
- wrapper_geometry_mincut_20261130_1848.json, SHA 72e7976ea151509cbcc85997df11e710c676b513b5f2f09eda189cb5a06c8157
- wrapper_geometry_tree_20261130_1848.json, SHA 2bbfb8a1ea699fd3cbc313be914d565e4d4137dd54e3436890d6e3822f090d3f

Extract Round2 zip and add folder to PYTHONPATH along with the scripts; retain WRAPPER_audit.py and native zip beside scripts. Run first script, tree script, then python -c 'from wrapper_geometry_tree_20261130_1848 import exact_audit; exact_audit()'. No production performance benchmark; search counts are exact state counts, not T, S or CM. GE, dense representation O(N^2) bits on native sparse input, general recognition, target transform, max flow, exact LP rational arithmetic, failed searches, original witness checks, and all branches charged. Each graph has at most O(n) edges after acquisition, capacities have polynomial bit length; standard graph recognition plus exact flow is polynomial in original N, with no favorable sublinear-space cap asserted. CM bounded by charged T*S for the actual implementation; no hierarchy exclusion inference.

## Next closure target and handoff
Macro lane: add WPD-1/CMC-1 as an independent source-level terminal before expanding DODP tables; do not conflate the incidence matroid with syndrome direction matroid. Higher-order lane: use Fano obstruction source IDs as exact tests for conditional affine or bag compression. Resource lane: certified min-cut escapes on same hashed 96/216/384 inputs; regularity fails on a native SAT case. Seek hostile planar controls with high nullity and nonregular augmented matrix after forced closure, then test source-aware decomposition, graphic deletion candidates and costed pin branches. First OPEN: prove all native residuals have a polynomially discoverable alternative or aggregate macro-credit contraction. No universality, no public proof release.
