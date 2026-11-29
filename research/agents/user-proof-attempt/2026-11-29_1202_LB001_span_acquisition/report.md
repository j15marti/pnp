# Compulsory-information lower bounds and exact affine-span acquisition

2026-11-29 12:02 Pacific | User-directed proof attempt | P versus NP remains OPEN

## Outcome and scope

The target recovered from the immediately recent research is LB-001: a representation-independent theorem forcing superpolynomial retention, reacquisition, or equivalent computation for every exact deterministic SAT decider. This attempt does not prove that theorem. It establishes the precise limitation of a single input-cut argument and a rigorous acquisition theorem for the proposed mixed affine and positive-binary-clause family.

The main acquisition theorem is: a uniform polynomial-time routine that returns any inclusion-maximal attainable column span for every explicitly encoded matrix/conflict-graph pair exists if and only if P=NP. This is an equivalence and NP-hardness result, not an unconditional superpolynomial lower bound. The proof is given below, together with exact structural identities, counterexamples to unsafe merging, and finite differential checks. No priority or novelty claim is made.

RLB-017 is the existing home of the persistence/reacquisition arguments. Its prior parity result was independently reconstructed in this run, with its query-independence condition retained. RLB-020 is the existing home of mixed affine/binary acquisition hardness. The new maximal-attainable-span formulation belongs there. Registry evidence was added to these stable IDs without introducing a competing table or renumbering prior results. Exact committed readback matched the intended update.

## 1. Exact lower-bound target

Let D range over correct uniform deterministic SAT deciders, F over explicitly encoded formulas, and N=|F| denote original input bit length. The desired time statement is

\[
\forall D\ \forall k\ge1\ \forall C>0\ \forall N_0\ \exists F:
\quad |F|\ge N_0,\qquad T_D(F)>C|F|^k.
\]

The algorithm may change representations, use random access, reread input, perform exact algebra, cache results, share subcomputations, and recompute. All actual work is charged in a standard bit-cost model. An output-size bound for an optional expanded representation is not a time lower bound for this target.

In a model with complete configuration length at time t bounded by O(N+t+1),

\[
\operatorname{CM}_D(F)=\sum_{t<T_D(F)}\ell(q_t)
\le O\bigl(T_D(F)(N+T_D(F)+1)\bigr).
\]

For a polynomial-time cap T=O(N^c), c>=1, this gives CM=O(N^{2c}). Appropriate logarithmic simulation overheads do not change the distinction between polynomial and superpolynomial. A fixed bound CM=Omega(N^gamma) can only exclude the compatible fixed time exponents c<gamma/2. A universal CM route must exclude every fixed exponent while retaining the complete-state and charged-simulation hypotheses.

Status: the implication from a superpolynomial compulsory CM bound to a time separation is conditional on the stated machine accounting. The compulsory all-exponent bound itself remains OPEN.

## 2. A valid one-cut information theorem, and its exact limitation

Let f(u,v) be a Boolean predicate with u in {0,1}^a and v in {0,1}^b. For each u let f_u(v)=f(u,v), and let q be the number of distinct functions f_u. Suppose a deterministic preprocessor sees u before v, leaves at most 2^s possible states, and the continuation must answer correctly for every v without accessing u again.

Then

\[
s\ge\lceil\log_2q\rceil.
\]

Proof: if two different residual functions share a state, choose a continuation on which they disagree. The subsequent deterministic computation starts in the same state on the same continuation, and must return the same answer, a contradiction.

However q<=2^a, so log2(q)<=a<=N. Exponentially many residual functions force only linearly many state bits. They do not force enumeration of residual functions.

A stronger formulation of the limitation is available. Any two-party predicate on an N-bit input has a protocol using at most min(a,b)+1 bits of communication when local computation is uncharged: the party with the smaller part sends that entire part, and the recipient computes the answer. If communication is fixed to the u-to-v direction, a bits suffice. For SAT the recipient can use a uniform exhaustive-assignment algorithm with O(N) workspace and unbounded local time. Therefore a lower bound on one such communication interface alone cannot produce a superpolynomial SAT-time lower bound. A theorem that also restricts or charges internal computation is a different, stronger statement.

This is a limitation of that proof model. It is not a claim that all information-based computational lower bounds are impossible.

### 2.1 Random access falsifies an unrestricted additive repair

