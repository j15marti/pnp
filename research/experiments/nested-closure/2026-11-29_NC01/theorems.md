# Nested heterogeneous closure: exact statements

Status: original scoped derivations for the 2026-11-29 nesting experiment. No universal coverage or P=NP claim.

## 1. Repeated unguarded nesting reaches, but cannot exceed, a common fixed point

Let L be a partially ordered knowledge domain. Let C_1,...,C_k be monotone, inflationary, sound operators on L. Suppose every strict ascending chain reachable above x has at most h strict steps. A cyclic scheduler applying all k operators until an entire pass makes no change reaches the least common fixed point C*(x) above x in at most h+1 passes. It uses at most k(h+1) operator applications.

Proof. For any common fixed point y>=x, monotonicity proves every iterate <=y. Each changing pass contains a strict increase, so at most h changing passes occur. The first unchanged pass establishes that every operator fixes the current state. This is therefore the least common fixed point.

Consequently every finite composition, repetition, or nested expression made solely from these same operators is bounded above by C*(x). Once C*(x) is reached, rearranging these operators cannot cause new progress. A nesting mechanism that exceeds the old closure must add conditional contexts, larger exact interfaces, new claim language, or a stronger operator. This statement concerns a fixed knowledge domain; exact chart changes must be translated back into that domain before it applies.

If h, k, encoded state size and worst-case operator bit cost are fixed polynomials in the ORIGINAL input length N, this saturation is polynomial. Polynomial encoding length alone does not imply polynomial chain height or cheap operator execution.

Specialization (fixed fact universe). Suppose the knowledge states are subsets of a fixed, polynomially enumerable universe U_N, with |U_N|<=p(N), and all C_j are inflationary monotone sound maps on its powerset. A strict update inserts at least one previously absent fact, so there are at most |U_N| successful insertion steps. A cyclic scheduler uses at most k(|U_N|+1) module calls. This is a polynomial closure theorem when every module call and fact representation/check is polynomial in original N. It makes no completeness claim about what the universe can express or what the operators can derive. A growing conditional fact language must separately prove a global polynomial bound and cannot reset this insertion count after adding guards or changing coordinates.

## 2. Exact nesting semantics

A live obligation consists of an authenticated original source, its guard, an exact residual representation, an exact interface, a source map, and witness/certificate lifting data. A node may be processed by any of the heterogeneous methods, including another invocation of the dispatcher.

Allowed exact outcomes are: (a) verified terminal; (b) equivalent successor; (c) decomposition into genuinely independent children with an exactly checked join; or (d) an exhaustive guard partition. Every child inherits the appropriate guard. A child fact is exported unconditionally only after the guard has been discharged or the fact has been checked in every covering branch. Exact feasible supports, affine hulls, counts and minimum energies are different types and cannot be substituted for one another.

Worst-case recurrence, for fresh subproblems, is T(v)<=a(v)+sum_child T(child), with AND/OR join costs included in a(v). A cached node can be reused only after checking exact equivalence of its guarded query and retaining the appropriate interface/lift. A graph hash without equality checking or marginal equality is insufficient.

## 3. Conserved-credit nesting theorem

Fix polynomials P, Q and R, independent of the input and of the selected methods. Give the root integer credit B_root<=P(N). Every registered obligation has integer credit B>=1 and encoded size <=R(N). All shared bookkeeping, recognition, rejected probes, normalization, arithmetic, cross-method checking and exact join/lift acquisition are included in a processing event costing <=Q(N) bit operations. A processing event on a live node does one of the following:

1. Verifies a terminal and retires the node.
2. Replaces it with fresh child obligations of credits B_1,...,B_t satisfying sum_i B_i <= B-1.
3. Spends at least one explicitly reserved credit on bounded nonproductive work, leaving a smaller budget for the same residual.

Attaching an already registered exact cached result consumes no new child credit, but its equivalence check, edges, interface queries and lifting data must be included in the event's cost/size budget. Every unresolved state must have an effectively acquired legal next event within Q(N), and exhaustion may not be labelled SAT or UNSAT.

Then the number of events is at most P(N): the sum of all LIVE credits is a nonnegative integer and decreases by at least one per event. Total solver time is O(PQ), up to a separately explicit polynomial final replay bound. Storage is polynomial because there are at most P registered fresh nodes and each has size <=R, with polynomially many charged references. Conditional interface witness queries can be replayed per edge in polynomial time; one must not reuse an inappropriate witness from another boundary assignment. Cumulative memory is bounded by time times peak space on this same realization.

