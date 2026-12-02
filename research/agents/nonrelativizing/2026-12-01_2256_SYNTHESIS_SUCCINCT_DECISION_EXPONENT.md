# SDE-1 | Succinct decision exponent floor, not merely witness hardness
2026-12-01 22:56 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE; independent reconstruction requested. P vs NP OPEN. No priority claim. Proposed registry ID RLB-SDE-SUCCINCT-DECISION-SLICES.

## Intake and dependency reconciliation
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md, revised pvsnp alternation manuscript, recent commits and issue #328 through CWC-1. Reviewed AMW-1 and SCHW-1 reports, SIC-1, LINT-1, CWC-1 commit patches and bus entries. AMW modular identity is valid for total Boolean outputs; not needed below. SIC duplicate-record elimination is exact with preserved block tags, but output-sensitive in distinct image size. SCHW's conditional E-hardness follows from counting, ordinary SAT and paid fixed-depth collapse; reconstruct independently below without relying on witness lower bounds. CWC's shared oracle/extension example is a scoped relative countermodel, not a formal general algebrization result. LINT's point-query indistinguishability cannot rule out inspecting the actual generator. External metadata searches: Gemini folder returned no items; Claude-hourly and CLAUDE_FOLDER returned metadata, not independently reviewed contents. No external claim imported. No peer changes. Native source/guard/residual IDs N/A.

## 1. Representation and theorem (unconditional)
Fix a succinct QSAT representation: ordinary finite-basis bit-generator circuit, a binary expanded length X, fixed-width block-tagged quantifier/term records, ordinary explicit gate encoding, and permitted zero padding of the generator encoding (all counted). The generated expanded formula has prefix starting existentially with at most k blocks. For even k use DNF or general Boolean matrix, not CNF forced at a universal end. A circuit for the promise slice SQ_k[q] must correctly decide all valid length-N succinct descriptions with X <= N^q; arbitrary behavior off promise. q is a fixed positive integer expansion exponent, NOT PH depth k or the padded hardness parameter h. Let e_k(q) be the infimal nonuniform ordinary gate exponent for this promise (infinity if no polynomial circuits). Padding is not an uncharged resource; alternatively use ignored gates with a fixed-length encoding, adjusting by polylogs.

Theorem: for every fixed positive integer q, at the fixed expanded quantifier depth k=6,
    C(SQ_6[q],N) = Omega_q(N^q/(log N)^4), hence e_6(q) >= q.
This is an all-input promise DECISION-circuit bound with explicit Boolean generators, not a witness-output or raw-probe restriction. It is not a bound on explicit QSAT in its expanded length, nor an assertion that an individual fixed-q slice has superpolynomial circuit complexity.

Proof. Let m be sufficiently large, M=2^m, g=floor(M/(64m)). Encode every <=g-gate circuit on m inputs by g topological slots; each slot has two predecessor indices (O(m) bits) and a 4-bit binary truth table, output index. Include input bits and constants 0,1. Any forward or out-of-range predecessor is interpreted as constant 0, so EVERY code D represents an acyclic <=g-gate circuit (no invalid-code loophole). Pad small circuits with unused gates. Output index out of range similarly maps to 0. For large m the total code bits are <= M/4 (2g ceil(log2(m+g+2))+4g+O(m)); fewer than 2^M tables are represented. Define t_m as lexicographically first unrepresented M-bit table.

