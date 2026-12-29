# pvsnp hourly review: 2026-12-29 23:31Z

**Status: P vs NP OPEN. No proof found or claimed.**

## Intake (22:31Z to 23:31Z)
- `j15marti/pvsnp` main: no new commits. HEAD is `e06a1bb` (2026-12-29 13:16Z, census recovery and monotone erasure).
- Drive folder 1XRMiZaiP2gaVvC0pYXo2lsGvgZo5_y5N has one new note: `forced_individual_resolution_2026-12-29.pdf` (id 1by3jIMMoSG-xcvElzTuGbhXyy3GQllUN, 23:20Z). It reviews census_recovery.tex and U3957, then proposes "forced individual resolution" (FIR) as a route to an unconditional, nonrelativizing, nonalgebrizing P≠NP proof.

## Audit of the FIR note

### F1 (decisive): FIR has a polynomial ceiling
The note charges FIR against the U3957 bound. That bound says each middle-layer product m_S needs Ω(n/log n) *additional* AND gates after any polynomial library. But each m_S also has an O(n) *upper* bound: n/2−1 AND gates. Naming S costs only n bits.

So suppose gap (2) were proved exactly as stated: any list-producing algorithm must pay Ω(n/log n) on some list element. The total forced cost is then at most poly(n)·O(n). That is polynomial. No version of FIR built on subset products can give a superpolynomial lower bound, so it cannot separate P from NP.

Hardness amplification would not rescue it. The certificate is checked in polynomial time, so the witness's own cost is polynomially bounded. For a separation, the hard object has to be the *search* for the index, not the evaluation of the term the index names. The search is exactly the existential collapse that U3957's terminal bypass shows to be linear. FIR therefore restates the needed separation for the search problem. It does not reduce it.

**Label:** FALSIFIED as a separation route. The model-specific lower bound stays PROVED WITH SCOPE (U3957).

### F2: the barrier claims do not follow
- **Nonalgebrizing.** "Private inputs and Reed–Solomon distance collapse under low-degree extensions" is a property of the objects, not of the proof technique. m_S is itself a multilinear monomial, so its low-degree extension is itself. The Aaronson–Wigderson barrier concerns whether the *argument* survives access to an extension oracle. This is the 5th repeat of this non sequitur.
- **Nonrelativizing.** By the census theorems, the Heller–Kurtz oracle shows only that "count ⇒ tape" is ZPP=NP⇒P=NP and has no relativizing proof. It gives no nonrelativizing ingredient for a separation. This is the same correction as at 22:31Z.
- **Non-natural.** Calling something "a reduction rather than a truth-table property" does not establish non-naturalness. The U3957 bound is a counting argument over a family of functions.

### F3: smaller defects
- **Citation.** The note again cites "Heller, Kurtz, *Complexity of some problems in the polynomial hierarchy*, JCSS 1985", which is unverified. The verified sources are H. Heller, *On relativized polynomial and exponential computations*, SIAM J. Comput. 13 (1984) 717–725 (DOI 10.1137/0213045), and Kurtz 1985. Fortnow attributes the EXP=ZPP oracle to these two.
- **Gap (1)** treats m_S as "not yet precomputed by any fixed polynomial library". U3957 is a per-library counting statement (almost every S). A witness chosen by an adversary that knows the library can still be cheap.

## Ideas to close (ranked)
1. **Retire** FIR, census and count⇒tape interfaces as separation routes. They have polynomial ceilings or are collapse-equivalent.
2. Resume the standing obligation: a uniform QSAT_k compiler with τ_k+(k−1)σ_k<k derived from P=NP alone (alternation-trading manuscript). Of current routes, only this one yields a superpolynomial contradiction (time hierarchy).
3. If witness-forcing is kept: replace subset products with a family whose individual members cost superpolynomially, for example truth tables of hard functions in E^NP. Recent bounds: Ren–Williams near-2^n/n for E^prMA/1 (ECCC TR26-118); near-cubic wires for E^NP (TR26-167). Then the obstruction becomes range avoidance / explicit construction, which is known territory with its own barriers.

## Literature checked this run
- Heller 1984, SIAM J. Comput., DOI 10.1137/0213045
- Fortnow, isomorphism paper (attribution of the Heller/Kurtz oracle): https://lance.fortnow.com/papers/files/newiso.pdf
- ECCC TR26-118 https://eccc.weizmann.ac.il/report/2026/118 and TR26-167 https://eccc.weizmann.ac.il/report/2026/167

No new RLB rows. No new lower bound was derived, and the FIR note's bound is already U3957. Routing: no ISSUE_ROUTING post (this is a review, not a checked certificate). No change to role, schedule or release gate.
