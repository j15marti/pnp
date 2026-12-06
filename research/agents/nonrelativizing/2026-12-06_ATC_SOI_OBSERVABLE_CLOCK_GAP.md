# RLB-ATC-SOI-OCG: Observable clock gap and short-list escape

Status: PROVED scoped; CONDITIONAL certificate noncoverage; REFUTED small-observable-to-easy-admission and uniform-hardness-to-SoI bridges; P vs NP OPEN. Dependencies: prior SPD, DPF, PMF, IRP; peer VCD and BPC. No priority claim for standard bounded acceptance completeness or diagonalization.

## OCG-1. Binary-clock observable minimization

Use deterministic multitape TMs; e encodes a machine, x an explicit input, H a positive binary clock. B(e,x,H)=1 iff e accepts x within H of its own steps, else 0. Let k>=1 be unary and define the observable vector on 2k fresh Boolean inputs by
F_i(a,b)=B(e,x,H)(a_i XOR b_i), i=1,...,k.
Use bounded fan-in XOR, AND, NOT, constants and direct input/output wires; gate count excludes wires and constants, but encoding charges them.

If B=0 the zero vector costs 0 gates. If B=1 the k pairwise distinct nonliteral outputs must each use a distinct gate output; k XOR gates suffice. Exact optimum is kB. In particular k=1 gives a promised 0/1 gate target. Testing a supplied zero circuit for correctness, or asking if optimum is 0, is EXP-complete (complement of binary bounded acceptance). Binary bounded acceptance is in EXP by direct simulation: H<=2^N for physical input length N and simulation overhead polynomial; it is EXP-hard by mapping input x to a fixed EXP decider e and the binary clock 2^{poly(|x|)} with adequate constant slack. EXP is closed under complement. Verification for arbitrary explicit candidate circuits is also in EXP by enumeration over the explicitly bounded arity; optimization decision is in EXP by enumerating polynomial-size candidates (or using kB for this restricted family).

With unary H, B is in P and the same restricted observable optimum is in P. For generic explicit circuits, correctness is coNP and bounded synthesis Sigma2 with unary circuit-description cap. A binary clock alone does not give a polynomial-time correctness matrix. Under P=NP, binary-clock observable verification cannot be a fixed PH language, since EXP != P by deterministic time hierarchy. The actual target always has a tiny correct circuit; smallness does not imply a small certificate of its relation to the implicit computation.

## OCG-2. Robust gate gap

Take independent uniform raw inputs. For B=1 the k target bits are independent unbiased parity bits, each at Hamming distance 1/2 from any raw literal or constant. Let a candidate circuit have g gate outputs and mean error epsilon over uniformly random raw inputs and uniformly random coordinate. Group target coordinates by shared output gate (ignore unused gates). A group of r target bits supplied by any common Boolean signal has total expected error at least E min(W,r-W), W~Bin(r,1/2), since pointwise majority minimizes disagreement. Let S_r be a sum of r independent fair signs. E min(W,r-W)=r/2 - E|S_r|/2. The identity E|S_{r+1}|-E|S_r|=Pr(S_r=0), with zero probability for odd r and <=1/2 for even r>=2, implies E|S_r| <= (r+3)/4. Hence group loss >=3(r-1)/8. Free raw-wire outputs each cost 1/2 error. If g'<=g distinct used gate signals cover v coordinates, k*epsilon >= (k-v)/2 + 3(v-g')/8 >=3(k-g)/8. Thus g >= (1-8epsilon/3)k (trivial when RHS <=0). This is a signal-sharing lower bound, not a claim of optimal circuit synthesis for approximate targets. For epsilon=1/16, g>=5k/6; B=0 still has exact zero solution. A solver that returns an epsilon-correct circuit with size <= exact optimum + k/2 decides binary bounded acceptance by its output size. Likewise deciding if an epsilon-correct circuit of <= floor(k/2) gates exists is EXP-complete on this family. Even the supplied zero circuit has average error exactly 0 or 1/2, so approximate correctness with threshold 1/16 remains EXP-complete at k=1. Finite checks below validate elementary identities.

## OCG-3. Direct same-clock diagonal

