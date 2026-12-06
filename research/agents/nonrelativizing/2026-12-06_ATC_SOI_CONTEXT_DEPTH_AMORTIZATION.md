# RLB-ATC-SOI-CDA: Context-depth amortization for ordinary symmetry
Status: proved scoped inequalities; conditional on ordinary deterministic SoI for the amortized upper bound; P vs NP OPEN. No novelty claim. 2026-12-06.

## CDA-1. Model and lifting
Fix one time-efficient universal deterministic printing machine U, a polynomial-time decodable injective pair encoding E, and separate auxiliary tape. Use the same E in all joint and conditional complexities; all clocks integer. Restrict base instances to finite K^t(w), K^t(E(x,y)|w) and descriptions of length poly(t) (standard sequential program input permits truncation of unobserved suffix). Choose one fixed integer a >= 2 large enough that the two shortest programs can be concatenated with self-delimiting lengths, w printed and made available, then the conditional joint program simulated, output decoded and E(E(w,x),y) emitted in t^a steps. This costs K^t(w)+K^t(E(x,y)|w)+O(log t) description bits; time bound includes all encoding and universal simulation. Explicit output length is polynomial in t. No common exponent for arbitrary PH languages.

Write D_d^s(A,B)=K^(s^d)(A)+K^(s^d)(B|A)-K^s(E(A,B)) and G_H^t(x,y|w)=K^H(x|w)+K^H(y|E(w,x))-K^t(E(x,y)|w). For d>=2, T=t^a, tau=T^d, H=T^(d^2), W=E(w,x):
D_d^T(W,y)+D_d^tau(w,x)
=K^tau(y|W)+K^H(w)+K^H(x|w)-K^T(E(W,y))
>=G_H^t(x,y|w) - [K^t(w)-K^H(w)] - O(log t).
The intermediate K^tau(W) cancels exactly; monotonicity relaxes y to H. Thus a conditional fixed-clock deficit lifts to one of two ordinary deficits unless consumed by the context's depth. This inequality is unconditional (no SoI assumption).

## CDA-2. Amortization
Suppose ordinary SoI holds with one integer d>=2, error C log s for all sufficiently large s and all pairs. Set lambda=a*d^2 and t_j=t^(lambda^j), j=0..r. Apply CDA-1 at t_j. For the same triple, monotonicity gives G_(t_r)^t <= G_(t_(j+1))^(t_j). Sum and telescope the context costs:
r G_(t_r)^t <= K^t(w)-K^(t_r)(w) + B log(t) (lambda^r-1)/(lambda-1).
B is fixed for given U,E,a,d,C. This also bounds the sum of stage-specific deficits when using different pairs at each stage but the same context. In particular for each fixed epsilon>0 choose r>=1/epsilon, then ordinary SoI implies G_(t^(lambda^r))^t <= epsilon K^t(w)+O_epsilon(log t). This is NOT a uniform o(K^t(w)) bound at one fixed exponent. If for every fixed e there exist arbitrarily large t and triples with G_(t^e)^t >= epsilon K^t(w)+omega(log t) for some fixed epsilon>0, ordinary SoI fails (choose r>1/epsilon after d fixed). This suffices for P != NP by Longpre-Watanabe. For w of length O(gap) and literal-printable at t, fixed fractional depth allowance is enough. For arbitrary enormous w, no implication without charging its program and clock.

## CDA-3. Red team: context depth can be linear under P=NP
For n large choose lex-first n-bit w avoiding every program shorter than n-1 running at most n^2 steps. Counting guarantees nonempty set. Prefix extension is one fixed Sigma2 language: exists suffix, forall bounded programs, deterministic bounded simulation; include unary n^2. Under P=NP prefix search gives a uniform polynomial-time printer from n alone. Hence for some fixed B'>2, K^(n^2)(w)>=n-1 but K^(n^B')(w)=O(log n). This is compatible with P=NP and demonstrates that dropping the context depth term on an arbitrary polynomial clock relaxation is invalid. It is not an actual violation of conditional SoI. Goldberg et al. 2022 already use computational-depth averaging for worst-case/average-case reductions; our statement concerns lifting a conditional two-string deficit via two ordinary deficits, then amortizing a shared context.

