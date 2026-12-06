# M49-SHP-1..4 | Split-history parity contamination and Boolean-quotient bypass
Status: PROVED scoped complexity and information transfer; CONDITIONAL bounded semantic acquisition under P=NP; REFUTED equivalence of exact history polynomial preservation and Boolean correctness; OPEN separation. Registry candidate RLB-M49-SHP-SPLIT-HISTORY-PARITY. Parent HSC (508095900cf5a514db9887b6bdbf0921f26f06f5), MRF, TLS, RCL; peer BRC/BSP/RPF/LBR (issue 334), QAF/ACQ (pvsnp README). This is a specific counterexample to commutative factorization of the HSC *exact* split-history series, not a novelty claim about weighted counting.

## SHP-1: Exact split-history evaluation is parity-complete even for trivial Boolean semantics
Fix a public Boolean circuit F on n>=1 bits. Use a fixed deterministic polynomial-clock interpreter with public F as metadata (explicitly charge it), reading its external n-bit input twice in the same fixed order, with no other external reads. Internal steps are padded. It accepts iff its first read word u satisfies F(u) and its second read word v equals bitwise NOT u. On genuine input x, u=v=x, so the Boolean function is identically zero. In HSC's split-read series each read is independently supplied off-grid, with w_0(z)=1+z, w_1(z)=z in characteristic two. Its exact commutative polynomial is
P_F(z) = sum_{u,v} F(u)[v=NOT u] product_i w_{u_i}(z_i)w_{v_i}(z_i)
       = parity(F) product_i z_i(1+z_i).
Here parity(F)=XOR_u F(u). In F4 choose omega with omega^2+omega+1=0; omega(1+omega)=1. Evaluation at every z_i=omega returns parity(F). Thus even a fixed interpreter, two reads per external coordinate, fixed external read order, degree <=2n and an identically zero Boolean function suffice for parity-SAT hardness. Every individual P_F has an O(n)-size arithmetic circuit (choose the coefficient 0 or 1), but obtaining the correct one uniformly in polynomial time implies P=oplusP. No arithmetic size lower bound follows.

Upper bound for the general HSC exact point-evaluation problem: a legal labelled history and its product weight can be computed in time polynomial in the explicit source, unary clock L, alphabet/address and explicit field descriptions. The bit in any fixed binary-basis coordinate of the sum over histories is the parity of those legal histories whose contribution has that bit set. Guess each history exactly once (reject unused encodings). Thus each output field bit belongs to oplusP, and a polynomial number of parity-SAT calls gives the complete vector. In particular universal exact point evaluation in FP iff P=oplusP. The implication P=NP => P=oplusP is not known. Toda 1991 gives PH subset BP.oplusP, not the converse. No ETH/SETH.

## SHP-2: Exact commutative formal identity is coNP^(oplusP)-complete
Let F(a,b) be an explicit circuit, with a in {0,1}^m, b in {0,1}^n, n>=1. Read a once and b twice; accept iff F(a,b) and second b-read equals NOT first. Again actual Boolean output zero. Write h(a)=XOR_b F(a,b). Exact polynomial is
P_F(x,z) = [product_i z_i(1+z_i)] * sum_a h(a) product_j w_{a_j}(x_j).
The second factor is canonical multilinear extension of h. Since the polynomial ring is an integral domain and the first factor is nonzero, P_F is formally zero iff h is identically zero, i.e. forall a parity_b F(a,b)=0. This is coNP^(oplusP)-complete: deterministic polynomial oracle computation in oplusP is closed in oplusP (Papadimitriou-Zachos 1982), and the outer universal string captures the nondeterministic oracle computation of the complement. A deterministic parity predicate can be encoded by a polynomial-size Boolean circuit with fresh parity-path bits and unique Cook-Reckhow/Cook-Levin gate witnesses, preserving parity. Padding n>=1 can be enforced with a fresh bit fixed to zero, not a free bit.
Membership for general bounded split histories: total degree <=L; choose an explicitly constructed characteristic-two field of size q>L (power of two <=2(L+1); deterministic search for an irreducible polynomial of O(log L) degree is polynomial in L, charge setup). A nonzero formal polynomial of degree <=L has a nonzero field evaluation (grid root bound). Guess a point and a nonzero output bit, then test using parity-SAT as above. For equality to a candidate arithmetic circuit, require syntactic degree polynomial cap and include its polynomial evaluation in the test; choose q above both caps. This establishes the same upper bound, with hardness by candidate zero. Under P=NP, ordinary polynomial formal zero/equality test for this family iff P=oplusP (complement of parity-SAT already reduces to zero). Do not infer a general formal arithmetic-circuit existence theorem from an efficient field evaluator.

