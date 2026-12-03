function run(){
let seed=23456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const factor=(v,f)=>({v,t:Array.from({length:2**v.length},(_,i)=>BigInt(f(v.map((_,j)=>(i>>j)&1))))});
const val=(f,a)=>f.t[f.v.reduce((s,x,i)=>s+(a[x]<<i),0)];
const brute=(vars,fs)=>{let s=0n;for(let i=0;i<2**vars.length;i++){const a={};vars.forEach((v,j)=>a[v]=(i>>j)&1);s+=fs.reduce((p,f)=>p*val(f,a),1n)}return s};
const elim=(vars,fs)=>{fs=fs.slice();for(const x of vars){const group=fs.filter(f=>f.v.includes(x));fs=fs.filter(f=>!f.v.includes(x));const vs=[...new Set(group.flatMap(f=>f.v))].filter(v=>v!==x);fs.push(factor(vs,bs=>{const a=Object.fromEntries(vs.map((v,i)=>[v,bs[i]]));let s=0n;for(let b=0;b<2;b++){a[x]=b;s+=group.reduce((p,f)=>p*val(f,a),1n)}return s}))}return fs.reduce((p,f)=>p*f.t[0],1n)};
const ids=n=>Array.from({length:n},(_,i)=>i);
const fix=(x,b)=>factor([x],a=>a[0]===b?1:0);
const pair=(n,j,A,B,a,b)=>{const map=v=>v<j?v:n+v;const vars=[...ids(n),...ids(n).filter(v=>v>=j).map(map)];const fs=[...A,...B.map(f=>({v:f.v.map(map),t:f.t})),fix(j,a),fix(map(j),b)];return elim(vars,fs)};
const marginal=(n,j,F,p,b)=>{let s=0n;for(let tail=0;tail<2**(n-j-1);tail++){const x=ids(n).map(i=>i<j?(p>>i)&1:i===j?b:(tail>>(i-j-1))&1);s+=F.reduce((p,f)=>p*val(f,x),1n)}return s};
let cross=0,gram=0,reductions=0,counts=0;const check=(a,b)=>{if(a!==b)throw Error(`mismatch ${a} vs ${b}`)};
for(let iter=0;iter<180;iter++){const n=1+rand(5);const build=()=>ids(n).map(i=>{const vs=i===n-1?[i]:[i,i+1];return factor(vs,()=>rand(7)<4?1:0)});const A=build(),B=build();check(elim(ids(n),A),brute(ids(n),A));counts++;
for(let j=0;j<n;j++){let g=0n;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let s=0n;for(let p=0;p<2**j;p++)s+=marginal(n,j,A,p,a)*marginal(n,j,B,p,b);const d=pair(n,j,A,B,a,b);check(d,s);cross++;g+=(a===b?1n:-1n)*d}
let ref=0n;for(let p=0;p<2**j;p++)ref+=(marginal(n,j,A,p,0)-marginal(n,j,A,p,1))*(marginal(n,j,B,p,0)-marginal(n,j,B,p,1));check(g,ref);gram++}}
for(let iter=0;iter<180;iter++){const n=1+rand(4),q=1+rand(4);const clauses=ids(q).map(()=>ids(1+rand(3)).map(()=>[rand(n),rand(2)]));const src=clauses.map(c=>{const v=[...new Set(c.map(l=>l[0]))];return factor(v,a=>c.some(([x,b])=>a[v.indexOf(x)]===b)?1:0)});let next=0;const occ=ids(n).map(()=>[]);const A=clauses.map(c=>{const v=c.map(([x])=>{const y=next++;occ[x].push(y);return y});return factor(v,a=>c.some(([,b],i)=>a[i]===b)?1:0)});const B=[];for(const list of occ){if(!list.length)list.push(next++);for(let i=1;i<list.length;i++)B.push(factor([list[i-1],list[i]],a=>a[0]===a[1]?1:0))}check(elim(ids(next),[...A,...B]),brute(ids(n),src));reductions++}
return {counts,cross,gram,reductions,discrepancies:0};
}
console.log(run());