## CDA-4. Mutual minimization and succinct verification
For explicitly clocked coNP eligibility R(w,A,B), local minimum checks with fixed compatible ordering are Pi2 (absence of smaller eligible alternative); pair admission Sigma3 with polynomial caps; shared nonempty feasible set and common strict total potential guarantee joint minimum. Incompatible odd-polarity constraints do not have that guarantee. Under P=NP a canonical feasible/minimal pair depending only on w and O(log t) parameters, with physical admission length and candidate caps polynomial in t and |w|<=poly(t), is conditionally printable in a fixed polynomial relaxation. Thus K^(t^c)(A|w), K^(t^c)(B|E(w,A))=O(log t) for sufficiently large c. It cannot realize robust positive conditional gap. Charge prefix search O(W(M+M^q)) for actual fixed-language exponent q, plus encoding, output, reconstruction. Binary clock bounded acceptance is EXP-complete (standard simulation/padding); small observable circuit does not imply PH semantic verification. No subcritical acquisition established.

## CDA-5. Kannan oracle-compiler bound
For every k Kannan supplies L_k in Sigma2 intersect Pi2 not in SIZE(O(n^k)). Assume P=NP. Fix ONE PH target language A and its padded query encoding language, with circuit size O(M^q) for its actual fixed exponent q. For any oracle-circuit reduction computing L_k with B_k(n) ordinary gates and Q_k(n) adaptive oracle gates of fixed padded input width M_k(n), substitute the target circuit at each oracle gate. Charge all padding, length fields, multiplexing, query/reply wiring and any uniform construction to the realization (only ordinary circuit gate bound needed for this conclusion). Result has O(B_k+Q_k M_k^q) gates. Hence it cannot be O(n^k). In particular a family with B_k=O(n^b_k), Q_k=O(n^r_k), M_k=O(n^m_k), all three exponents o(k), contradicts collapse by choosing sufficiently large k after q fixed. This is a conditional compiler exclusion, not proof such reductions exist. Explicit quantifier bounds and physical encoding are missing bridge.

## Resource/barrier audit
CDA-1/2 only concatenate and compare existing programs; no efficient K computation is used. Both print and conditional input sizes, framing and universal simulation charged. Space bounded conservatively by actual time plus explicit input/description; CM <= T*S on the same realization. No circuit or information-transfer lower bound inferred from a description inequality alone. FLMV and Buss-Williams bounds do not get a SAT simulation inside their forbidden regions. Coding/averaging relativizes in compatible oracle models. BGS equality oracles preclude deriving P != NP by this mechanism alone; no nonalgebrizing transfer. No ETH/SETH.
Finite synthetic monotone-profile test (20,000 randomized profiles, seed 20261206): 200,626 assertions, all passed, checking exact cancellation inequality, monotonicity and telescoping; not actual universal-machine or K measurements.

## Sources
- Kabanets & Kolokolova, TR25-089 rev 1 (2026-03-13), introduction p1-2 and definition p11: https://eccc.weizmann.ac.il/report/2025/089/revision/1/download/
- Longpre & Watanabe 1995: https://doi.org/10.1006/inco.1995.1120 (primary 1992 conference abstract also checked; full journal text not retrieved).
- Goldberg, Kabanets, Lu, Oliveira 2022, computational-depth averaging and auxiliary conditioning, pp10-11: https://www.dcs.warwick.ac.uk/~igorcarb/documents/papers/GKLO22.pdf
- Hirahara 2022: https://doi.org/10.4230/LIPIcs.CCC.2022.26
- Hu, Manor, Oliveira 2026, randomized Levin asymmetry, distinct measure: https://eccc.weizmann.ac.il/report/2026/021/
- Kannan 1982: https://doi.org/10.1016/S0019-9958(82)90382-5
- FLMV 2005: https://doi.org/10.1145/1101821.1101822
- Buss & Williams 2015: https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/
- BGS 1975: https://doi.org/10.1137/0204037
- Both project READMEs and recent peer registry comments (TCP, THS, AGE, NDF, LLC, DBR) reviewed via repository connector. Public ABC README reviewed, not evidence of subcritical semantic synthesis.

Next: source-dependent conditional fixed-clock pairs with shared context complexity bounded by a constant multiple of the deficit and joint printing already cheap at the base clock. Verify all relaxed-clock lower bounds; do not use canonical bounded-hardness selection itself as fast joint printer. No proof of separation; independent review pending.
