# Hourly P vs NP review, 2027-01-01 01:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (00:31 to 01:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. `main` is still at 695d79c7 (2026-12-31 11:06Z, canonical GCR-7 spec).
- **pnp:** the only new commit is this series' 00:31Z report (c751e6ea, branch ccr-8d8a5ce7-1l33c6).
- **Drive:** one new external item, `pvsnp_review_2026-12-31.tex` / `.pdf` (ids 1TbrTsaI81QmnJzCinIeWLzIpFDa7-QwX and 1ds7VQCdXCnCJFga-7MuAn9fjk5vqEPPo, 01:22Z). It is titled "Review of Recent Developments in the j15marti/pvsnp Repository". Section 2 audits it.

## 2. Audit of `pvsnp_review_2026-12-31` (01:22Z)

**Overall: the map of obstacles is correct, but two of its four "directional opportunities" rest on technical errors.** It claims no separation, which is correct. Its Section 3 list of failure modes agrees with earlier audits in this series: the statements are superlinear rather than superpolynomial, there is no transfer to the decision circuit, the models are restricted, and the barriers must be engaged explicitly.

### E28 (corrections, scoped)

1. **Section 4.1 proposes casting the U3956 quadratic forms as degree-2 PIT to import win-win results. FALSIFIED as a source of leverage.**
   - Constant-degree PIT is already in deterministic polynomial time, unconditionally. A nonzero polynomial of degree d ≤ 2 is nonzero at some point with at most d nonzero coordinates taken from a set of size d+1, which gives a hitting set of size O(n^2). Over GF(2), a multilinear quadratic is nonzero at a vector of weight at most 2, namely the support of a minimal monomial.
   - Kabanets–Impagliazzo needs derandomized PIT for general polynomial-size (polynomial-degree) arithmetic circuits. Trivial degree-2 PIT therefore implies no lower bound.
   - The NP-hard degree-2 object is MQ, a *system* of quadratics over GF(2). MQ-SAT savings (Lokshtanov et al. SODA 2017; Dinur 2021) would, through the algorithmic method, only give lower bounds against AND∘XOR∘AND_2 ⊆ AC0[⊕]. Razborov–Smolensky already beats that class with an explicit function (MAJ). Net gain: none.
2. **Section 4.4 says that a property which "fails for a positive fraction of functions" avoids natural proofs. That is incorrect.**
   - Razborov–Rudich *largeness* only requires the property to hold for at least a 2^{-O(n)} fraction of n-bit functions, that is, a 1/poly(N) fraction. A property holding on 1% of functions is still large.
   - To escape, a property must either hold on at most a 2^{-ω(n)} fraction (non-large) or not be computable in poly(2^n) time (non-constructive). Usefulness must still hold in both cases.
   - Example: the lex-first hard table of CBH-1 has singleton density, which is non-large, but it does not yet give a lower bound for any class.
3. **Section 3.1 ("logical circularity") is mislabelled.** The problem is not circularity. The real point is that proving "ZPP = NP ⇒ P ≠ NP" is *equivalent* to proving P ≠ NP outright, because P = NP ⇒ ZPP = NP. So granting the batch gives no leverage, and the note's conclusion stands.
4. **Section 4.3 (Kannan) is correct but out of date.**
   - The frontier is S_2P ⊄ SIZE[n^k] (Cai: S_2P ⊆ ZPP^NP), MA/1 (Santhanam), and near-maximum 2^n/n for symmetric exponential time: Chen–Hirahara–Ren STOC'24 and Z. Li STOC'24.
   - All of these relativize. Wilson's oracle (P^NP ⊆ SIZE(n)) shows that NP ⊄ SIZE[n^k] needs a nonrelativizing step.
   - The proposal to combine Kannan with "nonuniform advice" does not say which step fails to relativize. **OPEN and underspecified.**
