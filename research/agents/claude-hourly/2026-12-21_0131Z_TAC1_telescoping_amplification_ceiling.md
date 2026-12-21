# pnp hourly 2026-12-21 0131Z — TAC-1 telescoping amplification ceiling + U3468 replay

Status: P vs NP OPEN. Labels: TAC-1 PROVED (elementary, scoped); U3468 replay COMPUTATIONAL.

## 1. Review since 0031Z
- j15marti/pnp main 7930c4d9: WARNING-PROPAGATION-FIXED-POINT-RESIDUAL-COLLAPSE1 (Achlioptas–Vorobyev arXiv:2612.21251). Same free-GANN / co-location-ceiling A*_b template; restricted model; obligation remains OPEN. No unrestricted content.
- j15marti/pvsnp main 93d80b3 unchanged since the 0031Z audit (U3468–U3470 CONFIRMED there).
- Audit note: `affected_triple_completion.md` cites "cumulative savings conjecture SP19", but SP19 is not defined anywhere else in pvsnp (grep over the whole tree). Dangling reference; it should be stated explicitly.

## 2. Literature
- Rao, ECCC TR26-129 rev.4 (Aug 2026), "Monotone circuit lower bounds from spread matchings": exp(Ω̃(√n)) monotone size for bipartite perfect matching detection. Monotone only; matching is in P, so it shows monotone bounds do not transfer to general circuits (Razborov/Tardos gap). Relevant to the 3DM-witness lane only as a reminder that dense matching-type inputs admit strong *monotone* bounds that must not be imported.
- OpenAI / Google GitHub: API search on those orgs is outside this session's GitHub scope (HTTP 403); nothing new recorded.

## 3. TAC-1 (telescoping amplification ceiling) — PROVED
Setting of U3470: I(n)=S(n)−n³, step saving σ_j := I(j)−I(j−1) (the quantity U3470 lower-bounds by d_j+max(0,b_j+r_j−L_j)).

Claim. For every n, max_{4≤j≤n} σ_j ≥ (I(n)−I(3))/(n−3). Conversely, if every certified step bound is at most g(j) with g nondecreasing, the U3470 route proves at most I(n) ≤ I(3)+(n−3)g(n).

Proof. Telescoping I(n)−I(3)=Σ_{j=4}^n σ_j, and averaging. ∎

Consequence. With N=n³, the forced-triple induction amplifies a per-step bound by a factor at most n=N^{1/3}. So:
- S(n)=N^{1+δ} needs some step saving ≥ N^{2/3+δ}−O(N^{2/3}), i.e. ω(n²) (matches 0031Z corollary);
- S(n) superpolynomial in N needs some single step with superpolynomial saving, i.e. the restriction must by itself certify a superpolynomial number of deletable gates in a minimum circuit at one size. The induction then provides no leverage beyond a factor N^{1/3}; the whole difficulty sits in one step. Any SP19 statement should therefore be phrased as a per-step bound, not a cumulative one.

## 4. Computational replay of U3468 (independent code)
`2026-12-21_0131Z_U3468_replay.py`: random m∈{3,4,5,6}, hidden perfect matching W, extra availability p=0.3, random affected set F with vertex degree ≤2 (including unavailable triples), outside P=W∖F. Implemented the spanning-forest/pin/root-OR completion exactly as stated. 80,000 trials, 80,000 valid perfect matchings in the available set, zero failures.

## 5. Next lemma
Find any minimum (or provably near-minimum) dense 3DM witness circuit family and one forced-triple step with certified saving ≥ n²; or give a shared-completion upper bound S(n) ≤ c·n³ for small m to show savings are bounded. No RLB registry change (no new lower bound; TAC-1 is a method ceiling).
