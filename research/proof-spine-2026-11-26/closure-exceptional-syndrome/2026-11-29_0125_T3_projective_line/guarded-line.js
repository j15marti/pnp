/* Exact GF(3) projective line closure and independent certificate audit. */

function sha256(s){
 const k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)|0);k.push((Math.cbrt(p)%1*4294967296)|0)}}
 const L=s.length, a=new Uint8Array(((L+9+63)>>6)*64);for(let i=0;i<L;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");a[i]=s.charCodeAt(i)}a[L]=128;const dv=new DataView(a.buffer);dv.setUint32(a.length-4,L*8);dv.setUint32(a.length-8,Math.floor(L*8/4294967296));const w=new Int32Array(64),ro=(v,n)=>(v>>>n)|(v<<(32-n));
 for(let off=0;off<a.length;off+=64){for(let j=0;j<16;j++)w[j]=dv.getInt32(off+4*j);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=w[j-16]+(ro(x,7)^ro(x,18)^(x>>>3))+w[j-7]+(ro(y,17)^ro(y,19)^(y>>>10))}
 let [A,B,C,D,E,F,G,H]=h;for(let j=0;j<64;j++){let t=(H+(ro(E,6)^ro(E,11)^ro(E,25))+((E&F)^(~E&G))+k[j]+w[j])|0,u=((ro(A,2)^ro(A,13)^ro(A,22))+((A&B)^(A&C)^(B&C)))|0;H=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0} [A,B,C,D,E,F,G,H].forEach((x,i)=>h[i]=(h[i]+x)|0)}
 return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
