# Exact SAT time-space certificate and cumulative-memory consequence

Date: 2026-11-29. Status: exact arithmetic checked; the result is a specialization of established published lemmas. No novelty claim is made for the SAT time-space bound. No separation of P and NP follows from the fixed exponents below.

## 1. Result and source

Let \(N\) be the encoded bit length of a SAT instance. The certificate below gives

\[
\mathrm{SAT}\notin
\mathrm{DTISP}\left(N^{31/25+o(1)},N^{31/50+o(1)}\right).
\]

The exponents are \(31/25=1.24\) and \(31/50=0.62\). Time and space are simultaneous bounds on the same deterministic algorithm. This is a worst-case exclusion of an all-input resource guarantee, not a pointwise lower bound for each formula.

Primary source: Samuel R. Buss and Ryan Williams, *Limits on Alternation-Trading Proofs for Time-Space Lower Bounds*, Computational Complexity 24(3), 533-600 (2015), DOI [10.1007/s00037-015-0104-9](https://doi.org/10.1007/s00037-015-0104-9). The [author's publication page](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/) identifies the [revised full manuscript](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf), 68 pages. This audit uses that revised full manuscript, retrieved on 2026-11-29. Printed manuscript page numbers match one-based PDF page numbers.

The relevant locations are Definition 7.1, p. 38; Definition 7.11 and Lemma 7.12, pp. 40-41; Lemma 7.13, p. 41; and Lemma 7.23 with equations (7.24)-(7.26), p. 44. The definition of DTISP with exponent allowances \(c+o(1)\), \(\epsilon+o(1)\) is on p. 2. These locations should be independently checked alongside the arithmetic.

## 2. The rules used

The source fixes \(c>1>\epsilon\ge0\) and \(c+\epsilon<2\). Its achievable triples have \(\mu\ge1\), \(0<\nu<1\), and integer \(\ell\ge1\). Definition 7.1 supplies approximate inference steps when

\[
(c+\epsilon)\mu b=\nu(d+\ell e),\qquad e\le b\le d.
\]

Lemma 7.13 supplies \(A=(1,c+\epsilon-1,1)\). For achievable triples \(U=(\mu_1,\nu_1,\ell_1)\) and \(V=(\mu_2,\nu_2,\ell_2)\), Lemma 7.23 supplies \(U\triangleright V=(\mu,\nu,\ell)\), where

\[
\begin{aligned}
r(U)&=\frac{c(c+\ell_1\epsilon)\nu_1}{c+\epsilon},\\
\mu&=\max\{r(U)\mu_2,\mu_1\},\\
\nu&=\frac{c(c+\epsilon)(c+\ell_1\epsilon)\mu_1\nu_1\nu_2}
{(c+\epsilon)^2\mu_1+c(c+\ell_1\epsilon)\nu_1\nu_2},\\
\ell&=\ell_2+1.
\end{aligned}
\]

The reciprocal expression \(\nu^{-1}=((c+\epsilon)\mu_1)^{-1}+(r(U)\nu_2)^{-1}\) is algebraically identical. For an achievable triple, Lemma 7.12 yields a refutation if **both** \(r(U)<1\) and \(c\mu_1\epsilon<1\) hold. The checker tests both conditions; a search heuristic involving only \(r(U)\) is insufficient.

## 3. Three triples, all computed exactly

Set

\[
c=\frac{31}{25},\qquad\epsilon=\frac{31}{50},\qquad c+\epsilon=\frac{93}{50}<2.
\]

Start with \(A\), form \(B=A\triangleright A\), then form \(C=B\triangleright B\). The resulting rational numbers are:

| Triple | \(\mu\) | \(\nu\) | \(\ell\) | \(r\) | \(c\mu\epsilon\) |
|---|---:|---:|---:|---:|---:|
| \(A\) | \(1\) | \(43/50\) | 1 | \(1333/1250\) | \(961/1250\) |
| \(B\) | \(1333/1250\) | \(171957/279950\) | 2 | \(3553778/3499375\) | \(1281013/1562500\) |
| \(C\) | \(2368593037/2187109375\) | \(305548501773/643869828125\) | 3 | \(3157334518321/3219349140625\) | \(2276217908557/2733886718750\) |

Each triple satisfies the numeric domain requirements. Both compositions have \(r(U)\mu_2\ge\mu_1\), so the maximum selects its first argument. They therefore also satisfy the more restrictive hypothesis of Lemma 7.14. No unproved interpolation between tabulated space exponents is used.

For the final triple,

\[
r(C)=0.980736906873\ldots<1,\qquad
c\mu_C\epsilon=0.832594084073\ldots<1.
\]

These decimals are descriptive only. The checker compares exact fractions. Achievability follows inductively from the base lemma and the two composition lemmas. The two strict inequalities then meet Lemma 7.12.

For a more explicit check of the last step, set

\[
b=\max\left\{\epsilon,\frac{r(C)}{c\mu_C}\right\}.
\]

The checker verifies \(\epsilon\le b\le c\), \(b<1/c\), and the exact balance equality

\[
(c+\epsilon)\mu_Cb=\nu_C(c+\ell_C\epsilon).
\]

Thus the applicable triple step is justified numerically. After the final slowdown the exponents are \(c^2\mu_Cb<c\) and \(\epsilon c\mu_Cb<\epsilon\). Lemma 7.12 and the paper's soundness and hierarchy argument turn this strict reduction into the claimed exclusion. The arithmetic checker does not independently formalize those published complexity-theoretic arguments.

## 4. Retained-storage RAM interpretation

The following are assumptions on the proposed cost model, not extra consequences of the checker. Use a uniform deterministic RAM with \(w=O(\log(N+T))\)-bit words. In the polynomial-time regimes at issue this is \(O(\log N)\). Addresses, registers, allocation bookkeeping, generated certificates, and all retained auxiliary representations count toward space. A generated representation remains auxiliary space even if it becomes read-only after preprocessing. The original read-only input is excluded. Preprocessing and the final decision are part of one charged computation.

Each read, write, address operation, branch, and arithmetic operation has a cost. The instruction set must be simulable with polynomial cost in the word length. It must not contain a unit-cost operation on arbitrary-length integers, an operation that solves an unbounded SAT subproblem, or free creation of an unbounded initialized representation. A random-access jump may cost one operation; its address still has to be represented and computed.

To transfer the source theorem, require an explicit simulation into its random-access machine model with \(T'=T\operatorname{polylog}N\) and \(S'=S\operatorname{polylog}N+\operatorname{polylog}N\) bounds. The theorem already allows \(o(1)\) exponent changes, so such factors are harmless here. Arbitrary polynomial-overhead simulations preserve the class P but need not preserve these particular exponents.

For a supporting model reference, Fortnow, Lipton, van Melkebeek, and Viglas, *Time-Space Lower Bounds for Satisfiability*, JACM 2005, [author manuscript](https://lance.fortnow.com/papers/files/tst.pdf), Section 2.1, printed p. 4, discusses robustness across random-access models up to polylogarithmic factors. Its literal tape-space measure uses the largest addressed position and need not have bounded growth. Consequently, use compactly represented occupied auxiliary storage in the proposed RAM cost model and account for the simulation explicitly. Do not apply the bounded-growth memory argument to raw address extent.

## 5. Cumulative-memory corollary

Let \(S_t\) count all occupied auxiliary bits, with \(S_0=\operatorname{polylog}N\), and suppose \(S_{t+1}\le S_t+g(N)\), where \(g(N)=\operatorname{polylog}N\). Constant-many \(O(\log N)\)-bit creations per RAM step meet this condition. Define

\[
\mathcal C(F)=\sum_{t=1}^{T(F)}\max\{1,S_t(F)\}.
\]

Two elementary inequalities hold:

\[
T(F)\le\mathcal C(F),\qquad
S_{\max}(F)\le S_0+O\!\left(\sqrt{g(N)\mathcal C(F)}+g(N)\right).
\]

The second inequality comes from summing the necessary growth ramp immediately before the first maximum: reaching an additional height \(h\) with increments bounded by \(g\) contributes \(\Omega(h^2/g)\) to the sum. Deallocation after the maximum does not erase that cost.

A simultaneous worst-case bound \(\mathcal C(N)=N^{31/25+o(1)}\) would therefore give \(T=N^{31/25+o(1)}\) and \(S_{\max}=N^{31/50+o(1)}\). Subject to the preceding simulation assumptions, the exact certificate excludes this. In particular, the conservative fixed-slack statement

\[
\text{for every fixed }\delta>0,\quad
\mathcal C(N)\ne O\!\left(N^{1.24-\delta}\right)
\]

holds for every correct SAT decider in the specified model. This improves the earlier \(1.165373\ldots\) consequence obtained from the simpler FLMV curve. It is a derived cumulative-memory consequence, not a claim that the source paper states a cumulative-memory theorem.

The same growth hypothesis also gives

\[
\mathcal C(F)\le O\!\left((S_0+1)T(F)+g(N)T(F)^2\right).
\]

Thus polynomial RAM time and polynomial cumulative memory are equivalent for existence of a decider in this model. A superpolynomial SAT lower bound for this cumulative cost would imply P differs from NP; the fixed exponent proved here does not do so. Counting a resident \(N\)-bit input at every step would instead add \(NT\), a separate bookkeeping term that should not be confused with this auxiliary-memory result.

## 6. Source audit and excluded imports

Williams's [*Time-Space Tradeoffs for Counting NP Solutions Modulo Integers*](https://people.csail.mit.edu/rrw/mod-lbs-journal-final.pdf), Computational Complexity 2008, Theorem 1.2 (p. 4), gives the SAT exclusion for every fixed time exponent below \(\alpha=2\cos(\pi/7)=1.8019377358\ldots\) with \(N^{o(1)}\) space. The source's lower-bound notation is explicitly infinitely-often, and Section 2.1 (p. 6) defines the random-access model. This is not an unrestricted SAT time bound.

The revised Buss-Williams manuscript's Figure 8.2 (p. 58) gives further computer-assisted forbidden pairs, including \((c,\epsilon)=(1.69618,0.1),(1.55242,0.25),(1.34070,0.5),(1.15765,0.75)\). We do not interpolate these pairs and do not claim a current global record. The exact certificate above uses the paper's proved lemmas directly.

The corrected MIT copy of Williams's [*Alternation-Trading Proofs, Linear Programming, and Lower Bounds*](https://people.csail.mit.edu/rrw/automated-lbs.pdf) retracts an earlier universal \(TS\ge N^{1.801}\) claim in footnote 9 (p. A:17). Its Theorem 4.11 (p. A:18) instead proves a product bound with golden-ratio exponent, allowing fixed slack. The older CMU-hosted version must not be substituted for this corrected source.

The 2013 Table I entry \((c,s)=(1.24,0.666)\) is **not imported**. It needs additional reconciliation with the later framework before use. A limited exploratory search did not certify that pair; such a search is not a proof that the published entry is erroneous. The stronger audit basis for this run is the independently checkable \((1.24,0.62)\) certificate above.

## 7. Reproduction and limits

Run `python bw_certificate.py` with Python 3.9 or later. It uses only `fractions.Fraction`, dataclasses, and JSON output. It writes no files and requires no network access. Success prints `"status": "PASS"`, all exact triples, the two final lemma conditions, and the strict exponent reductions. Checks remain active under `python -O`.

The checker verifies the numerical specialization. It is not a formal proof checker for complexity classes and does not establish the RAM simulation or the retained-storage accounting convention. Those mathematical and modeling obligations remain explicit in this note.