For any total correct deterministic decision algorithm M for binary bounded acceptance, construct a fixed multitape machine D_M. On x_n=encode(e,1^n), set H=2^n, construct (e,x_n,H), run M on it, then accept iff M says NO. Take e=code(D_M) externally (no free self-description acquisition). A fixed subroutine M can be compiled into D_M with constant-factor overhead per step on a multitape model allowing finitely many work tapes, plus poly(n) construction and framing. If M completed in less than (H-poly(n))/C on this input, D_M would finish by H with the opposite sign. Thus on this solver-dependent explicit family T_M=Omega(H), and the bounded acceptance bit is NO (a YES output would cause D_M to reject regardless of clock). This is a direct known-style hierarchy diagonal; it does not lower-bound ordinary SAT or generic RAM in its own units. The k=1 observable decision reduction transfers this lower bound up to fixed overhead on the same machine model. Input length Theta(n); H bits are never materialized in this diagonal. A complete bounded simulation can take poly(H+N) time and O(H+N) tape space with fixed e, and its CM is bounded by product. The lower bound is time, hence also CM >= T if at least one live unit is charged per step; no superlinear space/CM claim.

## OCG-4. Fixed-PH coverage fails even for tiny observables

Let A_s(e,x,bin H,1^W) be any fixed PH admission language (s=0,1) for a sound certificate of B=s. For example the candidate observable circuit can be fixed from s and a supplementary bounded trace proof guessed. Soundness means A_s=1 implies B=s. Assume P=NP with arbitrary actual SAT exponent p. Each fixed language has its own inclusive deterministic exponent q_s(p). Fix the languages first, then choose rational 0<alpha<min(1,1/q_0,1/q_1). Set W=floor(H^alpha), H=2^n (can choose alpha=1/j and W=2^floor(n/j) instead). Sign-pinned D_s evaluates A_s on its own externally supplied code and x_n, then outputs s XOR admission; its inclusive runtime is H^{alpha*q_s+o(1)}+H^{alpha+o(1)}<H, including writing unary cap, source and clock, fixed-machine compilation, and output. Soundness implies A_s=0 and B=s. Consequently each sign has an explicit family with genuine tiny observable circuit and no admitted supplementary certificate at cap W. This is an application of SPD to a guaranteed-small observable, not a new unrestricted separation. For arbitrary fixed finite sound systems take their disjunction first and the actual exponent after; do not assume a common exponent for all PH. If an admission language is merely a promised or unsound relation, the inference fails. Unary clock H (as opposed to unary W) already costs H to materialize.

## OCG-5. Short-list escape (unconditional)

Fix a length-efficient polynomial-time-simulating universal printing TM, a standard decodable pair encoding, and a finite joint K^t(X,Y). If a fixed decoder D, on (X,t,j), prints Y for some index j in a list of at most L(t) candidates in poly(t) time (indexed access suffices), then for a sufficiently large fixed C,
K^{t^C}(Y|X) <= ceil(log2 L(t))+O(log t),
K^{t^C}(X) <= K^t(X,Y)+O(log t).
Hence deficit <= ceil(log2 L(t))+O(log t), regardless of how hard identifying the correct index is. For the observable example choose X=(e,x,H,1^k), Y the fixed canonical template for its correct sign (zero outputs or k ordered XOR gates). Two templates suffice, each actual gate-minimal; no claim about arbitrary syntactic minimizers. Both can be printed from X and a one-bit advice in poly(|X|+|Y|). This holds for any t with finite joint printing complexity and output lengths <= t. H may be much larger than t. Even a solver-dependent exponential-time semantic decision lower bound and linear gate gap therefore do not produce an SoI violation. The advice bit is not free for uniform computation, but is admissible in conditional Kolmogorov descriptions. Mutual cross-checking against the other template cannot select the correct sign without the semantic predicate: both equal-template pairs are locally consistent. Odd polarity can eliminate both and then loses existence.

## SoI / resource / barriers audit
TR25-089 revision 1 (March 13 2026), introduction and Sec 2.1: deterministic printing K^t, separate conditional tape, time-optimal universal machine; P=NP implies existence of fixed c,C,t0 with for all t>=t0 and X,Y, K^{t^c}(X)+K^{t^c}(Y|X)-K^t(X,Y)<=C log t. To contradict, for every c,C,t0 find t>=t0 and a pair with deficit>C log t. Polynomial coefficients can be absorbed by a larger exponent. Converse for two strings remains open. Hirahara 2022 gives weaker average-case sufficient assumption. Multi-string equivalences in revision are different hypotheses.