If semantic correctness, bounded effective legal-event coverage, exact witness/certificate reconstruction and the original-N resource bounds all hold for every SAT instance, the resulting uniform deterministic decision algorithm is polynomial. In the current project the universal EFFECTIVE coverage condition is OPEN. Existence of a short nesting derivation, or retrospective subtree sizes used as budgets, does not establish a polynomial acquirer.

The theorem is an accounting reduction, not evidence that the missing condition is true. It makes the gap testable: exhibit an authenticated unresolved state for which every implemented budgeted acquirer fails to admit a terminal or an affordable exact successor.

## 4. Nesting depth is not the right universal cap

An exact binary comb of depth n, with one immediately terminal branch at each split and only the other branch continuing, has 2n+1 nodes. Assign a node with h remaining splits credit 2h+1; its terminal child has credit 1, and its continuing child 2h-1. Their sum is 2h, exactly one less than the parent. Thus linear-depth guarded nesting can be polynomial. Deep unary chains are also affordable when their permanent progress is charged.

In contrast, a complete binary depth-n search has 2^(n+1)-1 nodes. A bounded description of each node does not bound the aggregate. The operative condition is the sum of child budgets and work across the entire DAG, not a bound on the maximum nesting depth alone.

This also permits different components to receive different branch allowances after exact factorization. Such allowances may be replenished only when their total credited cost fits inside the surviving parent allocation. A new chart or component name does not create new global credit.

## 5. Relation to the current exponential guard potential

The existing weight W(r,m)=2^r(r+1)(m+1)^2 is a useful sufficient implementation of conserved credit when r is a remaining guard allowance and m is immutable disjoint owner mass. A t-way split with t>=2 can lower r by ceil(log2 t); if all children retain owner mass m, their total W is strictly below the parent W, since t*2^(r-ceil(log2 t))<=2^r and the (r+1) factor drops. Independent children with positive owner masses summing to at most m also satisfy a strict squared-mass decrease for a nontrivial split.

The general child-budget theorem is more permissive: it supports asymmetric deep forks and different local budgets, without imposing a physical inference-width bound. However it does not establish the existence or discoverability of an affordable productive event. Empty-owner children, auxiliary-variable creation, proof data and repeated failed probes require charged reserves; they cannot be ignored in the owner calculation.

## 6. Specific audit warnings for the experiment

1. Run each combination to its true common fixed point before attributing a gain to recursion; otherwise the gain may only be another ordinary closure pass.
2. Separate added conditional expressiveness from simple schedule changes.
3. Keep original source coordinates and guard scope on every imported equation or clause.
4. Track attempted acquisitions and failed guards, not only successful contractions.
5. A bounded number of learned independent affine equations does not bound the work needed to acquire the next equation.
6. Full support, proper affine support and an affine hull approximation require different exactness labels.
7. Deduplication preserves time only if the number of distinct authenticated contexts and their construction costs are themselves bounded.
8. Prime encodings and matrix batching can change per-event cost but do not by themselves bound the number of contexts.
9. The most decisive next theorem is effective balanced escape: every reachable unresolved state admits a cheaply discovered exact terminal or child family whose allocated total credit is strictly smaller.

## 7. Independent pilot review

Reviewed `nesting_experiment/nested_closure.py` after its initial implementation. Two issues were identified and corrected by its author: binary witness construction needed to process singleton XOR rows created by restriction, and UNKNOWN decomposition results needed to omit arbitrary chosen witnesses of SAT components from their exported forced facts. The current versions of both corrections were re-read. Final witness evaluation now occurs inside the elapsed-time and work-budget handling.

Targeted independent checks: `(x1 OR x3) AND (x1 XOR x2 = 1)` returns a checked SAT witness `(0,1,1)`; the disconnected instance `(x1 OR x2) AND (x3 OR x4 OR x5)` at nesting depth zero returns UNKNOWN with no forced-fact export; a unit formula under a work limit of one returns UNKNOWN. Reviewed RREF reconstruction, guarded disjunction discharge, component conjunction, exact residual-plus-depth cache keys and budget handling without finding a remaining correctness defect. These checks are not an independent UNSAT proof-certificate checker.
