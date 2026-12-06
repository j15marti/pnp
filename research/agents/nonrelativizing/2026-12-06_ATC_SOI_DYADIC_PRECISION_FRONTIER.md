# RLB-ATC-SOI-DPF: Dyadic precision frontier for mutually verified path models

Status: PROVED finite-grid bounds and exact-coverage characterization; CONDITIONAL polynomial acquisition under P=NP; separation OPEN. Parents PMF, MPR, IRP. Peer logs LBD, IHC, RSA and project chats HCI/JPC/ISC reviewed. This is an application of probability rounding and arithmetic interval coding to the project; independent novelty review pending.

## DPF-1. Uniform upper bound with logarithmic local precision
Fix an explicit total deterministic generator G(z)=(F(z),Y(z)), m-bit seed z, u-bit F(z), N=2^m, D=u+m. The path tree first exposes F(z) and then z, so its N valid leaves are distinct. All other leaves may receive zero or positive probability. A,B are normalized local transition models (including infeasible prefixes). Fix M=2^b, b>=1. Every transition has the form j/M or (M-j)/M, 0<=j<=M (b+1 bits for j). Define coverage lambda by Q(F(z),z)>=lambda/N for every z and d=-log2 lambda.

For an ideal local transition p, choose j=ceil((M-1)p). Then j/M >= (1-1/M)p and (M-j)/M >= (1-1/M)(1-p). For an empty child one may choose a deterministic transition. Thus exact prefix counts yield a model with lambda >= (1-1/M)^D, and d <= D log2(M/(M-1)). This is a nonuniform existence statement on arbitrary finite trees, not a general fast exact-counting algorithm.

Under P=NP, obtain relative count estimates within 1±epsilon, epsilon=1/(10(D+1)^2), for both children, with exact detection of zero. Membership in the prefix seed set is deterministic polynomial in the actual explicit source/clock. One explicit fixed-level route (PFC/PMF) is: for a set S of m-bit seeds, test a cover of all k-bit values by k+1 affine maps on S^r, using exists maps forall output exists seed tuple; if |S|^r>=2^k then a cover exists by pairwise independence and a union bound, and a cover implies |S|^r>=2^k/(k+1). Maximize k over 0..rm, taking k=0 only for nonempty sets. Hence N_S^r/2 < 2^k <= (rm+1) N_S^r. Choose r polynomial in m,D sufficiently large (e.g. C(m+D+2)^4 with large absolute C); a rational approximation to 2^(k/r) using polynomial-bit integer comparisons gives relative error <=epsilon. Explicit tensor length rm, affine matrix lengths, unary clock, arithmetic and all decisions charged. This is one fixed Sigma3 language; its actual polynomial exponent under collapse is q3(p), not an exponent shared across PH. Exact counting not assumed.

Normalize the two estimates, then round by the same formula. The resulting model has
    lambda >= [(1-1/M)(1-epsilon)/(1+epsilon)]^D,
    d <= D log2(M/(M-1))+O(1).
In particular b=ceil(log2(max(2,D))) suffices for O(1) extra bits before framing. At most logarithmic slack d=O(log t) can be achieved with M=Omega(D/log t), when D polynomial in t; choose b>=1. This is an upper bound, not a statement that every generator needs such precision.

For a fixed uniform family with public O(log t)-bit parameters, explicit input/output lengths and construction/evaluation polynomial in t, these transition procedures decode arithmetic intervals in polynomial time. An interval of length P contains a dyadic subinterval of length >=P/4; hence separate descriptions of F(z) and z given F(z) cost at most -log2 Q(F(z),z)+O(log t). Recover z then evaluate Y(z). All arithmetic interval endpoints have O(bD) bits, two decoders recompute independently, and their time has one fixed polynomial exponent for this family and actual SAT solver. For an arbitrary nonuniform source, charge its description in both decoders or provide it as common conditioning. For the uniform clocked U generator, fix the program length m and target output lengths, simulate all m-bit seeds up to explicit unary t, map failed parses to a default pair, and use the actual shortest pair-program as one seed. m,u,v=O(poly(t)) in this application, all lengths/clock framed. This reconstructs SoI under collapse; it is not a new implication or an unconditional separation.

## DPF-2. Nearly matching worst-case grid lower bound
Let 1<=u<N. Define an ordinary simple Boolean generator F by assigning u designated distinct seeds to distinct unit vectors e_1,...,e_u in {0,1}^u, and all other seeds to 0^u. For any positive coverage lambda each rare output has positive model probability. On the dominant marginal path 0^u, at each prefix 0^(j-1), the sibling leading to e_j must receive positive probability. Thus its weight is >=1/M, and Q_A(0^u)<=(1-1/M)^u. On the other hand, summing the joint coverage constraints over its N-u valid seeds gives Q_A(0^u)>=lambda(1-u/N), since B is normalized. Therefore
    d >= u log2(M/(M-1)) + log2(1-u/N).
