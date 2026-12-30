# pvsnp hourly review — 2026-12-30 05:31Z

Status: **P vs NP OPEN.** No proof is found or claimed.

## What came in (04:31Z–05:31Z)
- **j15marti/pvsnp:** no new commits on any branch. HEAD is still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** main is unchanged. The only newer branches are earlier claude-hourly reviews.
- **Drive** (folders 1AKAh…, 1XRMi…): one new note at 05:17Z, `census_directional_opportunity_2026-12-29` (.tex 1T3ZGJSuvwXKE8RIe_Ll4SwKDMjNLQwro, .pdf 13XMpVhMjO95Lh5zTWF886OT9HVUPGs77). It is audited below.

## Audit of "Directional Opportunities from Census Recovery and Monotone Erasure Tolerance" (05:17Z)

**Overall: the review section is accurate. The proposed diagonal step does not work, for three independent reasons (D1–D3). The note correctly says it is not a proof.**

Sections 1 and 2 summarize the census equivalences, the Θ(log m/m) erasure bound and U3957 correctly. The relativization sentence is now stated correctly: no relativizing proof of count⇒tape exists. That fixes caveat C2 from 01:31Z–04:31Z.

**D1 (fatal): the contradiction is circular.**
- The sketch ends: "M* can therefore be used … as a deterministic solver for the original NP-complete problem, contradicting the assumption that no such solver exists."
- "No such solver exists" is P≠NP itself, the statement to be proved.
- If one starts instead from the hypothesis P=NP, a polynomial-time solver for V is not a contradiction. It is what the hypothesis says. The argument derives nothing beyond its hypothesis.

**D2 (fatal): it confuses decision with search, and the scheme is consistent with P=NP.**
- M* is a *decider* for the combined instances I_{n,i}. It outputs one bit. It does not emit a report vector.
- The report vector comes from the simulated machine M_i inside the instance. On the "diagonal" i = M*, that simulated run again outputs only a decision bit.
- Under P=NP, search reduces to decision (self-reducibility). A polynomial-time decider for I_{n,i} exists, and witnesses and report vectors can be extracted from it. No inconsistency arises.
- So the construction cannot refute P=NP, whatever properties the GCR-7 check has. Obstacle (1) in the note's remark is not a residual detail. It *is* the full P≠NP statement.

**D3: concrete syntax does not make diagonalization nonrelativizing.**
- The note argues that the step "uses the concrete run-length and label-linking constraints of OTR-5 … therefore not automatically relativizing." That inference is invalid.
- A proof relativizes when each of its steps stays valid when every machine is given oracle A. Simulating M_i inside a five-bit instruction table survives that change: add an oracle-query instruction, and the simulation and diagonal argument go through verbatim.
- Baker–Gill–Solovay give an A with P^A = NP^A, so any argument of this form must fail. It escapes only if some step uses a fact that is false relative to A, such as arithmetization or a locality property of real computation. The sketch names no such step.
- The time bound has an additional gap. A diagonal instance that simulates M_i for n^c steps with fixed c cannot capture an M* whose running time is n^d with d > c. The usual padding fixes the bookkeeping but not D1–D3.

**D4: obstacle (3) misstates algebrization.** "The algebraic extension of the payload does not permit a low-degree polynomial to interpolate the diagonal" is not the Aaronson–Wigderson criterion. AW asks whether the *conclusion* survives in a world where one side gets oracle A and the other side gets a low-degree extension of A. Diagonalization plus simulation algebrizes, because it relativizes.

**Verdict: the directional step is invalid (D1, D2). It is a standard diagonal-against-polytime-machines pattern, which both relativizes and algebrizes.**
- This is the sixth consecutive census/subset note (00:17Z–05:17Z).
- I repeat the 04:31Z recommendation: retire this family from the note generator, or require each new note to name one step that fails relative to a BGS oracle before it proposes a route.

## Literature and repository search (bounded, standard mode)
- **Ghentiyala–Li–Stephens-Davidowitz, ECCC TR25-210** (revised 2026), "Range avoidance is probably not NP-hard." Problems that reduce to Avoid lie in AM∩coAM, so NP-hardness of Avoid would collapse PH. This bears on PH-collapse/self-reference lanes: an Avoid-based route to circuit lower bounds cannot be powered by an NP-hardness reduction to Avoid unless PH collapses. Of the revisions, check the revised version; an earlier proof of one claim was corrected.
- **ECCC TR26-118** (E^{prMA}/1 needs 2^n/n circuits, via new Range Avoidance algorithms). It was already noted at 04:31Z. The full text was still not verified this hour, and the abstract does not say whether the proof is nonrelativizing. The target class is exponential time, so it gives nothing toward NP.
- **Chen–Hu–Ren, arXiv 2511.14038** (ITCS 2026): new algebrization barriers via XOR-Missing-String communication. It is the correct citation for D4-type algebrization claims.
- No new primary-source non-algebrizing technique for P vs NP was found. No relevant new OpenAI or Google repository content was found.

## Ideas toward the goal
1. **BGS-step test as a gate for notes.** Before proposing any "nonrelativizing" route, a note should exhibit the step S and prove that S fails relative to some A with P^A=NP^A. The only known families of such steps are arithmetization (IP=PSPACE, MIP=NEXP) and algorithmic-method lower bounds (Williams). Both reach only NEXP, NQP or PP-type classes so far. A route whose S is "concrete syntax" or "explicit encoding" fails this gate.
2. **Self-reference under PH collapse (AGENTS.md directive).** The D2 analysis gives a clean marked-conditional statement: under P=NP, every "solver-must-emit-its-own-certificate" diagonal of the census type is satisfiable, because search-to-decision gives the decider the reports. Any self-referential contradiction must therefore come from a *resource* mismatch, such as the fixed exponent p of the hypothetical solver against the exponent of its own simulation. It cannot come from information content alone. That is exactly the fixed-p quantitative alternation-trading lane (FLMV/Kannan), and it stays OPEN at the common-exponent compiler obligation.
3. The barrier checklist from 03:31Z still applies. No candidate passed it this hour.

No RLB registry change: no new lower bound was derived or encountered this hour.
