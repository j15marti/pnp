/* node check.js pinned-generator.js pinned-registry.json */
const fs=require('fs');
const run=new Function(fs.readFileSync(process.argv[2],'utf8').split('const fs = require')[0]+'\nreturn run;')();
const test=function test(run,manifest){
const A=(v,m)=>{if(!v)throw Error(m)};let seed=2354983;const rnd=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const stats={formulas:0,assignments:0,codeInjectivity:0,profiles:0,exact:0,oracleCalls:0,enumeratedCodes:0,maxCodeBits:0,rankXors:0,rankTouched:0,highRank:0,highMarker:0,common:[],seedControls:[]};
function free(F,n){let b=new Array(n+1);for(const c of F){let a=c.map(Math.abs).sort((a,b)=>a-b);while(a.length){let p=a.at(-1);if(!b[p]){b[p]=a;break}stats.rankXors++;stats.rankTouched+=a.length+b[p].length;let s=new Set(a);for(let x of b[p])if(!s.delete(x))s.add(x);a=[...s].sort((a,b)=>a-b)}}return Array.from({length:n},(_,i)=>i+1).filter(i=>!b[i])}
function occ(F,x){let e=0,S=[];for(let i=0;i<F.length;i++){let c=F[i].reduce((a,l)=>a+(l>0?x[l]:1-x[-l]),0);if(c===0)e++;if(!(c%2))S.push(i+1)}return {e,S}}
function valid(F,n){const P=Array(n+1).fill(0),M=P.slice();for(let c of F){A(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");for(let l of c)(l>0?P:M)[Math.abs(l)]++}for(let i=1;i<=n;i++)A(P[i]===2&&M[i]===2,"balance")}
const bits=(x,w)=>x.toString(2).padStart(w,"0");
function enumeration(rows,K,encode,accept){
 const pairs=rows.map(v=>[encode(v),v]);const codes=new Set(pairs.map(x=>x[0]));A(codes.size===rows.length,"injectivity");stats.codeInjectivity+=rows.length;
 const len=pairs[0]?.[0].length||0;stats.maxCodeBits=Math.max(stats.maxCodeBits,len);let count=0;
 function dfs(p){if(count>=K)return;stats.oracleCalls++;if(!pairs.some(a=>a[0].startsWith(p)))return;if(p.length===len){const v=pairs.find(a=>a[0]===p)[1];accept(v);count++;stats.enumeratedCodes++;return}dfs(p+"0");dfs(p+"1")}
 dfs("");return count
}
function check(F,n,isSeed=false){valid(F,n);const f=free(F,n),m=F.length,w=Math.ceil(Math.log2(m+2)),ew=Math.ceil(Math.log2(m+1));let rows=[];for(let q=0;q<2**n;q++){let x=[0,...Array.from({length:n},(_,i)=>(q>>i)&1)];let {e,S}=occ(F,x);rows.push({x,e,S})}stats.assignments+=rows.length;stats.formulas++;if(isSeed)stats.seedControls.push({n,m,d:f.length,sat:rows.filter(x=>!x.e).length,e1:rows.filter(x=>x.e===1).length});
 for(const G of [[],[[1,0]],[[1,1],[n,0]]])for(const K of [2,4,n,n*n]){let r=G.length,L=Math.ceil(Math.log2(K)),R=rows.filter(v=>G.every(([i,b])=>v.x[i]===b));let hist=Array(m+1).fill(0);for(let v of R)hist[v.e]++;
 function code(v,s,energy){A(v.S.length<=s,"sparse");return (energy?bits(v.e,ew):"")+Array.from({length:s},(_,j)=>bits(v.S[j]??m+1,w)).join("")+f.map(i=>v.x[i]).join("")}
 const min=(predicate)=>{let l=0,h=m+1;while(l<h){let a=(l+h)>>1;stats.oracleCalls++;if(R.some(v=>v.e<=a&&predicate(v)))h=a;else l=a+1}return l};
 let got=Array(m+1).fill(0),threshold=3*L+2*r;
 if(f.length>=3*r+4*L){stats.highRank++;let z=min(()=>true);for(let e=z;e<=m;e++)got[e]=K}
 else{let z=min(v=>v.S.length+2*v.e>=threshold);if(z<=m)stats.highMarker++;let H=R.filter(v=>v.e<z);let s=Math.min(m,threshold-1);enumeration(H,K,v=>code(v,s,true),v=>got[v.e]++);let total=0;for(let e=0;e<=m;e++){total+=got[e];got[e]=e>=z?K:Math.min(K,total)}}
 let total=0;for(let e=0;e<=m;e++){total+=hist[e];A(got[e]===Math.min(K,total),"cumulative");stats.profiles++}
 for(let e=0;e<=Math.min(2,m);e++){let H=R.filter(v=>v.e===e),T=3*L+4*e+2*r,a;
 if(f.length>=3*r+5*e+4*L){stats.oracleCalls++;a=H.length?K:0}
 else {stats.oracleCalls++;if(H.some(v=>v.S.length>=T))a=K;else a=enumeration(H,K,v=>code(v,Math.min(m,T-1),false),()=>{})}
 A(a===Math.min(K,hist[e]),"exact");stats.exact++}
 }}
 for(let n of [3,6,9,12]){let count=0,tries=0;while(count<5&&tries++<100000){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);shuffle(a);let F=[];for(let j=0;j<a.length;j+=3)F.push(a.slice(j,j+3));if(F.some(c=>new Set(c.map(Math.abs)).size!==3)||new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;check(F,n);count++}A(count===5,"random generation")}
 for(let yes of [false,true]){let F=[],n=3;for(const [u,v,w] of [[1,2,2],[yes?-1:1,-2,-2],[yes?1:-1,3,3],[-1,-3,-3]]){let a=++n,b=++n,c=++n;F.push([u,-a,b],[v,-b,c],[w,a,-c],[a,b,c],[-a,-b,-c])}check(F,n,true)}
 const parse=s=>s.trim().split("\n").slice(1).map(c=>c.trim().split(/\s+/).map(Number).slice(0,-1));
 const generated=run(o=>{let F=parse(o.target),n=o.near.length;valid(F,n);let d=free(F,n).length;let near=occ(F,[0,...o.near].map(Number));A(near.e===1||near.e===0,"near");if(o.witness)A(occ(F,[0,...o.witness].map(Number)).e===0,"sat witness");let L=Math.ceil(2*Math.log2(n));stats.common.push({id:o.id,n,d,threshold:9+4*L,nearE:near.e,nearT:near.S.length,rankSat:d>=9+4*L,rankE1:d>=14+4*L})});
 A(generated.rows.length===manifest.rows.length,"rows");for(let i=0;i<generated.rows.length;i++){let a=generated.rows[i],b=manifest.rows[i];for(let k of ["id","sha256","N","sourceSha256","sourceN","nearWitnessSha256","satWitnessSha256","n","m"])A(a[k]===b[k],"hash "+k);Object.assign(stats.common[i],{N:a.N,sha256:a.sha256,sourceSha256:a.sourceSha256})}return stats
};
console.log(JSON.stringify(test(run,JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