Take N>=u^2, u growing, m=O(log u), D=u+m. Together with DPF-1, the worst-case grid loss is asymptotically u/(M ln 2) when M grows, up to the stated additive losses. Constant b forces Omega(u) excess for these models; achieving d<=C log t when u=t^theta (fixed theta>0) requires b>=log2 u-log2 log t-O(1). The upper bound matches this threshold up to O(1) when t is a polynomial scale for the explicit generator.

Adaptive precision: if the j-th transition on the dominant path has denominator 2^b_j, the same proof yields
    sum_j 2^(-b_j) <= d ln 2 - ln(1-u/N)
by -ln(1-x)>=x. Convexity gives average b >= log2[u/(d ln 2-ln(1-u/N))]. Only a mandatory interface that physically emits every complete numerator can charge this sum as bit I/O. Identical numerators can be cached, streamed or represented by a short rule. No independent conditional entropy, compulsory CM or generic circuit-size lower bound follows.

Red team: This family has only u+1 different marginal strings. The marginal X has O(log u) description bits with polynomial printing time, and z can be stored literally, so the true two-part printing bound is m+O(log t), even if a coarse-grid model incurs linear loss. Recoding unit vectors by a binary index removes the long comb; seed-first ordering gives exactly uniform valid graph leaves with fair/deterministic transitions, though it does not provide the required marginal-first factorization. Hidden sampling steps, adaptive denominator/symbolic complement representations and general arithmetic coding are outside the rigid fixed-grid interface. Hence this lower bound does not transfer to K.

## DPF-3. Exact dyadic coverage has a structural obstruction, independent of P vs NP
For ANY finite valid-leaf tree with N=2^m and exact coverage lambda=1, the graph distribution is forced to be uniform. For each occupied node v with n_v leaves, the product of conditional probabilities on any valid continuation from v to a leaf equals 1/n_v. If every transition is dyadic, the product is dyadic; hence every n_v must be a power of two. Conversely, if all occupied subtree counts are powers of two, every split with both children present has equal counts (sum of two powers of two is a power of two iff equal); all exact transitions are 0,1,1/2. Thus exact coverage by ANY finite dyadic precision iff every leaf encounters exactly m genuine binary branching nodes, equivalently every occupied subtree count is a power of two. One bit of denominator precision then suffices. No intermediate width can rescue an unbalanced tree at lambda=1.

Explicit F on two-bit seeds, F(00)=F(01)=F(10)=0, F(11)=1: at marginal prefix 0 the conditional first seed bit has probability 1/3 for the value 1. Exact dyadic coverage impossible even with unlimited computation or P=NP. For approximate coverage, use Q=lambda P+(1-lambda)R (MPR). At any occupied node of P mass p and conditional child probability r, |q-r| <= (1-lambda)/(lambda p), because conditional Q is a mixture with residual conditional weight <=(1-lambda)/(lambda p). Here p=3/4,r=1/3; any j/M differs from 1/3 by >=1/(3M). Hence (1-lambda)/lambda>=1/(4M), or lambda<=4M/(4M+1). This is an additional near-exact obstruction on a constant-size generator. In contrast to MPR general rational probabilities, requiring dyadic transitions at zero slack introduces a pure representational impossibility.

Under P=NP the exact-balance property of an explicit source is decidable in P: for each seed compute its path branching count using NP prefix-existence tests for both children, and test universally that it equals m. Fixed level (one universal seed over polynomial-time NP-oracle checks after collapse), no #P acquisition required. This does not yield general exact rational counting.

## DPF-4. Exact optimization and fixed-PH admission
For an explicit valid tree, define capacity c(v) as maximum, over all grid models below v, of the minimum conditional probability of any valid leaf below v. Leaf c=1, sole nonempty child inherits its capacity. With two children,
    c(v)=max_{j=0,...,M} min[(j/M)c(v0),(1-j/M)c(v1)].
Induction proves exact optimality: the two subtree models can be optimized independently after a split. Thus optimal coverage lambda*=N*c(root). This DP is exponential in explicit tree depth in the worst case and may take M trials per node; it is not a succinct synthesis algorithm.

