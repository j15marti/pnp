# GFC-2: arbitrarily many rank-three seams with no full graphic chart
2026-11-30 21:40 Pacific, companion to RGS-1/GFC-1 (2cea4b6510f212a79a3097959cfb8b170ad3057b). PROVED WITH SCOPE / COMPUTATIONAL. This supplies an analytic separation from full four-terminal graphic chart recognition, not just bounded-recognizer decline.

## Theorem
For every q>=1 there is an abstract weighted binary syndrome system with a K5 graphic host, q rank-three finite seam tables, full local projection rank three on every seam, and global nullity 2q+7, such that no simultaneous full six-vector graphic chart exists under ANY choice of omitted nonzero vector per seam. Yet guard-first GFC has an acquired rank-one guard and solves all seams jointly with exactly two signed T-joins. This family is not a native planar cubic SAT reduction.

Construction: let host columns C be all ten edges of K5, represented as binary incidence vectors on vertices 1..5. Let H=span(e1+e2,e1+e3), a triangle plane; d=e4+e5, a disjoint host edge. Adjoin q-1 independent fresh syndrome coordinates g_1,...,g_(q-1), and g_q=sum of those (g_1=0 for q=1). Define b_i=g_i for i<q and b_q=g_q+d. The seam I_i=H+span(b_i) has dimension three. Its word is s_i=v_i+u_i b_i, v_i in H and u_i a bit. Give each seam arbitrary finite signed integer cost f_i(s_i). For any target t in host span, the fresh-coordinate equation forces u_1=...=u_q. Both common values are attainable, because sum b_i=d in host span and the host spans every v_i. Each v_i has two free independent bits, and the common bit is independently free; every local projection rank is three. The expanded affine system has 10+3q columns, rank 4+q-1=q+3, nullity 2q+7.

Guard-first recognition: choose the unique shared u_i observation (rank one), retain only H minus zero per seam; these are parallel copies of the same three K5 triangle edges. Partial graphic chart is direct. For common guard value g, target shifts by gd; each seam has four exact costs on H, compiled by AST into a private signed ternary star. Solve two T-joins, take exact minimum, lift.

## No full graphic chart: contraction proof
A rank-three four-terminal chart must retain six of its seven nonzero vectors. For every choice of six per seam, choose one retained coset vector c_i=b_i+h_i with h_i in H from each seam i=2,...,q; such a vector always exists since four coset elements exist and at most one is omitted. The c_i are independent modulo host span because any q-1 of g_1,...,g_q are independent (q=1 uses empty set). Contract these columns in the hypothetical graphic matroid. Contraction of a graphic matroid is graphic, and the restriction on the ten host columns remains the simple rank-four M(K5) since contraction span intersects host span trivially. In the quotient b_1 is congruent to d+sum_{i>=2} h_i. Thus the first seam's entire 3-space is congruent to H+span(d); its six retained nonzero vectors remain distinct, and all lie in host span.

But only four of the seven nonzero vectors of H+span(d) are host columns (three triangle edges and d; the other three are weight-four combinations). At least two of the six retained vectors are not parallel to any host column. This is impossible in a graphic extension of M(K5) with unchanged rank: the host subgraph must be connected on five nonisolated vertices (connected simple rank-four matroid, ten distinct edges), hence complete. Any nonzero vector in its span is a graph edge only if parallel to one of those ten edges. A new edge outside the five-vertex component would increase rank or be a loop. Contradiction. This proves all possible full chart choices fail, even allowing arbitrary alternative representations and orientation choices; not merely that all seven directions cannot be present simultaneously. No assumption about local costs or matching signature tie.

## Executed audit
Seed 214100+q; K5 edge weights -15..19, seam table values -40..40. Exact signed T-joins versus independent min-plus DP over 16 host parity states in each of the two guard branches. Witness syndrome and recovered original cost independently checked. For q<=5 enumerate all four coset contraction choices per seam other than first; for larger q, 20 deterministic random choices, all seven omitted-vector orientations checked each time (the universal proof above does not rely on sampling). Results (q, nullity, quotient orientation checks, exact minimum):
1,9,7,-72
2,11,28,-91
3,13,112,-118
4,15,448,-167
5,17,1792,-114
16,39,140,-340
64,135,140,-1590
128,263,140,-3299
All two matching calls, zero discrepancy. Largest q128 branch optima -3287,-3299, 394 expanded affine columns. Counts of shortest-path matching distance pairs 3576, not runtime. Total 2807 quotient orientation checks. Fixed K5 host means an alternative direct min-plus DP is also polynomial; this is a strict representational separation, not a computational lower bound. Source local wrapper_geometry_2140_strict_gfc.py and JSON ledger; reproducible formula above includes random seed and exact test ranges.

## Implications
GFC is genuinely stronger than simultaneous full rank-three graphic recognition, not simply a smaller search cap. This family combines global linear nullity, local rank three, arbitrarily many seams, and rigorous full-chart obstruction with constant global guard rank. It supports cooperative rank-first + graphic-after-conditioning strategy. It does NOT establish native universality, and its small common host also has other polynomial escapes. Next target native realization or a structurally similar native coupled family with large host, and proof of universally cheap joint guard/partial chart acquisition or alternative macro. No ETH/SETH, no QSAT transfer, no P vs NP resolution.