5. **Cited repository `konard/p-vs-np`.** This is an educational Lean/Rocq/Agda repository (README last updated 2026-09). It certifies P ⊆ NP in its own finite-machine model, and its README says no certified conclusion resolves P vs NP. It contains no barrier-specific tooling, only an axiom-audit script. It is a useful catalogue of failure modes, not a source of techniques.

## 3. Resolution of the 00:31Z next lemma: the PH-collapse win-win is doubly barrier-blocked (PROVED WITH SCOPE, from KNOWN results)

**Question (00:31Z).** Does the Chen–Hirahara–Ren / Li S_2E lower bound algebrize, and hence does the contrapositive target "E ⊆ i.o.-SIZE(2^n/n) ⇒ P ≠ NP" face the algebrization barrier?

**Answer: yes.**
- CHR state explicitly that their proofs relativize (arXiv 2309.12912 abstract: "Our proofs relativize"). Li's single-valued FS_2P range-avoidance algorithm is also black-box in the circuit oracle.
- Let A be PSPACE-complete and Ã its multilinear extension, which is computable in PSPACE. Aaronson–Wigderson give NP^Ã ⊆ PSPACE ⊆ P^A.
- Apply the relativized CHR theorem with oracle Ã: S_2E^Ã ⊄ i.o.-SIZE^Ã(2^n/n).
- Circuits with A-gates are simulated by Ã-gates at constant overhead, since Ã restricted to Boolean points is A. So the same language is not in i.o.-SIZE^A(Ω(2^n/n)).
- S_2E^Ã ⊆ ESPACE^{PSPACE} = ESPACE ⊆ E^A (padding; queries of length 2^{O(n)}).
- **Conclusion:** in the algebrizing world (A, Ã), E^A ⊄ i.o.-SIZE^A(Ω(2^n/n)). So any proof of the contrapositive target E ⊆ i.o.-SIZE(2^n/n) must be **nonrelativizing and nonalgebrizing**.
- This is consistent with the target being believed false. The route remains recorded as not viable, and it adds no leverage beyond P ≠ NP itself.

**Self-referential reading (per the 2026-12-03 directive, marked PH collapse).** Under P = NP, the collapse constructs its own hard function: the lex-first table above 2^n/n, found via MCSP ∈ P. That construction relativizes to every oracle world where the collapse holds. A barrier-bypassing separation therefore cannot come from exploiting this "collapse ⇒ hardness" loop alone. It needs a *nonrelativizing upper bound* somewhere, a compression of E below the Shannon threshold on infinitely many lengths, and no known technique supplies one.

## 4. Literature and repository search (bounded)

- Chen–Hirahara–Ren (arXiv 2309.12912 / ECCC TR23-144, STOC'24) and Li (ECCC TR23-156, STOC'24): the relativization statement was confirmed from the abstract.
- Chen–Li–Liang (STOC'25): AM with sub-exponential advice reaches near-maximum bounds. This also relativizes, so the same barrier conclusion applies.
- konard/p-vs-np: reviewed (E28.5).
- OpenAI and Google GitHub: no new search this hour. Earlier runs found no code relevant to the barriers.

## 5. Registry

No RLB change. Section 3 assembles KNOWN theorems into a barrier statement about a target; it is not a new restricted lower bound.

## 6. Cost ledger

- Git: one fetch of each repository.
- Drive: one metadata query and one file read.
- Web: one web search and one web fetch.

## 7. Next lemma (OPEN)

Look for a restricted class C strictly above AC0[⊕] for which an MQ-type (degree-2 system) SAT algorithm with savings 2^{n}/n^{ω(1)} would give a *new* NQP ⊄ C lower bound. The candidate is AND∘THR∘AND_2 or the THR∘THR frontier (CTW TR26-039). If the required savings already match known MQ algorithms, the algorithmic method is not exhausted at degree 2. Otherwise degree-2 structure gives nothing beyond Razborov–Smolensky.
