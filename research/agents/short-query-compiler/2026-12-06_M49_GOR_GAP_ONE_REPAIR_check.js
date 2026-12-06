"use strict";
function checks(){
 let seed=49;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const assert=(b)=>{if(!b)throw Error("check failed")};let counts={energy:0,repair:0,guard:0,rank:0};
 const bit=(x,i)=>(x>>i)&1;
 const sat=(c,x)=>c.some(l=>bit(x,Math.abs(l)-1)===(l>0?1:0));
 const cost=(F,x)=>F.reduce((s,c)=>s+!sat(c,x),0);
 const occ=F=>{let a=[];F.forEach((c,j)=>c.forEach(l=>a.push({j,v:Math.abs(l)-1,sign:l>0?1:0})));return a};
 const groups=(a,n)=>Array.from({length:n},(_,v)=>a.map((o,i)=>o.v===v?i:-1).filter(i=>i>=0));
 const rank=rows=>{rows=rows.slice();let r=0;for(let j=0;j<rows.length;j++){let k=rows.findIndex((x,i)=>i>=r&&bit(x,j));if(k<0)continue;[rows[k],rows[r]]=[rows[r],rows[k]];for(let i=r+1;i<rows.length;i++)if(bit(rows[i],j))rows[i]^=rows[r];r++}return r};
 for(let t=0;t<100;t++){let n=3,F=Array.from({length:1+rnd(4)},()=>Array.from({length:1+rnd(2)},()=>{let v=1+rnd(n);return rnd(2)?v:-v}));let a=occ(F),L=a.length,G=groups(a,n),opt=Math.min(...Array.from({length:1<<n},(_,x)=>cost(F,x))),h=Math.max(1,...G.map(g=>Math.floor(g.length/2))),minE=Infinity,minDist=Infinity;
 for(let z=0;z<(1<<L);z++){let E=0;for(let j=0;j<F.length;j++){let ids=a.map((o,i)=>o.j===j?i:-1).filter(i=>i>=0);let violated=ids.every(i=>bit(z,i)!==a[i].sign);E+=+violated;let rows=ids.map((i,k)=>(1<<k)^(bit(z,i)!==a[i].sign?1<<((k+1)%ids.length):0));assert(ids.length-rank(rows)===+violated);counts.rank++}
 for(let g of G){if(!g.length)continue;let tr=g.reduce((s,i,k)=>s+(bit(z,i)&&!bit(z,g[(k+1)%g.length])?1:0),0);let rows=g.map((i,k)=>1<<(bit(z,i)?(k+1)%g.length:k));assert(g.length-rank(rows)===tr);counts.rank++;E+=tr}
 minE=Math.min(minE,E);counts.energy++}
 assert(minE<=opt&&opt<=h*minE);
 for(let mask=0;mask<(1<<L);mask++){let touched=new Set(a.filter((o,i)=>bit(mask,i)).map(o=>o.j));let rhs=false,lhs=false;for(let x=0;x<(1<<n);x++){if(F.every((c,j)=>touched.has(j)||sat(c,x)))rhs=true;for(let z=0;z<(1<<L);z++){if(a.every((o,i)=>bit(mask,i)||bit(z,i)===bit(x,o.v))&&F.every((c,j)=>a.some((o,i)=>o.j===j&&bit(z,i)===o.sign))){lhs=true;break}}}assert(lhs===rhs);if(lhs)minDist=Math.min(minDist,a.reduce((s,o,i)=>s+bit(mask,i),0));counts.repair++}assert(minDist===opt)
 }
 for(let t=0;t<100;t++){let n=3,F=Array.from({length:1+rnd(4)},()=>Array.from({length:1+rnd(3)},()=>{let v=1+rnd(n);return rnd(2)?v:-v}));let s=n+1,next=s,G=[[-s]];for(let c of F){if(c.length<=2)G.push([s,...c]);else{let y=++next;G.push([s,c[0],y],[-y,c[1],c[2]])}}let opt=Math.min(...Array.from({length:1<<n},(_,x)=>cost(F,x)));let optG=Math.min(...Array.from({length:1<<next},(_,x)=>cost(G,x)));assert(optG===Math.min(1,opt));assert(cost(G,1<<(s-1))===1);counts.guard++}
 return counts;
}
console.log(JSON.stringify(checks()));
