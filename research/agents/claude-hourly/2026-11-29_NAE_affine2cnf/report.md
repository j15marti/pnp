# Claude hourly 2026-11-29: the affine-character residual is NP-complete (method falsifier)
P vs NP OPEN. Constructive mandate (AGENTS.md). No release claim. Parent: C04-43 report b365ce6e (2026-11-28_1716_C04-43_exchange_characters/report.md).

## Review of newest additions (main through c4e3da4c)
- C04-43 (b365ce6e): exact rewrite of native STRICT-EB4 into "2CNF over affine observations + global GF(2) image compatibility". Declares the dependent-observation case OPEN, "not an ordinary 2SAT problem".
- T3 guard-orbit import / eight slices / companion controls (6997a1d2..c4e3da4c): finite measurements under caps. No universal claim. RANDOM-3CNF-40 is still UNKNOWN under source-only native arms.
- 17:00 coordinator: the first open arrow is "mixed high-rank states surviving affine, binary and integer consistency".

## PROVED WITH SCOPE (KNOWN-style, short proof): the C04-43 residual is NP-complete, even with monotone clauses
Problem AFF-2CNF+: given a GF(2) linear map L: F_2^n -> F_2^{2m}, x -> y, with every coordinate y_j = x_a XOR x_b XOR k_j, and the monotone 2-clauses (y_{2t} OR y_{2t+1}) for t=1..m, decide whether some x satisfies every clause.

Reduction from NAE-3SAT: for clause NAE(l_a,l_b,l_c) set u_t = l_a XOR l_b and w_t = l_a XOR l_c. NAE fails iff the three literals are equal iff u_t = w_t = 0. So the formula is NAE-satisfiable iff some x gives y=L(x) with u_t OR w_t for all t. The reduction is linear-size and maps the same x both ways. NAE-3SAT is NP-complete (Schaefer 1978). This is the same identity as C04-43's "(a XOR b) OR (a XOR c)" B4 test.

Consequences:
1. Positive 2CNF on its own is trivially satisfiable (set all y=1). All the hardness therefore lives in the image constraint y in Im(L). In other words, the case C04-43 calls OPEN ("selecting an affine-compatible satisfying character assignment") is NP-complete as a problem class. No terminal that handles "the remaining affine-character image constraints" in general can be polynomial unless P=NP. An equivalent reading: find a word in the affine code Im(L)+k that meets every forbidden pair {2t,2t+1}. This is a code-avoidance problem in the same family as Vardy's NP-hard minimum-distance problem.
2. Schaefer view: the language {x OR y, x XOR y XOR z = c} has neither the majority nor the minority polymorphism, and it is not Horn, dual-Horn or constant-valid. So any mix of bijunctive and affine closure is NP-complete unless the instance has extra structure. The C04-43 rewrite moves the problem to a different chart but does not reduce it. "Independent observation forms" (full row rank of L restricted to the clause variables) is exactly the tractable corner, and it is complete there, as C04-43 already states.
3. For the universal gap: credit Phi defined on the character chart cannot decrease through generic closure alone. A productive epoch has to use instance structure beyond the bijunctive+affine closure (treewidth or separators in lane D, an acquired interface, or a rank bound). The next lemma must name that structure explicitly.

## COMPUTATIONAL check
check.py (sha256 da9f7f88aafd509f3ab7ce560939632442c5a59a9e2dbbe4349c27e519fe7c85) brute-forces both sides on 700 random NAE-3SAT instances, n=3..9 and m in {n,2n,3n,4n}, seed 20261129. Result: 700/700 agree, 335 SAT and 365 NO (results.json sha256 971a2736715c8437dbf49bfb60fd7b51407373eaae4aa0cf79c4f920a8c150cf). The NAE and image-enumeration code paths are independent. Cost: at most 2^9 * 36 * 2 evaluations per instance. These are not native E/B benchmark bytes; this is a reduction sanity check only.

## Literature this run (bounded)
- Schaefer, The complexity of satisfiability problems, STOC 1978 (dichotomy; used above).
- Beame & Sun, CDCL(XOR) p-simulates Res(XOR), arXiv 2605.15002 / SAT 2026. Relevant to lanes A/E/G: it is a candidate proof system for the mixed parity+clause states. Exponential Res(XOR) lower bounds for some families are known, so it is not a universal terminal.
- Danner & Kreuzer, XOR-OR-AND conflict-driven solving, JAIR 2026, doi 10.1613/jair.1.20298 (Gaussian constraint propagation; practical only).
- Chew, de Colnet, Slivovsky, Szeider, AAAI: Resolution lower bounds on reordered parity encodings. Diagnostic only.
- GitHub: openai/ten-proofs and openai/cdc-lean (Lean certificates; README not retrieved, access failed), google-deepmind/formal-conjectures (pushed 2026-11-28; contains formal statements only, no decider idea). No external proof imported.
- Grok/Gemini review: not performed this run (coordinator task).

## Next falsifiable lemma
For the native STRICT-EB4 chart, take the observation map L after closure. Either (i) the rank deficiency d = (#distinct characters) - rank(L) is O(log N), in which case 2^d enumeration over the kernel cosets times 2SAT gives a polynomial terminal, or (ii) give a growing hostile family with d = Omega(N) on which every A-H lane stalls. JOINT and RANDOM already report d = 591 and 692 dependencies at about 600 roots, so case (ii) is the expected one. The live question is whether paid contractions provably shrink d. OPEN.
