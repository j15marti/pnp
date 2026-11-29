# Deletion, minority modes, and shared parity: a proof attempt

2026-11-25. Here an edge means an entire NAE constraint (a hyperedge), not a variable-edge of the flow representation. Status: exact mathematical identities, a sound polynomial partial discovery track, tested deductions, and a precise unproved completeness premise. This is not a proof of P=NP.

## 1. Exact deletion characterization

Let F=G AND NAE(x,y,z), with G obtained by deleting this one constraint. Then

F is UNSAT if and only if G entails x=y=z.

Proof. If F is UNSAT, every model of G must violate the deleted NAE constraint; its three values must therefore coincide. Conversely, if G forces equality, no model can also satisfy that NAE constraint. If G itself is UNSAT, the implication is vacuously true and the original input is already UNSAT. For signed NAE constraints, replace x,y,z by the literal values.

Thus a deletion track could refute the original formula by proving two affine equations about the exposed boundary. The equations are short, but this does not bound the work required to discover or prove them.

## 2. Three repair modes and a stronger message

Every satisfying assignment of NAE(x,y,z) has a unique minority variable. Over the Boolean ring over F2 define

p = (1+x+y)(1+y+z),
q_x = (x+y)(x+z),
q_y = (y+x)(y+z),
q_z = (z+x)(z+y).

The constraint is p=0. The polynomial q_x is the indicator that x is the minority variable; it covers both orientations 100 and 011. Likewise for q_y and q_z. The identities are

q_x+q_y+q_z = 1+p,
p+q_x = 1+y+z,
p+q_y = 1+x+z,
p+q_z = 1+x+y.

Consequently, if the relaxed problem G rules out x as the minority, it proves q_x=0. Restoring p=0 immediately yields y+z=1. A single excluded mode therefore becomes an affine XOR relation between the other two variables. This relation can be shared, used for substitution, and combined with all other algebraic deductions.

The corresponding identities for signed literals use their literal values. For example, if literals x_u+s and x_v+t must differ, the exported equation is x_u+x_v=1+s+t.

All three modes excluded give 1+p=0; restoring p=0 derives 1=0. A witness for any one mode of G satisfies the entire original formula.

## 3. Why there are only three representative probes

A pure NAE instance, including signed NAE, is invariant under complementing every variable. Each minority mode has two complementary orientations. Therefore it suffices to test the representative with the minority literal 1 and the other two literal values 0. If this representative is impossible in G, its complementary orientation is also impossible.

This argument must not be used blindly after arbitrary unary assumptions or asymmetrical side constraints. The implementation uses the unanchored NAE input for these probes. In particular, the old signed 24-variable example is tested here with all 24 variables, not its previously anchored 23-variable representation.

Complement symmetry can also be preserved by pairwise XOR equations. Facts with other origins need explicit checking of their scope and of the symmetry used by the probe.

## 4. Implemented deletion-and-sharing track

For each original clause C and each of its three minority modes:

1. Start from the original clauses except C.
2. Add the three literal assignments defining one representative of the mode.
3. Run exact quadratic closure with temporary degree-three products to its fixed point.
4. If contradiction is derived, export the mode exclusion q=0 to the root.
5. Restore C at the root and export the derived pairwise XOR equation.
6. Recompute root algebraic closure; then use the affine terminal when it has at most floor(log2(n+1)) free variables.

Each deletion probe in this prototype uses only its own relaxed input and local assumptions. This avoids accidentally feeding a consequence that depended on C back into the purported C-deleted formula.

There are 3m contextual calls in a complete scan. Each closure has polynomial-size matrices and at most polynomially many strict rank-increasing rounds. The affine terminal checks at most n+1 assignments. The implemented track thus has polynomial worst-case runtime, but it can return UNKNOWN. Repeating scans is useful only if some additional module or appropriately scoped shared input actually changes their premises.

The root may receive duplicate consequences. They are not counted as new progress. If q is new relative to the root quadratic space, then the associated affine parity p+q is also new because p is already in that space. Each successful independent mode exclusion therefore increases affine rank by at least one. There can be at most n such independent affine increases on a fixed variable set before contradiction or a zero-dimensional affine space.

## 5. Experimental results

The scripts use exact finite-field arithmetic. For the small four-layer fixtures, all Boolean assignments were independently enumerated to check every exported parity against every full solution.

| Input | Initial quadratic closure | Minority probes | Result |
|---|---|---:|---|
| Four-layer 12-variable matching counterexample | Fixed point, rank 16 | 48 in full scan | SAT; first useful exclusion raises root rank to 73, leaving 3 affine free variables |
| Four-layer 12-variable exchange counterexample | Fixed point, rank 16 | 48 in full scan | SAT; first useful exclusion raises root rank to 73, leaving 3 affine free variables |
| Four-layer 15-variable stress instance | Fixed point, rank 20 | 60 | UNKNOWN; no mode exclusion found; the separate matching track already solves this instance |
| Earlier signed 24-variable UNSAT example, unanchored | Fixed point, rank 56 | 1 | UNSAT after the exported parity and root closure |

The 24-variable example is not a four-layer instance. It tests the inference mechanism, not coverage of the restricted target language. Both twelve-variable examples have six full solutions. The 15-variable example has 216 full solutions.

For the old signed example, clause 0 contains literals NOT x_6, x_20, NOT x_23. Ruling out the first literal as minority implies the other two literal values differ, hence x_20=x_23. This exported equality lets root closure refute the formula.

The first useful message in the matching counterexample is x_10 XOR x_1=1. In the exchange counterexample it is x_9 XOR x_11=1. The exact inputs, witness assignments, traces, source scopes, and complete logs are included.

These are limited examples, not an asymptotic completeness test.

