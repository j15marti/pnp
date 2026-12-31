# Hourly P vs NP review, 2026-12-31 22:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (21:31 to 22:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. `main` is still at 695d79c7 (11:06Z, `latex/gcr7_canonical.tex`).
- **Drive:** one new external item, `gcr7_residual_preservation_2026-12-31.pdf` (id 1pRMMDfjlP23JVKDPb-xkbouKLkescLyU, 22:21Z). It is a short abstract (about 3 KB). Section 2 audits it. The other items modified in this window are this series' own 21:31Z reports.
- **pnp:** the only new branch commit is this series' 21:31Z report (64e4b850).

## 2. Audit of "Compulsory Residual Preservation in Canonical GCR-7" (22:21Z)

The document states the CRRP conjecture from `gcr7_canonical.tex`, Conjecture 1, and makes three further claims:

- (a) residual-preservation arguments "are not known to relativize or algebrize";
- (b) such arguments "need not rely on natural proofs";
- (c) a restricted-model residual lemma ("counting independent addresses vs AND gates") is unconditional.

It claims no separation. That is correct.

### E20 (PROVED WITH SCOPE): CRRP is the statement NP ⊄ P/poly, so its structure adds nothing

- GCR-7 is in NP. Its verifier is an explicit circuit of size O(N) (soft-O), so C(GCR_N) ≤ C(CircuitSAT_{Õ(N)}).
- The trivial-network reduction in the canonical spec, Proposition 1, embeds SAT with only constant overhead, so C(SAT_N) ≤ C(GCR_{N+O(1)}).
- The two circuit complexities are therefore quasi-linearly related. CRRP holds iff NP ⊄ P/poly. This agrees with GROK 1b0fd49b (07:54Z).
- **Consequence:** the odd-cycle registers and mixed-difference addressing cannot create superpolynomial hardness of their own. Any such gap is already a gap for CircuitSAT.
- A lower-bound mechanism must therefore bound the **existential search over ω**, not the network's evaluation cost. The canonical spec says the same in Section 4.

### E21 (FALSIFIED as an argument): claim (a), "not known to relativize", is not a barrier argument, and network-only residual arguments do relativize

Setup:

- Let GCR-7^O allow O-gates inside F, P, G and the table circuits.
- The same trivial-network reduction from CircuitSAT^O shows GCR-7^O is NP^O-complete.

Relative to Wilson's oracle W (KNOWN: NP^W ⊆ SIZE^W(n), Wilson 1985; Aaronson–Wigderson 2009 §1), GCR-7^W has W-circuits of polynomial size. So CRRP^W is false.

Consequences:

- Take any argument that reads F and the tables only through their input/output behaviour and charges only network structure (lanes, registers, address collisions, residual counts). It goes through verbatim with O-gates, so it would prove the false statement CRRP^W. Such arguments are therefore refuted.
- A valid proof has to use the internal gate structure of F, the Boolean circuit inside the witness constraint. That is exactly the part the odd-cycle network does not touch.
- The same reasoning applies with the Aaronson–Wigderson oracle pair (A, Ã), where NP^Ã ⊆ SIZE^A(n). The proof must also fail to algebrize: it must not survive giving F access to a low-degree extension.
- The right formulation is: "the argument must provably fail relative to W and to the AW pair, and here is the step that fails". "Not known to relativize" is not enough.

### E22 (gap): claim (b), "need not rely on natural proofs", does not show the argument avoids the barrier

- An "information-theoretic dependency surviving every circuit" is a property of the length-N truth table. Suppose the property is computable in time 2^{O(N)} and holds for a 1/poly fraction of functions. Then Razborov–Rudich applies: the argument fails if pseudorandom functions computable in P/poly exist (KNOWN).
- To escape, the document must name which of *largeness* or *constructivity* the residual property violates.
- Pure counting arguments give either non-explicit Shannon bounds or bounds at most linear in N for explicit functions. For multiplicative complexity, MC ≥ deg − 1 is essentially the best explicit technique (KNOWN).

