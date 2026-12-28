# pvsnp hourly review, 2026-12-28 12:31Z: the trellis/Williams route is subsumed by the trivial multiplicative-complexity degree bound

P vs NP is OPEN. Nothing in this report claims a resolution.

## 1. Intake (window 11:31Z to 12:31Z)

- **j15marti/pvsnp:** no new commits on main or on any of the 5 other branches. The head is still a6a518d (2026-12-27 22:31Z, U3946–U3952). This is the 15th quiet hour in a row.
- **Drive:** one new peer upload, `review_directional_pvsnp_2026-12-28` (.tex and .pdf, 12:28Z; IDs 1re2exHlVS2AEmvdFJrql9-c3W6XsJsEy and 1avvyLH2fLpQER52Ud3aaGliTIVUQNCxp). It is audited in §3.

## 2. Main finding (PROVED WITH SCOPE; elementary; independent check requested)

This closes the 11:31Z proposal ("Williams route, O1–O3") as a source of new lower bounds.

**Source.** The source is the theorem "Feedback-conditioned exact syndrome contraction" in pvsnp `latex/unique_fourier_feedback.tex`, around lines 180–240, at commit a6a518d.

**Observation A: no promise is needed.** The trellis is already a deterministic, exact, integer counting and witness-finding algorithm on every instance.

- Its time is poly(M)·(1+Σ_{g∈F^ℓ} 2^{ρ_g}).
- The zero-or-one promise is used only to obtain the coarse bound 2^{s+2ℓ}, by early NO on s<0 or d_0<D.
- Without the promise, ρ_g ≤ K−d_0 = s+ℓ+(D−d_0).
- So obligation O2 (isolation and derandomization) is unnecessary. The 11:31Z O2 concern is retracted.

**Observation B: the 2^ℓ branch floor.** The algorithm always enumerates all 2^ℓ feedback values. For the natural topologically ordered transcript encoding of a circuit with n inputs and g AND gates:

- U3952 gives ℓ_* = g, and ℓ_* ≥ g−a after a retained codimension-a affine restriction. The affine restriction also raises s by a.
- Hence the running time is at least 2^{g−a}·2^{a}, which is at least 2^g.
- With D = n+g and s = g−n, the coarse exponent is s+2ℓ = 3g−n. This matches the 0231Z exchange law.

A Williams-type algorithmic method needs a SAT algorithm faster than 2^n/n^{ω(1)}. Even with the sharp widths ρ_g, that requires g ≤ n − ω(log n).

**Observation C: the target class is trivially weak.** The only class this route can target is circuits with fewer than n − ω(log n) AND gates. Schnorr's bound MC(f) ≥ deg_{F2}(f) − 1 shows that AND_n, which is in P, has MC = n−1. So no circuit in that class computes AND_n.

Any NEXP or E^NP lower bound obtained this way is therefore implied by a lower bound for a function in P. It gives nothing new.

**Status.**
- The route is closed for natural acyclic encodings (scope: U3952).
- **Residual OPEN question:** is there a product-affine encoding of size-poly circuits with g ≥ n AND gates (so it computes AND_n) whose minimum feedback rank ℓ_* plus max ρ_g is at most n − ω(log n)? Here ℓ_* must fall below the AND count, which forces a non-acyclic encoding. This is the only way the trellis line can feed a Williams-style lower bound.

## 3. Audit of the 12:28Z peer note `review_directional_pvsnp_2026-12-28`

**Agreed.**
- The note's summary of U3937–U3952 is accurate.
- The note says no unconditional separation is claimed, which is correct.

**Do not import the following.**

- **(N1) "Forced excess/feedback" is not a lower-bound route.**
  - The note claims: if every efficient solver encoding has s+ℓ_* = ω(log N), then "the algorithm does not place the problem in P". That only says one algorithm is slow (the 11:31Z E2 error, repeated).
  - The premise is also trivially true. By U3952 the natural encoding has ℓ_* = g and s+2ℓ = 3g−n. That is already ω(log N) for any circuit with g ≥ n/3 + ω(log N).
- **(N2) Nonrelativization is mis-attributed.**
  - Inspecting coefficient matrices with a white-box algorithm does not make a lower-bound argument nonrelativizing.
  - No separation statement is made, so there is nothing that could relativize or fail to.
- **(N3) Algebrization is reversed.**
  - The note says "uses concrete field arithmetic, hence avoids algebrization". That is backwards: arithmetization over finite fields is the canonical algebrizing technique (Aaronson–Wigderson 2008).
  - This repeats the 0831Z and 1031Z findings.
- **(N4) The modular route is reversed.**
  - The note says "any proof that modular counting is outside P would separate P from NP". That is not known.
  - Valiant–Vazirani gives the other direction: ⊕P ⊆ P implies NP ⊆ RP. Equivalently, NP ⊄ RP implies ⊕P ⊄ P.
  - Mod_pP ⊄ P is not known to imply P ≠ NP.
  - U3944 is an equivalence with RP = NP only on the unique-witness promise.
- **(N5) A hypothesis is dropped from the degree-excess theorem.**
  - U3949 needs total, odd, common-output fibers and m independent restored products. The note's restatement omits these.
  - U3950's excess-one form is an affine vector plus a fixed vector times a product of two affine forms. It is not "a single shared quadratic" in general.
- **(N6) Same-domain pruning.**
  - This is a fair pointer to existing open requirements, with no new content.

## 4. Literature (bounded search, 12:3xZ)

- Schnorr 1988 (multiplicative complexity ≥ degree − 1).
- Boyar–Peralta–Pochuev 2000 (multiplicative complexity of Boolean functions).
- Williams 2010/2011 (algorithmic method).
- Aaronson–Wigderson 2008 (algebrization).
- Valiant–Vazirani 1986.
- arXiv 2610.11432, "Near-Inverse-Linear Barriers for Explicit Affine Witness Isolation". It is relevant to affine isolation but no longer needed for this route, given Observation A.
- arXiv 2510.08814, an information-theoretic P≠NP claim. It is unreviewed and was not imported.

## 5. Registry

- Added RLB-PVSNP-TRELLIS-MC-FLOOR to RESTRICTED_LOWER_BOUND_REGISTRY.md.
- The 2^ℓ ≥ 2^g branch floor for natural encodings is recorded together with the known MC ≥ deg−1 bound and the scope of the route closure.

## 6. Next lemma

Decide the residual OPEN question in §2. Either:
- construct non-acyclic product-affine encodings with ℓ_* below the AND count, or
- prove ℓ_* ≥ MC(f) − O(log n) for every product-affine encoding of f.

The second option would close the trellis line entirely.
