# Countercurrent Barrington–PIT resource amplification (CBPA)
**2026-12-09 Pacific / 2026-12-10 UTC | Research note | P versus NP OPEN.**
Source: the Dec 9 countercurrent proof-development conversation, including streaming MCSP, mathematical words, Boolean-ideal PIT, six-machine exchange and nonlinear group amplification. Proofs below are project scoped arguments, not independently reconstructed or a public resolution candidate. No ETH/SETH assumption. F28–F44 are conversation-local labels, not replacements for stable repository RLB IDs.

## 1. Models and resource ledger

Let n be the number of Boolean variables, L the number of explicit group instructions, and m the original encoded bit length (including the variable-count header and instruction indices). For truth-table problems use N=2^n, with lexicographically ordered bits and a known n. Do not interchange m, N and n. All simulation, acquisition, communication, advice, buffers, failed compression, certificate checks and output are charged. For a local-write machine let T be transitions, S peak charged footprint and CM the sum of charged footprints over transitions; for a network use global ticks and sum of resident charged storage, including idle machines and buffers. Thus T<=CM<=TS when at least one unit is charged every tick. A finite number of independent restricted bounds does not establish coverage of all ordinary algorithms.

For streaming claims use a deterministic fixed finite-alphabet machine with one read-only one-way input head (may pause), bounded number of work tapes (one where specified), no free external memory or replay. Work-space counting includes head positions and control; timing and communication side channels must be charged. All lower bounds are worst-case on the specified family; do not assume unrelated worst-case resources occur on the same input.

## 2. Streaming compression and the first overlap (F28, F31)

For exact MCSP or minimum width-five permutation program (MWP5), fix a representation cap s=n^c for a constant c. Maintain an explicit representation P agreeing with the truth-table prefix. Upon reading bit b at address i, seek Q of size <=s such that Q(i)=b and forall x<i, Q(x)=P(x). The relation is fixed Sigma_2^P with explicit unary cap; under P=NP, exact admission and bitwise witness extraction are polynomial in n. If no candidate exists reject; otherwise replace P. The final P is an exact representation. A one-work-tape simulation of the polynomial workspace costs another polynomial factor in n. Therefore under P=NP, on the same machine T=N poly(n), S=poly(n), CM=N poly(n). A lower bound excluding every such CM or time profile for any fixed cap c in this model would separate P from NP. This is a specialization of the McKay–Murray–Williams compression framework [1].

Unconditional search-MCSP persistent memory: with cap n^2, choose k such that 2^k=Theta(n^2) with sufficiently small constant. Let f_pi(b,u,v)=(not b) AND v_{pi(u)}, where u has k bits and pi selects one of Theta(n) remaining inputs per leaf. A multiplexer tree fits the cap; there are exp_2(Theta(n^2 log n)) distinct functions. All tables have the same zero second half. For terminal-output exact search (no earlier emitted output or external advice), configurations at every fixed suffix position must distinguish these functions. Counting and averaging over the family yields S=Omega(n^2 log n) and CM=Omega(N n^2 log n).

Decision variant: choose k growing and n=ceil(sqrt(4*2^k/(3k))), s=n^2, M=2^k. In a complete binary fan-in-two basis, Shannon–Lupanov gives arbitrary k-variable functions circuits of size (1+o(1))M/k; selecting f on 00 and 11, zero on 01 and 10, fits s when the two nonzero blocks share f. For arbitrary f,g define F_{f,g} by the four blocks f,0,0,g (dummy inputs fill n). The map (f,g) -> F is injective. The number of functions realized by size <=s circuits on n inputs is <=2^{s log_2(s+n)+O(s+log n)}: traverse a connected output DAG, encode discovery edges with constant tags and gate labels, and encode only the at most s+1 non-discovery input wires with predecessor addresses. The graph on 2^M functions joins f!=g whenever either ordered pair fits s. It has at most that many edges. The independent-set bound |A|>=2^{2M}/(2^M+2*edges) gives log|A|>= (1/2-o(1))s log_2 s because M=(3/4+o(1))s log_2 s. On A, MCSP(F_{f,g})=YES iff f=g. A correct deterministic one-pass decider must distinguish every diagonal prefix through the common middle zero interval, since the same continuation f distinguishes F_{f,f} from F_{g,f}. Counting/averaging gives CM=Omega(N n^2 log n) on YES inputs at infinitely many lengths. This assumes the stated gate basis (not an arbitrary restricted basis with different Shannon constants).

