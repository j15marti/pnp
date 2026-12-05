// M49-SCF finite controls. Run: node <this file>. Exact integer arithmetic for tested dimensions.
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const walsh=f=>f.map((_,y)=>f.reduce((s,v,u)=>s+v*(parity(u&y)?-1:1),0));
let counts={tables:0,parseval:0,rank:0,signed:0,portfolio:0,bent:0,subspace:0};
function check(f){const M=f.length,E=f.reduce((s,v)=>s+v*v,0),w=walsh(f),order=w.map((v,i)=>i).sort((a,b)=>w[b]**2-w[a]**2||a-b);
if(w.reduce((s,v)=>s+v*v,0)!==M*E)throw Error("Parseval");counts.parseval++;
for(let r=0;r<M;r++){const y=order[r];if((r+1)*w[y]**2>M*E)throw Error("rank");counts.rank++;let g=0,b=0;for(let u=0;u<M;u++)if(f[u]){if(f[u]===(parity(u&y)?-1:1))g++;else b++;}if(w[y]!==g-b||E!==g+b)throw Error("sign");counts.signed++}
counts.tables++;return {w,E}}
for(let n=0;n<=3;n++){let M=2**n;for(let k=0;k<3**M;k++){let f=[],z=k;for(let i=0;i<M;i++){f.push(z%3-1);z=Math.floor(z/3)}check(f)}}
let seed=123456789;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let n=4;n<=7;n++)for(let t=0;t<50;t++){let M=2**n, fs=Array.from({length:3},()=>Array.from({length:M},()=>rand()%3-1));let p=fs.map(check);let scores=Array.from({length:M},(_,y)=>Math.max(...p.map(({w,E})=>E?w[y]**2/E:0))).sort((a,b)=>b-a);for(let i=0;i<M;i++){if((i+1)*scores[i]>3*M+1e-8)throw Error("portfolio");counts.portfolio++}}
for(let n=2;n<=10;n+=2){let M=2**n;let f=Array.from({length:M},(_,u)=>{let b=0;for(let j=0;j<n;j+=2)b^=((u>>j)&1)*((u>>(j+1))&1);return b?-1:1});for(let w of walsh(f)){if(w*w!==M)throw Error("bent");counts.bent++}}
for(let n=1;n<=7;n++)for(let d=0;d<=n;d++){let M=2**n,K=2**d,y=M-1;let f=Array.from({length:M},(_,u)=>u<K?(parity(u&y)?-1:1):0);let w=walsh(f);if(w.filter(v=>Math.abs(v)===K).length!==M/K||w.some(v=>v!==0&&Math.abs(v)!==K))throw Error("subspace");counts.subspace++}
console.log(counts);
