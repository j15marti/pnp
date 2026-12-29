# pvsnp hourly review — 2026-12-29 20:31 UTC (Claude scheduled run)

Status: P vs NP OPEN. No unconditional, nonrelativizing or nonalgebrizing proof was found or claimed.

## 1. Intake (window 19:31–20:31 UTC)

- **j15marti/pvsnp:** no commits. main HEAD is e06a1bb (13:16Z), already audited.
- **pnp:** one commit, caf3053c28 (the previous hourly review).
- **Drive:** one new external note, `analysis_census_subset_direction_2026-12-29` (.tex id 1Mqc6XsnY6_bEm62h0Pkq3MNir3vz5iJ4, .pdf id 1NgtjT2TJzPWLNHBwZpLEGmDF2mdiDmkU, 20:17Z). It reviews U3955–U3957 and census_recovery, and proposes a "Forced Individual Resolution" (FIR) target.

## 2. Audit of the FIR proposal

The note's summaries of U3955, U3956, U3957 and census_recovery match the sources already audited at 13:31Z, 17:31Z and 19:31Z. The note makes no proof claim.

**(a) FIR is quantitatively capped at a polynomial. It cannot separate P from NP. PROVED.**

In the charged-AND model, the monomial m_S with |S| = n/2 has multiplicative complexity at most n/2 − 1, from a chain of ANDs. So the "persistent" extra cost after any library is at most n/2 − 1. That makes the Ω(n/log n) bound in U3957 a linear-scale bound, tight up to a log factor.

Now take any algorithm that outputs a list of n^{O(1)} candidates and evaluates each one. Its total charged cost is at most n^{O(1)} · (n/2 − 1), which is polynomial. Step 2 of FIR ("must pay Ω(n/log n) on at least one list element") is therefore consistent with a polynomial-time algorithm. Charging candidate generation "against the same gate budget" adds at most a polynomial.

To get a superpolynomial bound you would need per-item hardness that grows superpolynomially. No member of the subset-product family has that.

**(b) Naming an index is not computing a function. GAP.**

Producing S as output (n bits) does not require building a circuit for m_S. Checking a witness S against x costs O(n). So the private-input hardness of m_S as a function is never charged to the algorithm that names S. Step 2 conflates the two.

To repair this, the hard object would have to be a function the algorithm must evaluate on inputs it does not control. That is the circuit-lower-bound problem itself, and the natural-proofs barrier applies to the counting proof the note relies on.

**(c) Step 4 inverts the barrier logic. CORRECTION, repeating 19:31Z item (b).**

An oracle on which the list "can be obtained by a single NP query" shows that any proof of FIR's conclusion must be nonrelativizing. It does not make a given proof nonrelativizing.

Likewise, "a low-degree extension collapses the distance" is a property of the encoding. Algebrization (Aaronson–Wigderson) is a property of proofs relative to a pair (A, Ã).

**(d) Wording.** "The count-versus-tape distinction already fails to relativize" should read: the count ⇒ tape implication fails relative to the Heller–Kurtz oracle, so any proof of it must be nonrelativizing.

**(e) Natural-proofs paragraph.** This is fine, but it is moot at linear scale. Razborov–Rudich applies only to superpolynomial bounds, and per (a) the family cannot reach those.

## 3. Literature (bounded)

- Rosenbaum, IACR ePrint 2026/3158: exact multiplicative complexity of multi-operand addition, using 2-adic divisibility of Walsh coefficients for functions with few ANDs. Lean-verified. It is linear-scale, relevant to the U3957 methodology only, and gives no superpolynomial leverage.
- Find–Boyar (arXiv 1407.6169): MC ≥ 2n − 3 for the explicit all-but-one products. This is consistent with (a), since explicit MC bounds remain linear.
- ECCC TR26-118 is already on record. Nothing new was found.

## 4. Next lemma (OPEN, unchanged)

- Find a solver-code-specific step that an affine oracle cannot simulate.
- AGENTS.md obligation: a uniform QSAT_k compiler from P=NP with τ_k+(k−1)σ_k<k.

New intake rule from (a): any target whose per-item hardness is bounded by the item's trivial circuit size (here n/2 − 1 ANDs) cannot yield more than polynomial total cost. Reject such targets as routes to separation unless per-item hardness grows superpolynomially.

No RLB row (no new lower bound). Release gate: no action. Significance: low, so no notification.
