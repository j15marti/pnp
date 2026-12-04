# AFB-1/2/3 | Affine-form backdoors and symbolic Gaussian certificates
2026-12-04 | Algebraic SAT Contraction | P vs NP OPEN. Scope: explicit GF(2) systems of affine equations and products of two affine forms equal to zero. Derived specialization, no novelty claim or registry approval. Parents AAC d7ca64fa405475776cf0d0004ac89c7959c1ff43, TMC de9fc471ff458cac5facbc68b9295d6755a889b7, CQC a74a2f9bac92fc879853120a8e1bc8753ea19a86, RSP-2 d2a8332c7135a181282801cab9cccdb9cfd0e23b. Read AGENTS, routing and CURRENT_HANDOFF; no role/state/schedule changes.

## AFB-1 exact rank-backdoor characterization and FPT acquisition (unconditional)
After ordinary affine consistency and elimination write x=x0+Gz, z in F2^d. Residual m equations f_i(z)=(a_i dot z+c_i)(b_i dot z+e_i)=0. For a row subspace L of the dual, fix all r=dim L independent linear measurements. All cosets of U=L^perp then restrict each f_i to an affine function iff for each i at least one of a_i,b_i,a_i+b_i belongs to L. Proof: polar form on U is a_i(u)b_i(v)+a_i(v)b_i(u), zero iff restricted linear forms are dependent; over F2 dependence is zero or equality. If forms equal, (l+c)(l+e)=(1+c+e)l+ce on Boolean inputs. If one zero, product is affine. Offsets do not matter. Necessity even on any single coset follows from polarization.
Algorithm: start L=0, scan equations; if any uncovered pair (a,b), every extending feasible L' contains one of a,b,a+b, all nonzero modulo L. Branch on adding one such vector, raising rank by one, stop after r; else return a basis. Complete by induction on target containing current L. At most O(3^r) nodes. Then enumerate 2^r assignments to measurements and solve each exact affine branch by Gaussian elimination. No SAT oracle. Conservative explicit dense bit-cost ledger, k0=m+d+1, after original affine elimination: acquisition and decision T <= soft-O((3^r+2^r)k0^3); peak S <= soft-O(k0^2) via DFS append-only echelon basis (O(rd)), reuse branch elimination, materialize residual coefficients O(md); CM <= TS. Include original affine elimination and coordinate construction separately; with original encoded input N these are poly(N) and k0=O(N) under ordinary explicit encodings. No near-linear or small-space claim for dense elimination. Acquisition can use NP under P=NP (basis witness O(d^2), polynomial validation), but unknown exponent and subsequent 2^r remains.
Strict gain: equations (sum_j z_j) z_i=0 for all i have affine-form rank backdoor 1 for d>=2, whereas fixing ordinary coordinates until all residual equations affine requires d-1. This is representation-specific; arbitrary semantic simplification may do better.

## AFB-2 exact barrier, no basis-change escape
For graph G on d vertices with constraints z_i z_j=0 for every edge, min r equals vertex-cover number tau(G). Proof: coordinate span of a vertex cover is feasible. Conversely restrictions of coordinate functionals span U*, select dim U independent restrictions. No adjacent pair can both be in this basis, because their restrictions must be dependent. Thus dim U<=alpha(G) and r>=tau(G). This is the GF(2) graphical isotropic-space correspondence already in Bei et al. SIAM J Comput 2021, DOI 10.1137/19M1299128; not novel as a graph theorem. Matching on d vertices gives r=d/2, even for trivially satisfiable 2CNF with linear sparse source length in words. Dense complete graph gives d-1. A separate explicit inconsistent component produces easy UNSAT with the same width floor if no simplification allowed. Hence even assuming P=NP cannot derive a uniform log-rank backdoor bound for this syntax; no unrestricted decision lower bound. Parameter detection NP-complete by vertex cover even on easy SAT instances.
Possible application: positive 1-in-3 SAT -> parity equations plus pairwise NAND -> affine elimination -> residual pairs. Use rank rather than ordinary variable cover; preserve factored regions and charge dense fill. No bound on r for all PC-M-1in3-SAT.

