# Repeated nesting with timeout switching

Status: scoped deterministic scheduling results and implementation guidance. These results do not establish universal closure. All bounds below use the original input length N and include verification before treating an answer or contraction as successful.

## 1. Fixed finite portfolio of resumable methods

Let A_1,...,A_k be deterministic sound methods operating on the same authenticated input. A method may run forever or report UNKNOWN; it may return SAT or UNSAT only with its required checked witness/certificate. Let T_i be the number of elementary simulated steps until A_i produces a verified terminal, with T_i=infinity if it never does. Set T*=min_i T_i.

A round-robin scheduler gives each still-running method q>=1 steps, preserves its complete continuation, and stops at the first verified terminal. If T* is finite, the scheduler uses at most

    k q ceil(T*/q) <= k(T*+q)

simulated method steps. If one pause/resume costs at most s(N), add at most k ceil(T*/q)s(N) for switching, plus charged initialization. This assumes the simulated step model makes pause/resume legal. Saved state, queues, proof objects, memory and their creation are part of the resource accounting.

Proof: after ceil(T*/q) rounds the fastest isolated method has received all T* steps of its own computation. The scheduler cannot be worse than completing all k slices of every such round.

The useful completeness condition is:

    There are fixed c,d and finite fixed k such that, for every input F,
    some i has T_i(F) <= c N^d.

Under that condition, polynomial initialization, verification and memory, the portfolio is a uniform deterministic polynomial-time decider. Different methods may win on different inputs. It is enough for finitely many polynomially bounded success domains to cover all inputs, since their fixed exponents have a fixed maximum. Merely observing that every method solves some inputs quickly does not prove this coverage.

For a catalog growing with N, the number of scheduled methods, success exponents, initialization and switching overhead all require uniform bounds. A separately polynomial algorithm for each catalog entry is insufficient if its polynomial degree grows with N.

## 2. Restart-only methods and geometric timeouts

A fixed timeout can make a correct polynomial method useless. Suppose a deterministic run returns its first result at step q+1. Restarting it from the same input after every q steps, while preserving no intermediate progress, will never obtain its result.

For nonresumable methods, use rounds with per-method step budgets 1,2,4,8,..., restarting each method from the same authenticated epoch snapshot. If r=ceil(log2 T*), then by round r the fastest method receives a complete run. The aggregate method-step budget through that round is

    k sum_{j=0}^r 2^j = k(2^(r+1)-1) < 4 k T*.

This bound is deterministic and needs no assumption about randomized restart distributions. Initialization and input copying must either occur inside the attempt's budget or be added explicitly. If per-restart initialization costs at most I(N), an explicit additional bound is O(k I(N)(1+log T*)). An initial quantum chosen large enough to cover initialization is another valid implementation. The geometric theorem is about repeated simulations of the same method on the same snapshot; a changed shared state changes the comparison run.

## 3. Adaptive nesting: cumulative local simulation bound

The same result applies to acquisition of a productive transformation, not just a terminal answer. At epoch e freeze an exact live state S_e, start the k methods on authenticated copies, and require an accepted result to be either a verified terminal or an exact transformation whose proposed child obligations satisfy the global credit invariant. Let t_e be the minimum isolated cost of such a verified productive result among the k methods on THIS ACTUAL STATE S_e.

With resumable round-robin slices, total search work over E accepted epochs is at most

    k sum_{e=1}^E (t_e+q_e),

plus explicitly charged initialization, scheduling and continuation costs. With restart-only geometric budgets it is less than

    4 k sum_{e=1}^E t_e,

plus the stated restart setup costs. All unsuccessful candidate work in those rounds is included.

This comparison is to the best productive method on the states the scheduler actually visits. It is NOT a comparison with an oracle's best entire sequence of choices: accepting one valid contraction may lead to a more difficult later state than accepting a different contraction. To inherit an oracle-path bound would require an additional dominance, commutativity or strategy-simulation theorem.

If the root has polynomial integer credit P(N), every accepted epoch strictly decreases total live credit, all children preserve exact guards/interfaces and witness lifts, and every reachable unresolved epoch has t_e<=Q(N), then E<=P(N) and aggregate search is polynomial: O(kP(N)(Q(N)+q(N))) for bounded resumable slices, or O(kP(N)Q(N)) for geometric restarts, with all overheads still charged. Universal effective productivity of some method on every reachable unresolved state remains OPEN.

## 4. Why local timeouts do not bound total recursion

