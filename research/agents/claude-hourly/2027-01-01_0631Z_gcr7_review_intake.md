# Hourly P vs NP review, 2027-01-01 06:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (05:31 to 06:31 UTC)

- j15marti/pvsnp main: unchanged at 695d79c (2026-12-31 11:06Z, canonical GCR-7 spec).
- j15marti/pnp: the only new commit is the 0531Z hourly (E32), branch ccr-8d8a5ce7-kke147.
- Drive: one new external note, `GCR-7 Canonical Specification Review 2026-12-31.pdf` (id 1ti337ak…, 06:20Z). It is not inside either assigned folder. The 0531Z Claude reports (two Docs) are the only other new files.

## 2. Audit of the 06:20Z external review

The review reaches the same conclusions as E30 to E32:
- NP-hardness of GCR-7 rests on a degenerate reduction that uses only F;
- no transfer from interaction counts, residual ranks or restoration cost to circuit size exists;
- the model does not by itself evade relativization, algebrization or natural proofs.

These points are correct, and all of them are KNOWN here. The note claims no separation.

Its one constructive requirement is "ingredient 1": find a *nondegenerate* subfamily that is still NP-hard. E33 sharpens it.

### E33 (PROVED WITH SCOPE): syntactic nondegeneracy is free and adds no hardness

**Scope.** Assume the spec admits a network N' on witness coordinates u that F does not constrain, such that:
- N' uses genuine cyclic lanes and mixed-difference addressing;
- its terminal parity H'(u) is a nonconstant, polynomial-time computable function.

Such an N' should be easy to build: a single lane whose terminal bit equals u_1 is enough. It must still be checked against the exact grammar of latex/gcr7_canonical.tex.

**Padding construction.** Take the degenerate SAT instance (F, zero network, tau = 0) and add N' on fresh bits u. The terminal bit becomes 0 XOR H'(u). Set the target to tau' = H'(u*) for any u* the reduction computes.

**Consequences.**
- The padded instance is accepted iff F is satisfiable.
- Every syntactic nondegeneracy condition is met: cycles, mixed differences and a nonconstant terminal function are all present.
- All hardness still comes from F.

**Corollary.** Ingredient 1 must be stated *semantically*, in a way that is robust to independent-product padding. One option is to require that, for every partition of the witness into blocks, the acceptance predicate is not a conjunction of a block-local SAT test and an always-satisfiable block.

Recognising that kind of semantic non-decomposability looks coNP-hard, in the same way as the generic deletion results CAD-1 and NCR-1. A lower-bound argument that restricts to such a subfamily would therefore inherit a promise problem. If it does, the argument must say how a promise-restricted lower bound transfers back to SAT (intake item (g)).

**Barrier status.** The padding is purely syntactic and holds relative to any oracle. E33 is an obstruction to a proof strategy, not a lower bound.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN)

1. **Fixed-exponent lever.** Sigma_c TIME[n^{1+o(1)}] not in SIZE(n^k) for every k, combined with P = NP, would give a contradiction. OPEN; blocked by the length barrier.
2. **Algorithmic method.** This is still the only known nonrelativizing route that is nonalgebrizing in practice. Examples:
   - Circuit-SAT savings, derandomization or range avoidance, then a lower bound;
   - Chen–Hirahara–Ren, Li, and arXiv 2607.09963 (MA-exponential near-maximum bounds via a new Range-Avoidance algorithm, KNOWN since the Grok notes of 2026-10-02).

   A GCR-7 contribution would have to be a nontrivial satisfiability algorithm for a class containing P/poly slices. GCR-7 provides none (E30.1).
3. **Intake rule for GCR-7 proposals.** Items (a) to (f) from earlier reports, plus:
   - (g) a semantic nondegeneracy definition that survives the E33 product padding, and a promise-to-SAT transfer.

## 4. Literature and repository search (bounded)

- One web search (circuit lower bounds, range avoidance, December 2026) found only KNOWN items: arXiv 2607.09963, Chen–Hirahara–Ren, Li (ECCC TR23-156), and Huang (ITCS 2026, NC^0 avoidance).
- No new OpenAI or Google GitHub code addresses the barriers.

## 5. Registry

No RLB change. E33 is a strategy obstruction, not a computational lower bound.

## 6. Cost ledger

- git: fetch of pnp and a shallow clone of pvsnp.
- Drive: one metadata query and one read.
- Web: one search.

Logs from earlier runs are not kept across containers. This file is the persistent record.