For INDEX(u,i)=u_i, all 2^a source strings induce different residual functions. With no rereading, a retained bits are necessary. With raw random access after i is known, no source-dependent cache is needed and a single source-bit read answers the query. Address handling requires only logarithmic additional bit work. Hence s+number-of-reads>=log2(q) is false without further hypotheses.

The continuation can reveal which tiny portion of the source is relevant. Static SAT exposes the whole formula from the start, so an online hidden-query assumption cannot be inserted without a proof.

### 2.2 Existing parity bound independently checked, not newly claimed

The prior RLB-017 supplement considers an arbitrary s-bit message M(u), formed before a future parity mask v is known, followed by an exact adaptive raw-bit query algorithm. If every query takes at most t reads, then

\[
2^{a-s}\le D(a,t),\qquad D(a,t)=\sum_{j=0}^{t}\binom aj.
\]

Independent proof of this worst-case corollary: choose a largest message fiber S, so |S|>=2^{a-s}. For a fixed v, a depth-t bit decision tree computes a real multilinear polynomial of degree at most t. Restricted to S, all such polynomials lie in a space of dimension at most D(a,t). Exactness requires this space to contain every restricted parity character (-1)^{u dot v}. Those characters span all functions on S, so its dimension is at least |S|. Combining the inequalities proves the claim. The polynomial tree can be truncated off the valid message fiber; no termination assumption on invalid message/source pairs is needed.

The existing source proves the stronger tail bound for uniform u and independent uniform v:

\[
\Pr[Q\le t]\le\min\{1,2^{s-a}D(a,t)\}.
\]

This run independently checked the worst-case corollary and the scope of the full source; it did not rerun the prior tail-bound checker or claim a new tail theorem. The prior static equality-cut result is also preserved: its tradeoff can handle arbitrary access order, but it does not force an expensive unbalanced cut to occur.

## 3. Why repetition and multiple cuts do not yet amplify the exponent

For r independent n-bit blocks, an additive direct-sum bound r*n^alpha is expressed in total input length N=Theta(rn). For alpha>=1 it is at most a constant times N^alpha. Repetition does not increase the exponent. A recursive expression n^{r alpha} likewise becomes N^alpha if its encoding grows to N=n^r.

Two further conditions are needed to sum resource arguments. They must concern a common hard input or one common distribution, rather than different worst cases for different tracks. They must also avoid charging the same physical operation repeatedly.

Formally, if obligation j requires charge at least L_j, actual operation e has cost c_e, and assigned charges w_{j,e} satisfy sum_j w_{j,e}<=B*c_e, then

\[
\sum_e c_e\ge\frac{\sum_jL_j}{B}.
\]

This follows immediately by summing over j and e. For cumulative memory the units e can be individual stored-bit/time pairs. Multiple representations or proof tracks do not turn one such unit into several units. A polynomial number of cuts with O(N) information each still gives only a polynomial lower-bound scale. Proving a superpolynomial number of unavoidable, distinct actual stages would already require the missing computational argument.

## 4. Exact structure of the mixed family

Consider

\[
F(A,b,E)=[Ax=b\pmod2]\land\bigwedge_{\{i,j\}\in E}(x_i\lor x_j),
\]

where A is an explicitly encoded m by n binary matrix, b is an m-bit vector, and E is an explicitly encoded simple graph on the variable positions. Remove unused variables for decision, or account for them separately in counting. N is the full encoding length, including matrix entries or sparse incidences, row boundaries, signs, and graph indices. Dense and sparse encodings can have different sizes; none of the claims below replaces N by the number of assignments.

Put z=1+x over F2 and d=b+A1. If a_i is column i of A, then

\[
F\in SAT\iff\exists I\subseteq[n]:
\quad I\text{ independent in }E,\qquad\bigoplus_{i\in I}a_i=d.
\]

Proof: I is the support of z, equivalently the zero set of x. A positive clause fails exactly when its two endpoints both lie in I. The affine equation becomes Az=d. The complement map is bijective and preserves solution counts.

### 4.1 Minimal independent support

If F is satisfiable and r=rank(A), it has a satisfying assignment with at most r zero coordinates. Choose a smallest feasible I. A nonempty zero-XOR dependency J among its columns could be removed without changing d, and I minus J remains independent. This contradicts minimality. Therefore the columns in I are linearly independent and |I|<=r.

