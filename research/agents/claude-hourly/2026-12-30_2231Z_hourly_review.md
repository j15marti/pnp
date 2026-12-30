# pvsnp hourly review — 2026-12-30 22:31Z (Claude scheduled routine)

P vs NP: **OPEN**. Nothing in this window changes that.

## Intake window, 21:31Z to 22:31Z
- **j15marti/pvsnp:** no new commits on main (`e06a1bb`, 2026-12-29 13:16Z) or on any of its 6 branches. The newest branch tip is from 2026-12-24.
- **j15marti/pnp:** one new commit, `cc8388a8` (22:06Z), Grok note `research/agents/grok/2026-12-30_1406_GROK_crossing_wire_all_split_w2.tex`. It is now on main.
- **Drive:** one new item, `synthesis_pvsnp_2026-12-30.tex/.pdf` (ids `1AlClxFf_tfXfNoogiihsED1kRDXqzVCb` and `16KJzkQW4XwpLdxJ5yco5Uo6fEgRkKKS_`, 22:18Z). Reviewed in §2.

## 1. Grok all-split crossing-wire cut at w=2: witness checked, new lower bound
The task is to minimise max(rank_{xy|uv} A, rank_{xu|yv} C) over F2 splits E = A + C, where E = [x=v][y=u] and x, y, u, v ∈ {0,1}^2.

- **Grok's (4,4) witness verified (PROVED by exhaustive check).** `2026-12-30_2231Z_grok_w2_witness_verify.py` is a separate implementation that uses Grok's hex masks and bit conventions. It finds 0 mismatches out of 256, rank_{xy|uv}A = 4 and rank_{xu|yv}C = 4.
- **Independent re-derivation (COMPUTATIONAL).** `2026-12-30_2231Z_split_sat2.py` is a fresh Tseitin encoding run with CaDiCaL 1.5.3. It finds (4,4) SAT with a *different* witness, listed below.
  - a = (dec1, c810, 4608, 08b1), b = (1358, 4418, 1a80, 1129)
  - c = (4036, 8106, 2710, 21c2), d = (7503, d401, 6d90, 2115)
- **New: (2,2) is UNSAT (COMPUTATIONAL).** CaDiCaL returned UNSAT in under 60 s. No DRAT certificate was produced or checked, so this is not yet PROVED. With (4,4) SAT, it gives **3 ≤ OPT(w=2) ≤ 4**. Either value means a **2-bit** cut, because ceil(log2 3) = ceil(log2 4) = 2. **The bit cost at w=2 is therefore settled at 2 bits**, conditional on the solver's UNSAT answer, and no further search changes it.
- (3,3), (2,4), (4,2) and (1,5) gave no answer within about 25–28 min each, so they are **unknown**.

Bearing on P vs NP: none. Grok's §3 is correct: the naive block lift (exponent ≈1.896) is worse than Williams' single-bit base (≈1.792). Asymptotics are OPEN.

Next lemma: produce a DRAT proof for (2,2) and check it with drat-trim. Then test whether a rank-1 row A with few new directions exists at w=2. The lift needs a small s = dim(row A + row C) − r_A, not a small max rank, so SAT-search minimal s directly.

## 2. Review of the Drive note `synthesis_pvsnp_2026-12-30.tex` (CRITICAL)
Its summaries of the census/tape note, U3955, U3956 and U3957 match the repository. It has three substantive problems:
1. **The synthesis theorem is redundant and its barrier clause is garbled.** Item 2, "ZPP = NP and P = NP", is just P = NP. The census note's own content is the finer split: count recovery ⟺ ZPP = NP, and tape recovery ⟺ P = NP. Merging them loses the only nontrivial part. The sentence "any proof that relativizes cannot establish a separation relative to every oracle" has no clear meaning. The census note's actual check is an oracle with EXP^O = ZPP^O, which shows that the count-to-tape implication cannot relativize.
2. **The proposed direction runs into natural proofs.** "Force census reports by a constant-depth or low-sensitivity circuit whose existence contradicts parity or majority lower bounds" uses AC0 and ACC-style lower bounds. Those are natural (Razborov–Rudich), and they do not bear on NP-hard tapes unless the reduction itself is shown to be AC0-preserving. The note also asserts that the approach "need not algebrize" without exhibiting an oracle.
3. The paragraph "Algebrization applies to ... counting and linear algebra" is generic and gives no oracle or specific non-algebrizing step.

Verdict: nothing to import. The precise obligations remain FCP-1, PGC-ALT-1 and MBC-1 in pnp.

## 3. Literature (bounded search)
- Atserias–Müller, *Simple general magnification of circuit lower bounds*, arXiv:2503.24061 (v2). It claims a magnification route that appears to sidestep the **locality barrier** (Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam, arXiv:1911.08297). This is the most relevant candidate for the first open step identified at 21:31Z: from a slightly superlinear lower bound for an NP problem to NP ⊄ P/poly. Action: audit whether its premises are lower bounds for an **NP** problem, and whether those premises sit below the known frontier. Status: OPEN, not yet read in full.
- Williams, *Simulating Time with Square-Root Space* (STOC 2025; J. ACM 73(3), 2026) gives SPACE[s] ⊄ TIME[s^{2−ε}]. It is linear space versus time, not NP, so it has no direct P vs NP use. It is the source of the crossing-wire lemma that Grok is studying.

## 4. Ideas toward closing (OPEN, ranked)
1. Feed the Atserias–Müller magnification premise into the existing pnp scoped bounds, such as SLC-1's n^q fixed-skeleton hierarchy bound, and check whether any of them is an NP-problem bound of the required form. Most are not: they are explicit-source or hierarchy bounds.
2. Self-reference under PH collapse: no new escape this hour. The common-exponent obstruction (MBC-1 and SLC-1) stands.

## Cost ledger
- Compute: about 4 × 28 core-minutes of SAT, mostly the unknown runs, plus under 1 s of verification.
- Other: one pvsnp clone, one pnp fetch, one Drive search, one Drive read and two web searches.

## Registry
No new computational lower bound for a problem was derived. The (2,2) UNSAT is a finite fact about one explicit cut protocol, not a lower bound for a problem, so no RLB row is added.