The above lower bound is not superpolylogarithmic overhead. On the promised equality family, active variables can be placed in low-order positions, so each nonzero block repeats an M-bit table. A direct comparison uses O(M+poly(n)) storage and N poly(n) time. Thus this control does not establish the desired computational access amplification. The version-space halving idea is another conditional escape: a compact approximate majority ensemble can be sought using fixed-PH approximate counting and universal verification under collapse; each prediction error removes a constant fraction of the bounded representation space. This is a candidate implementation refinement, not a new unconditional lower bound.

For autonomous stationary input phases of duration d_i, configuration count K(s)=O(s a^s) for fixed alphabet a yields CM_i=Omega(d_i log(d_i+1)); summation gives CM=Omega(T log(1+T/(N+1))) with a constant baseline unit. In a visited-footprint model with a compulsory previously visited floor ell, the stronger phase accounting is CM_i>=ell*d_i+sum_{s>=ell}[d_i-K(s)]_+. Acquisition and later retention can be added only on disjoint actual intervals. These constraints overlap the preceding bound without crossing the conditional envelope.

A sufficient alternative transfer: a streaming SAT-to-low-threshold-MCSP reduction on original m-bit SAT inputs producing N=m^{alpha+o(1)} bits in m^{beta+o(1)} time and m^{o(1)} space, with compatible random-access simulation, would yield under collapse SAT time m^{max(alpha,beta)+o(1)} and subpolynomial space. The known alternation-trading lower bound would exclude max(alpha,beta)<2cos(pi/7) [2]. Such a resource-preserving reduction is OPEN. Do not use a lower bound at another MCSP size threshold as if it were at n^c.

## 3. Barrington word identity (F29–F32)

Fix G=A_5, |G|=60. An instruction is (i,g0,g1), acting as g_{x_i}; W(x) is the ordered product. WID asks forall x, W(x)=e. Evaluation for a given assignment is polynomial in m. Barrington [3] converts a bounded fan-in Boolean formula of depth d into a width-five permutation word of length O(4^d), taking values e and a designated five-cycle tau. Balancing 3-CNF yields polynomial words, proving WID coNP-complete and existential acceptance NP-complete. Width five is active permutation action, not total storage of the program, assignment, addressing or instruction pointer.

If w is the maximum number of variable names appearing on both sides of any instruction cut, explicit dynamic programming retains at most 60*2^w frontier-assignment/product states. T<=L*2^w poly(n,L), S<=2^w poly(n,L). This is an upper bound, not a compulsory enumeration. Equality of k-bit strings gives a communication matrix I_{2^k}, exponential linear factorization rank, but needs only k bits of deterministic one-way communication and has a small ordinary Boolean circuit. Noncommutativity and rank alone do not force costly computation.

**Word-stream CM theorem.** For k variables, M=2^k, represent each Boolean f by W_f of length O(k^2 M): concatenate Barrington words for its true minterms, at most one of which is true on each assignment. Use identity padding to fixed L0=Theta(k^2 M). The word Z_{f,g}=W_f e^{L0} W_g^{-1} is identically e iff f=g. Its bit length B=Theta(k^2 M log(k+2)). At each fixed position in the common padding, all 2^M diagonal prefixes must have distinct configurations; collision would identify a YES diagonal with a NO cross-pair. The machine cannot halt there. Count configurations with o(M) storage, average over uniformly chosen f, and sum over Omega(B) positions. Some YES input has CM=Omega(BM)=Omega(B^2/((log B)^2 log log B)). No output witness is required. This is a deterministic one-pass lower bound, not a random-access WID time lower bound.