## 6. Deletion alone does not strengthen the same closure

Let Cl be the exact J2 fixed-point closure. If the premise set P is contained in Q, then Cl(P) is contained in Cl(Q). To prove this, induction on rounds shows that linear span, multiplication by each variable, and intersection with the degree-at-most-two space all preserve inclusion. Taking the increasing fixed points preserves it as well.

Therefore ordinary closure on a one-clause-deleted input cannot derive a quadratic consequence unavailable to fully saturated ordinary closure on the intact input. Sharing any number of such deletion-only consequences adds nothing beyond the intact fixed point.

The new mode track is stronger than plain closure because it adds contextual assumptions and discharges them using symmetry. It is not stronger merely because a clause was deleted. Indeed, when a representative satisfies C, restricting F and restricting G under it give the same remaining formula. An intact solver using the same contextual reasoning can perform the same repair inference.

On the earlier anchored signed 24-variable stall, all 54 one-clause-deleted closures were checked. Every resulting row lies in the root fixed-point space; none refutes or derives both boundary literal equalities. This numerically confirms the dominance theorem on that instance. The successful minority probe uses the extra contextual inference.

## 7. One deletion cannot remove a large frontier-width obstruction

Let w(F) be the minimum, over variable orderings, of the maximum number of constraints crossing a processed/unprocessed cut. If G=F minus one constraint, then

w(F)-1 <= w(G) <= w(F).

For each fixed ordering and cut, the crossing count changes by at most one. Use an optimum ordering for F to establish w(G)<=w(F), and an optimum ordering for G to establish w(F)<=w(G)+1.

This concerns the raw original constraint structure. Logical simplification, learned equations, variable substitution, and other transformations can have a much larger effect; their computation and correctness must be proved separately.

An exact subset dynamic program computed optimum widths for our nine-variable example and both twelve-variable examples. Each has optimum width 10, and every one-clause deletion has optimum width 9. Thus the earlier 4^w bound improves by only a constant factor from bare deletion in these cases.

Also, exhaustive evaluation of the nine-variable UNSAT example shows minimum total violations two. All 12 one-clause deletions remain UNSAT. Deletion does not automatically create a satisfiable relaxed problem.

## 8. Small boundary tables can still be hard to compute

The exact support table on the exposed triple contains only eight Boolean entries. Yet computing even one specified entry is NP-hard for deleted instances arising from the four-layer target language.

Reduction. Take an arbitrary target instance F and a fixed satisfiable valid four-layer instance H with a known satisfying assignment. Form their disjoint union, merging corresponding layers. This is still a valid four-layer instance. Delete a specified clause C in H and choose the three-bit boundary pattern a from the known H solution. Then a extends to a model of (F disjoint-union H) minus C if and only if F is satisfiable. Construction and input expansion are polynomial. This proves the claimed NP-hardness.

The argument does not prove P differs from NP, and it does not rule out an adaptive cooperative algorithm. It shows why a constant-size boundary table cannot be treated as a freely available oracle.

## 9. What would complete a polynomial proof

A sufficient strengthened progress lemma is:

For every reachable unresolved working state, one fixed polynomial-time cooperative procedure either returns a verified decision, or discovers an excluded minority mode whose restored parity is independent of all known affine consequences.

All shared facts must be sound, and all discovery, failed probes, transformations, and proof checking must fit the same uniform polynomial phase bound. At most n independent affine gains are possible. A full-rank affine system can be checked directly, and a logarithmic-dimensional affine space can be searched polynomially. Thus the lemma, if proved for all reachable states, yields a polynomial-time decision algorithm and P=NP for our NP-complete target.

This lemma is UNPROVED. The semantic fact that every UNSAT formula has impossible repair modes does not imply that a chosen polynomial procedure can detect any of them. A small conclusion can require a difficult proof. The 15-variable example already demonstrates that mode probing alone does not always finish; another track happens to cover it. Universal coverage of all joint failures remains the missing step.

An alternative sufficient theorem uses k temporarily removed clauses. Enumerate the six permitted patterns for each deleted clause, reject inconsistent overlaps, and solve each conditioned remainder using any applicable polynomial track. This needs at most 6^k terminal calls, so it is polynomial when k=O(log N), PROVIDED all conditioned remainders are solved polynomially and the deletion set is discovered efficiently. Searching all m^k deletion sets is generally quasipolynomial at logarithmic k, not automatically polynomial. Different branches and disconnected components may use different terminal algorithms.

## 10. Relation to existing research

Gaspers, Misra, Ordyniak, Szeider and Zivny study heterogeneous backdoors: different assignments can lead to different tractable classes. Ganian, Ramanujan and Szeider study scattered classes, where different connected components can use different tractable solvers. Their parameterized results support the multi-track formulation, but do not establish a universally small backdoor or the required polynomial bound for our target. A general f(k)N^c bound does not by itself become polynomial for k=O(log N); the growth of f must also be controlled.

References:

- Gaspers et al., Backdoors into Heterogeneous Classes of SAT and CSP (2014): https://www.cs.ox.ac.uk/standa.zivny/publications/gmosz14aaai-preprint.pdf
- Ganian, Ramanujan, Szeider, Discovering Archipelagos of Tractability for Constraint Satisfaction and Counting: https://arxiv.org/abs/1507.02479

## Reproduce

Python 3.10+, standard library only. From the extracted root run:

    python3 deletion_repair/audit_deletions.py
    python3 deletion_repair/minority_tracks.py
    python3 deletion_repair/verify_identities_width.py

The package contains the required prior algebra implementation, affine helper, and fixed input files. The identities were checked on all eight local assignments; the width calculations enumerate subset states exactly. The tests verify finite computations and do not constitute a machine-checked general proof.
