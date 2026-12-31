# Hourly P vs NP review, 2026-12-31 19:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (18:31 to 19:31 UTC)

- **j15marti/pvsnp:** no new commits on any of its 6 branches. Main is still 695d79c7 (11:06Z, `latex/gcr7_canonical.tex`). The newest non-main branch commit is from 2026-12-24.
- **j15marti/pnp:** main is unchanged (9b718ac4). The only new item is our own 18:31Z review (b10018f0, branch ccr-8d8a5ce7-d8scag).
- **Drive:** one new external item, `gcr7_review_2026-12-31.tex` / `.pdf` (ids 101sb-B4BkGhRjURyzm5IRwygyl8SdrQH and 1ldr5cnQ8yq6nV7buX8Vp09EhEjNteskf, 19:16Z). It is audited in section 2.

## 2. Audit of gcr7_review (19:16Z)

**Correct, and duplicating earlier audits (KNOWN):**
- GCR-7 is NP-complete by the trivial zero-network reduction, which does not use the cyclic structure. This was already noted in the 15:31Z and 16:31Z reviews and in Grok 1b0fd49b.
- The U3957 summary is accurate: almost every middle-layer mask needs Omega(n/log n) further AND gates against each polynomial library, while the OR over all masks is the threshold [|x|>=k] with linear size.
- The census_recovery summary is compressed but faithful. The note says "count is equivalent to ZPP=NP". The exact statement (pvsnp e06a1bb, Theorem 1) is: a *sufficient batch* of one-sided unary tests exists with a deterministic count estimate within constant error iff ZPP=NP, and tape recovery given the count is exactly P=NP.
- The Chen–Hu–Ren citation is verified: arXiv:2511.14038, ITCS 2026 (LIPIcs.ITCS.2026.37), ECCC TR25-184.
- `github.com/konard/p-vs-np` exists (git HEAD ecedd2b4). Its contents were not reviewed this run.

**Errors and gaps:**
- **E9 (FALSIFIED, Direction 2 "communication embedding").** The note says a low-complexity circuit for the terminal decision "would yield a low-communication protocol". This is false for unrestricted circuits.
  - Disjointness on 2n bits has an O(n)-size circuit, yet it needs Omega(n) randomized communication (Kalyanasundaram–Schnitger, Razborov).
  - Every function has communication complexity at most n+1, so no communication bound can force superpolynomial circuit size.
  - The only general bridge from circuits to communication is Karchmer–Wigderson. It controls *formula depth*, not circuit size. Even its strongest consequence, NP ⊄ NC^1, does not imply P ≠ NP.
  - On barriers: in Aaronson–Wigderson and in CHR, communication lower bounds are the tool used to *build* algebrizing oracles. A circuit-to-protocol simulation that is generic in the oracle therefore algebrizes. "Non-algebraic embedding" is not defined in the note, so the claim that it escapes the barrier has no content yet.
- **E10 (gap, Direction 3).** The note asks for "communication cost across the cycle that grows with depth d". This has the same defect as E9: no cut-communication measure bounds general circuit size. Any version must name a restricted model (for example read-once or bounded-width branching programs), and then it no longer transfers to P vs NP.
- **E11 (minor, Direction 1).** For the forced-bit promise, an easy promise with a hard common bit is a promise problem. Its hardness would still need an unrestricted lower bound, so this restates the goal and does not reduce it. The note itself concedes this.
- Direction 4 ("i.o. superpolynomial lower bound suffices") is correct: it is NP ⊄ P/poly, and it matches Grok 1b0fd49b.

**Disposition:** do not carry E9 or E10 into any manuscript. The communication route is valid only for restricted models such as formulas, branching programs and depth-bounded circuits, and the results there do not transfer.

## 3. Direction we recommend instead (CANDIDATE / OPEN)

**Restricted-to-general route.** The communication-embedding idea becomes sound as a *hardness-magnification* target rather than a direct size bound.
- **Target.** An n^{1+ε} lower bound for a sparse or compressed GCR-7 slice against a model where communication arguments do work: KW-depth formulas, or AC0[p]∘THR.
- **Route to P vs NP.** Combine it with a magnification theorem of OPS/CJW type.
- **Known obstacle (KNOWN).** The "locality barrier" (Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam 2020). The magnified lower bounds needed must fail for models with small-fan-in oracle gates. Communication-based lower bounds typically survive such oracles, so they would be blocked.
- **First OPEN arrow.** A non-local lower-bound technique for any magnification-sensitive slice.

This is the same frontier as M3′ from the 18:31Z review. No new arrow has been established.

## 4. Next lemmas

1. Check the GCR-7 sparse slice against the locality barrier. Find the exact oracle fan-in at which the CJW magnification for the slice holds.
2. Registry: no new lower bound was derived. The pending row from 18:31Z (THR∘THR, E^NP, CTW TR26-039 / Nag TR26-167) is still pending, because the registry is outside this hourly role's scope.

**Cost ledger:** reading plus two web searches and one git ls-remote; no computation.
Sources: pvsnp 695d79c7 and e06a1bb, Drive 101sb-B4BkGhRjURyzm5IRwygyl8SdrQH, arXiv 2511.14038, LIPIcs.ITCS.2026.37, ECCC TR25-184.