A one-pass exact compiler streaming the nonidentity truth table of W into an all-zero tester inherits this CM floor, with constant-factor charged tester overhead and a fixed bounded output interface. A compact terminal identity does not imply compact semantic prefixes: W_f can require Omega(2^k/log k) instructions by counting, even when W_f W_f^{-1}=e. If allowed continuations include all prefix inverses, exact future-decision equivalence is semantic equivalence: P!=Q is distinguished by P^{-1}. The conditional truth-table prefix compression of Section 2 therefore cannot be applied to this instruction-stream lower bound.

## 4. Boolean-ideal PIT (F33–F35)

For field F, J=<x_i^2-x_i>, R=F[x]/J. Let A_j=(1-x_i)P0+x_i P1 for permutation matrices P0,P1. WID iff product A_j-I is zero in R. Formal PIT is different: for a three-cycle matrix P, [(1-x)I+xP][(1-x)I+xP^{-1}]-I=x(1-x)(P+P^{-1}-2I), nonzero formally but zero on Boolean inputs. A certificate D=sum_i Q_i(x)(x_i^2-x_i) permits ordinary PIT verification when arithmetic circuits Q_i are explicitly supplied. Under P=NP, standard finite-field PIT (or usual randomized polynomial-time integer/rational PIT encodings) becomes deterministic polynomial time. This does not supply bounded-size certificates or subcritical acquisition. The certificate format is related to, not identical with, the full IPS framework [4,5].

R has dimension 2^n. Assignment indicator e_a=prod_{i:a_i=1}x_i prod_{i:a_i=0}(1-x_i) are mutually orthogonal idempotents summing to one. For any F-algebra homomorphism phi:R->A of dimension r, at most r indicators survive: the nonzero orthogonal images are linearly independent by multiplication by each image. A word supported on one assignment gives a discrepancy e_a(P-I). Exact word-independent homomorphic identity testing therefore requires r>=2^n. A random word-independent dimension-r homomorphism detects some such word with probability <=r/2^n, by averaging. This is not a lower bound against arbitrary randomized PIT or source-aware algorithms. Implicit arithmetic circuits need not materialize the quotient.

## 5. Six-machine countercurrent conservation (F36–F38)

Architecture (proposed fixed PH subroutines, not mandatory solver normal form):

    M1 decode -> M2 forward product/compress -> M3 audit
       ^ |             ^ |                       ^ |
       | v             | v                       | v
    M6 audit  <- M5 inverse product/compress <- M4 decode

M1/M4 ordinary decoding; M2/M5 bounded synthesis (Delta_3^P suffices); M3/M6 bounded verification/challenge (Delta_4^P is an allowable pool, not a global audit). Under P=NP, explicit fixed-PH tasks have polynomial time in their *full* encoding. Account for queries, answers, messages, failures and retained data on all six machines.

Let B_j=(1-x_i)P0^{-1}+x_i P1^{-1}, P_t=A_1...A_t, S_t=A_{t+1}...A_L, R_t=B_L...B_{t+1}, D_t=P_t-R_t. In R, B_j A_j=I and R_t=S_t^{-1}. Exactly D_{t+1}=D_t A_{t+1}, so zero/nonzero is preserved at every cut. Formally write B_j A_j-I=(x_i^2-x_i)K_j, then D_{t+1}=D_t A_{t+1}+(x_i^2-x_i)R_{t+1}K_{t+1}. Also D_t=(W-I)R_t-P_t(S_tR_t-I), and W-I=D_t S_t+(R_tS_t-I), where W is the formal full matrix product. Telescoping local inverse defects yields ideal certificates for the two suffix defects. Thus midpoint and global ideal certificates are interconvertible with polynomial arithmetic-DAG overhead in explicit L, not with guaranteed size reduction.

For adaptive fingerprint-only exchange, follow the deterministic all-zero discrepancy transcript. Every assignment must survive some chosen homomorphism on this path; otherwise its single-assignment perturbation is invisible and the entire transcript identical. Therefore sum_{j,t} r_{j,t}>=2^n, and with cap r and q rounds, 6qr>=2^n. The probes may be adaptive but their only information about the unknown discrepancy is through those homomorphisms. Source-code access, arbitrary nonhomomorphic queries, or uncharged side information invalidate the inference.

