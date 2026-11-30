// Requires the pinned generator check.js (strip its CLI tail) and registry.json.
function probe(dimacs,K){
const lines=dimacs.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),I=Array.from({length:n+1},()=>[]);let pos=Array(n+1).fill(0),neg=pos.slice(),occ0=0,occ1=0;
F.forEach((c,i)=>{for(let l of c){I[Math.abs(l)].push(i);if(l>0){pos[l]++;occ1++}else{neg[-l]++;occ0++}}});
let chosen=[],score=0;for(let v=1;v<=n;v++){let owners=I[v],scope=[...new Set(owners.flatMap(i=>F[i].map(Math.abs)))].filter(x=>x!==v).sort((a,b)=>a-b);score+=owners.length; if(scope.length<=8&&owners.length<=8)chosen.push({v,owners,scope})}
chosen.sort((a,b)=>a.scope.length-b.scope.length||a.v-b.v);chosen=chosen.slice(0,32);
let ranks={},tables=0,checks=0,walsh=0,rows=0,positive=0,periodic=0,bin0positive=0;
for(let {v,owners,scope} of chosen){let w=scope.length,L=1<<w,dim=owners.length+1,T=Array.from({length:L},()=>Array(dim).fill(0)),idx=new Map(scope.map((x,i)=>[x,i]));
for(let a=0;a<L;a++)for(let b of [0,1]){let e=0;for(let i of owners){let sat=false;for(let l of F[i]){let val=Math.abs(l)===v?b:(a>>idx.get(Math.abs(l)))&1;sat ||= val===+(l>0);checks++}e+=+!sat}T[a][e]++}
let S=[];for(let j=0;j<dim;j++){let A=T.map(x=>x[j]);for(let step=1;step<L;step*=2)for(let i=0;i<L;i+=2*step)for(let k=0;k<step;k++){let x=A[i+k],y=A[i+k+step];A[i+k]=x+y;A[i+k+step]=x-y;walsh+=2}for(let x=0;x<L;x++)if(A[x])S.push(x)}
let P=[];for(let h=0;h<L;h++){let ok=T.every((u,x)=>u.every((t,j)=>t===T[x^h][j]));let f=S.every(s=>{let z=s&h,p=0;while(z){z&=z-1;p^=1}return p===0});if(ok!==f)throw Error("period mismatch");checks++;if(ok)P.push(h)}
let r=Math.log2(P.length);ranks[r]=(ranks[r]??0)+1;periodic+=+(r>0);bin0positive+=+T.some(x=>x[0]>0);positive+=T.filter(x=>x.some(Boolean)).length;rows+=L;tables++;
}
return {n,m:F.length,balanced:pos.slice(1).every((p,i)=>p===2&&neg[i+1]===2)&&F.every(c=>c.length===3&&new Set(c.map(Math.abs)).size===3),occ0,occ1,score,probed:tables,periodic,ranks,rows,positive,bin0positive,checks,walsh}
}
const fs=require('fs');const g=fs.readFileSync(process.argv[2],'utf8').split('const fs = require("fs")')[0];const run=new Function(g+'\nreturn run;')();const expected=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let results=[];const manifest=run(o=>results.push({id:o.id,target:probe(o.target,2),source:probe(o.source,2)}));for(const row of manifest.rows){const ref=expected.rows.find(x=>x.id===row.id);for(const k of ['sha256','N','sourceSha256','sourceN','nearWitnessSha256','satWitnessSha256'])if(ref[k]!==row[k])throw Error('auth '+row.id+' '+k)}console.log(JSON.stringify({authenticated:manifest.rows.length,results},null,2));