This gives an exact algorithm with time poly(N)*sum_{j=0}^r binom(n,j). It is polynomial for fixed r. For r=O(log N), this expression is generally quasipolynomial, so the number 2^r of syndromes must not be substituted for the number of compatible supports. A related seed-support theorem is already recorded in RLB-036; this derivation is not claimed as new.

### 4.2 Exact union of attainable spans

Let MIS(E) denote the maximal independent sets of E. Then

\[
F\in SAT\iff d\in\bigcup_{J\in MIS(E)}\operatorname{span}(A_J).
\]

To prove the forward implication, extend a feasible independent support I to a maximal independent set J. To prove the reverse implication, write d as a column XOR of a subset of J; that subset remains independent.

Thus maximal-independent-set enumeration and Gaussian elimination yield an exact decision algorithm. Published output-sensitive enumeration and the Moon-Moser bound give time poly(N)*3^{n/3}. This is an exponential upper bound, not a lower bound and not a claimed algorithmic novelty. Equal completed spans can be deduplicated; a completed span contained in another may be discarded without changing the union.

### 4.3 Clause-observation rank terminal

If Ax=b is consistent, write x=x0+B t, with B a nullspace basis and k=n-r. Let V_E be the coordinates occurring in binary clauses and q=rank(B restricted to rows V_E). Choose q independent rows of this submatrix and use their values as observations y. The map t to y is onto F2^q, every clause coordinate is an affine function of y, and each y has 2^{k-q} preimages. Consequently

\[
\#SAT(F)=2^{k-q}\#\{y\in\mathbb F_2^q:\text{all translated clauses hold}\}.
\]

Decision, counting and witness recovery take 2^q*poly(N) with explicit ordinary-size variables. For q=O(log N), this is polynomial. An affine system with E empty has q=0 even when it has exponentially many assignments. This is another reason assignment counting alone cannot prove compulsory decision work. This identity was checked algebraically in the present run; the finite checker below focuses on the independent-support and span constructions instead.

## 5. NP-completeness under simple parity equations

Reduce graph 3-colorability as follows. For every source vertex v create x_(v,1), x_(v,2), x_(v,3). Add

\[
x_{v,1}+x_{v,2}+x_{v,3}=0\pmod2
\]

and all three positive binary clauses on the triple. The allowed triples are precisely 011, 101 and 110. Interpret the zero position as the vertex color. For every source edge uv and color c, add x_(u,c) OR x_(v,c). These prevent adjacent vertices from choosing the same color.

Proper 3-colorings correspond bijectively to satisfying assignments. The construction uses 3|V| variables, |V| disjoint parity triples, b=0, and 3|V|+3|H| positive binary clauses. In an explicit sparse encoding its length is O((|V|+|H|) log(|V|+2)); a dense encoding is larger but still polynomial. Membership in NP follows by checking a proposed assignment. Therefore the mixed family is NP-complete. The underlying graph 3-colorability theorem is standard and is supported by the primary source listed below.

No arbitrary long XOR-to-CNF expansion is assumed. These disjoint 3-variable equations can be compiled into four 3-clauses each with polynomial encoding overhead, if an ordinary CNF target is needed.

## 6. Main theorem: maximal attainable span acquisition is equivalent to P=NP

For each independent set I of E define W(I)=span{a_i:i in I}. An attainable span W is inclusion-maximal if no other attainable span strictly contains it. This is a statement about inclusion of completed subspaces, not merely inclusion-maximality of I in the graph.

**Theorem.** The following are equivalent:

1. P=NP.
2. A uniform deterministic polynomial-time routine, on every explicit pair (A,E), returns a basis for any inclusion-maximal attainable span.

The routine may also return an independent support realizing the span. Requiring that witness does not change the equivalence.

**Proof that 2 implies 1.** Use the preceding graph-coloring construction, now considered as a matrix/conflict-graph pair without a specified target. The three columns for source vertex v are all the unit vector e_v. An independent support selects at most one color per source vertex and never gives adjacent selected vertices the same color.

The full vector space F2^{|V|} is attainable exactly when there is a proper coloring of every source vertex. If it is attainable, it is the unique inclusion-maximal attainable span, because it strictly contains every proper subspace. If it is not attainable, every attainable span is proper. Thus the rank of any correctly returned inclusion-maximal attainable span decides 3-colorability: rank |V| means YES, and smaller rank means NO. The matrix/conflict construction, the assumed routine, and the rank check are polynomial. Therefore graph 3-colorability is in P, which implies P=NP.