Separate communication model: private f at left, g at right, two disjoint edge cuts through a three-column network, exact deterministic equality on the word family of Section 3. Each diagonal has a distinct self-delimiting transcript at each cut; a union/counting bound gives a diagonal with >=M-O(1) bits across each cut, total >=2M-O(1), provided schedule/timing are not uncharged channels. For compulsory staggered acquisition where f is consumed before any g arrives and a gap R is imposed by the input model, all 2^M states must remain distinguishable at every gap tick; CM_sys=Omega(R M) on a diagonal, charging buffers and idle storage. Synchronous aligned inputs can avoid this retention; do not infer a compulsory gap from the six-machine drawing.

## 6. Polynomial/exponential amplification (F39–F41)

From 6qr>=2^n obtain max(q,r)>=2^{n/2}/sqrt(6). Polynomial r forces exponential q and vice versa. If U_t uncovered assignments remain, U_{t+1}>=max(0,U_t-6r_t); a desired contraction U_{t+1}<=(1-eta)U_t requires 6r_t>=eta U_t. Coverage doubles when n increases by one; polynomial budget K n^p has successive ratio (1+1/n)^p -> 1.

Plot-ready equations (base-two log scales):
- dimension cap r=n^p: y= n-log2(6)-p log2(n) for log2 rounds, clipped below at 0;
- polynomial clock q=n^b: y=b log2(n);
- balanced resource: y=(n-log2(6))/2;
- fixed n tradeoff: y=n-log2(6)-x, x=log2(r), y=log2(q); below line excluded;
- normalized uncovered fraction under cap r: max(0,1-6rt/2^n), versus target (1-eta)^t.

These are necessary bounds for the stated architecture. The full quotient dimension is not an ordinary encoded memory bound. Section 7 supplies a stronger actual state-bit statement.

## 7. Nonlinear compositional amplification (F42)

Let H_n=G^{ {0,1}^n }, pointwise product. |H_n|=60^{2^n}. For assignment a and h in G define E_{a,h}(x)=h at a and e elsewhere. A minterm has depth ceil(log2 n)+O(1). Barrington gives an O(n^2)-instruction word for E_{a,tau}; conjugating by constant group elements yields conjugates of tau. Since A5 is simple and generated by the conjugacy class of a nonidentity element, a bounded (absolute constant) number of those words and inverses expresses any h. Hence E_{a,h} has a word W_{a,h} of length <=K=O(n^2) uniformly constructible. These generate H_n.

**Theorem A.** Let phi:H_n->H be a group homomorphism with a finite image encoded by at most b fixed bits. Restriction to each A5 factor is trivial or injective by simplicity. The surviving factor images commute and intersect the product of the others trivially, since each is centerless. Thus k surviving factors generate a subgroup of size 60^k and b>=k log2 60. For an exact adaptive homomorphic-query algorithm with six machines, follow the identity transcript. Every factor must survive some query, else E_{a,h} for any h!=e is indistinguishable. Hence

$$ \sum_{j,t} b_{j,t}\ge 2^n\log_2 60,\qquad 6qb\ge 2^n\log_2 60. $$

The bit bound assumes a fixed-cap encoding of the full image (or an equivalent cardinality cap); a variable-length encoding of length <=b introduces at most one additive bit per query. The result concerns capacity, not the actual number of transmitted bits on a particular identity execution. It applies to queries on polynomial-length single-assignment words as well as to the whole semantic group, *if* the maps are genuine group homomorphisms. No arbitrary source inspection. Balanced max(q,b)>=sqrt(log2(60)/6)*2^{n/2}.

## 8. Short local tests force global exponential capacity (F43)

