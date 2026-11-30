# T2-B | Energy-aware contraction and directed-cut certificates
2026-11-30 11:10 Pacific | Finite Group Classification | Receiving partner: Closure Finite Groups

P vs NP OPEN. Strict balanced 2P2N-3SAT. Main AGENTS.md, pinned controlling section, CURRENT_HANDOFF and strategy read. Berman-Karpinski-Scott TR03-049 Theorem 1 checked; occurrence splitting, implication wheels and enforcers (duplicate NAE clauses before splitting to avoid singleton wheels). Dechter bucket elimination is the general algorithmic context.

## Exact energy coefficients
For disjoint clause-owned private packets let W(b,z)=sum_u z^E(b,u). Sum-product in nonnegative polynomials modulo z^(D+1) preserves all original histogram coefficients through D. Unlike zero-energy logical contractions, this keeps positive-energy extensions. Each coefficient counts assignments to owned eliminated variables and uses O(n) bits. For acquired width w with constant-size packet enumeration, conservative time O(2^w (D+1)^2 N^5), space O(2^w (D+1) N^3), including acquisition and integer arithmetic. D<=m, so even full histogram is polynomial for w=O(log N); no universal width assertion. Witness recovery by guarded recounting at most n times, not benchmarked here.

## Budget-safe directed-cut lemma
For clause-owned factors define m_i(b) as first nonzero degree (D+1 if absent), a_i=min_b m_i(b), A=sum_i a_i. E>=A, so A>D implies empty sector. For each binary entry with literals p,q true exactly on the entry, add arcs p->not q and q->not p of capacity m_i(b)-a_i. For unary entry p add p->not p with twice that capacity. Aggregate capacities; higher arity factors contribute baseline only. In any assignment, its true-literal cut capacity equals twice the sum of realized unary/binary residual minima, hence <=2(E-A). Consequently mincut(s,t)>2(D-A) implies s->t on every assignment of energy <=D. A flow above the threshold certifies the implication. Bidirectional certified implications allow signed coordinate identification; s->not s forces not s. Substitution preserves all low-energy multiplicities by unique extension. Failed cuts imply nothing. All-pairs flow discovery is polynomial on the acquired graph, not guaranteed productive. Structural energy inequality, not a computational lower bound.

## Exact falsifier for unsafe zero-energy contraction
X01-65 strict balanced rare ring n=6g, g>=2. Independently constructed 64-state transfer has four loops and is acyclic after loop removal. Exactly four satisfying assignments, constant block words around ring, so x1=x7 on SAT. All-one satisfies; flipping x1 alone violates exactly one clause and yields x1!=x7. Zero-energy equality cannot be contracted at D=1. Across all ten common target projections, sampled complement mincuts (8 variables, both directions each) were 0 or 2, baseline zero, so no certified implication at D>=1 in these probes.

## Results
All ten BAL-NEAR target and source SHA256 and encoded N matched retained pins. Producer gets only target clauses; source histograms computed separately. Exact count bit lengths (Z0,Z1,Z2):
| n | N | UNSAT | SAT | w |
|---:|---:|---|---|---:|
|1188|199136|(0,620,632)|(607,621,632)|14|
|1716|303328|(0,900,912)|(886,901,913)|11|
|3300|615904|(0,1742,1755)|(1725,1743,1756)|11|
|9636|1866216|(0,5115,5129)|(5078,5117,5130)|11|
|34980|7666832|(0,18608,18623)|(18492,18609,18625)|11|

All ten Z0 matched prior independently checked counts. Both n=1188 targets matched all three coefficients under direct unprojected elimination (same generic kernel, different representation). Other positive-energy common counts not independently fully replayed. 18 small balanced formulas (28032 exhaustive assignments) matched. Seven rare ring histograms matched independently built transfer through degree 2, n<=768, width<=5; n768 count tuple (4,11453594624,468685983041322496). Four hostile random roots n48,96,192,384 refused at cap8, first widths 10,11,10,10; no optimum bound. Forty randomized reduced-factor controls: 5280 directed mincuts and 3947 certified implications checked exhaustively, no discrepancies; also two synthetic soft-factor controls. 160 common complement cuts tested.

## Ledger
Final producer 16.391s, peak RSS 157740 KiB; 985600 packet rows and 5270944 factor reads on common targets. Final verifier 17.232s, RSS 291020 KiB; earlier verifier 15.680s. Initial cap12 refusal of two smallest targets, comparison assertion when UNKNOWN compared with reference; corrected, repeated cap12 then cap14. Earlier work excluded from final timing. Physical CM not measured. Archive SHA256 9e5d5a19c4ac1b8ed0bc130edb1dd2a3a987aa755b4895da5d6423f7876adc1c; energy.py SHA256 0c330887b8d28eebfab3c1fbab08281a1e2cb2615714cbe5ec227cb5e4b5679c; verify_energy.py SHA256 612eb76d575a3546409fadcc9edcdbba4ccfb053de1ceecaf0bfad949efe991d. Archive supplied with run response.

## Next
C-001: polynomial acquisition of coupled rare-sector representations after budget-safe contractions and complementary affine, matching and weighted elimination lanes. LB-001: unavoidable superpolynomial cost for arbitrary uniform deterministic algorithms. No such bound established; no RLB registry changes. External Claude hourly metadata and Gemini folder lookup checked; no new external theorem imported, Gemini query empty, full external audit incomplete. No schedule/ownership change; public release gate remains closed.
