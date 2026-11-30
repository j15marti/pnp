function run(){
let seed=20261129;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const assert=(x,m)=>{if(!x)throw Error(m)}, bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}, ids=x=>{let a=[],i=0;while(x){if(x&1n)a.push(i);x>>=1n;i++}return a};
let ledger={factorEvaluations:0,connectedSets:0,localSubsets:0,products:0,bruteWords:0,attempts:0};
function randomF(n){for(let z=0;z<50000;z++){ledger.attempts++;let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i;i--){let j=rand()%(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(','))).size===F.length)return F}throw Error('generation')}
function prep(F,n){let occ=Array.from({length:n},()=>[0,0]);for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,'distinct');for(const l of c)occ[Math.abs(l)-1][+(l<0)]++}assert(occ.every(a=>a[0]===2&&a[1]===2),'balanced');
let m=F.length,A=F.map(c=>c.reduce((s,l)=>s^bit(Math.abs(l)-1),0n)),b=F.reduce((s,c,j)=>s|((1^c.reduce((a,l)=>a^+(l<0),0))?bit(j):0n),0n),basis=Array(n).fill(null),free=[];
function insert(v,q){for(let i=0;i<n;i++)if(v&bit(i)){if(!basis[i]){basis[i]=[v,q];return true}[v,q]=[v^basis[i][0],q^basis[i][1]]}return false}
A.forEach((v,j)=>insert(v,bit(j)));for(let i=0;i<n;i++)if(insert(bit(i),bit(m+free.length)))free.push(i);
let B=[];for(let i=0;i<n;i++){let v=bit(i),q=0n;for(let j=0;j<n;j++)if(v&bit(j)){assert(basis[j],'basis');v^=basis[j][0];q^=basis[j][1]}assert(v===0n,'inverse');B.push(q)}
// Source-only local acquisition: grow variable-neighborhood rows and solve the unit equation.
let rows=A.concat(free.map(i=>bit(i))), localR=[], fallback=0;
for(let i=0;i<n;i++){let reach=bit(i), found=false;for(let radius=0;radius<=3;radius++){let bb=new Map(),R=0n;for(let j=0;j<rows.length;j++)if(rows[j]&reach){R|=rows[j];let v=rows[j],q=bit(j);while(v){let k=ids(v)[0];if(!bb.has(k)){bb.set(k,[v,q]);break}v^=bb.get(k)[0];q^=bb.get(k)[1]}}
let v=bit(i),q=0n;while(v){let k=ids(v)[0];if(!bb.has(k))break;v^=bb.get(k)[0];q^=bb.get(k)[1]}if(v===0n){B[i]=q;localR.push(radius);found=true;break}reach|=R}if(!found){fallback++;localR.push(null)}}
for(let i=0;i<n;i++){let v=0n;for(const j of ids(B[i]))v^=j<m?A[j]:bit(free[j-m]);assert(v===bit(i),'left inverse')}
return {F,n,m,A,b,B,free,mask:bit(m)-1n,localR,fallback}}
function energy(F,x){let e=0;for(const c of F){e+=+c.every(l=>Number(!!(x&bit(Math.abs(l)-1)))===+(l<0));ledger.factorEvaluations++}return e}
function syndrome(P,x){return P.A.reduce((s,a,j)=>s|(parity(a&x)?bit(j):0n),0n)^P.b}
const key=(e,p)=>e+','+p,decode=k=>k.split(',').map(Number);
function add(M,k,v){let z=(M.get(k)||0n)+v;if(z)M.set(k,z);else M.delete(k)}
function muladd(M,A,B,s=1n){for(const [a,v] of A)for(const [b,w] of B){let [e,p]=decode(a),[f,q]=decode(b);add(M,key(e+f,p+q),s*v*w);ledger.products++}}
function count(P,h,guard){let {F,n,m,A,b,B,free,mask}=P,adj=Array(m).fill(0n),scopes=[];
for(let j=0;j<m;j++){let s=0n;for(const i of ids(A[j]))s|=B[i]&mask;scopes.push(s,s|bit(j))}
for(const [i] of guard)scopes.push(B[i]&mask);
for(const s of scopes)for(const i of ids(s))adj[i]|=s^bit(i);
let sets=new Set([0n]),layer=new Set(Array.from({length:m},(_,i)=>bit(i)));for(let k=1;k<=h;k++){let next=new Set();for(const S of layer){sets.add(S);let a=0n;for(const i of ids(S))a|=adj[i];if(k<h)for(const j of ids(a&~S))next.add(S|bit(j))}layer=next}
let ans=new Map();for(let f=0;f<2**free.length;f++){
function evalY(y){let x=0n;const v=(y^b)|(BigInt(f)<<BigInt(m));for(let i=0;i<n;i++)if(parity(B[i]&v))x|=bit(i);let p=ids(syndrome(P,x)^y).length;for(const [i,a] of guard)p+=+(Number(!!(x&bit(i)))!==a);return [energy(F,x),p]}
let [e0,p0]=evalY(0n),cache=new Map([[0n,[0,0]]]);function val(y){if(!cache.has(y)){let [e,p]=evalY(y);cache.set(y,[e-e0,p-p0])}return cache.get(y)}
let L=Array.from({length:h+1},()=>new Map());
for(const S of sets){if(!S)continue;ledger.connectedSets++;const sz=ids(S).length;for(let U=S;;U=(U-1n)&S){let z=Array.from({length:h+1},()=>new Map());for(let V=U;;V=(V-1n)&U){let [e,p]=val(V);add(z[ids(V).length],key(e,p),1n);ledger.localSubsets++;if(!V)break}
let l=Array.from({length:h+1},()=>new Map());for(let j=1;j<=h;j++){for(const [a,w] of z[j])add(l[j],a,BigInt(j)*w);for(let i=1;i<j;i++)muladd(l[j],l[i],z[j-i],-1n)}
let sign=(sz-ids(U).length)%2?-1n:1n;for(let j=sz;j<=h;j++)for(const [a,w] of l[j])add(L[j],a,sign*w);if(!U)break}}
let Z=Array.from({length:h+1},()=>new Map());Z[0].set('0,0',1n);for(let j=1;j<=h;j++){for(let i=1;i<=j;i++)muladd(Z[j],L[i],Z[j-i]);for(const [a,w] of Z[j]){assert(w%BigInt(j)===0n,'integer');Z[j].set(a,w/BigInt(j))}}
for(let t=0;t<=h;t++)for(const [a,w] of Z[t]){const [e,p]=decode(a);assert(w>=0n,'nonnegative');if(p+p0===0)add(ans,key(t,e+e0),w)}
}
return {ans,d:free.length,degree:Math.max(...adj.map(a=>ids(a).length)),rowWidth:Math.max(...B.map(a=>ids(a&mask).length)),reuse:Math.max(...Array.from({length:m},(_,j)=>B.filter(a=>a&bit(j)).length)),sets:sets.size-1}}
function brute(P,h,g){let a=new Map();for(let j=0;j<2**P.n;j++){ledger.bruteWords++;let x=BigInt(j);if(g.some(([i,v])=>Number(!!(x&bit(i)))!==v))continue;let t=ids(syndrome(P,x)).length;if(t<=h)add(a,key(t,energy(P.F,x)),1n)}return a}
function equal(a,b){assert(a.size===b.size,'size '+a.size+' '+b.size);for(const [k,v] of a)assert(v===b.get(k),'coefficient '+k)}
let small=[],base=null;for(const n of [6,9,12])for(let i=0;i<4;i++){let P=prep(randomF(n),n);for(const g of [[],[[0,0]],[[0,1],[1,0]]]){let a=count(P,3,g);equal(a.ans,brute(P,3,g));small.push({n,d:a.d,degree:a.degree,sets:a.sets,guard:g,nonzero:a.ans.size})}if(n===6&&!P.free.length&&!base){let used=P.B.reduce((a,b)=>a|b,0n),j=ids(P.mask&~used)[0];if(j!==undefined)base={P,j}}}
assert(base,'no full rank seed');
let wide=[];for(const g of [2,4,8,16,32]){let {P,j}=base;let F=[];for(let k=0;k<g;k++)for(let q=0;q<P.m;q++){F.push(P.F[q].map((l,a)=>Math.sign(l)*(Math.abs(l)+6*(q===j&&a===0?(k+1)%g:k))))}let Q=prep(F,6*g),a=count(Q,2,[]);if(g===2)equal(a.ans,brute(Q,2,[]));wide.push({n:Q.n,m:Q.m,d:a.d,degree:a.degree,rowWidth:a.rowWidth,reuse:a.reuse,sets:a.sets,localR:Math.max(...Q.localR.filter(x=>x!==null)),fallback:Q.fallback,counts:[...a.ans].map(([k,v])=>[k,v.toString()])})}