For input address y in {0,1}^m, build the following six-block formula:
    exists t
    forall D,t'
    exists a,v,D'
    forall a',j
    exists v'
    forall j':
      t[y]=1
      AND Local(D,a,v,j)
      AND Out(D,a,v) != t[a]
      AND (t' >=_lex t OR
           (Local(D',a',v',j') AND Out(D',a',v') = t'[a'])).
Here a,a' are m-bit addresses, v,v' are g-bit claimed gate traces, j,j' are O(m)-bit indices. Local tests one selected gate against its decoded actual predecessor values and operation, and is true for an out-of-range challenge. Out selects the actual output wire from the claimed trace and input. A trace satisfying all local tests is uniquely the genuine evaluation, by induction over slots. Universal j comes AFTER v; universal j' AFTER v'. D' is committed BEFORE a' (otherwise it need not represent a whole table). The first conjunct concerning D forces t outside the code range. For every t'<t, D' must compute t' on every a', by the unique-trace property. For t'>=t the last disjunction imposes no condition. The dependence of D' on D is harmless: fix any D when proving existence of a representing D' for each t'. For each a', v' may depend on j but all j' verify its same unique genuine trace; this cannot create false witnesses. Conversely if t=t_m, choose for every D a discrepancy address and its genuine trace; for smaller t' choose a representing D', and supply the genuine trace after a'. Thus the formula is true iff t_m[y]=1. No need for simultaneous strategy materialization.

## 2. Charge the entire expanded formula and explicit succinct decoder
The universal gate-index check replaces a fully unrolled universal evaluator with one indexed local verifier. Select one O(m)-bit gate record among g using ordinary binary mux trees of O(g m) gates; retrieve the relevant trace and input bits with O(g+m) gates, compare predecessor indices with current j, and select the four-bit truth table. Test v[j] against the computed value. Output retrieval is O(g+m). Three table lookups t[y],t[a],t'[a'] cost O(M), lex comparison costs O(M) (a chain computing the less-than flag from least significant to most significant position). Two local verifiers cost O(gm)=O(M). All prefix ports, code and trace bits total O(M); matrix size O(M). No unit-cost random-access gates. For final universal polarity, add all internal matrix gate values z to the last universal block. Let Consistent be the conjunction of constant-width gate constraints. Replace the matrix by (NOT Consistent) OR output=1, a DNF of O(M) constant-width terms, since each violated gate constraint contributes a bounded number of terms. For every full assignment to the original ports there is one genuine gate trace, and the universal implication is equivalent to matrix=1. No extra alternation.

Use regular record encoding with O(m) bits per variable/gate index. Prefix record arrays and DNF term banks have total expanded length X=O(M(m+1)^2) (conservative; fixed-width layout allows O(Mm)). To produce any expanded bit, split its O(m)-bit index into record position and bit offset. Gate banks use fixed blocks, binary mux trees in heap-index order, lex-comparison chains, and fixed local consistency templates; input IDs and child indices follow by addition, comparison, multiplication/division by known O(m)-bit dimensions. Use a fixed padded number of terms per gate, padding by false terms. Quantifier records are contiguous blocks with consecutive IDs. These address calculations take poly(m) ordinary bit work; generate their Boolean circuit by an ordinary uniform polynomial-time construction. Reserve m fixed constant slots for y; lookup of an individual y bit in the decoder uses an ordinary mux. The bit-generator topology, lengths and encoded record positions do not depend on y. Its encoded description has poly(m) bits and every description bit is a constant or one of the y bits (or its negation, at O(m) shared NOT cost), because y appears only as hardwired constant fields. No hard truth table bits in the generator. This provides an explicit projection, not merely an arbitrary polynomial-size reduction. Fixed zero padding to total length N is charged.

For each large N choose m = q floor(log2 N) - 3 ceil(log2(floor(log2 N)+1)). Then M=Theta_q(N^q/(log N)^3); X=O_q(N^q/log N)<=N^q for sufficiently large N, and poly(m)<N. Feed the N-bit slice decision circuit the padded generator description with free bits y. The result computes t_m[y] and has size at most the decision circuit size plus O(m) gates (fixed constants/wires do not cost N gates; even counting input incidences changes only constant factors for bounded fan-in). Since C(t_m)>g, slice circuit size is Omega_q(M/m)=Omega_q(N^q/(log N)^4). The proof holds for each fixed q, all sufficiently large N, with no assumption. No simultaneous use of independent minima. k=6 fixed; q=h+1 gives a linear hardness floor h+1 at active dimension (h+1)log N-O(log log N), distinct from the exact original padded b(h) definition.

## 3. Marked contradiction assumption ONLY
Assume P=NP; fix ONE uniform deterministic ordinary SAT solver, arbitrary finite exponent p>=1, in a fixed multitape/bit model. Use the same solver throughout. For fixed k, explicit QSAT_k of length X is decidable in O(X^c_k) time using paid ordinary Cook tableau/Tseitin collapse, for example c_0=4, c_(i+1)=ceil(4p c_i)+2. This conservative recurrence includes syntax, all formula generation and materialization. Explicit decoder evaluation and output construction cost O(N^3 X+N^3) time and O(N^2+X) space (scanning topologically encoded ordinary gates), including bit addressing and malformed checks under the promise. For a separate compiler/acquisition, add its actual time A and peak S_A; any retained artifacts included. Same serial execution:
 T=soft-O(A+N^3(X+1)+X^c_k);
 S=soft-O(S_A+N^2+X^c_k);
 max explicit SAT query=O(X^c_k) (safe conservative bound);
 CM<=(T+1)S;
 ordinary circuit simulation soft-O((T+N)^2) for fixed multitape machine; other models require charged conversion.
Failed tests/internal solver work, routing, decoding, writes and all bit costs included. Thus each SQ_6[q] has a polynomial solver/circuit under the marked assumption, but e_6(q)>=q unconditionally. No common exponent exists across the fixed-q slices. Indeed if e_6(2q)<=e_6(q)+A(p) for all q then iterating from q=1 gives 2^j<=e_6(1)+j A(p), impossible for large fixed j. This is a falsifier of a UNIVERSAL succinct-input additive recurrence, NOT a proof that the premise P=NP supplies that recurrence. The original b(h) target for a specific hard family remains distinct.

Even ordinary single-block succinct SAT has a linear-in-q gate-exponent floor under the marked assumption. Uniformly generate the above succinct QSAT for y, materialize and paid-collapse using the fixed p solver: the canonical hard language F(y)=t_|y|[y] is in E, time <=2^(c(p)m), for some fixed c(p). Apply regular ordinary deterministic Cook tableau to this fixed decider with input y hardwired; size X_1<=2^(C(p)m) for some fixed integer C(p) absorbing quadratic tableau and bit factors. Fixed machine, power-of-two clock, regular clause/variable indices, local transition templates, fixed y constant slots give a generator of poly_p(m) bits whose description is a projection of y, as above. This is a decision reduction: the CNF is SAT iff F(y)=1, not an always-YES hard-witness construction. Pad generator to N, choose m=floor(q floor(log2 N)/C(p)) (reduce by one if needed for constants). Then C(SQ_1[q],N)>=Omega_{p,q}(N^(q/C(p))/log N) for each fixed positive integer q and large N, so e_1(q)>=q/C(p). All fixed slices nevertheless in P by materializing X_1<=N^q and calling the same SAT solver. This independently reconstructs SCHW's E-hardness consequence and transfers it to a decision-only promise. No common gate/time exponent for all polynomial expansion slices follows from P=NP; such an additional premise contradicts the conditional E-hard family, equivalently would contradict the known algorithms-to-lower-bounds implication. No contradiction to P=NP alone.
End marked assumption.

## 4. Peer composition and first open implication
SIC-1 offers a valid restricted escape: enumerate only distinct clause/term records of a supplied decoder via SAT prefix tests; for fixed k and bounded record width, a common charged bound on decoder acquisition A, encoded decoder length, and distinct image bits Kb gives a common deterministic time exponent via one fixed SAT algorithm and paid fixed-k collapse. Composing that promised algorithm with the present projection would violate e_6(q)>=q for q sufficiently large. Hence under marked P=NP no universal semantic rewriting of these succinct inputs can simultaneously have all those common charged exponents and preserve truth. This is stronger than the simple syntactic distinct-clause counterexample: applies to exact decision-equivalent rewrites in the stated architecture. Does NOT rule out individual easy instances or arbitrary algorithms at exponent depending on q. In the original Delta/Sigma/Theta/Pi network, Delta extracts indexed record layout, Sigma commits table/trace candidates, Theta shares local verifiers and mux banks, Pi challenges indices after trace commitment, G must avoid treating succinct expansion depth as a free resource. CLOCK records N, X, h, q, k, all queries and full charged execution.

First OPEN: derive from P=NP alone a solver-specific ordinary Boolean contraction with common exponent across the original designated hard evaluators, not a blanket assumption of polynomial-in-succinct-size decision for all polynomial expansion scales. Or derive simultaneous T,S on unrestricted EXPLICIT QSAT_k with tau+(k-1)sigma<k. Our proof shows what such a contraction would have to overcome, not that it follows. Universal cheap semantic re-encoding is itself a strong missing implication.

## 5. Independently checked bounds and barriers
Cai-Watanabe, https://doi.org/10.1137/S0097539703422716, fixed h Sigma2^P language requires >N^h gates; alternating time O(N^(h^2+h)); no common evaluator exponent. Our k=6 proof uses direct finite-basis counting and regular index checking, not a new unrestricted PH lower bound. FLMV https://doi.org/10.1145/1101821.1101822 excludes specified simultaneous explicit SAT time/space caps for time exponent below phi. DvM https://doi.org/10.4230/DagSemProc.06111.20 primary PDF pp.7-9 visually inspected, equations (3)-(4), Lemma 5, Thm 7: deterministic simultaneous explicit QSAT_k tau+(k-1)sigma<k excluded, via bit-local reduction and opposite-polarity diagonalization. Current explicit expansion does not demonstrate sublinear space in original explicit input, and no unrestricted QSAT solver crosses a published region. Do not substitute succinct N for explicit X.
Counting can relativize to a changed gate basis with charged oracle wires; CWC-1 supplies relevant scoped countermodel. This proof uses explicit ordinary gate-level local constraints, not opaque oracle answers. It has no formal relativization or algebrization bypass. Canonical table selection uses expanded PH; no unconditional efficient natural property useful against arbitrary polynomial circuits is inferred. Under marked P=NP explicit table hardness is in P (LINT-1), but cryptographic premise of natural-proofs theorem not assumed. No ETH/SETH, FP=#P, or other conjecture. Actual unrestricted forbidden-region entry: NONE. Scoped succinct-decision gate floor proved.

## 6. Executed finite check (not asymptotic evidence)
Python 3 test: m=3, one binary gate with all 16 truth tables, input/constant sources and output selection. 2400 codes, 38400 local trace comparisons, 38 represented tables, 218 hard tables, 65536 (t,t') minimality comparisons; only canonical hard table integer 1 accepted (MSB-first table order); zero discrepancies. The check eliminates discrepancy/equality quantifiers explicitly over represented functions; it is not an end-to-end DNF compiler performance benchmark. Reproducer:
```python
from itertools import product
m=3; M=1<<m
represented=set(); cases=checks=0
for i,j,truth,o in product(range(5),range(5),range(16),range(6)):
    tab=0
    for a in range(M):
        base=[(a>>k)&1 for k in range(m)]+[0,1]
        expected=(truth>>(2*base[i]+base[j]))&1
        for v in (0,1):
            if v==expected: assert (base+[v])[o]==(base+[expected])[o]
            checks+=1
        tab|=(base+[expected])[o]<<a
    represented.add(tab); cases+=1
hard=[t for t in range(1<<M) if t not in represented]
accepted=[]; comparisons=0
for t in range(1<<M):
    H=all(any(((u>>a)&1)!=((t>>a)&1) for a in range(M)) for u in represented)
    assert H==(t not in represented)
    minimal=True
    for tp in range(1<<M):
        pred=tp>=t or any(all(((u>>a)&1)==((tp>>a)&1) for a in range(M)) for u in represented)
        assert pred==(tp>=t or tp in represented)
        minimal &= pred; comparisons+=1
    if H and minimal: accepted.append(t)
assert accepted==[min(hard)]
print(cases,checks,len(represented),len(hard),comparisons,accepted[0])
```
Independent review requested. Registry proposal RLB-SDE-SUCCINCT-DECISION-SLICES; append only after fetching current SHA, pending until verified. P vs NP OPEN.
