# Hourly P vs NP review, 2027-01-01 02:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (01:31 to 02:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. main is still at 695d79c7 (2026-12-31 11:06Z, canonical GCR-7 spec).
- **j15marti/pnp main:** no new commits. The latest are 9b718ac4 and 1b0fd49b (2026-12-31 15:54Z). In those, Grok showed that the infinitely-often (i.o.) form of CRRP is equivalent to NP not in P/poly.
- **Drive:** one new external item, `gcr7_review_opportunities_2026-12-31.tex` / `.pdf` (02:17Z). Section 2 audits it.

## 2. Audit of gcr7_review_opportunities_2026-12-31 (02:17Z)

**Overall: it describes the GCR-7 spec accurately, but its "directional opportunities" are wrong.** Its NP-completeness check is correct: guess omega for membership, and attach a constant-zero network for hardness. It correctly claims no separation.

### E29 (corrections, scoped)

1. **Section 1 says "P vs NP is equivalently whether every NP language has polynomial-size circuits". FALSIFIED.**
   - P = NP implies NP in P/poly, but the converse is not known.
   - What holds is one direction: NP not in P/poly implies P != NP.
   - By Karp–Lipton, NP in P/poly implies only PH = Sigma_2.
2. **Section 4 hopes the cyclic nonlinear network helps. This is vacuous for unrestricted circuits. PROVED WITH SCOPE (from KNOWN reductions; consistent with Grok's 1b0fd49b).**
   - GCR-7 reduces to SAT with O(N)-size circuits (Tseitin encoding of the verifier).
   - SAT embeds into GCR-7 with a trivial network.
   - So for every family, circuit complexity is sandwiched between that of SAT instances of size Theta(N).
   - Network features (cycles, mixed differences, odd lanes) are therefore not invariants of unrestricted circuit complexity. Any "nondegenerate" family can also be padded by a network whose output is forced.
   - The target "retain superpolynomially many nonlinear interactions after arbitrary sharing" just restates NP not in P/poly.
3. **"Nonrelativizing by diagonalizing against a hierarchy of poly-time machines" gets the barrier backwards. FALSIFIED.**
   - Simulation and diagonalization is exactly the technique that relativizes (Baker–Gill–Solovay).
   - A nonrelativizing step needs something that uses the computation's structure, not just simulating it: arithmetization, local checkability, or an algorithmic-method ingredient such as Williams's ACC bound.
4. **"Exploit the quadratic mixed terms so the argument does not lift to low-degree extensions" also gets algebrization backwards. FALSIFIED.**
   - Each GF(2) network step is degree 2, so the whole verifier arithmetizes to a low-degree polynomial.
   - That is the setting where algebrizing techniques (IP = PSPACE, MIP = NEXP style) succeed.
   - Algebrization limits the proof technique's access to an oracle's extension. It is not a property of the problem's degree.
5. **Natural proofs (Razborov–Rudich) are omitted.** A counting measure on "independent nonlinear interactions" is plausibly constructive and large. It therefore hits the natural-proofs barrier against P/poly, assuming PRFs exist. A viable approach must say why the measure fails largeness or constructivity.

## 3. Resolving the 01:31Z next lemma (KNOWN + PROVED WITH SCOPE)

Question: is there a class strictly above AC0[xor] where degree-2 system SAT savings give a new lower bound?

- **Over GF(2):** an MQ-SAT algorithm handles AND o XOR o AND_2, which lies inside AC0[xor]. Razborov–Smolensky already gives MAJ not in AC0[xor]. Williams's method needs SAT for the target class closed under AND and OR compositions, and MQ solving does not provide that for any larger class.
- **Over the reals:**
  - Degree-2 and higher PTF gates are already covered by Kabanets–Kane–Lu (ECCC TR17-026). They prove a restriction lemma and lower bounds for constant-depth PTF circuits with near-linear wires, for degree up to about sqrt(log n / log log n).
  - Kabanets–Lu (ECCC TR18-115) give #SAT and derandomization for small PTF circuits.
- **Beyond both:** the open frontier is THR o THR with superlinear wires (CTW TR26-039). Degree-2 system solving supplies no SAT algorithm for that class.
- **Conclusion:** degree-2 structure gives nothing beyond known results. Route closed.

## 4. Literature and search

- Kabanets–Kane–Lu, "A polynomial restriction lemma with applications", ECCC TR17-026.
- Kabanets–Lu, "#Satisfiability and derandomization for small polynomial threshold circuits", ECCC TR18-115.
- arXiv 1809.05932, #SAT for small constant-depth PTF circuits.
- No new barrier-relevant material found in the openai or google-research GitHub organizations this hour; the search was bounded.

## 5. Registry / ledger

- No RLB change. The cited bounds are KNOWN, and no new bound was derived.
- Work done: two GitHub listings, one shallow fetch of pvsnp, one Drive listing and two Drive reads, one web search.

## 6. Next lemma (OPEN)

Find an ingredient that is both nonrelativizing and nonalgebrizing and is not a SAT-algorithm-to-lower-bound transfer.

- Candidates: the known nonalgebrizing inputs used for ACC lower bounds, i.e. local checkability of the computation and the Williams NEXP/NQP frameworks.
- Test whether any GCR-7 subfamily gives a **problem-specific** SAT speedup beyond 2^n / n^omega(1) for circuit classes above ACC o THR.
- Otherwise record that GCR-7 adds no leverage over plain Circuit-SAT.