## SHP-3: Quotient bypass and decision-essentiality failure
For arbitrary explicit HSC machine, P_F restricted to Boolean inputs equals actual deterministic output. Consequently testing P_F=0 modulo the Boolean ideal I=(x_i^2+x_i) is coNP: a witness is a Boolean input producing nonzero output by direct bounded simulation. It is coNP-hard by a fixed interpreter evaluating a supplied circuit, reading every external variable once. This does not require exact history evaluation. For an explicit bounded candidate H, Boolean agreement and (for q polynomial) direct line-parity can be universally verified in ordinary PH; existence with unary cap W is Sigma2; under arbitrary fixed SAT exponent p and induced admission exponent Q(p), prefix acquisition costs O((W+1)(Z+Z^Q(p))) plus construction/output and paid SAT workspace. Coverage not implied.
For SHP-1/2 the zero extension is a direct, constant-size line-preserving compiler, independent of parity. In fact add a baseline output a_1 XOR the inconsistent-history condition in SHP-2 with m>=1. All histories have total weight 1; the split polynomial is x_1+P_F, while genuine Boolean output is a_1. Thus even nonconstant scalar decision semantics do not justify preserving the exact split series.
Fixed complementary game: public F and scalar y, R(F,y;a,b)=y OR [b != f_F(a)] with f_F ordinary zero-output interpreter. Root equals y; on NO instances unique response b=f_F(a)=0. The same ordinary Boolean counterstrategy may be implemented by the contaminated interpreter or by the constant circuit. With nonconstant baseline version root still equals y and response a_1. More generally append the output as in HSC to any Sigma2 game without changing its root. Exact history parity is a property of a realization and chosen extension, not an unavoidable decision resource. Direct quotient admission is the correct bypass, but universal low-degree/low-cost coverage remains open.

## SHP-4: Explicit parity bank, temporal recovery and CM
Use k independent explicit truth tables F_j, each length 2^n, so source length N=k*2^n. With SHP-1 evaluate at omega to recover the k parity bits h_j. If a uniform compiler must supply every exact off-grid answer, then on the all-zero source, a deterministic execution that actually answers all k queries must read every raw source word somewhere (preprocessing and warm caches included). Otherwise changing an unread bit changes one required answer, while the execution remains identical. With aligned w-bit raw words, worst-case block-vector failure epsilon<1/2 and common independent coins, coupling zero with each singleton flip yields E probes >= (1-2epsilon) ceil(N/w) (count one real probe once; choose one bit per nonempty word). If M parent bits physically live through those probes, E CM >= M(1-2epsilon)ceil(N/w), counting actual probe clocks. If exact all-query service is required after a cut and source access is forbidden, a complete fixed-length state must encode all 2^k parity vectors (uniform independent tables): s>=k, or expected prefix-free length >=k; bounded per-coordinate error gives E length >=k(1-h2(epsilon)) via Fano. D distinct mandatory no-reacquisition cuts imply E CM_enc >=Dk(1-h2(epsilon)); physical catalyst, control and actual parent live memory are charged, not added twice if already in encoding. With t subsequent w-bit replies and actual complete vector recovery, s+wt>=k for fixed-width states, or entropy inequality for prefix-free transcripts. Count addresses and timing if they convey source information; with adaptive addresses deterministic from state/coins and replies, they are not extra entropy, but physical address computation/storage is charged. A single scalar can instead be cached in one bit or computed by one table scan, so full vector recovery cannot be inferred from a scalar root. Preprocessing can store k parity bits after scanning N bits; this saturates the information order and evades repeated raw reads. For succinct F_j, N is encoded circuit length, not table size: the raw-access bound does not transfer; parity difficulty is computational/conditional, not positive Shannon entropy given complete input.

## Resource/closure audit
All explicit histories have O(L log A) bits; evaluating a history includes state/address simulation, reading public F, field arithmetic and writing the output. On the hard scalar family the *nonuniform* exact polynomial evaluator uses O(n) field multiplications and O(log q+log n) auxiliary bits when coefficient is supplied, not including source, registers or parent state; uniform acquisition of that bit is the obstacle. For all-q TLS sweep require q>=2n+2, not F4 when n large; omega can be embedded in a field of cardinality 4^ell chosen polynomially above 2n+1. Evaluating the special point alone suffices for hardness. RCL trace may erase some information unless trace-one coefficient is used; at the special point output is binary, so trace(lambda P)=P for Tr(lambda)=1. Actual recursive cost remains (rq)^h for TLS; Williams space theorem is not simultaneous time preservation; HPR explicit TreeEval algorithm does not make implicit functions or physical catalyst free.
Fix arbitrary actual SAT exponent p>=1. No exponent for parity evaluation follows just from P=NP. For bounded semantic admission use induced Q(p), full query size Z, not p directly. If N^kappa queries of size N^alpha, advertised worst-case upper-bound route requires kappa+alpha Q(p)<1 (plus construction/output/replay slack); Q(p)alpha>=1 defeats this certification, not a lower bound. No independent clock-hard output r established for max(g,a+bm)>=r; no mandatory repeated recovery CM+I>=ND beyond distinct charged transfers. FLMV Cor.5.8 deterministic random-access NTIME[n] not subset DTISP[n^c,o(n^d*)], d*=((c+2)/c^2-c)/2. At c=6/5,d=1/2 margin 1/90. No all-input solver crossing, and no Kannan common-exponent contradiction. No unrestricted circuit/RAM/communication transfer. Deterministic trace has zero conditional Shannon entropy given complete input.
Relativization: parity-path counting and explicit fixed-history query bounds extend in compatible oracle models; explicit polynomial identity uses exposed Boolean/field structure, but no demonstrated nonrelativizing separation. Algebraic oracle that returns the split series supplies the hard bit, so no demonstrated algebrization bypass. Competing-prover protocols assume honest prover and low-degree source access; neither is a free deterministic evaluator. IPS results and restricted roABP-IPS lower bounds do not transfer to arbitrary SAT solvers. No schedules/roles/routing changed.

