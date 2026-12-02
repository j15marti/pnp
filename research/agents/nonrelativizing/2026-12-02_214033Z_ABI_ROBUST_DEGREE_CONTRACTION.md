# ABI-RDC-1 | Robust degree contraction | 2026-12-02 21:40 UTC
Status: PROVED WITH SCOPE, independently checked by finite tests; external independent reconstruction pending. P vs NP OPEN. Native IDs N/A. No ETH/SETH, FP=#P, or oracle assumptions.

## Exact higher-order correlation
For integers d>=2,m>=1 let F(d,m)=XOR of m disjoint d-variable ANDs, in n=dm bits, with indexed source N=Theta(dm log(dm+2)). Put c_d=1-2^(1-d), c_1=0. For every Boolean multilinear polynomial Q of degree <=d-1,
 |E_x (-1)^(F+Q)| <= c_d^m,
and equality is attained by Q=0. Thus exact normalized distance to RM(d-1,dm) is (1-c_d^m)/2. This is an independent elementary derivation, not a claim of literature priority.

Proof by induction on d. For d=1 and m>=1, nonconstant linear parity is orthogonal to constants; define c_1^0=1 for no blocks. For d>=2, square the correlation and substitute y=x+h in the double average. It becomes E_h E_x (-1)^(D_h F+D_h Q), with D_h Q of degree <=d-2. In each nonzero h block, D_h of the AND is the indicator of the pair {all-ones, all-ones+h}; an invertible affine change of coordinates on that block makes this exactly an AND of d-1 coordinates, with one unused coordinate. Zero h blocks contribute 0. Condition on all unused coordinates; the induction hypothesis bounds absolute inner correlation by c_(d-1)^s, s the number of nonzero h blocks. Independent uniform h blocks give squared correlation <= [2^-d+(1-2^-d)c_(d-1)]^m=c_d^(2m). Q=0 has exact correlation c_d^m by independence. QED. In particular cubic vs arbitrary quadratic including cross-block terms has exact maximum (3/4)^m.

## Robust nonlinear adapter/chart bound
Let E be any ordinary acyclic Boolean adapter with r fan-in-two ANDs and arbitrary affine gates, carrying any number of intermediate wires. Let A_1,...,A_K be pairwise disjoint affine charts in output space (or disjoint on the actual image), labelled by polynomials of degree <=d-1 in chart coordinates. Their union may be partial. The output is the corresponding label, abstaining outside the union. Let coverage rho be the uniform input mass of the union and epsilon the conditional error on covered inputs. Then
 rho |1-2 epsilon| <= min(1, K 2^r c_d^m).
If epsilon<1/2 and rho>0, r+log2 K >= m log2(1/c_d)+log2(rho(1-2epsilon)).
In particular for total coverage and fixed positive accuracy advantage, fixed d and r=o(m), K=2^Omega(m). The same inequality applies to randomized mixtures with per-seed r,K caps, by averaging signed success mass (not absolute conditional errors). Overlapping charts with arbitrary selector are NOT covered; that selector must be charged and converted to disjoint affine pieces or actual gates.

Proof: on any affine input cell A, indicator has Fourier expansion 1_A=2^-codim(A) sum_{a in U^perp} (-1)^(a dot (x-x0)); the sum of absolute Fourier coefficients is one. Any degree <=d-1 label on A extends to the ambient space by affine coordinates. The exact correlation theorem applied after adding each linear phase gives |E 1_A (-1)^(F+Q)| <= c_d^m. Partition the adapter into at most 2^r affine input cells by splitting on one affine operand at each successive AND. All its wires are affine on each resulting cell. Pull back each output chart within each adapter cell: affine intersection or empty, at most K2^r pieces, disjoint on inputs; the residual label remains degree <=d-1. Add signed masses and apply triangle inequality. This proves the result. For general degree d=2 base is included. Fixed degree, not uniform positive slope for growing d.

For fixed d=3, lambda=log2(4/3)=0.4150374993. E.g. m=100, rho=1, epsilon=.1 gives r+log2 K>=41.1818 (round up for integer r and power-of-two K). For exact agreement the earlier ABI-ACAT-1 stronger floor r+log2 K>=m remains. For positive advantage no such stronger robust floor is claimed. A constructive partial escape: compute one pair product per t blocks, keep their exact reduced-degree monomials and ignore the rest, giving K=1 and accuracy (1+c_d^(m-t))/2. The original direct circuit uses m(d-1) ANDs and m-1 XORs; coefficient bits=1, fixed block stream soft-O(N) bit time, O(log N) work space excluding read-only input; work-CM soft-O(N), input-inclusive CM soft-O(N^2). For explicit full cover lists, output writes >=K, resident storage >=K only if simultaneously materialized. No lower bound on arbitrary Boolean decisions. Flat ANF on d*m input has O(m) terms; the obstruction is to reducing degree, not ordinary evaluation.

## Causal and proof audit
Pointwise error, even exponentially small, cannot preserve arbitrary QBF truth: OR over all assignments distinguishes all-zero payoff from one isolated true point. Universal quantification has the dual counterexample. No lifting from uniform accuracy to decision-only QBF without an exact decision certificate. G/CLOCK may track signed correlation as a diagnostic, never as a semantic certificate; pay all adapter gates, chart descriptions, selector/decoder, query lengths, bit costs, communication and failed attempts in original N. A fixed source algorithm can bypass all charts by factored evaluation. No independent resource minima.