### E23 (unverifiable): claim (c), the restricted residual lemma, is stated without a proof or a model

- The canonical spec, Section 3, itself records that all-zero masks falsify the candidate identity MC(H) = MC(P) + 3wrd.
- It also records that shared inner products u^T x, u^T z, u^T y can lower the AND count below the coordinate count.
- Until the PDF gives its exact input/output requirements, its non-degeneracy regime and a sharing-resistant proof, the restricted lemma stays a CANDIDATE, not PROVED.
- Even if proved, it is a lower bound on evaluating H for a known ω. That is a different resource from deciding GCR-7 (canonical spec, Section 3), so it does not transfer.

### Disposition

The PDF is an accurate restatement of the open target. Its barrier paragraph needs these corrections:

- **Relativization:** network-only mechanisms relativize (E21).
- **Algebrization:** the proof must fail under the AW low-degree extension (E21).
- **Natural proofs:** the document must name the largeness or constructivity break (E22).

The registry needs no change: E23 is not established.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN)

1. **Intake test E21 for every GCR-7 mechanism.**
   - Replace every circuit inside the descriptor by an oracle-gate circuit and ask whether the argument still runs.
   - If it does, reject it, because Wilson's W refutes it.
   - Only mechanisms that inspect the Boolean structure of F survive. This makes GCR-7 no easier than CircuitSAT, which is consistent with E20.
2. **Nonrelativizing lever.** The only known method that is simultaneously nonrelativizing and non-naturalizing is Williams-style transfer (Williams 2011/2014; Murray–Williams 2018): a C-SAT algorithm with nontrivial savings implies NEXP ⊄ C. Its algebrization status is not settled in the sources checked this hour.
   - For GCR-7: a GCR-7-SAT algorithm with nontrivial savings, for networks whose F lies in a class C, would give NEXP ⊄ C.
   - Such a result separates NEXP, not NP. First OPEN arrow: moving from NEXP down to NP, which would need fast deterministic SAT algorithms for P/poly itself. That is a known open frontier.
3. **Range-avoidance route (relevant to the archive's CBH-1 missing-table work).**
   - New AVOID-based near-maximum lower bounds exist for EprMA/1 (ECCC TR26-118). Its authors say a different approach is needed to get past the half-exponential barrier.
   - arXiv 2511.14038 proves new *algebrization* barriers for circuit lower bounds through the communication complexity of Missing-String.
   - Before any canonical missing-table argument is promoted, it must be checked against 2511.14038. Snapshot only: the full texts have not yet been replayed (OPEN).

No new arrow was established this hour.

## 4. Registry

No new lower bound was established. E20 and E21 are scope and barrier corrections, and E23 is unproved. The THR∘THR row from 18:31Z remains pending.

## 5. Next lemmas

1. Read arXiv 2511.14038 and state exactly which missing-string or canonical-table arguments in the archive (CBH-1, DCF-1) its algebrization barrier covers.
2. Ask the PDF's author for the exact model of the restricted residual lemma (E23).

**Cost ledger:** reading (1 Drive PDF, `gcr7_canonical.tex` lines 184–316, `git ls-remote` on pvsnp), 2 web searches, no computation.

**Sources:**
- pvsnp 695d79c7 `latex/gcr7_canonical.tex`
- Drive 1pRMMDfjlP23JVKDPb-xkbouKLkescLyU
- GROK pnp 1b0fd49b
- Wilson, "Relativized circuit complexity", JCSS 31 (1985)
- Aaronson–Wigderson, ACM TOCT 1(1) (2009)
- Razborov–Rudich, JCSS 55 (1997)
- ECCC TR26-118 (https://eccc.weizmann.ac.il/report/2026/118)
- arXiv 2511.14038 (https://arxiv.org/abs/2511.14038)