For explicit bounded circuits A,B, cap W (unary encoding length), b (explicit output width), and fixed integer threshold L, verification that all valid path products of transition numerators are >=L is coNP. Each product has at most bD+1 bits; a bad seed or malformed transition/prefix is an NP witness. Normalization is enforced by complement M-j. Existence with prefix-constrained description is one fixed Sigma2 language; eligible pair minimality Pi2. Under P=NP, maximum L within the cap is recoverable by O(bD+1) binary-search calls (monotone predicate); canonical minimum pair via size and O(W) prefix calls. If cap lacks a positive-coverage pair, report noncoverage. DPF-1 proves coverage at some polynomial cap for logarithmic slack, not arbitrary caps. In near-exact regime MPR's exact-counting barrier still applies if universal coverage is assumed; DPF-3 additionally rules out exact dyadic coverage regardless of cap. Neither extra precision nor minimizing L's deficit forces a valid contradiction.

## Resource and barrier audit
Fix arbitrary actual SAT exponent p. Distinguish q3(p) for tensor count admission, q2(p) for bounded pair existence, and NP support reduction exponent. Count query input M3 includes actual source and unary verification clock, tuple/matrix sizes; D path steps each use polynomially many queries and integer operations. Synthesis input M2 includes W, b, D, threshold and source; inclusive extraction time O((W+bD+1)(M2+M2^q2)) plus construction/evaluation. Direct approximate decoder avoids synthesizing a pair but pays every count query. Encoded gate arity, output widths, addresses, input/output, arithmetic scratch, retained parent state, recomputation charged. Conservative simultaneous space <=O(T+input+parent), CM<=T*S for the SAME execution, circuitization polynomial with explicit word-to-bit cost. No double counting or positive entropy conditioned on complete seed. Dyadic lower bound applies to an actual emitted stream only if such interface mandatory; repeated evaluations can reuse a constant rule. PMF avoidance still requires max(eta,alpha+rho)<1; O(log t) per-transition output does not imply subclock acquisition, especially unary clock input >=t. Odd-polarity A(y)=y,B(x)=1-x remains a no-fixed-point counterexample; joint feasibility not implied by local minimization.

KK TR25-089 rev1 March 13 2026 p1/11 visually verified: deterministic plain printing, separate conditional tape, time-optimal U. P=NP => exists c,C,t0 forall t>=t0,x,y: K^(t^c)(x)+K^(t^c)(y|x)-K^t(x,y)<=C log t. Negation forall c,C,t0 exists arbitrarily large t and pairs with strict excess; c>=1 suffices. Not equal-clock, not pK, not merely one c. Multi-string results have separate hypotheses; Hirahara CCC22 gives weaker average-case sufficient assumption. FLMV Cor5.8 verified: NTIME[n] not subset DTISP[n^a,o(n^(( (a+2)/a^2-a)/2))]; (a,s)=(6/5,1/2) margin 1/90, with model and SAT reduction slack. No matched crossing. Kannan forall k exists L_k in Sigma2 cap Pi2 outside SIZE(O(n^k)), not one language outside every polynomial or common exponent. No ETH/SETH. All grid/tree identities are oracle-independent; conditional acquisition relativizes with consistent oracle access and charged arities. No algebrization bypass; AW Thm5.1 equality-compatible oracle still possible. Not a separation.

## Executed controls
Two independent finite JS scripts: 13,884 rounded-tree bounds, 13,884 optimal-capacity controls, 330 comb bounds, 12 brute-force optima, 13,884 balanced-tree controls, 10 non-dyadic near-exact cases; zero failures. These check finite combinatorics, not complexity or shortest universal programs. Scripts below (two blocks executed separately).

