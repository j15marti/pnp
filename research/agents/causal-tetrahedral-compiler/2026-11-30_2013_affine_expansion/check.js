// Run with node check.js
function audit(){
let seed=0x51c0ffee;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function xor(a,b){return {m:a.m^b.m,v:a.v^b.v,p:a.p^b.p}}
function reduce(rows,mask){const piv=new Map(),out=[];for(let x of rows){while(x.m&mask){let bit=(x.m&mask)&-(x.m&mask);if(piv.has(bit))x=xor(x,piv.get(bit));else{piv.set(bit,x);break}}if(!(x.m&mask))out.push(x)}return out}
function parity(n){let p=0;while(n){n&=n-1n;p^=1}return p}
function pop(n){let p=0;while(n){n&=n-1n;p++}return p}
let cases=0,truth=0,failed=0,maxCertificate=0,rowsChecked=0;
for(let rep=0;rep<1200;rep++){
 const d=1+rnd(3),g=Array.from({length:d},()=>1+rnd(2)),u=Array.from({length:d},()=>1+rnd(2)),G=g.reduce((a,b)=>a+b,0),U=u.reduce((a,b)=>a+b,0),leaves=1<<U;
 const rows=Array.from({length:leaves},()=>Array.from({length:1+rnd(3)},()=>({m:BigInt(rnd(1<<G)),v:rnd(2),p:0n})));
 let idx=0;for(const rs of rows)for(const r of rs)r.p=1n<<BigInt(idx++);
 function game(i,h,go,x){if(i===d)return rows[h].every(r=>parity(r.m&BigInt(x))===r.v);for(let a=0;a<(1<<g[i]);a++){let ok=true;for(let b=0;b<(1<<u[i]);b++)if(!game(i+1,(h<<u[i])+b,go+g[i],x+(a<<go))){ok=false;break}if(ok)return true}return false}
 function backward(i,h,go){if(i===d)return rows[h];let rs=[];for(let b=0;b<(1<<u[i]);b++)rs.push(...backward(i+1,(h<<u[i])+b,go+g[i]));return reduce(rs,((1n<<BigInt(g[i]))-1n)<<BigInt(go))}
 const ref=game(0,0,0,0),root=backward(0,0,0),bad=root.find(r=>r.v===1);
 if(ref===!!bad)throw Error("truth mismatch");
 if(bad){let coeff=new Map(),rhs=0,count=0;for(let h=0;h<leaves;h++)for(const r of rows[h])if(r.p&bad.p){count++;rhs^=r.v;let off=0,used=0;for(let i=0;i<d;i++){const pref=h>>(U-used);for(let j=0;j<g[i];j++)if(r.m&(1n<<BigInt(off+j))){const key=i+":"+pref+":"+j;coeff.set(key,(coeff.get(key)||0)^1)}off+=g[i];used+=u[i]}}
 if(rhs!==1||[...coeff.values()].some(Boolean)||count>g.reduce((a,b)=>a*(b+1),1))throw Error("certificate invalid");rowsChecked+=count;maxCertificate=Math.max(maxCertificate,count);failed++}else truth++;cases++;
}
const tree=[];
for(let d=1;d<=12;d++){const n=1<<d,edges=[];for(let i=0;i<d;i++)for(let p=0;p<(1<<i);p++)edges.push([p<<(d-i),(p<<(d-i))+(1<<(d-i-1))]);const adj=Array.from({length:n},()=>[]);for(const [a,b] of edges){adj[a].push(b);adj[b].push(a)}let vis=new Set([0]),q=[0];for(let j=0;j<q.length;j++)for(const b of adj[q[j]])if(!vis.has(b)){vis.add(b);q.push(b)}if(vis.size!==n||edges.length!==n-1)throw Error("not tree");tree.push({d,requiredHistories:n,columns:edges.length})}
return {seed:"0x51c0ffee",cases,true:truth,false:failed,certificateRowsChecked:rowsChecked,maxCertificate,tree,discrepancies:0};
}
console.log(JSON.stringify(audit(),null,2));
