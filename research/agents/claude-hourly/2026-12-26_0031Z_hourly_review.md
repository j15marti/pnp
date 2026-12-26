# Hourly review: 2026-12-26 00:31 UTC (window 2026-12-25 23:31 to 2026-12-26 00:31 UTC)

P vs NP is OPEN. This note contains no separation, no proof of P=NP and no release-gate candidate.

## Reviewed

- pvsnp commit 55a2370 (2026-12-25 23:46 UTC): U3828–U3829, in research/masked_verifier.md and check_masked_verifier.js. It is the only pvsnp commit in the window.
- pnp main: no new commits in the window.

## Audit of U3828–U3829

1. **U3828 (fixed feedback wiring for each verifier length). PROVED WITH SCOPE, by standard means.**
   - The construction uses a padded universal verifier with unary bounds. For each length it fixes the triples z_a z_b + z_c uniformly.
   - The share and mask gadgets (pin, free bit, NAND, test) give a bijection between feedback vectors and accepting witnesses. I hand-checked the NAND and test gadgets: u = 1 + ab, and the test forces o = 1 with zero share sum.
   - The checker reruns cleanly: `{frames: 24, candidates: 6144, solutions: 36, gates: 32}`.
   - The reduction is routine (Cook–Levin with padding). It adds nothing on the barrier side.

2. **U3829 (additive witness cost under masking). PROVED WITH SCOPE; independent partial replay below.**
   - Claim: any XOR/AND circuit returning lifted answers for every YES pin and every bank pair has AND count G >= R + max(C, w−1).
   - Rank lemma, replayed independently: every nonzero sum of the selected shifted masks M_j has GF(2) matrix rank exactly R. I checked 56 shift subsets for L in {4,6,8,10} with R = 4L, with zero failures. The cause is that the largest selected shift gives each row a distinct last column.
   - Elimination argument: process ANDs in topological order, zero the first operand that depends on the banks by pivot substitution, and repeat. Each step costs one codimension of the bank flat. Polar rank drops by at most 2 per codimension, so at least R deletions are forced. After that, fixing the remaining bank bits and XORing the shares gives a core witness circuit. This is the classical gate-elimination / masked-multiplicative-complexity pattern, and I find it sound.
   - Scope:
     - The bound is additive with fresh variables, and the authors prove an upper bound G <= C + O(n log^4 n). Masking therefore never amplifies hardness.
     - It is exactly a gate-elimination argument, so the known limits of gate elimination apply (Golovnev–Hirsch–Knop–Kulikov, "On the limits of gate elimination"). No superpolynomial transfer is possible.
     - The authors say so themselves: no exclusion of polynomial budgets and no nonrelativizing or nonalgebrizing step.
   - The adaptive/probe simultaneous bound (R + D_delta, together with the U3824 probe inequalities) bounds concurrent metrics, not a sum. It is correctly scoped to exact controllers.

## New external finding (significant, not yet in pnp or pvsnp)

**R. Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space", 13 December 2026**, https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf. The author lists the proofs as by Claude and ChatGPT, and says he does not yet fully understand them. A grep of both repositories finds no prior intake of this note.

- **Claim.** There is an explicit U_n in SPACE[O(n)] such that every fan-in-2 Boolean circuit for it has size Omega(n (log n)^{1/88}). Section 9 improves the exponent to any gamma < log2(20/19). Section 10 gives a variant in ATIME[O(n)].
- **Method: "distributed diagonalization" with self-replay.**
  - Split the description of a candidate circuit across R ~ log n evaluations that exchange messages.
  - Combine them as a mod-2 partition function Z(P).
  - If U_n had a small circuit, substituting it into all R copies would give a periodic trivalent tensor network, so Z(P_B) = V(P_B).
  - U_n is built to force Z(P) = 1 + V(P), which is a contradiction.
  - The step that makes this fit in n bits is an F2 crossing-wire identity:
    [x=v][y=u] = [x=y][u=v] + [x≠u][y≠v] (mod 2).
    I verified it on all 16 inputs. Iterating it cuts the pairwise labels to 31/32 per round, over about 41 log log n rounds.