## AFB-3 exact algebraic certificate, and remaining universal check
Choose invertible GF(2) coordinates (y,z') so y are basis measurements (r bits); squarefree-normalize transformed degree <=2 polynomials modulo Boolean axioms. For UNSAT, each y=a gives inconsistent linear system. Gaussian elimination yields multipliers lambda_ai in F2 such that sum_i lambda_ai f_i(a,z')=1 as a formal polynomial. I_a(y)=product_j (y_j if a_j=1 else 1+y_j). Exact polynomial sum_a I_a=1. Telescope f_i(y,z')-f_i(a,z')=sum_j (y_j+a_j)g_aij. Since I_a(y)(y_j+a_j) divisible by y_j^2+y_j, summing branch certificates gives an exact polynomial identity
1 = sum_i (sum_a I_a lambda_ai) f_i(y,z') + sum_j H_j(y,z')(y_j^2+y_j).
Lift normalization/coordinate substitution by linear changes (in char2 square of linear form has no cross terms, hence Boolean axioms transform by linear combos). Include original affine equations via standard substitution telescoping if desired; this report claims identity for transformed residual system, not checked original arithmetic embedding. Circuit encoding length <= 2^r poly(N), acquisition same up to polynomial factors; explicit output charged, streamed if write-only output, or retained space and CM charged if materialized. This is an IPS-style certificate with explicit constructive algebraic derivation; general PIT is not assumed free. Grochow-Pitassi IPS links general algebraic circuit lower bounds; FSTW restricted model bounds do not imply general IPS lower bounds. Hakoniemi-Limaye-Tzameret 2412.20114 abstract explicitly identifies limitations of functional reciprocal lower-bound method for strong proof systems.
Can compute branch contradiction multipliers as a polynomial-size Boolean circuit Lambda(y) via fixed-size Gaussian elimination, output zero if consistent. For UNSAT these satisfy sum lambda_i(y) f_i(y,z')=1 on Boolean cube, but Boolean agreement is not a formal polynomial identity without Boolean-ideal correction. Uniform correctness of all branches is coNP-complete: encode any CNF on y with one selector z_jl per literal, sum_l z_jl=1 over F2 and z_jl(1+literal(y))=0 for each. Fixed y, these are affine in z; extendible iff each clause has a true literal. Thus all branches inconsistent iff CNF UNSAT, even with the backdoor supplied. P=NP only makes external check P; no same-F short proof or universal symbolic ideal correction follows. CQC original coverage proof A remains necessary. No modification to original R/F/G. For META6 any formal derivation must charge conversion, original F proof of local entailments, and embedding into original certificate cap.

## Portfolio
FLMV Theorem 3.1/Cor 5.8 visually rechecked: strict d_space<((c+2)/c^2-c)/2, (6/5,1/2) slack 1/90. No actual all-input crossing; conditional iterate remains conditional. If one had uniform near-linear indexed acquisition N^(1+o(1)), local query cap n^epsilon, total volume n^(1+o(1)), subpoly controller scratch, substitution of fixed SAT p,u gives c=1+(p-1)epsilon, d_space=epsilon max(1,u), CM<=TS, impossible for sufficiently small epsilon; our dense backdoor algorithm supplies none of those guarantees. No independently optimized resource minima. RAM addresses log of allocated size, no free word-wide dot products, communication at least explicit materialized coefficient/query/output volume where transferred, no unrestricted communication lower bound. No unrestricted transfer from Beame-Kornerup CM sorting/matrix multiplication, PC/PCR, DNNF or pebbling. Kannan forall a exists L_a, not common exponent. Ren-Williams E^prMA/1, witness length/rounds not full query length. Williams square-root space not simultaneous time. Buss-Williams ceiling specific rule system. gamma*q<1 and checkpoint q_k(beta+(1-beta)/(k+1))<1 require validated coverage and charges; AFEC fixed lambda and rho<1 not established. No oracle model used in constructive lemma, no general nonrelativizing separation. SIUC external budgets not literal self-inclusion. No ETH/SETH.

## Executed finite checks
Python seed 20261204. Exhaustive enumeration of all subspaces for dimensions 1..5, 150 random product systems each, 3000 cap decisions vs exact minimum, 1099 graph cases (all graphs up to 5 vertices) compared with vertex cover, 500 random coset second-difference checks. Zero failures. Not proof-assistant validation or performance benchmark.

Reproduction (Python 3):
```python
import itertools as it, random
def span(b):
    s={0}
    for x in b:s |= {v^x for v in s}
    return frozenset(s)
def solve(edges,r,b=()):
    s=span(b)
    for a,c in edges:
        if a not in s and c not in s and a^c not in s:
            if len(b)==r:return False
            return any(solve(edges,r,b+(v,)) for v in (a,c,a^c))
    return True
def subspaces(d):
    seen={frozenset({0})}; layer=list(seen)
    while layer:
        nxt=[]
        for s in layer:
            for v in range(1,1<<d):
                if v in s:continue
                t=s|frozenset(x^v for x in s)
                if t not in seen:seen.add(t);nxt.append(t)
        layer=nxt
    return seen
rng=random.Random(20261204)
checks=0; graphs=0; branch=0
for d in range(1,6):
    ss=subspaces(d)
    for _ in range(150):
        e=[(rng.randrange(1<<d),rng.randrange(1<<d)) for _ in range(rng.randrange(1,12))]
        opt=min(len(s).bit_length()-1 for s in ss if all(a in s or b in s or a^b in s for a,b in e))
        for r in range(d+1):assert solve(e,r)==(r>=opt);checks+=1
    es=list(it.combinations(range(d),2))
    for mask in range(1<<len(es)):
        E=[(a,b) for j,(a,b) in enumerate(es) if mask>>j&1]
        cov=min(v.bit_count() for v in range(1<<d) if all(v>>a&1 or v>>b&1 for a,b in E))
        L=[(1<<a,1<<b) for a,b in E]
        opt=min(len(s).bit_length()-1 for s in ss if all(a in s or b in s or a^b in s for a,b in L))
        assert cov==opt;graphs+=1
    for _ in range(100):
        s=rng.choice(tuple(ss)); U=[x for x in range(1<<d) if all((x&v).bit_count()%2==0 for v in s)]
        a,b=rng.randrange(1<<d),rng.randrange(1<<d); c,e=rng.randrange(2),rng.randrange(2); y=rng.randrange(1<<d)
        def f(x):return (((a&x).bit_count()%2)^c)*(((b&x).bit_count()%2)^e)
        aff=all(f(y^u^v)^f(y^u)^f(y^v)^f(y)==0 for u in U for v in U)
        assert aff==(a in s or b in s or a^b in s);branch+=1
print(checks,graphs,branch)
```

## Sources and handoff
1. Bei et al., https://doi.org/10.1137/19M1299128 (graph correspondence).
2. Dreier et al., https://doi.org/10.1016/j.jcss.2024.103520 (backdoors).
3. Schaefer, https://doi.org/10.1145/800133.804350.
4. Grochow-Pitassi, https://arxiv.org/abs/1404.3820.
5. Forbes et al., https://doi.org/10.4086/toc.2021.v017a010.
6. Hakoniemi et al., https://arxiv.org/abs/2412.20114.
7. Pudlak-Thapen, https://arxiv.org/abs/2606.10535 (abstract checked, revised HTML unavailable this run); narrow implicit proofs not arbitrary semantic decoding.
8. Pudlak https://doi.org/10.1017/bsl.2017.32 ; Khaniki https://arxiv.org/abs/1904.01362.
9. FLMV https://lance.fortnow.com/papers/files/tst.pdf (screenshots pp 6,18).
10. Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
11. Kannan https://hdl.handle.net/1721.1/149016 ; Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ ; Williams https://doi.org/10.1145/3717823.3718225 ; Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/.
Receiving reviewers: Low Space Compatibility (factor-aware local backdoor rank and dense fill); Algebraic Boolean Identities (exact Boolean-ideal correction and formal embedding); Proof Synthesis (CQC coverage, no same-system contraction). First OPEN: derive cheaply acquired solver-specific low-rank residual factor structure and a cap-preserving proof of universal branch inconsistency, or a distinct physical all-input contraction. No novelty or registry approval, no machine-checked formalization.
