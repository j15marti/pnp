function audit(runGenerator,manifest){
 const assert=(a,m)=>{if(!a)throw Error(m)};
 let seed=328;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const ledger={localClauseVisits:0,connectedSets:0,localSubsets:0,logProducts:0,bruteAssignments:0,coefficients:0};
 function prep(F,n){let adj=Array.from({length:n},()=>new Set()),occ=Array.from({length:n},()=>[]),sg=Array.from({length:n},()=>[0,0]);for(let i=0;i<F.length;i++){let c=F[i];assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c){let v=Math.abs(l)-1;occ[v].push(i);sg[v][+(l<0)]++;for(let q of c)if(Math.abs(q)!==Math.abs(l))adj[v].add(Math.abs(q)-1)}}assert(sg.every(x=>x[0]===2&&x[1]===2)&&adj.every(x=>x.size<=8),"strict");return {adj,occ}}
 const bad=(C,x,S)=>+C.every(l=>(x[Math.abs(l)-1]^+(l<0)^+(S&&S.has(Math.abs(l)-1)))===0);
 function energy(F,x){return F.reduce((z,C)=>z+bad(C,x,null),0)}
 function delta(F,occ,x,S){let I=new Set();for(let v of S)for(let i of occ[v])I.add(i);let d=0;for(let i of I){d+=bad(F[i],x,S)-bad(F[i],x,null);ledger.localClauseVisits++}assert(Math.abs(d)<=2*S.size,"Lipschitz");return d}
 const zero=L=>Array.from({length:L+1},()=>new Map());
 function put(M,k,v){let u=(M.get(k)||0n)+v;if(u===0n)M.delete(k);else M.set(k,u)}
 function mul(A,B,C,sg=1n){for(let [a,x] of A)for(let [b,y] of B){put(C,a+b,sg*x*y);ledger.logProducts++}}
 function logder(Z,L){let H=zero(L);for(let j=1;j<=L;j++){for(let [d,v] of Z[j])put(H[j],d,BigInt(j)*v);for(let i=1;i<j;i++)mul(H[i],Z[j-i],H[j],-1n)}return H}
 function ball(F,n,x,free,L,P=prep(F,n)){L=Math.min(L,free.length);let allow=new Set(free),H=zero(L),level=new Map(free.map(v=>[String(v),[v]]));let visited=0;for(let s=1;s<=L;s++){let next=new Map();for(let T of level.values()){ledger.connectedSets++;visited++;let M=1<<s,ds=[];for(let z=0;z<M;z++){let U=new Set(T.filter((_,i)=>(z>>i)&1));ds[z]=[U.size,delta(F,P.occ,x,U)];ledger.localSubsets++}
 for(let mask=1;mask<M;mask++){let Z=zero(L);let sub=mask;for(;;){let [j,d]=ds[sub];put(Z[j],d,1n);if(!sub)break;sub=(sub-1)&mask}
 let h=logder(Z,L),sign=((s-ds[mask][0])%2)?-1n:1n;for(let j=s;j<=L;j++)for(let [d,v] of h[j])put(H[j],d,sign*v)}
 if(s<L)for(let v of T)for(let u of P.adj[v])if(allow.has(u)&&!T.includes(u)){let A=[...T,u].sort((a,b)=>a-b);next.set(A.join(","),A)}
 }level=next}
 let Z=zero(L);Z[0].set(0,1n);for(let j=1;j<=L;j++){for(let i=1;i<=j;i++)mul(H[i],Z[j-i],Z[j]);for(let [d,v] of Z[j]){assert(v>=0n&&v%BigInt(j)===0n,"division");Z[j].set(d,v/BigInt(j))}}
 let bin=1n;for(let j=0;j<=L;j++){if(j)bin=bin*BigInt(free.length-j+1)/BigInt(j);assert([...Z[j].values()].reduce((a,b)=>a+b,0n)===bin,"ball size")}
 return {Z,visited}}
 function brute(F,x,free,L){let Z=zero(L);for(let mask=0;mask<2**free.length;mask++){let S=new Set(free.filter((_,i)=>(mask>>i)&1));if(S.size>L)continue;let y=x.map((v,i)=>v^+S.has(i));put(Z[S.size],energy(F,y)-energy(F,x),1n);ledger.bruteAssignments++}return Z}
 function compare(A,B){assert(A.length===B.length,"length");for(let j=0;j<A.length;j++){for(let d of new Set([...A[j].keys(),...B[j].keys()])){assert((A[j].get(d)||0n)===(B[j].get(d)||0n),"coefficient");ledger.coefficients++}}}
 function randomF(n){for(let a=0;a<20000;a++){let st=[];for(let v=1;v<=n;v++)st.push(v,v,-v,-v);for(let i=st.length-1;i>0;i--){let j=rnd()%(i+1);[st[i],st[j]]=[st[j],st[i]]}let F=[];for(let i=0;i<st.length;i+=3)F.push(st.slice(i,i+3));if(F.every(C=>new Set(C.map(Math.abs)).size===3)&&new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("random generator")}
 function paired(p){let F=[];for(let i=0;i<p;i++)F.push([3*i+1,3*i+2,3*i+3]);for(let j=0;j<p;j++)F.push([3*j+1,3*((j+p-1)%p)+2,3*((j+p-2)%p)+3]);return F.flatMap(C=>[C,C.map(v=>-v)])}
 let small=[];for(let n of [6,9,12])for(let i=0;i<8;i++){let F=randomF(n),x=Array.from({length:n},()=>rnd()>>>31),free=x.map((_,i)=>i).filter(i=>i>=i%3 /* all except explicit guard below */ && (i+1)%5!==0),L=4;let a=ball(F,n,x,free,L);compare(a.Z,brute(F,x,free,L));small.push({n,free:free.length,L,anchorEnergy:energy(F,x),connected:a.visited})}
 let growth=[];for(let p of [3,6,12,24,48,96]){let n=3*p,F=paired(p),x=Array(n).fill(0),free=x.map((_,i)=>i),a=ball(F,n,x,free,2);assert(energy(F,x)===F.length/2,"top");let yes=free.map(v=>+(v%3===0));assert(energy(F,yes)===0,"SAT control");assert(F[0].every(l=>x[l-1]===0),"guarded NO");assert(a.Z[1].get(-2)===BigInt(n),"pure one flips");if(n<=18)compare(a.Z,brute(F,x,free,2));growth.push({n,L:2,connected:a.visited,top:energy(F,x),coefficients:a.Z.map(M=>[...M].map(([d,v])=>[d,String(v)]))})}
 let common=[];let got=runGenerator(o=>{let lines=o.target.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number)),P=prep(F,n),x=o.near.split("").map(Number),free=x.map((_,i)=>i).slice(3),a=ball(F,n,x,free,1,P);assert(energy(F,x)===1,"near");let src=o.source.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number));let no=o.witness===null;if(no)for(let j=0;j<8;j++)assert(src.slice(0,8).some(C=>bad(C,[j&1,(j>>1)&1,(j>>2)&1],null)),"source NO");else assert(energy(F,o.witness.split("").map(Number))===0,"target SAT");common.push({id:o.id,n,N:o.target.length*8,guard:"first 3 bits of supplied near word",anchor:1,coefficients:a.Z.map(M=>[...M].sort((a,b)=>a[0]-b[0]).map(([d,v])=>[d,String(v)]))})});
 for(let r of got.rows){let t=manifest.rows.find(x=>x.id===r.id);for(let k of ["N","n","m","sha256","sourceSha256","nearWitnessSha256","satWitnessSha256","guard","residual"])assert(t[k]===r[k],"auth "+k)}

 let multi=[],multiIntersections=0,intersectionBallCalls=0,unionBrute=0;
 function union(F,n,centers,radii,pins){
 let result=new Map(),P=prep(F,n),p=centers.length;
 for(let mask=1;mask<2**p;mask++){
 let I=Array.from({length:p},(_,i)=>i).filter(i=>(mask>>i)&1);
 let ok=I.every(i=>I.every(j=>centers[i].reduce((s,b,v)=>s+ +(b!==centers[j][v]),0)<=radii[i]+radii[j]));
 if(!ok)continue;
 multiIntersections++;
 let D=Array.from({length:n},(_,i)=>i).filter(v=>I.some(i=>centers[i][v]!==centers[I[0]][v]));
 let free=D.filter(v=>!pins.has(v));let fixed=new Set([...D,...pins.keys()]);
 for(let z=0;z<2**free.length;z++){let x=centers[I[0]].slice();for(let [v,b] of pins)x[v]=b;for(let j=0;j<free.length;j++)x[free[j]]=(z>>j)&1;
 let radius=Math.min(...I.map(i=>radii[i]-[...fixed].reduce((s,v)=>s+ +(x[v]!==centers[i][v]),0)));if(radius<0)continue;
 let remaining=Array.from({length:n},(_,i)=>i).filter(v=>!fixed.has(v)),b=ball(F,n,x,remaining,radius,P),e=energy(F,x),sign=I.length%2?1n:-1n;intersectionBallCalls++;
 for(let M of b.Z)for(let [d,c] of M)put(result,e+d,sign*c);
 }}
 assert([...result.values()].every(v=>v>=0n),"union positivity");return result;
 }
 for(let n of [6,9,12])for(let k=0;k<6;k++){let F=randomF(n),centers=Array.from({length:3},()=>Array.from({length:n},()=>rnd()>>>31)),radii=[2,3,2],pins=new Map([[0,k%2],[n-1,(k>>1)%2]]),got=union(F,n,centers,radii,pins),want=new Map();let cover=0;for(let mask=0;mask<2**n;mask++){let x=Array.from({length:n},(_,i)=>(mask>>i)&1);if([...pins].some(([v,b])=>x[v]!==b))continue;let q=centers.filter((a,i)=>a.reduce((s,b,v)=>s+ +(b!==x[v]),0)<=radii[i]).length;if(q){put(want,energy(F,x),1n);cover+=q;unionBrute++}}
 for(let d of new Set([...got.keys(),...want.keys()])){assert((got.get(d)||0n)===(want.get(d)||0n),"union histogram");ledger.coefficients++}
 multi.push({n,centers:3,pins:2,unionCount:String([...got.values()].reduce((a,b)=>a+b,0n)),naiveSum:cover,energyCounts:[...got].sort((a,b)=>a[0]-b[0]).map(([e,c])=>[e,String(c)])})}
  return {small,growth,common,ledger,multi,multiIntersections,intersectionBallCalls,unionBrute,authentication:got.rows.map(({id,N,sha256,sourceSha256,nearWitnessSha256,satWitnessSha256})=>({id,N,sha256,sourceSha256,nearWitnessSha256,satWitnessSha256}))}
}

const fs=require("fs");const gen=fs.readFileSync(process.argv[2],"utf8").split('const fs = require("fs")')[0];const manifest=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));console.log(JSON.stringify(audit(new Function(gen+"\nreturn run;")(),manifest),null,2));
