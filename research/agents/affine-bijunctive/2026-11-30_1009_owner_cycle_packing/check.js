// node check.js <pinned-common-check.js> <pinned-registry.json>
const fs=require('fs'),crypto=require('crypto');
const src=fs.readFileSync(process.argv[2],'utf8');
const run=new Function(src.split('const fs = require("fs")')[0]+'\nreturn run;')();
const reg=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function experiment(run,reg,sha){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const E=(F,x)=>F.reduce((z,C)=>z+ +!C.some(l=>x[Math.abs(l)]===+(l>0)),0);
 const bits=(n,k)=>[0,...Array.from({length:n},(_,i)=>(k>>i)&1)];
 const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(C=>C.join(" ")+" 0\n").join("");
 function strict(F,n){let p=Array(n+1).fill(0),q=p.slice(),seen=new Set();for(const C of F){assert(C.length===3&&new Set(C.map(Math.abs)).size===3,"proper");const s=C.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(s),"unique");seen.add(s);for(const l of C)(l>0?p:q)[Math.abs(l)]++}assert(F.length*3===4*n&&p.slice(1).every((x,i)=>x===2&&q[i+1]===2),"balance")}
 function core(F,n,x,pins,L){
   const owners=Array.from({length:n+1},()=>[]), by3=Array.from({length:n+1},()=>[]), c=[0,0,0,0], X=new Set(pins), zero=new Set(pins), triples=[];
   for(const C of F){const a=C.filter(l=>x[Math.abs(l)]===+(l>0)),v=C.map(Math.abs);c[a.length]++;if(a.length===1)owners[Math.abs(a[0])].push(v.filter(i=>i!==Math.abs(a[0])));if(a.length===0||a.length===2)v.forEach(i=>X.add(i));if(a.length===0)v.forEach(i=>zero.add(i));if(a.length===3){triples.push(v);v.forEach(i=>by3[i].push(v))}}
   let a=[0,0,0],safe=0;for(let i=1;i<=n;i++){assert(owners[i].length<=2,"owner");a[owners[i].length]++;if(owners[i].length!==1)X.add(i);if(!owners[i].length&&!zero.has(i))safe++}
   const t=c[0]+c[2],e=c[0];assert(2*(a[0]-a[2])===t+2*e,"balance identity");
   const H=new Set(X),cycles=[],eligible=[];for(let i=1;i<=n;i++)if(!X.has(i)){eligible.push(i);assert(by3[i].length===1,"regular triple incidence")}
   let visits=0;
   const valid=P=>!P.some(i=>by3[i].some(C=>C.every(j=>P.includes(j))));
   for(let s=1;s<=n;s++){
     if(H.has(s))continue;
     function dfs(P){visits++;const v=P[P.length-1];for(const w of owners[v][0]){
         if(w===s&&P.length>=2&&valid(P))return P.slice();
         if(P.length<L&&w>s&&!H.has(w)&&!P.includes(w)){const a=dfs(P.concat(w));if(a)return a}
     }return null}
     const C=dfs([s]);if(C){cycles.push(C);for(const i of C){H.add(i);for(const T of by3[i])for(const j of T)H.add(j)}}
   }
   assert(H.size<=X.size+3*L*cycles.length,"hitting size");
   const pred=S=>[...S].every(i=>owners[i][0].some(j=>S.has(j)))&&triples.every(T=>!T.every(i=>S.has(i)));
   const flip=S=>x.map((v,i)=>S.has(i)?1-v:v);
   const all=new Set(cycles.flat());assert(pred(all)&&E(F,flip(all))===e,"all packed flips");
   return {e,t,a,safe,X,H,cycles,eligible,owners,triples,pred,flip,visits}
 }
 let seed=30111009;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function gen(n){for(let z=0;z<20000;z++){let a=Array.from({length:n},(_,i)=>[i+1,i+1,-i-1,-i-1]).flat();for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(C=>new Set(C.map(Math.abs)).size===3)&&new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("gen")}
 let totals={randomFormulas:0,referenceAssignments:0,anchors:0,sliceComparisons:0,multiplicityChecks:0,phaseComparisons:0,independentCycleChecks:0,dfsVisits:0};
 for(const n of [6,9,12])for(let rep=0;rep<6;rep++){const F=gen(n);strict(F,n);totals.randomFormulas++;const en=Array.from({length:2**n},(_,k)=>E(F,bits(n,k)));totals.referenceAssignments+=en.length;let best=en.indexOf(Math.min(...en));
   for(const k of [best,rnd(2**n)])for(const pins of [[],[1,2]]){const x=bits(n,k), C=core(F,n,x,pins,6);totals.anchors++;totals.dfsVisits+=C.visits;
     let z=0;for(let j=0;j<en.length;j++)if(en[j]===C.e&&pins.every(i=>((j>>(i-1))&1)===x[i]))z++;
     assert(BigInt(z)**3n>=4n**BigInt(C.safe),"safe count");assert(BigInt(z)>=2n**BigInt(C.cycles.length),"phase count");totals.multiplicityChecks+=2;
     for(let j=0;j<2**C.eligible.length;j++){const S=new Set(C.eligible.filter((v,i)=>(j>>i)&1));assert(C.pred(S)===(E(F,C.flip(S))===C.e),"slice equivalence");totals.sliceComparisons++}
     for(let j=0;j<2**C.cycles.length;j++){const S=new Set(C.cycles.filter((v,i)=>(j>>i)&1).flat());assert(E(F,C.flip(S))===C.e,"cycle phase");totals.phaseComparisons++}
     function walk(P){let v=P[P.length-1];for(const w of C.owners[v][0]){if(w===P[0]&&P.length>=2){let S=new Set(P);if(C.pred(S))assert(P.some(i=>C.H.has(i)),"unhit cycle");totals.independentCycleChecks++}else if(P.length<6&&!C.X.has(w)&&!P.includes(w))walk(P.concat(w))}}
     for(const s of C.eligible)walk([s]);
   }
 }
 function ring(g){const n=9*g,F=[];for(let i=0;i<n;i++)F.push([-i-1,(i+1)%n+1,(i+2)%n+1]);for(let j=0;j<g;j++)for(let r=0;r<3;r++)F.push([-9*j-r-1,-9*j-r-4,-9*j-r-7]);strict(F,n);return F}
 function rank(F){const b=new Map();for(const C of F){let x=C.reduce((s,l)=>s^(1n<<BigInt(Math.abs(l)-1)),0n);while(x){let p=x.toString(2).length-1;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b.size}
 let M=[[0n,0n],[0n,0n]];for(let k=0;k<512;k++){let w=bits(9,k).slice(1);if(w.slice(0,-1).some((v,i)=>!v&&!w[i+1])||[0,1,2].some(i=>w[i]&&w[i+3]&&w[i+6]))continue;for(let a=0;a<2;a++)if(a||w[0])M[a][w[8]]++}
 assert(JSON.stringify(M.map(r=>r.map(Number)))==="[[7,4],[11,11]]","transfer");
 const mul=(A,B)=>A.map((r,i)=>r.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]));
 const rows=[];for(const g of [1,2,4,8,16,32,64]){let n=9*g,F=ring(g),x=Array(n+1).fill(0),C=core(F,n,x,[],Math.min(12,Math.floor((n-1)/2)));assert(C.t===0&&C.e===0&&C.X.size===0&&C.cycles.length===0,"ring");let r=rank(F);assert(r===n,"full rank");let P=[[1n,0n],[0n,1n]];for(let j=0;j<g;j++)P=mul(P,M);let Z=P[0][0]+P[1][1]+1n;let gword=x.slice();gword[1]=1;assert(E(F,gword)===1,"guarded min1");assert(F[0].join(",")==="-1,2,3","guard NO");
   if(n<=18){let z=0,raw0=0;for(let k=0;k<2**n;k++){const w=bits(n,k);if(!E(F,w))z++;if(F.every(C=>C.filter(l=>w[Math.abs(l)]===+(l>0)).length%2===1))raw0++}assert(BigInt(z)===Z&&raw0===1,"ring exhaustive");totals.referenceAssignments+=2**n}
   const txt=dimacs(F,n);rows.push({g,n,m:F.length,N:8*txt.length,sha256:sha(txt),rank:r,unpaired:F.length,shortestCycle:Math.ceil(n/2),L:Math.min(12,Math.floor((n-1)/2)),pack:C.cycles.length,exactSAT:Z.toString(),raw0SAT:1,guard:{1:1,2:0,3:0},guardMin:1,dfsVisits:C.visits})
 }
 let common=[];const out=run(o=>{const lines=o.target.trim().split("\n"),n=Number(lines[0].split(" ")[2]),F=lines.slice(1).map(s=>s.trim().split(/\s+/).slice(0,-1).map(Number));for(const [kind,w] of [["near",o.near],["sat",o.witness]])if(w!==null){const x=[0,...Array.from(w,Number)],C=core(F,n,x,[],8);common.push({id:o.id,anchor:kind,e:C.e,t:C.t,zeroOwners:C.a[0],doubleOwners:C.a[2],exceptionSize:C.X.size,cycles:C.cycles.length,hittingSize:C.H.size,visits:C.visits,guaranteedLog2Multiplicity:C.cycles.length})}});
 for(let i=0;i<reg.rows.length;i++){let a=out.rows[i],b=reg.rows[i];for(const key of ["id","sha256","N","sourceSha256","sourceN","nearWitnessSha256","satWitnessSha256"])assert(a[key]===b[key],"common hash "+key)}
 return {totals,ringTransfer:M.map(r=>r.map(Number)),rows,common,commonAuthenticated:out.rows.length,sectionClauses:out.sectionClauses,commonIdentity:out.rows.map(a=>({id:a.id,sha256:a.sha256,sourceSha256:a.sourceSha256,N:a.N,sourceN:a.sourceN,nearWitnessSha256:a.nearWitnessSha256,satWitnessSha256:a.satWitnessSha256}))}
}
console.log(JSON.stringify(experiment(run,reg,sha),null,2));