**Proof that 1 implies 2.** For any threshold h, the predicate

\[
\exists I\text{ independent in }E:\operatorname{rank}(A_I)\ge h
\]

is in NP: I is a polynomial-size witness and independence/rank are polynomially checkable. Under P=NP, determine the largest attainable rank by polynomially many threshold queries, and recover an independent support attaining it by the usual bit-by-bit witness search. Its span must be inclusion-maximal, since any strict containing attainable span would have greater dimension. Gaussian elimination outputs its basis. Every operation remains polynomial in N. This proves the reverse implication.

The equivalent implication also rules out treating a polynomial-delay enumerator of inclusion-maximal attainable spans as an already established subroutine: its first output would decide 3-colorability. This is a hardness statement; it does not prove that such a routine is impossible.

Two separate agents independently reconstructed and audited this theorem in the present run. External mathematical review remains pending.

## 7. Explicit counterexamples to overcompression

### 7.1 Linear hull of separately attainable syndromes gives a false positive

Use the construction for K4. There are 12 variables, 4 disjoint parity equations and 30 positive binary clauses. In zero-support form the target is d=1111. All 4-bit syndromes except 1111 are attainable: every proper subset of the four source vertices is 3-colorable, while all four are not.

The attainable set has 15 elements. Its linear hull has 16 elements, because every unit vector e_v is attainable. Hence replacing the union of attainable spans by its linear hull introduces the false target 1111. The formula is UNSAT. There are four inclusion-maximal attainable spans, each a coordinate subspace of dimension three.

This identifies the lost information exactly: individually attainable directions need not have simultaneously compatible supports.

### 7.2 Equal prefix spans need different continuations

Take three positions u,v,w with labels a_u=a_v=e1 and a_w=e2. Let uw be the only conflict edge. Prefix supports {u} and {v} have identical spans, but only {v} can extend with w to attain e1+e2. A prefix merger that retains only the current span and arbitrarily discards one compatible-support class can lose the unique useful extension. A sound incremental state must preserve future conflict information or an exact equivalent continuation response.

### 7.3 A maximal independent set need not have a maximal attainable span

For the source star K_(1,3), color its three leaves with three different colors and leave the center uncolored. The corresponding independent support is maximal in the conflict graph: every possible color for the center conflicts with one leaf. Its span has dimension three. Nevertheless the source graph is 2-colorable, and recoloring all leaves alike yields a full four-dimensional attainable span. Greedy graph maximality cannot replace the acquisition theorem's subspace maximality. This example was checked analytically rather than by the finite script.

## 8. Finite verification and cost ledger

`check.py` is a complete Python 3 standard-library script. Run `python check.py --output results.json`.

The executed results are:

| Check | Count/result |
| --- | ---: |
| Exhaustive matrix/graph pairs | 20,514 |
| Complete mixed instances over every right-hand side | 98,436 |
| Direct assignments checked for mixed instances | 295,044 |
| Minimal feasible support/rank checks | 74,103 |
| Maximal-independent-span union checks | 20,514 |
| All simple source graphs on 1 through 4 vertices | 75 |
| Direct assignments checked in coloring reductions | 266,376 |
| K4 satisfying assignments | 0 |
| K4 attainable syndromes / linear-hull syndromes | 15 / 16 |
| Disagreements | 0 |

Mixed-instance configurations were (n,m)=(1,1),(2,2),(3,3),(4,2), with every matrix, every graph and every right-hand side in each configuration. The direct original-x evaluator and the independent-support/span evaluator agreed. The coloring checks compare ordinary coloring enumeration with original formula assignment enumeration and separately inspect inclusion-maximal attainable spans. The three-position compatibility collision also passed.

Checker SHA-256: bba0f5407eef4816364cd83f11537397a5797dbeb7633136c8bb3b23455d3046. Measured run time in this environment was 1.358851 seconds. These are finite checker counts and an ordinary wall-clock observation, not measurements of a universal solver's bit time, peak storage, or physical CM. No claim of general complexity follows from the finite counts.

This is a source-level analytic run. Native E/B benchmark IDs, original native N, guard, residual, parent certificates and source maps are not applicable; no native reduction or exponent transfer was proved. The scheduled eight-lane experiment suite and external Drive review were not executed by this one-off proof attempt. Prior native results are not promoted. No automation schedules or persistent agent assignments were changed.