// Independent parity-zero sign assignment on the same unsigned base.
let F0=base.P.F.map(c=>c.map(Math.abs)), occ=Array.from({length:7},()=>[]);F0.forEach((c,j)=>c.forEach((v,i)=>occ[v].push([j,i])));
let odd=null;
function signSearch(v){if(v===7){if(F0.every(c=>c.filter(l=>l<0).length%2===1)){odd=F0.map(c=>c.slice());return true}return false}
let a=occ[v];for(let p=0;p<4;p++)for(let q=p+1;q<4;q++){a.forEach(([j,i],k)=>F0[j][i]=(k===p||k===q)?-v:v);if(signSearch(v+1))return true}return false}
assert(signSearch(1),'odd base');
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
let U=[...S([1,2,2],4,5,6),...S([1,-2,-2],7,8,9),...S([-1,3,3],10,11,12),...S([-1,-3,-3],13,14,15)],PU=prep(U,15), hist=Array(21).fill(0), near=null;
for(let x=0;x<32768;x++){let e=energy(U,BigInt(x));hist[e]++;if(e===1&&near===null)near=BigInt(x)}assert(hist[0]===0&&hist[1]===3072,'U');
let fail=U.findIndex(c=>energy([c],near)===1),H=null;
outer:for(let a=0;a<3;a++){let l=U[fail][a];for(let j=0;j<U.length;j++)if(j!==fail&&U[j].includes(-l)){let C=U.map(c=>c.slice());C[fail][a]=-l;C[j][C[j].indexOf(-l)]=l;if(energy(C,near)===0){H=C;break outer}}}
assert(H,'neighbor');let PH=prep(H,15);for(const P of [PU,PH]){let a=count(P,3,[]);equal(a.ans,brute(P,3,[]))}
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