Giving every recursive invocation a polynomial timeout does not bound the total number of invocations. A complete binary search tree has exponentially many nodes even if every node spends only one step. Replacing a timed-out parent with two fresh children that each receive the full parent budget creates credit and invalidates the polynomial argument.

Use one root budget, including all nested calls, failed probes, switching, representation work and witness verification. A budget exhaustion result is UNKNOWN. Alternatively prove the conserved-credit rule B_children summed <= B_parent-1, with bounded search per accepted epoch. Component decomposition may allocate different child budgets but may not reset the total clock or credit.

A small slice is a scheduling boundary, not proof that the paused method is unproductive, that a branch is impossible, or that a structural class does not apply. Do not convert a timeout into UNSAT or into a nonmembership certificate.

## 5. Cooperation without losing the scheduling guarantee

The fixed-portfolio bound compares each method to its own uninterrupted isolated computation. Arbitrary imports that mutate a running method's input or search state can destroy that comparison, even when the imported facts are sound and satisfiability is preserved.

Two clean implementations preserve a rigorous bound:

1. Keep protected isolated continuations and a separately scheduled cooperative lane. Communication is checked and charged; it cannot modify the protected continuations. The number of lanes only changes the finite overhead factor.
2. Freeze each epoch snapshot. Run candidate acquisitions on that version, then accept one checked productive event and establish a new authenticated epoch. Stop or revalidate old candidates against the new version. Completed facts may be reused only with exact source, guard and interface transport.

UNKNOWN results below assumptions or symmetry pins cannot be treated as unconditional facts. Proof candidates need source version, guard scope, source-coordinate maps, exact query and checked progress delta. A cache lookup is not a mathematical equivalence proof unless equality/canonicalization is exact and its acquisition has been paid.

Persisting only a few learned clauses is not automatically a resumable computation. Throwing a work-limit exception unwinds the Python stack and may discard the unfinished algorithm. If continuation state is lost, apply the restart analysis and count replay. A true continuation includes the program counter, recursion/loop state, queues, affine bases and relevant proof-construction state.

A larger time budget also does not enlarge a fixed search scope. A deterministic method that finishes at a depth-three fixed point and returns UNKNOWN will return the same result when restarted on the same state with more time, unless its configuration or information changes. A method's configuration must therefore include the intended nesting-depth/interface policy. If depth configurations are scheduled separately, their number and initialization are charged. A fixed input-dependent set of at most polynomially many configurations can be treated as a larger portfolio, with the corresponding polynomial overhead. This preserves a conditional speed guarantee when one configuration succeeds quickly; it does not prove that such a configuration exists.

## 6. Clocks and a practical selection policy

Use deterministic operation or bit-work clocks for the complexity statement. A monotonic wall clock is useful for responsiveness but is hardware/load dependent. Cooperative wall-clock polling can exceed a target timeout by the duration of the largest uninterruptible operation; this must be stated or bounded. Hard process interruption generally turns a method into a restart-only method unless a correct checkpoint exists.

A useful immediate policy is:

1. Apply cheap forced-information closure and compute an authenticated residual snapshot.
2. Give every applicable exact method a fair initial quantum; preserve its continuation where implemented.
3. After a quantum expires, switch to the next method. Revisit unfinished resumable methods without resetting them.
4. For restart-only methods, double the attempt budget on later rounds. Charge all repeated setup and replay.
5. Check every proposed terminal or transformation, including guard discharge, exact equivalence and total child credit.
6. On accepted progress, reclose and begin the next versioned epoch. Keep paid cache entries with exact transport rules.
7. Return UNKNOWN if the single root cap is exhausted. Report timeout, depth and global-work limits separately.

For practical preference among methods, recent checked progress per measured work may order the next slices, but every protected method must retain a known positive share. For example, reserve a fixed fraction of time for cyclic fairness and use the remainder for promising methods. This preserves a constant-factor slowdown bound for the protected portfolio; a purely greedy selector can starve the needed method indefinitely.

## 7. Targeted implementation audit questions

Does the timeout preserve a continuation or restart? Are attempts compared on the same source version? Does the quantum include a module's checker and expensive arithmetic? Are failed probes and serialization charged? Can a child reset its parent's global cap? Can an UNKNOWN result contribute an unproved fact? Does the scheduler give every protected method a positive guaranteed share? Does the report distinguish selected Python operation counters from complete bit costs and wall time? Does the claim compare against the best method on actual visited states rather than an unproved best global strategy?

The experiment can establish that switching and nested reactivation escape particular stalled states at a measured cost. Universal closure requires the further theorem that an affordable verified next event is always available and effectively acquired before the conserved total budget is exhausted.