## 9. Exact unresolved implication

The source itself is always a short exact representation. The missing theorem must concern the computation needed to make a decision from a representation, or the work needed to acquire a useful representation, rather than the mere number of represented possibilities.

For the present family the exact decision target is

\[
d\stackrel{?}{\in}\bigcup_{I\text{ independent in }E}\operatorname{span}(A_I).
\]

The identity and acquisition equivalence are proved. The following claims remain OPEN:

* A representation-independent superpolynomial time or transferable CM bound for deciding that membership.
* A uniform polynomial algorithm that decides it without unjustified span merging or unbounded discovery.
* A compulsory-cut theorem forcing sufficiently many non-overlapping costs on one actual execution, despite query-first access, rereading, exact symbolic algebra and shared computation.

The maximal-span theorem is a precise formulation of the discovery obligation. It does not establish either answer to P versus NP.

## Sources and pinned prior work

1. Tim Roughgarden, *Communication Complexity (for Algorithm Designers)*, Lecture 2, 2015. The one-way model and its streaming reductions: https://timroughgarden.org/w15/l/l2.pdf
2. M. R. Garey, D. S. Johnson and L. Stockmeyer, *Some simplified NP-complete graph problems*, Theoretical Computer Science 1 (1976), 237-267. Primary paper: https://www.acs.uwinnipeg.ca/ychen2/journalpapers/Garey-Johnson-2maxsat.pdf
3. J. W. Moon and L. Moser, *On cliques in graphs*, Israel Journal of Mathematics 3 (1965), 23-28. Primary paper copy: https://niplav.site/doc/math/on_cliques_in_graphs_moon_moser_1965.pdf
4. S. Tsukiyama, M. Ide, H. Ariyoshi and I. Shirakawa, *A New Algorithm for Generating All the Maximal Independent Sets*, SIAM Journal on Computing 6(3) (1977), 505-517. https://doi.org/10.1137/0206036
5. RLB-017, arbitrary nonlinear sketches and adaptive parity reacquisition, pinned prior proof: https://github.com/j15marti/pnp/blob/4b28714dcd51ab9f4a5be70b5e82064179d3cb63/research/hcl201/multisign/2026-11-29_1049_parity_reacquisition/proof.md
6. RLB-017, T1-29 static-cut proof, pinned prior report: https://github.com/j15marti/pnp/blob/771c4cb3d71b6e772d552ca0384b036caa3dad30/research/agents/closure-cooperative-contraction/2026-11-29_1104_T1_29_static_cut/report.md
7. RLB-036 seed-support proof, prior related rank result: https://github.com/j15marti/pnp/blob/ac8d43b75f7616b79c648939af95a894ca0ad86d/research/agents/affine-bijunctive/2026-11-29_0727_AFF-SEED/proof.md
8. RLB-020 prior mixed affine/binary hardness: https://github.com/j15marti/pnp/blob/b4c4b804806805654def0bdb42243631e451b265/research/agents/claude-hourly/2026-11-29_NAE_affine2cnf/report.md
9. Clay Mathematics Institute, P vs NP status: https://www.claymath.org/millennium/p-vs-np/

Intake AGENTS.md blob: 74b6f024974b9178224be6d5a3094e536b28997d. Relevant registry snapshot blob: d6ca063bb6ed1811f464bb51a47c2295c5300063. Balanced assignments and current handoff were read. The standing public-resolution gate remains closed because no resolution has been obtained.


Reproducible committed artifacts: [complete checker](https://github.com/j15marti/pnp/blob/179a6ed9ce9e995caba063d401bf1c06ad12baab/research/agents/user-proof-attempt/2026-11-29_1202_LB001_span_acquisition/check.py); [raw results](https://github.com/j15marti/pnp/blob/5c8d8fde8f94d80b26ba6ff841af363204fcba3e/research/agents/user-proof-attempt/2026-11-29_1202_LB001_span_acquisition/results.json).

Registry publication verified: [RLB-017 and RLB-020, committed update](https://github.com/j15marti/pnp/blob/d7552e8a6d8991d3cf968f5f9386e5d2406f407b/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md). Registry content blob 7d2e77a36b8296e6d91191dc53731b43b6f7691f. The prior rows and concurrent peer updates were preserved.
