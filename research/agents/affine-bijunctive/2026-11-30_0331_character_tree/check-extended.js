const run = function run(){
const A=(c,m)=>{if(!c)throw Error(m)},bit=i=>1n<<BigInt(i),hi=x=>x.toString(2).length-1;
function ins(B,x,p=0n){while(x){let h=hi(x);if(!B.has(h)){B.set(h,[x,p]);return [x,p]}let [v,q]=B.get(h);x^=v;p^=q}return [0n,p]}
function basis(v){let B=new Map;for(let x of v)ins(B,x);return B}
const vec=B=>[...B.values()].map(x=>x[0]),reduce=(x,B)=>{for(let h of [...B.keys()].sort((a,b)=>b-a))if(x&bit(h))x^=B.get(h)[0];return x};
function inter(L,R){let B=basis(vec(R)),J=[];for(let x of vec(L)){let [v,p]=ins(B,x,x);if(!v)J.push(p)}return basis(J)}
function words(B){let v=[0n];for(let x of vec(B))v.push(...v.map(y=>y^x));return v}
function combine(L,R){let B=basis(vec(R));for(let x of vec(L))ins(B,x,x);return B}
function split(x,B){let a=0n;while(x){let h=hi(x);A(B.has(h),"split");let [v,p]=B.get(h);x^=v;a^=p}return a}
function add(a,b,s=1n){let c=Array(Math.max(a.length,b.length)).fill(0n);for(let i=0;i<c.length;i++)c[i]=(a[i]||0n)+s*(b[i]||0n);while(c.length>1&&!c.at(-1))c.pop();return c}
function mul(a,b){let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)if(a[i])for(let j=0;j<b.length;j++)c[i+j]+=a[i]*b[j];return c}
function wht(p){for(let s=1;s<p.length;s*=2)for(let i=0;i<p.length;i+=2*s)for(let j=i;j<i+s;j++){let a=p[j],b=p[j+s];p[j]=add(a,b);p[j+s]=add(a,b,-1n)}return p}
function tree(T){if(T.length===1)return {term:T[0],B:basis([T[0][0]])};let k=T.length>>1,L=tree(T.slice(0,k)),R=tree(T.slice(k));return {L,R,B:basis([...vec(L.B),...vec(R.B)])}}
function solve(T,n,m,c0,guardCount=0){
let root=tree(T),stats={width:0,joinExp:0,naiveExp:0,joins:0,walshGroups:0,walshPoints:0,naivePairs:0,maxTriple:0};
function rec(o,O){let W=inter(o.B,O),w=W.size;stats.width=Math.max(stats.width,w);A(w<=14,"width cap");
if(o.term){let [v,c,isGuard]=o.term;let u=isGuard?0:Math.abs(c),P=[1n],Q=[BigInt(c>0?-1:1)];if(isGuard)Q=[BigInt(c)];else{P=Array(u+1).fill(0n);Q=P.slice();P[0]=P[u]=1n;Q[0]=BigInt(c>0?-1:1);Q[u]=-Q[0]}return {W,D:new Map([[0n,P],...(w?[[v,Q]]:[])])}}
let L=rec(o.L,basis([...vec(O),...vec(o.R.B)])),R=rec(o.R,basis([...vec(O),...vec(o.L.B)])),J=inter(o.L.B,o.R.B),K=inter(J,W),j=J.size,k=K.size,ex=w+j-k;
A(2*ex<=L.W.size+R.W.size+w,"join inequality");stats.joinExp=Math.max(stats.joinExp,ex);stats.naiveExp=Math.max(stats.naiveExp,w+j);stats.maxTriple=Math.max(stats.maxTriple,k);stats.joins++;
let B=combine(o.L.B,o.R.B),g=new Map(),D=new Map(),jj=words(J),index=new Map(jj.map((x,i)=>[x,i]));
for(let c of words(W)){let a=split(c,B),b=a^c,a0=reduce(a,J),b0=reduce(b,J),key=a0.toString()+","+b0.toString();A(L.D.has(a0)&&R.D.has(b0),"coset");if(!g.has(key))g.set(key,{a0,b0,cs:[]});g.get(key).cs.push(c)}
A(g.size===2**(w-k),"cosets");
for(let {a0,b0,cs} of g.values()){let p=wht(jj.map(x=>L.D.get(a0^x)||[0n])),q=wht(jj.map(x=>R.D.get(b0^x)||[0n])),z=wht(p.map((x,i)=>mul(x,q[i])));stats.walshGroups++;stats.walshPoints+=z.length;stats.naivePairs+=cs.length*z.length;
for(let c of cs){let a=z[index.get(c^a0^b0)].map(x=>{A(x%BigInt(z.length)===0n,"Walsh exact");return x/BigInt(z.length)});D.set(c,a)}}
return {W,D}}
let p=rec(root,new Map).D.get(0n),S=T.filter(x=>!x[2]).reduce((s,x)=>s+Math.abs(x[1]),0),h=Array(m+1).fill(0n),e2=n-T.length;
for(let i=0;i<p.length;i++)if(p[i]){let E=c0-S+2*i;A(E%8===0&&E>=0&&E/8<=m,"energy");let v=p[i];if(e2<0){let d=bit(-e2);A(v%d===0n,"normalize");v/=d}else v*=bit(e2);A(v>=0n,"nonnegative");h[E/8]+=v}
A(h.reduce((a,b)=>a+b,0n)===bit(n-guardCount),"mass");return {h,stats,rank:root.B.size,terms:T.length}}
function terms(F,pins={}){let M=new Map();for(let c of F)for(let s=0;s<8;s++){let v=0n,w=1;for(let j=0;j<3;j++)if(s>>j&1){v^=bit(Math.abs(c[j])-1);w*=-Math.sign(c[j])}M.set(v,(M.get(v)||0)+w)}let c=M.get(0n);M.delete(0n);let T=[...M].filter(x=>x[1]);for(let [i,b] of Object.entries(pins))T.push([bit(+i),b?1:-1,true]);return {T,c}}
function check(F,n){let p=Array(n).fill(0),q=p.slice();for(let c of F){A(new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}A(p.every((x,i)=>x===2&&q[i]===2),"balance")}
function brute(F,n,pins){let H=Array(F.length+1).fill(0n);for(let x=0;x<2**n;x++){if(!Object.entries(pins).every(([i,b])=>(x>>i&1)===b))continue;let e=F.reduce((s,c)=>s+ +!c.some(l=>(x>>(Math.abs(l)-1)&1)===+(l>0)),0);H[e]++}return H}
function ring(g){let F=[];for(let i=0;i<g;i++){let a=3*i+1,b=a+1,c=a+2,d=3*((i+1)%g)+3;for(let v of [[a,b,c],[a,b,d]])F.push(v,v.map(x=>-x))}return F}
function pow(p,g){let q=[1n];for(let i=0;i<g;i++)q=mul(q,p);return q}
function equal(a,b){return a.every((v,i)=>v===(b[i]||0n))&&b.every((v,i)=>v===(a[i]||0n))}
function packet(p,q,r,a,b,c,j){return j===0?[[p,-a,b],[q,-b,c],[r,a,-c],[a,b,c],[-a,-b,-c]]:j===1?[[p,-a,b],[q,-b,-c],[r,a,c],[a,b,-c],[-a,-b,c]]:[[p,a,-b],[q,-b,-c],[r,a,c],[-a,b,c],[-a,b,-c]]}
function twin(yes){let F=[],n=3;[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach(([p,q,r],j)=>{F.push(...packet(p,q,r,n+1,n+2,n+3,j<3?0:yes?2:1));n+=3});return F}
let rows=[],checks=0,wordsChecked=0;for(let [F,n,id] of [[ring(2),6,"ring2"],[ring(3),9,"ring3"],[ring(4),12,"ring4"],[twin(false),15,"NO"],[twin(true),15,"YES"]]){check(F,n);for(let pins of [{},{0:0},{0:1,2:0}]){let {T,c}=terms(F,pins),v=solve(T,n,F.length,c,Object.keys(pins).length),h=brute(F,n,pins);A(equal(v.h,h),"brute "+id);checks++;wordsChecked+=2**n;if(!Object.keys(pins).length)rows.push({id,n,rank:v.rank,terms:v.terms,sat:String(v.h[0]),...v.stats})}}
let growth=[];for(let g of [4,8,16,32,64]){let F=ring(g),n=3*g;check(F,n);let {T,c}=terms(F),v=solve(T,n,F.length,c);A(equal(v.h,add(pow([5n,2n,1n],g),pow([1n,-2n,1n],g))),"ring transfer");growth.push({g,n,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,sat:String(v.h[0]),rank:v.rank,terms:v.terms,...v.stats})}

let seed=20261130;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let random=[],rejected=0,randomChecks=0;
for(let i=0;i<24;i++){let n=[6,9,12][i%3],F;
 for(;;){let v=shuffle(Array.from({length:4*n},(_,j)=>(j%n+1)*(j<2*n?1:-1)));F=[];for(let j=0;j<v.length;j+=3)F.push(v.slice(j,j+3));
 if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)break;rejected++}
 check(F,n);for(let pins of [{},{0:1},{0:0,1:1}]){let {T,c}=terms(F,pins);shuffle(T);let v=solve(T,n,F.length,c,Object.keys(pins).length);A(equal(v.h,brute(F,n,pins)),"random histogram");randomChecks++;if(!Object.keys(pins).length)random.push({n,sat:String(v.h[0]),width:v.stats.width,joinExp:v.stats.joinExp,naiveExp:v.stats.naiveExp,points:v.stats.walshPoints,pairs:v.stats.naivePairs})}}
let paired=[];for(let g of [4,8,16,32,64])for(let yes of [false,true]){let n=3*g+15,F=[...ring(g),...twin(yes).map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+3*g)))];check(F,n);let {T,c}=terms(F),v=solve(T,n,F.length,c);let seedHist=brute(twin(yes),15,{}),expected=mul(add(pow([5n,2n,1n],g),pow([1n,-2n,1n],g)),seedHist);A(equal(v.h,expected),"paired growth");paired.push({g,yes,n,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,sat:String(v.h[0]),...v.stats})}
return {checks,wordsChecked,rows,growth,random,randomChecks,rejected,paired};
};
console.log(JSON.stringify(run(),null,2));
