// node replay.js results.json hybrid-results.json audit.js
const fs=require('fs');
function replay(r,h,sha){
 const chart=r.native.chart,vs=chart.vars,n=vs.length,T=chart.tables.map(t=>({S:t.S.map(v=>vs.indexOf(v)),W:t.W.slice(),ids:t.ids})),B=[],out=[],counts={localWord:0,semijoin:0,ge:0,polynomialTerms:0};
 function vec(x){let m=BigInt("0x"+x);return Array.from({length:n+1},(_,i)=>Number((m>>BigInt(i))&1n))}
 // Independent dense row reduction, scanning low to high (constant last).
 function reduces(rows,target){let A=rows.map(a=>a.slice()),z=target.slice(),j=0;for(let i=1;i<=n+1;i++){let k=i%(n+1),p=A.findIndex((r,l)=>l>=j&&r[k]);if(p<0)continue;[A[j],A[p]]=[A[p],A[j]];for(let l=j+1;l<A.length;l++)if(A[l][k])for(let v=0;v<=n;v++){A[l][v]^=A[j][v];counts.ge++}if(z[k])for(let v=0;v<=n;v++){z[v]^=A[j][v];counts.ge++}j++}return z.every(x=>!x)}
 function project(t,w,Q){return Q.reduce((s,v,j)=>s+((w>>t.S.indexOf(v)&1)<<j),0)}
 function localTerms(t,mask){let m=BigInt("0x"+mask),terms=[];for(let j=0;j<2**t.S.length;j++)if((m>>BigInt(j))&1n)terms.push(j);for(let w of t.W){counts.localWord++;let sum=0;for(let j of terms)sum^=Number((w&j)===j);if(sum)throw Error("local polynomial false")}return terms}
 for(let ci=0;ci<h.cert.length;ci++){const c=h.cert[ci];if(c.kind==="affine"){let claim=vec(c.eq),raw=Array(n+1).fill(0);
  if(c.why.table!==undefined){let t=T[c.why.table],m=c.why.mask;raw[0]=m&1;for(let j=0;j<t.S.length;j++)raw[t.S[j]+1]=(m>>(j+1))&1;for(let w of t.W){counts.localWord++;let v=m&1;for(let j=0;j<t.S.length;j++)v^=((m>>(j+1))&1)*((w>>j)&1);if(v)throw Error("local affine")}}
  else {let S=new Set();function toggle(a){a=[...new Set(a)].sort((x,y)=>x-y);let k=a.join(",");if(S.has(k))S.delete(k);else S.add(k);counts.polynomialTerms++}
   for(let g of c.why.quadraticCombination){if(g.table!==undefined){let t=T[g.table];for(let m of localTerms(t,g.mask))toggle(t.S.filter((_,j)=>(m>>j)&1))}
    else {let v=vec(g.affine);if(!reduces(B,v))throw Error("unproved affine multiplier");let m=BigInt("0x"+g.mul),mul=Array.from({length:n},(_,i)=>i).filter(i=>(m>>BigInt(i))&1n);if(v[0])toggle(mul);for(let i=0;i<n;i++)if(v[i+1])toggle([...mul,i])}}
   for(let t of S){if(t.includes(","))throw Error("nonlinear remainder");if(t==="")raw[0]^=1;else raw[Number(t)+1]^=1}
   const g=chart.gauge;let support=vs.filter((_,i)=>claim[i+1]);let rhs=claim[0],lift=support.slice();if(lift.length%2){if(lift.includes(g))lift=lift.filter(x=>x!==g);else lift.push(g)}lift.sort((a,b)=>a-b);out.push({index:ci,guarded:{support,rhs},root:{support:lift,rhs},rawParents:c.why.quadraticCombination.length})
  }if(!reduces([...B,raw],claim))throw Error("affine not in span");if(reduces(B,claim))throw Error("not independent");B.push(claim);
 }else if(c.kind==="semijoin"){let a=T[c.i],b=T[c.j];for(let [X,Y,rem] of [[a,b,c.removedA],[b,a,c.removedB]])for(let w of rem){if(!X.W.includes(w)||Y.W.some(z=>{counts.semijoin++;return project(X,w,c.Q)===project(Y,z,c.Q)}))throw Error("bad join deletion")}a.W=a.W.filter(w=>!c.removedA.includes(w));b.W=b.W.filter(w=>!c.removedB.includes(w))}
 else if(c.kind==="affine-image"){let t=T[c.i];for(let b of c.basis)if(!reduces(B,vec(b)))throw Error("basis import");for(let w of c.removed){let rows=B.slice();for(let j=0;j<t.S.length;j++){let a=Array(n+1).fill(0);a[0]=(w>>j)&1;a[t.S[j]+1]=1;rows.push(a)}let one=Array(n+1).fill(0);one[0]=1;if(!t.W.includes(w)||!reduces(rows,one))throw Error("bad affine-image deletion")}t.W=t.W.filter(w=>!c.removed.includes(w))}
 else throw Error("type");
 }
 let words=T.reduce((a,t)=>a+t.W.length,0);if(words!==h.final.words||B.length!==h.final.rank)throw Error("final mismatch");
 // Prove rank of the unconditional lifted equations (not relative to all previously available identities).
 const L=[];for(let v of out){let a=Array(n+1).fill(0);a[0]=v.root.rhs;for(let j of v.root.support)a[vs.indexOf(j)+1]=1;if(reduces(L,a))throw Error("lift dependence");L.push(a)}
 const guard={kind:"global-complement-gauge",port:chart.gauge,value:0},hash=sha(JSON.stringify(guard)+"\n");
 const certBody={model:"STRICT-EB4-v1",instance:r.id,N:r.N,guard,guardSHA256:hash,residual:r.native.summary.chart.hash,originalPortIds:vs,sourceParents:["423e8cfc2d0f8ac2c96a5074ffe12d104fcc087b","37a7cd4b974abf93b6d2db1630a5a8f3dd04fcd0","62d9765e0be91e8f9f9a78001965438e3b8dc3e4"],affineExports:out,rank:B.length,words,counts};
 return {...certBody,certificateSHA256:sha(JSON.stringify(certBody)+"\n")};
}
const code=fs.readFileSync(process.argv[4],'utf8');const sha=new Function(code.slice(code.indexOf('function sha('),code.indexOf('function run('))+';return sha')();const dat=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),hy=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));console.log(JSON.stringify(hy.map(h=>replay(dat.find(r=>r.id===h.id),h,sha)),null,2));