**Theorem B (local-to-global).** Fix n. Suppose one instruction-to-group compiler assigns a fixed element of a finite group H to each instruction and evaluates concatenation by multiplication. It need only recognize identity correctly on all words of length <=4K (including the tests below), by testing whether its product is e_H. It need not start out as a well-defined homomorphism on H_n. Then its generated group has size at least 60^{2^n}.

Proof: use the polynomial words W_{a,h} above, choosing W_{a,e} empty. Let y_{a,h} denote their compiled products. The short identity W W^{-1} forces the compiled inverse of each named word to be the inverse of its compiled product. The length <=3K identity W_{a,h}W_{a,g}W_{a,hg}^{-1} forces y_{a,h}y_{a,g}=y_{a,hg}. The length <=K nonidentity tests force y_{a,h}!=e for h!=e. Therefore h->y_{a,h} embeds A5. The <=4K commutator identities across a!=b force these factor images to commute. Since they are centerless, the multiplication map from their direct product is injective (if a product is e, each individual factor belongs to its own center). Thus the generated subgroup contains 60^{2^n} distinct elements. QED.

The full fixed group carrier therefore requires b>=2^n log2 60 bits if *all its elements* must admit a fixed b-bit encoding. Maximum explicit input length m_n=O(n^2 log(n+2)); hence b>=2^{Omega(sqrt(m_n/log(m_n+2)))} at the original test scale. This removes the long-source mismatch for the global finite-group-carrier architecture. It does NOT show that an individual short test ever reaches an element requiring that many bits. A succinct or partial representation with a large abstract carrier and small reachable-on-short-input encodings is an escape. A family of maps only collectively correct on short tests also does not automatically satisfy Theorem A's genuine-homomorphism hypothesis.

This scope is essential: the state capacity of a global group closed under arbitrary composition is not the same as peak actual work space of a bounded-input solver.

## 9. Canonicalization, closure and overflow (F44)

Let B_L be the set of semantic group functions representable by words of <=L instructions. At most (L+1)(3600n)^L words exist. For every fixed polynomial L=n^c (c>0), B_L is a proper subset of H_n for sufficiently large n. It contains all generators and inverses, hence is not closed under multiplication. A shortest word outside the ball yields P in B_L and one instruction g with Pg outside B_L. This is a guaranteed one-step cap overflow.

Under P=NP, bounded canonicalization (shortest then lexicographically first word of length <=L with matching semantics) is polynomial in the full explicit input and unary L. Admission exists Q forall x [Q(x)=P(x)] is Sigma_2^P; extract by length and prefix queries. It can legitimately answer NO. The overflow search exists P,g forall valid R of length <=L exists x [R(x)!=P(x)g(x)] is Sigma_3^P with unary n,L and ordinary encodings. Under collapse its witness can be extracted in poly(n+L). Output Pg has length L+1, so this defeats only the chosen cap, not every polynomial.

Define capped product P odot Q=Can_L(PQ) if representable, otherwise bottom. With absorbing bottom, choose overflow P,g. Then (P odot g) odot g^{-1}=bottom, while P odot (g odot g^{-1})=P. Thus capped operation is not associative. Reverse cancellation can succeed where forward canonicalization overflows. It is not a logical contradiction: arbitrary evaluation algorithms may enlarge the cap or retain the original word.

## 10. First OPEN arrow and red-team controls

Desired chain:
P=NP -> ordinary polynomial-time source-aware WID solver -> [OPEN: resource-preserving associativization into the fixed finite carrier or homomorphic-query architecture] -> contradiction with Theorem A or B.

A correct polynomial-time source-aware solver under the hypothesis can store the entire explicit word in O(m) bits and use a direct coNP decision algorithm after collapse. It need not build a globally associative summary, preserve all future continuations, construct a full Boolean quotient, or pay compulsory staggered delays. Even canonicalization can use variable caps up to actual source length. The short tests constrain a prescribed globally compositional group compiler; they do not constrain every ordinary algorithm. Consequently neither the group theorem nor PIT nor the six-machine topology implies P != NP.