MARKED CONTRADICTION ATTEMPT ONLY: assume P=NP and choose one ordinary uniform SAT solver A with arbitrary fixed exponent p. For canonical Cai-Watanabe L_h in Sigma2^P with circuits >n^h, let b(h) be infimum ordinary circuit upper exponent measured in original hard-language length n. If a common compiler from A yields b(2h)<=b(h)+C(p) for all fixed sufficiently large h with the SAME C(p), iteration contradicts b(2^j h)>=2^j h. Our chart theorem rules out one specific approximation-based universal admission, even without charging discovery, but P=NP does not imply such an adapter. If source N_h=n^a(h), compiler exponent in N_h is multiplied by a(h), not free. END MARKED ASSUMPTION.
First OPEN: derive actual SAT-source-dependent exact decision contraction with common exponent, or simultaneously low time and space for all unrestricted fixed-k QSAT inputs. k (PH depth) distinct from h (hardness); no FLMV or higher-QSAT forbidden-region entry. FLMV low-workspace and DvM fixed-k subpolynomial-workspace bounds are not applicable to the restricted family. Actual source-dependent ordinary AND structure is used; no arbitrary oracle analog asserted. The correlation proof itself is classical Boolean algebra, and hard chart family has small general circuits: neither natural-proofs usefulness against general circuits nor formal relativization/algebrization bypass established. No change to primary objective or AGENTS.md.

## Intake and references
Read AGENTS.md, coordination/CURRENT_HANDOFF.md, recent issue #328 peer certificates RSR-1, CRQ-1, QSR-1, LAA-1, PQB-SCM-1; this addresses robust approximation for a different explicit algebraic representation, not their canonical hard languages. Gemini folder metadata search returned empty; Claude hourly Dec 2 metadata showed status/no-new-theorem documents; content/branch and nested external coverage incomplete, no external claims imported. 
Related July 25 2026 Feukoua, Salagean, Stanica, The nonlinearity of restrictions of direct sums of monomials and of threshold functions, DOI 10.1007/s12095-026-00911-0, addresses ordinary affine nonlinearity under restrictions; no priority claim for higher-order formula above. Cai-Watanabe DOI 10.1137/S0097539703422716; Diehl-van Melkebeek DOI 10.1137/050642228; FLMV author overview https://pages.cs.wisc.edu/~dieter/Research/complexity.html ; Aaronson-Wigderson https://eccc.weizmann.ac.il/eccc-reports/2008/TR08-005/ .
Finite checks: 4,227,368 exhaustive lower-degree polynomials; 1000 seeded chart masses; 1000 derivative biases; zero discrepancies. Exact max signed numerators for (d,m)=(2,1),(2,2),(2,3),(3,1),(3,2),(4,1): 2,4,8,6,36,14. Checker below; finite testing not proof.

```js
function pc(x){let n=0;while(x){x&=x-1n;n++}return n}
function table(n,mask){let v=0n;for(let x=0;x<2**n;x++)if((x&mask)===mask)v|=1n<<BigInt(x);return v}
function setup(d,m){let n=d*m,B=2**n,F=0n;for(let i=0;i<m;i++)F^=table(n,((1<<d)-1)<<(i*d));let basis=[];for(let a=0;a<B;a++)if(pc(BigInt(a))<d)basis.push(table(n,a));return {d,m,n,B,F,basis}}
let counts={exhaustive:0,chart:0,derivative:0}, maxes=[];
for(const [d,m] of [[2,1],[2,2],[2,3],[3,1],[3,2],[4,1]]){
 let {B,F,basis}=setup(d,m),max=0,cur=F,limit=2**basis.length;
 const p32=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return Math.imul((x+(x>>>4))&0x0f0f0f0f,0x01010101)>>>24};
 const fast=x=>p32(Number(x&0xffffffffn))+p32(Number(x>>32n));
 for(let j=0;j<limit;j++){if(j){let bit=31-Math.clz32(j&-j);cur^=basis[bit]}let v=Math.abs(B-2*fast(cur));if(v>max)max=v;counts.exhaustive++}
 let target=(2**d-2)**m;if(max!==target)throw Error("max mismatch");maxes.push({d,m,limit,max,target})
}
let seed=127;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(const [d,m] of [[2,4],[3,2],[3,3],[4,2],[5,2]]){
 let {n,B,F,basis}=setup(d,m),bound=(2**d-2)**m;
 for(let j=0;j<200;j++){
 let Q=0n;for(const v of basis)if(rnd(17)<8)Q^=v;
 let rows=Array.from({length:rnd(n+1)},()=>[rnd(B),rnd(2)]),s=0;
 for(let x=0;x<B;x++)if(rows.every(([a,b])=>pc(BigInt(a&x))%2===b))s+=(((F^Q)>>BigInt(x))&1n)?-1:1;
 if(Math.abs(s)>bound)throw Error("chart mismatch");counts.chart++;
 let h=rnd(B),D=0n;for(let x=0;x<B;x++)if(((F>>BigInt(x))^(F>>BigInt(x^h)))&1n)D|=1n<<BigInt(x);
 let active=0;for(let i=0;i<m;i++)if((h>>(i*d))&((1<<d)-1))active++;
 let bias=B-2*pc(D); if(bias!==B*(1-2**(2-d))**active)throw Error("derivative mismatch");counts.derivative++;
 }
}
console.log({counts,maxes})
```

## Registry and certificate exchange
Verified RLB-AFQ-CUBIC refinement: https://github.com/j15marti/pnp/commit/b5186c5f1fbf64167ba99ff0adf7e4c2b527f0a3. Independent reconstruction requested at https://github.com/j15marti/pnp/issues/328#issuecomment-7359729574.