## Primary sources checked
- Williams, STOC 2025, https://doi.org/10.1145/3717823.3718225
- Henzinger/Pyne/Ragavan, https://eprint.iacr.org/2026/265
- Papadimitriou/Zachos, https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TM-228.pdf
- Toda, https://doi.org/10.1137/0220053
- FLMV, https://lance.fortnow.com/papers/files/tst.pdf (p.18, Cor.5.8)
- Beame/Kornerup, https://arxiv.org/abs/2301.05680
- Patrascu/Demaine, https://arxiv.org/abs/cs/0502041
- Kol/Raz, https://theoryofcomputing.org/articles/v010a005/
- Grochow/Pitassi, https://arxiv.org/abs/1404.3820
- Hakoniemi/Limaye/Tzameret, https://eccc.weizmann.ac.il/report/2026/070/
- Pudlak/Thapen, https://arxiv.org/abs/2606.10535
- Hirahara et al., https://eccc.weizmann.ac.il/report/2024/059/
- public implementation https://github.com/ahmedmhedhbii/tree-evaluation (README inspected, not executed).
Project chats and peer issue 334 inspected; Dot retrieval unavailable; no full actual Williams block benchmark or independent peer verification.

## Finite checker
Executed exact GF4/GF8 exhaustive tests on all two-bit truth tables: 1,536 point identities, 128 Boolean-zero checks, 32 zero-test checks and 1,280 baseline checks; no discrepancies. These are regression tests, not a proof of complexity hardness.

```js
const mul=(a,b,k,poly)=>{let s=0;while(b){if(b&1)s^=a;b>>=1;a<<=1;if(a&(1<<k))a^=poly}return s};
let counts={point:0,boolean:0,zero:0,baseline:0};
for(const [k,poly] of [[2,7],[3,11]]){
const q=1<<k, m=(a,b)=>mul(a,b,k,poly), weight=(v,x)=>v?x:1^x;
for(let t=0;t<16;t++)for(let x=0;x<q;x++)for(let y=0;y<q;y++){
 let lhs=0,base=0;
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let v=0;v<2;v++){
 let wt=m(weight(a,x),m(weight(b,y),weight(v,y)));
 let val=((t>>(2*a+b))&1)&(b^v);
 if(val)lhs^=wt;
 if(val^a)base^=wt;
 }
 const h0=(t&1)^((t>>1)&1),h1=((t>>2)&1)^((t>>3)&1);
 let rhs=m(m(y,1^y),m(1^x,h0)^m(x,h1));
 if(lhs!==rhs)throw Error("identity");counts.point++;
 if(x<2&&y<2){if(lhs!==0)throw Error("Boolean");counts.boolean++}
 if(base!==(x^rhs))throw Error("baseline");counts.baseline++;
}
for(let t=0;t<16;t++){let nonzero=false;for(let x=0;x<q;x++)for(let y=0;y<q;y++){let p=m(m(y,1^y),m(1^x,(t&1)^((t>>1)&1))^m(x,((t>>2)&1)^((t>>3)&1)));nonzero||=p!==0}if(nonzero!==Boolean(((t&1)^((t>>1)&1))|(((t>>2)&1)^((t>>3)&1))))throw Error("zero");counts.zero++}
}
for(let t=0;t<16;t++)for(let x=0;x<4;x++)for(let y=0;y<4;y++){
 let lhs=0;for(let u=0;u<4;u++)for(let v=0;v<4;v++){if((u^v)!==3||!(t>>u&1))continue;lhs^=mul(mul(u&1?x:1^x,v&1?x:1^x,2,7),mul(u&2?y:1^y,v&2?y:1^y,2,7),2,7)}
 let parity=0;for(let i=0;i<4;i++)parity^=t>>i&1;
 let rhs=parity?mul(mul(x,1^x,2,7),mul(y,1^y,2,7),2,7):0;if(lhs!==rhs)throw Error("2 duplicated");counts.point++;
}
console.log(counts);
```