```js
const c={rounding:0,optimal:0,comb:0,brute:0};
function check(x){if(!x)throw Error("failed")}
function pow(a,b){return BigInt(a)**BigInt(b)}
function tree(leaves,D,M,depth=0){
 if(!leaves.length)return null;
 if(depth===D)return {cap:1n,round:1n};
 const a=tree(leaves.filter(s=>s[depth]==="0"),D,M,depth+1),b=tree(leaves.filter(s=>s[depth]==="1"),D,M,depth+1);
 const n0=leaves.filter(s=>s[depth]==="0").length, n=leaves.length, k= n0===0?0:n0===n?M:Math.ceil((M-1)*n0/n);
 if(a&&b){
 let best=0n;for(let j=0;j<=M;j++){let x=BigInt(j)*a.cap,y=BigInt(M-j)*b.cap,v=x<y?x:y;if(v>best)best=v;}
 const x=BigInt(k)*a.round,y=BigInt(M-k)*b.round;
 return {cap:best,round:x<y?x:y};
 }
 const ch=a||b;return {cap:BigInt(M)*ch.cap,round:BigInt(M)*ch.round};
}
function leaves(f,m,u){return f.map((x,z)=>x.toString(2).padStart(u,"0")+z.toString(2).padStart(m,"0"))}
for(const [m,u] of [[1,1],[2,1],[2,2],[2,3],[3,1]]){
 const N=2**m,K=2**u;
 for(let i=0;i<K**N;i++){let a=i,f=[];for(let j=0;j<N;j++){f.push(a%K);a=Math.floor(a/K)}
 for(const M of [2,4,8]){const D=m+u,r=tree(leaves(f,m,u),D,M);check(BigInt(N)*r.round>=pow(M-1,D));c.rounding++;check(r.cap>=r.round&&BigInt(N)*r.cap<=pow(M,D));c.optimal++}
 }
}
for(let m=2;m<=7;m++){let N=2**m;for(let u=1;u<=Math.min(N-1,14);u++){const f=Array.from({length:N},(_,z)=>z<u?2**z:0);
for(const M of [2,4,8,16,32]){const r=tree(leaves(f,m,u),m+u,M);check(BigInt(N-u)*r.cap<=pow(M-1,u)*pow(M,m));c.comb++}}}
for(let i=0;i<4;i++){const f=[i&1,(i>>1)&1],L=leaves(f,1,1);for(const M of [2,4,8]){let best=0n;for(let a=0;a<=M;a++)for(let b=0;b<=M;b++)for(let d=0;d<=M;d++){let v=BigInt(M*M);for(const s of L){let k=s[0]==="0"?a:M-a,l=s[0]==="0"?b:d;let p=BigInt(k*(s[1]==="0"?l:M-l));if(p<v)v=p;}if(v>best)best=v;}check(best===tree(L,2,M).cap);c.brute++}}
console.log(c)
```
```js
let c={balanced:0,nonDyadic:0};function cap(L,D,M,i=0){if(!L.length)return null;if(i===D)return 1n;let a=cap(L.filter(s=>s[i]==="0"),D,M,i+1),b=cap(L.filter(s=>s[i]==="1"),D,M,i+1);if(a===null||b===null)return BigInt(M)*(a??b);let v=0n;for(let j=0;j<=M;j++){let x=BigInt(j)*a,y=BigInt(M-j)*b,z=x<y?x:y;if(z>v)v=z;}return v;}function assert(x){if(!x)throw Error("failed")}
for(const [m,u] of [[1,1],[2,1],[2,2],[2,3],[3,1]]){let N=2**m,K=2**u,D=m+u;for(let i=0;i<K**N;i++){let a=i,L=[];for(let j=0;j<N;j++){L.push((a%K).toString(2).padStart(u,"0")+j.toString(2).padStart(m,"0"));a=Math.floor(a/K)}let balanced=L.every(s=>{let k=0;for(let i=0;i<D;i++){let p=s.slice(0,i);if(L.some(x=>x.startsWith(p+"0"))&&L.some(x=>x.startsWith(p+"1")))k++}return k===m});for(let M of [2,4,8]){assert((BigInt(N)*cap(L,D,M)===BigInt(M)**BigInt(D))===balanced);c.balanced++}}}
for(let B=1;B<=10;B++){let M=2**B,L=["000","001","010","111"],v=cap(L,3,M);assert(4n*v*BigInt(4*M+1)<=BigInt(4*M)*BigInt(M)**3n);c.nonDyadic++}
console.log(c)
```

## Sources / access
https://eccc.weizmann.ac.il/report/2025/089/revision/1/download/
https://cse.sc.edu/~fenner/CCC/archives/1992-abstracts.pdf#page=32 (primary abstract; journal full text not checked this run)
https://doi.org/10.4230/LIPIcs.CCC.2022.26
https://doi.org/10.1145/800061.808740
https://doi.org/10.1145/214762.214771
https://doi.org/10.1145/3371104 (Saad et al., approximate sampling; different global precision/sampling objective, not attributed our local minimax theorem)
https://lance.fortnow.com/papers/files/tst.pdf
https://hdl.handle.net/1721.1/149016
https://www.scottaaronson.com/papers/alg.pdf
Public GitHub: https://github.com/nayuki/Reference-arithmetic-coding (integer frequency interface, model acquisition not provided), https://github.com/berkeley-abc/abc. Both project repos accessible; resource/synthesis peer logs and project conversations inspected; dot search unavailable. No schedule/routing changes.

Next: do not pursue precision-only contradiction. Need a representation-independent, source-aware computational lower bound at actual logarithmic error scale, e.g. unconditional mandatory recovery for the hash-cell HCI construction rather than a coarse local model restriction. P vs NP OPEN.