const dimacs=(F,n)=>'p cnf '+n+' '+F.length+'\n'+F.map(c=>c.join(' ')+' 0\n').join('');
let paired=[],oddWide=[];for(const g of [2,4,8,16,32]){let F=[];for(let k=0;k<g;k++)for(let q=0;q<8;q++)F.push(odd[q].map((l,a)=>Math.sign(l)*(Math.abs(l)+6*(q===base.j&&a===0?(k+1)%g:k))));assert(energy(F,0n)===0,'odd lift');let Q0=prep(F,6*g),a0=count(Q0,2,[]);assert(a0.ans.get('0,0')===1n,'unique zero syndrome');oddWide.push({n:Q0.n,N:8*dimacs(F,Q0.n).length,sha256:sha256(dimacs(F,Q0.n)),d:a0.d,degree:a0.degree,sets:a0.sets,counts:[...a0.ans].map(([k,v])=>[k,v.toString()])});for(const [label,V] of [['SAT',H],['UNSAT',U]]){let C=F.concat(V.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+6*g)))),Q=prep(C,6*g+15),a=count(Q,2,[]);let N=8*('p cnf '+Q.n+' '+C.length+'\n'+C.map(c=>c.join(' ')+' 0\n').join('')).length;
paired.push({g,label,n:Q.n,N,sha256:sha256(dimacs(C,Q.n)),d:a.d,degree:a.degree,rowWidth:a.rowWidth,reuse:a.reuse,fallback:Q.fallback,counts:[...a.ans].map(([k,v])=>[k,v.toString()])})}}
return {small,base:base.P.F,oddBase:odd,swappedRow:base.j,wide,oddWide,paired,Uhist:hist,ledger}}
if(typeof module!=='undefined')module.exports=run;

if(require.main===module)console.log(JSON.stringify(run(),null,2));
