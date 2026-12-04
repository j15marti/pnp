// Run: node this_file.js
function checker(){
let seed=0x20261203;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const ck=(d,a,b,c)=>[d,a,Math.min(b,c),Math.max(b,c)].join(",");
const sat=(C,v)=>C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
function exact(n,C){for(let h=1;h<=n;h++){let a=Array(n).fill(1);function go(i){if(i===n)return sat(C,a);for(let j=1;j<=h;j++){a[i]=j;if(go(i+1))return true}return false}if(go(0))return h}return null}
function dp(n,C){const full=(1<<n)-1,D=Array(full+1).fill(Infinity);D[0]=0;for(let S=0;S<full;S++)if(Number.isFinite(D[S]))for(let L=full^S;L;L=(L-1)&(full^S)){let T=S|L;if(C.every(([d,a,b,c])=>!(L>>a&1)||((d===1?S:full^T)&((1<<b)|(1<<c)))))D[T]=Math.min(D[T],D[S]+1)}return Number.isFinite(D[full])?D[full]:null}
function compress(n,C){let keys=new Set(C.map(c=>ck(...c))),g=[];for(let i=0;i<n;i++){let found=false;for(let b of g){let j=b[0],f=v=>v===i?j:v===j?i:v;if(C.every(([d,a,b,c])=>keys.has(ck(d,f(a),f(b),f(c))))){b.push(i);found=true;break}}if(!found)g.push([i])}let m=[],q=0;for(let b of g)if(b.length>=3){for(let v of b)m[v]=q;q++}else for(let v of b)m[v]=q++;return [q,C.map(([d,a,b,c])=>[d,m[a],m[b],m[c]])]}
function permutations(a){if(!a.length)return [[]];return a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[v,...p]))}
let stats={cases:0,unsat:0,merged:0,discrepancies:0};for(let t=0;t<180;t++){let n=3+rnd(3),g=2+rnd(n-1),P=permutations(Array.from({length:g},(_,i)=>i)),set=new Set();for(let k=0,K=1+rnd(4);k<K;k++){let a=rnd(n),b=rnd(n),c=rnd(n);while(b===a)b=rnd(n);while(c===a||c===b)c=rnd(n);let d=rnd(2)?1:-1;for(let p of P){let f=v=>v<g?p[v]:v;set.add(ck(d,f(a),f(b),f(c)))}}let C=[...set].map(x=>x.split(",").map(Number)),[q,Q]=compress(n,C),h=exact(n,C),h2=dp(q,Q);if(h!==h2||h!==dp(n,C))throw Error(JSON.stringify({n,C,h,h2}));stats.cases++;stats.unsat+=h===null;stats.merged+=q<n}
if(exact(3,[[1,0,1,2],[-1,0,1,2]])!==3)throw Error("size two");
for(let k=2;k<=8;k++){let C=[];for(let i=2;i<2*k;i++)C.push([1,i,2*(Math.floor(i/2)-1),2*(Math.floor(i/2)-1)+1]);let v=Array.from({length:2*k},(_,i)=>Math.floor(i/2)+1);if(!sat(C,v))throw Error("chain witness");if(k<=5&&dp(2*k,C)!==k)throw Error("height")}
return stats;
}
console.log(JSON.stringify(checker()));
