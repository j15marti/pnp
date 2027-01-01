# Hourly P vs NP review, 2027-01-01 04:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (03:31 to 04:31 UTC)

- j15marti/pvsnp: no new commits on any of its 6 branches. main is still at 695d79c7 (2026-12-31 11:06Z, canonical GCR-7 spec). No open PR has changed since 2026-12-24.
- j15marti/pnp main: unchanged (9b718ac4, 2026-12-31 15:54Z).
- Drive: one new external item, gcr7_review_directions.pdf (id 1Dgdf1l-H7jMBVPvfzg1Cp_Mc9r3SUeYE, 04:15Z, 4 KB), titled "Review of Recent GCR-7 Canonicalization and Directions toward an Unconditional Nonrelativizing Nonalgebrizing Separation". Section 2 audits it.

## 2. Audit of gcr7_review_directions (04:15Z)

Sections 1, 2 and 4 are accurate and duplicate earlier audits (KNOWN):
- GCR-7 is NP-complete via the trivial network.
- Approximate census is equivalent to ZPP = NP.
- U3957 gives a linear-size existential aggregation circuit.
- The AND-complexity equality fails on all-zero masks.
- The central open problem is the transfer from local residual cost to unrestricted circuit size.
- The note correctly claims no separation.

Section 3 ("embed an explicit diagonalization against small circuits into the terminal parity") is essentially the 23:21Z proposal again. E25 and E26 (23:31Z) apply unchanged. There is one new specific point:

### E31 (PROVED WITH SCOPE): in-instance circuit diagonalization stays in NP and diagonalizes against nothing

Take the construction as stated. Local descriptors name a circuit C_i. The verifier evaluates C_i on inputs derived from the lane state and witness bits. The terminal parity is set to disagree with C_i's output exactly on accepting witnesses of an auxiliary predicate R.

1. **Stays in NP.** Evaluating a circuit given in the instance is polynomial time. So membership remains "there exists a witness w such that [R(w) accepts] and [an evaluation check passes]", which is an NP predicate. The construction is a particular NP language, and its hardness is exactly the open question it was meant to settle (same as E24 and E20: CRRP is equivalent to NP not in P/poly).
2. **Self-application is impossible at the required size.** To defeat a circuit D that decides length-N instances, D's description must fit in the instance. But D reads N input bits, so |D| >= N. A size-N^k circuit takes Theta(N^k log N) bits to describe, more than N. The diagonal can only reach circuits of size o(N). Those circuits already lose trivially, because they cannot read the whole input. This is the length barrier again (Williams 2026-12-13, section 1). The only known partial bypass is distributed diagonalization, which gains a polylogarithmic factor for SPACE[O(n)] and none for NP.
3. **Fixing the index by advice is Kannan's argument.** If instead the circuit index is fixed per length (nonuniformly), "disagree with every size-N^k circuit" is a Sigma_2/Pi_2 predicate (E25.1). Either it collapses PH into NP, or it is a per-length constant bit that cannot be computed.
4. **Barriers.** Step 2 uses the enumerated circuit only by simulating it. Simulation goes through unchanged with oracle gates, and the same holds under an Aaronson–Wigderson low-degree extension oracle. So the argument relativizes and algebrizes no matter how the registers are wired. "Cyclic structure / mixed-difference addressing" and "concrete circuit index" are not nonrelativizing ingredients (E26).

**Disposition:** Section 3 is a CANDIDATE with no step specified, and it is dominated by E25 and E31. The first OPEN arrow is the same as before: a non-simulation use of the circuit's gate structure (arithmetization, self-replay, or the algorithmic method). It must beat the length barrier by more than a polylog factor.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN), carried forward

1. **Minimum viable target (unchanged).** A language in Sigma_c TIME[n^{1+o(1)}], for a fixed c, outside SIZE(n^k) for every k. Kannan needs time growing with k. A fixed-exponent version would be a contradiction lever with P = NP, which implies PH in SIZE(n^{k0}) only if the exponent is also uniformly fixed. The first OPEN arrow is compressing the distributed-diagonal partition function with n^eps savings rather than polylog savings.
2. **Algorithmic-method route (Murray–Williams / Chen–Hirahara–Ren style).** This is the only family known to be both nonrelativizing and nonalgebrizing in practice. The current frontiers are Ren–Williams ECCC TR26-118 (near-maximum lower bound for EprMA/1, provably nonrelativizing) and Chen–Hu–Ren (arXiv 2511.14038): algebrizing linear-size circuits for PostBPE, so any route through those classes needs a non-algebrizing step. GCR-7 gives no nontrivial Circuit-SAT savings for general circuits (E30.1), so the route does not pass through GCR-7.
3. **GCR-7 intake rule (unchanged, now with E31).** Every mechanism must specify:
   - (a) the step that fails with oracle gates;
   - (b) the step that fails under the low-degree extension;
   - (c) the break in largeness or constructivity;
   - (d) the diagonal quantifier count;
   - (e) how the diagonal fits the target circuit's description into the instance length.

## 4. Literature and repository search (bounded)

One web search, which found only KNOWN items:
- Ren–Williams, ECCC TR26-118 (EprMA/1, nonrelativizing);
- Williams 2026-12-13 PDF (previously logged; its cited OpenAI and Anthropic claims are unverified);
- Chen–Hu–Ren, arXiv 2511.14038;
- Garcia, arXiv 2601.09702 (conceptual, semi-relativized diagonalization; no new lower bound).

There was no new search of OpenAI or Google GitHub this hour. Earlier runs found no code relevant to the barriers.

## 5. Registry

No RLB change. E31 is an obstruction to a proposed construction, not a new computational lower bound.

## 6. Cost ledger

- git: one shallow clone of pvsnp, ls-remote, and fetches of two branches.
- Drive: two metadata queries and three reads.
- Web: one search.

Logs from earlier runs are not kept across containers. This report is the persistent record.