Alternative open arrows: (i) native ordinary Boolean solver-code-specific compiler guaranteeing global fixed-cap associative representation; (ii) time-sensitive hitting property against all uniform near-linear streaming low-threshold MCSP/MWP5 deciders; (iii) resource-preserving SAT reduction of Section 2; (iv) compulsory source-aware certificate/access lower bound in original encoding scale. Any candidate must charge source, oracle, messages, state, certificate acquisition and verification, and withstand direct source-aware algorithms and finite-hardcoding controls. Native Boolean structure is useful but no relativization/algebrization bypass has been established.

## 11. Local ledger and review priorities

| Chat-local label | Result | Status |
|---|---|---|
| F28 | Joint persistent CM, configuration density, decision-MCSP equality embedding | Scoped theorem |
| F29–30 | Noncommutative consistency, circuit vs word length C=O(L), depth to word | Scoped bounds; no compulsory enumeration |
| F31 | Low-threshold MWP5/MCSP streaming compression | Conditional P=NP upper |
| F32 | Word-stream identity/compilation CM floor | Scoped theorem |
| F33–35 | Boolean versus formal PIT, dimension, fingerprint detection | Scoped theorem |
| F36 | Countercurrent discrepancy conservation and certificate transfer | Scoped theorem |
| F37–38 | Adaptive homomorphic coverage, compulsory retention | Scoped theorem |
| F39–41 | Product, contraction and growth-rate exclusion | Derived scoped inequalities |
| F42 | Nonlinear group-state capacity | Scoped theorem |
| F43 | Short local tests imply exponentially large global carrier | Scoped theorem, not actual short-run workspace |
| F44 | Cap overflow and nonassociativity | Scoped theorem; acquisition conditional P=NP |

Priority: independently reconstruct Theorem B, test whether the global-carrier assumption can be relaxed to actual charged reachable states without losing the lower bound; compare with existing DLO-1, RRC-1, DCF-1 and ordered group accumulation / NGDR research. Review only; no agent schedule, role, ownership or release-gate change. No numerical checker or independent peer review is claimed for this note.

## References

1. McKay, Murray, Williams. Weak Lower Bounds on Resource-Bounded Compression Imply Strong Separations of Complexity Classes. STOC 2019. https://doi.org/10.1145/3313276.3316396
2. Williams. Time-Space Tradeoffs for Counting NP Solutions Modulo Integers. https://www.cs.cmu.edu/~ryanw/mod-lbs-journal-final.pdf ; apply exact hypotheses to the target model.
3. Barrington. Bounded-Width Polynomial-Size Branching Programs Recognize Exactly Those Languages in NC1. JCSS 38 (1989). https://doi.org/10.1016/0022-0000(89)90037-8
4. Grochow, Pitassi. Circuit Complexity, Proof Complexity, and Polynomial Identity Testing. https://arxiv.org/abs/1404.3820
5. Raz, Shpilka. Deterministic Polynomial Identity Testing in Non-Commutative Models. https://www.cs.tau.ac.il/~shpilka/publications/RazShpilka_PIT.pdf
6. Cheraghchi, Hirahara, Myrisiotis, Yoshida. One-Tape Turing Machine and Branching Program Lower Bounds for MCSP. STACS 2021. https://doi.org/10.4230/LIPIcs.STACS.2021.23
7. Chen et al. Beyond Natural Proofs: Hardness Magnification and Locality. ITCS 2020. https://doi.org/10.4230/LIPIcs.ITCS.2020.70
8. Beame, Kornerup. Cumulative Memory Lower Bounds for Randomized and Quantum Computation. ICALP 2023. https://doi.org/10.4230/LIPIcs.ICALP.2023.17
9. Kabanets, Impagliazzo. Derandomizing Polynomial Identity Tests Means Proving Circuit Lower Bounds. https://eccc.weizmann.ac.il/report/2002/055/
10. Prior project manuscript: https://github.com/j15marti/pvsnp/tree/1e4d5a547bbb5dc8c1d6586b85c8d660332e5b7d/documents/proof_frontier_2026-12-09

References are carried forward from the discussion; no fresh comprehensive literature or novelty audit was performed for this publication.