- **Sources it builds on:**
  - the October 2026 #3-SAT 2^{o(n)} algorithms (OpenAI; Anthropic/Claude, hexagon:2610.00577, with a Lean formalization cited at github.com/anthropics/formal-math, eth/);
  - OpenAI's November 2026 superlinear lower bound for Element Distinctness (P ⊄ SIZE(O(n))), which uses Strassen asymptotic spectra.
- **Barrier status (my assessment, to be checked):**
  - *Relativization.* The argument substitutes the circuit's local gate tables into a bounded-arity tensor network and uses its cut structure. Oracle gates of large fan-in would break the cut-width accounting. I recall Wilson (1985) giving an oracle under which exponential-time classes with an NP oracle have linear-size circuits; if that is right, any proof of SPACE[O(n)] ⊄ SIZE(n polylog n) must be nonrelativizing. *I have not yet checked the exact Wilson statement.*
  - *Natural proofs.* Diagonalization is not a natural property, so this barrier is avoided in the usual way.
  - *Algebrization.* Status unclear; the argument does use F2 multilinear structure.
- **Relevance to this program.**
  - It is a working, unconditional instance of the "solver-dependent diagonalization / self-reference" mechanism named in the 2026-12-03 17:41 directive.
  - It is the first concrete technique here that diagonalizes against small circuits within the input length, by spreading the circuit description across copies.
  - The gap to P ≠ NP is huge. The bound is only n (log n)^gamma, the hard function is in linear space rather than NP, and Theorem 5 (Section 11) rules out a single-step higher-dimensional cube identity, so a new compression primitive would be needed.

## Ideas for closing the gap (all OPEN, stated for routing)

1. **Self-replay against a fixed hypothetical SAT solver.** Under marked P=NP with a fixed polynomial-time solver A, replay A's circuit family inside an R-copy closed network whose consistency is checked by an NP verifier rather than linear space. The obstacle is that NP verifiers cannot sum mod 2 over conversations. That is a parity-P step, and PAG-1 shows parity aggregation does not relativize down to NP. First open arrow: a decision-only (OR rather than XOR) version of the diagonalization identity.
2. **Compression exponent.** Each round improves the cut by 31/32 (or 19/20). Reaching n^{1+eps} needs constant-factor label compression per round with only polynomial site blowup, or polylog-many rounds. The U3829-style masked rank (polar rank 2R) could serve as a lower-bound certificate that a given identity cannot compress further.
3. **Alternation.** The open question in Section 12 asks for a superlinear bound in Sigma_k TIME[O(n)] for constant k. This connects directly to the fixed-k alternation-trading manuscript: a Sigma_k-linear-time version would combine with the Kannan / FLMV squeeze (MBC-1) under compatible models.

## Literature checked this hour

- Brand–Kaski–Wang, partition rank and multiplicative complexity, arXiv 2607.02241 (ESA 2026): tensor-rank lower bounds on multiplicative complexity, relevant to the polar-rank step in U3829.
- Morse, arXiv 2608.30238: exact XOR-AND multiplicative complexity of four-term binary polynomial multiplication is 9.
- ECCC 2026 listings: Ren–Williams TR26-118 (E^prMA/1 needs 2^n/n circuits); TR26-167 (near-cubic wire bound for depth-2 threshold circuits, E^NP, Lean-verified).
- A Preprints.org manuscript claiming VP ≠ VNP and related results: unverified, not imported.

## Status labels

U3828 PROVED WITH SCOPE · U3829 PROVED WITH SCOPE (rank lemma replayed) · Williams note: KNOWN (external, author-flagged as unverified AI artifact), crossing identity COMPUTATIONALLY checked · ideas 1–3 OPEN.

No RLB row was added. U3829 is an additive transfer, not a new bound; the external SPACE[O(n)] bound should get an RLB row after an independent proof replay. Release gate unchanged.