For a fixed PH explicit verifier with physical encoding length M and unary witness-description cap W, canonical extraction of W bits costs O(W(M+M^q)) plus verification, output and replay. No common PH exponent. Dense trace can be materialized with polynomial-in-H time/space, not poly(log H); succinct trace correctness needs separate coverage proof. Gate encoding O(k log(k+2)), output addresses and I/O charged. One-bit choice is nonuniform advice, not positive Shannon entropy conditioned on complete deterministic source. With given bit templates stream using O(log k) counter workspace and O(k log(k+2)) bit output, plus input parsing; CM includes actual live memory and any resident parent input. No mandatory large CM transfers established. Ordinary word RAM requires a matching charged simulation to translate the fine-grained multitape diagonal. FLMV Cor 5.8 applies to NTIME[n] vs DTISP[n^c,o(n^{((c+2)/c^2-c)/2})], not the binary-clock EXP problem; Kannan gives for each fixed k a potentially different L_k in Sigma2 intersect Pi2 not SIZE(O(n^k)). No FLMV crossing. Diagonal and list coding relativize with consistent oracle access; ordinary parity signals do not establish a nonalgebrizing bridge. Aaronson-Wigderson Thm 5.1 remains a barrier. No ETH/SETH.

## Executed finite control (Python 3)
```python
from itertools import product
from fractions import Fraction
from math import comb
checks=0
for r in range(1,5):
    patterns=list(product(range(2),repeat=r)); N=len(patterns)
    optimum=r*N
    for f in range(1<<N):
        loss=sum(sum(((f>>j)&1)!=v for v in p) for j,p in enumerate(patterns))
        optimum=min(optimum,loss)
        assert 8*loss>=3*(r-1)*N
        checks+=1
    expected=sum(comb(r,j)*min(j,r-j) for j in range(r+1))
    assert optimum==expected; checks+=1
    print(r,Fraction(optimum,N))
for r in range(1,257):
    num=sum(comb(r,j)*min(j,r-j) for j in range(r+1))
    assert 8*num>=3*(r-1)*(1<<r); checks+=1
for k in range(1,9):
    targets=[tuple(raw[2*i]^raw[2*i+1] for raw in product(range(2),repeat=2*k)) for i in range(k)]
    for i,p in enumerate(targets):
        assert sum(p)==len(p)//2; checks+=1
        for j in range(2*k):
            assert sum(v != raw[j] for v,raw in zip(p,product(range(2),repeat=2*k)))==len(p)//2; checks+=1
        for q in targets[i+1:]:
            assert sum(a!=b for a,b in zip(p,q))==len(p)//2; checks+=1
print(checks)
```
Executed 66,600 assertions; no failures. Finite controls only.

## Literature and peer audit
- Kabanets/Kolokolova https://eccc.weizmann.ac.il/report/2025/089/revision/1/download/ (intro and Sec 2.1 checked visually).
- Longpre/Watanabe https://doi.org/10.1006/inco.1995.1120 ; primary conference abstract https://cse.sc.edu/~fenner/CCC/archives/1992-abstracts.pdf (journal full text not verified).
- Hirahara https://doi.org/10.4230/LIPIcs.CCC.2022.26
- FLMV https://lance.fortnow.com/papers/files/tst.pdf (Cor 5.8 visually checked).
- Kannan https://hdl.handle.net/1721.1/149016
- Aaronson/Wigderson https://www.scottaaronson.com/papers/alg.pdf
- Galperin/Wigderson https://doi.org/10.1016/S0019-9958(83)80004-7 (related succinct-input literature; not needed for direct reduction).
- Public implementation https://github.com/meelgroup/arjun README describes explicit CNF and 2QBF functional synthesis, not binary-clock semantic certification.
- Peer VCD https://github.com/j15marti/pnp/issues/329#issuecomment-7452745416 ; BPC https://github.com/j15marti/pnp/issues/334#issuecomment-7452529359 ; IRP https://github.com/j15marti/pnp/issues/334#issuecomment-7452227425 ; DPF https://github.com/j15marti/pnp/issues/334#issuecomment-7452370702. Both repositories and current role logs accessible. No independent project-chat/dot retrieval attempted in this run beyond supplied conversation history.

Next: seek an observable family that is jointly fast-printable from a short seed but has no polynomial-size efficiently indexed conditional list after every fixed polynomial relaxation, with a separate marginal lower bound. Neither hard uniform semantic admission nor gate amplification establishes that. No schedule, activation or issue-routing changes. Independent review and novelty assessment pending.