function chart(net){
 const p=4*net.types.length,adj=Array.from({length:p},()=>[]),add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 for(const [a,b,s] of net.edges)add(a,b,s);net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 const owner=new Int32Array(p).fill(-1),phase=new Uint8Array(p),reps=[];for(let i=0;i<p;i++)if(owner[i]<0){let q=[i],id=reps.length;reps.push(i);owner[i]=id;for(let a=0;a<q.length;a++){let u=q[a];for(const [v,s] of adj[u]){let d=phase[u]^s;if(owner[v]<0){owner[v]=id;phase[v]=d;q.push(v)}else if(owner[v]!==id||phase[v]!==d)throw Error("signed contradiction")}}}
 const rows=[],seen=new Set(),n=reps.length;
 net.types.forEach((t,i)=>{if(t!=="B")return;let co=new Map();for(let j=0;j<4;j++){let p=4*i+j,c=owner[p];co.set(c,((co.get(c)||0)+(phase[p]?2:1))%3)}let pairs=[...co].filter(x=>x[1]).sort((a,b)=>a[0]-b[0]);if(pairs.length&&pairs[0][1]===2)pairs=pairs.map(([c,a])=>[c,3-a]);let key=JSON.stringify(pairs);if(!seen.has(key)&&pairs.length){seen.add(key);rows.push({id:i,pairs})}});
 return {n,rows,reps,owner,phase};
}
function rref(rows,n,stats){
 const B=new Map();for(const row of rows){let a=new Uint8Array(n);for(const [j,v] of row.pairs)a[j]=v;
 for(let j=0;j<n;j++){stats.scan++;if(!a[j])continue;let b=B.get(j);if(!b){if(a[j]===2)for(let k=j;k<n;k++){a[k]=(2*a[k])%3;stats.field++}B.set(j,a);break}
 let c=a[j];for(let k=j;k<n;k++){a[k]=(a[k]+(3-c)*b[k])%3;stats.field++}}}
 const piv=[...B.keys()].sort((a,b)=>b-a);for(const j of piv){let b=B.get(j);for(const [i,a] of B)if(i<j&&a[j]){let c=a[j];for(let k=j;k<n;k++){a[k]=(a[k]+(3-c)*b[k])%3;stats.field++}}}
 const free=Array.from({length:n},(_,j)=>j).filter(j=>!B.has(j)),r=free.length;
 const forms=Array.from({length:n},()=>new Uint8Array(r));free.forEach((j,k)=>forms[j][k]=1);for(const [j,b] of B)free.forEach((k,i)=>forms[j][i]=(3-b[k])%3);
 return {forms,rank:B.size,free};
}
function key(a){let p=a.find(x=>x!==0)||0;if(!p)return "";return String.fromCharCode(...(p===1?a:a.map(x=>(2*x)%3)))}
function closure(rows,n,cap=80000000){
 const initial=rows.slice(),extra=[],stats={field:0,scan:0,pair:0,coeff:0},rounds=[];
 for(let epoch=0;epoch<12;epoch++){const {forms,rank}=rref(initial.concat(extra),n,stats),r=n-rank;
 const map=new Map();for(let i=0;i<n;i++){const k=key(forms[i]);if(!k){rounds.push({rank,r,zero:i});return {decision:"UNSAT",extra,rounds,stats,zero:i}}if(!map.has(k))map.set(k,i)}
 const ids=[...map.values()],newRows=[];let full=null,stopped=false;
 for(let i=0;i<ids.length&&!full&&!stopped;i++)for(let j=i+1;j<ids.length;j++){
  const a=ids[i],b=ids[j],f=forms[a],g=forms[b];stats.pair++;stats.coeff+=2*r;if(stats.coeff>cap){stopped=true;break}
  const plus=key(f.map((x,k)=>(x+g[k])%3)),minus=key(f.map((x,k)=>(x+3-g[k])%3)),p=map.get(plus),m=map.get(minus);
  if(p!==undefined&&m!==undefined){full={a,b,p,m};break}
  if(p!==undefined||m!==undefined){const c=p!==undefined?p:m,sgn=p!==undefined?1:2;let h=forms[c],v=f.map((x,k)=>(x+sgn*g[k])%3),idx=v.findIndex(x=>x!==0),scale=(h[idx]*v[idx])%3;newRows.push({pairs:[[a,1],[b,p!==undefined?2:1]],parents:{a,b,c,sgn,scale}})}
 }
 rounds.push({rank,r,distinct:ids.length,proposals:newRows.length,full,stopped});
 if(full)return {decision:"UNSAT",extra,rounds,stats,full};
 if(!newRows.length)return {decision:"UNKNOWN",extra,rounds,stats};
 // Dedup exact pair equation. All proposals are consequences of the same pre-round forms.
 const old=new Set(extra.map(x=>JSON.stringify(x.pairs)));let added=0;for(const row of newRows){const k=JSON.stringify(row.pairs);if(!old.has(k)){old.add(k);extra.push({...row,epoch});added++}}
 if(!added||stopped)return {decision:"UNKNOWN",extra,rounds,stats};
 }
 return {decision:"UNKNOWN",extra,rounds,stats};
}
function check(rows,n,result){
 // Reconstruct dependencies using an alternative sparse forward elimination of equations;
 // check each 3-form linear identity before admitting its equality. No reliance on the discovery kernel.
 const B=new Map();let ops=0;
 function red(pairs,insert=false){const a=new Map();for(const [j,v] of pairs){let z=((a.get(j)||0)+v)%3;if(z)a.set(j,z);else a.delete(j)}while(a.size){let j=Math.min(...a.keys()),v=a.get(j),b=B.get(j);if(!b){if(insert){if(v===2)for(const [k,x] of a)a.set(k,2*x%3);B.set(j,a)}return false}for(const [k,x] of b){let z=((a.get(k)||0)+(3-v)*x)%3;if(z)a.set(k,z);else a.delete(k);ops++}}return true}
 rows.forEach(x=>red(x.pairs,true));let count=0;for(const x of result.extra){let {a,b,c,sgn,scale}=x.parents;if(!red([[a,scale],[b,scale*sgn%3],[c,2]]))throw Error("parent identity");if(JSON.stringify(x.pairs)!==JSON.stringify([[a,1],[b,sgn===1?2:1]]))throw Error("bad consequence");red(x.pairs,true);count++}
 if(result.zero!==undefined&&!red([[result.zero,1]]))throw Error("zero check");
 if(result.full){let {a,b,p,m}=result.full;for(const [c,sgn] of [[p,1],[m,2]])if(![1,2].some(t=>red([[a,t],[b,t*sgn%3],[c,2]])))throw Error("line check")}
 return {checked:count,ops,terminal:result.decision==="UNSAT"};
}
function solveBoolean(net,C,cap=10000,pins=[]){
 const tables=[], seen=new Set(), occ=Array.from({length:C.n},()=>[]);let visits=0,nodes=0,proof=null;
 net.types.forEach((t,i)=>{if(t!=="B")return;const ps=Array.from({length:4},(_,j)=>4*i+j),vs=[...new Set(ps.map(p=>C.owner[p]))].sort((a,b)=>a-b),words=[];
 for(let w=0;w<2**vs.length;w++){let sum=ps.reduce((a,p)=>a+(((w>>vs.indexOf(C.owner[p]))&1)^C.phase[p]),0);if(sum===2)words.push(w)}
 let k=JSON.stringify([vs,words]);if(!seen.has(k)){seen.add(k);let id=tables.length;tables.push({vs,words,original:i});vs.forEach(v=>occ[v].push(id))}
 });
 function walk(A){if(++nodes>cap)return {u:1};let changed=true;while(changed){changed=false;for(let i=0;i<tables.length;i++){let {vs,words}=tables[i],allow=vs.map(()=>0),hit=0;for(const w of words){visits++;if(vs.every((v,k)=>A[v]<0||A[v]===((w>>k)&1))){hit++;vs.forEach((v,k)=>allow[k]|=1<<((w>>k)&1))}}
 if(!hit)return {bad:i};for(let k=0;k<vs.length;k++)if(A[vs[k]]<0&&allow[k]!==3){A[vs[k]]=allow[k]===1?0:1;changed=true}}}
 let j=-1;for(let i=0;i<C.n;i++)if(A[i]<0&&(j<0||occ[i].length>occ[j].length))j=i;
 if(j<0)return {sat:[...A]};let a=A.slice();a[j]=0;let L=walk(a);if(L.sat||L.u)return L;let b=A.slice();b[j]=1;let R=walk(b);if(R.sat||R.u)return R;return {j,L,R}
 }
 let A=new Int8Array(C.n).fill(-1);for(const [i,v] of pins)A[i]=v;const initial=A.slice();proof=walk(A);
 // Independently replay splits using raw physical B constraints and full assignment support, reversed sweep.
 let checks=0;
 function verify(P,A){if(P.sat){const x=P.sat;return net.edges.every(([a,b,s])=>((x[C.owner[a]]^C.phase[a]^x[C.owner[b]]^C.phase[b])===s))&&net.types.every((t,i)=>{let v=Array.from({length:4},(_,j)=>x[C.owner[4*i+j]]^C.phase[4*i+j]);return t==="E"?v.every(q=>q===v[0]):v.reduce((a,b)=>a+b,0)===2})}
 if(P.u)return false;let again=true;while(again){again=false;for(let i=net.types.length-1;i>=0;i--)if(net.types[i]==="B"){const ps=Array.from({length:4},(_,j)=>4*i+j),vs=[...new Set(ps.map(p=>C.owner[p]))],allowed=vs.map(()=>0);let hits=0;for(let w=0;w<2**vs.length;w++){checks++;if(vs.some((v,k)=>A[v]>=0&&A[v]!==((w>>k)&1)))continue;if(ps.reduce((a,p)=>a+(((w>>vs.indexOf(C.owner[p]))&1)^C.phase[p]),0)!==2)continue;hits++;vs.forEach((v,k)=>allowed[k]|=1<<((w>>k)&1))}
 if(!hits)return true;for(let k=0;k<vs.length;k++)if(A[vs[k]]<0&&allowed[k]!==3){A[vs[k]]=allowed[k]===1?0:1;again=true}}}
 if(P.j===undefined)return false;if(A[P.j]>=0)return verify(A[P.j]?P.R:P.L,A);let a=A.slice(),b=A.slice();a[P.j]=0;b[P.j]=1;return verify(P.L,a)&&verify(P.R,b)}
 const checked=verify(proof,initial.slice());return {decision:proof.sat?"SAT":proof.u?"UNKNOWN":"UNSAT",checked,nodes,visits,checks,proof};
}
function cnfSolve(instance,cap=10000){const F=instance.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1)),n=instance.nvars;let nodes=0,visits=0;const occ=Array(n+1).fill(0);F.flat().forEach(l=>occ[Math.abs(l)]++);
 function rec(a){if(++nodes>cap)return {unknown:true};let repeat=true;while(repeat){repeat=false;for(let i=0;i<F.length;i++){let live=[];let ok=false;for(let l of F[i]){visits++;let v=a[Math.abs(l)];if(v<0)live.push(l);else if(v===Number(l>0)){ok=true;break}}if(ok)continue;if(!live.length)return {bad:i};if(live.length===1){let l=live[0];a[Math.abs(l)]=Number(l>0);repeat=true}}}let j=-1;for(let i=1;i<=n;i++)if(a[i]<0&&(j<0||occ[i]>occ[j]))j=i;if(j<0)return {sat:[...a]};let b=a.slice();b[j]=0;let L=rec(b);if(L.sat||L.unknown)return L;b=a.slice();b[j]=1;let R=rec(b);if(R.sat||R.unknown)return R;return {j,L,R}}let proof=rec(new Int8Array(n+1).fill(-1));return {decision:proof.sat?"SAT":proof.unknown?"UNKNOWN":"UNSAT",nodes,visits,proof}}
module.exports={sha256,chart,closure,check,solveBoolean,cnfSolve};