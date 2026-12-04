'use strict';
// Finite checker only: exhaustive baseline model finding, not the production SCC implementation.
function checker(){
 let state=20261204; const rng=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n;};
 const bit=(x,i)=>(x>>>i)&1, parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
 const valid=(x,cs)=>cs.every(c=>c.some(([i,v])=>bit(x,i)===v));
 const syn=(x,rs)=>rs.reduce((a,r,i)=>a|(parity(x&r)<<i),0);
 function solve(n,cs,rs,t){
   let x0=0;while(x0<(1<<n)&&!valid(x0,cs))x0++;if(x0===(1<<n))return -1;
   if(syn(x0,rs)===t)return x0;
   const reach=Array.from({length:n},(_,i)=>1<<i), bad=[], banned=[];
   for(const c of cs){const l=c.map(([i,v])=>[i,v^bit(x0,i)]);
    if(l.length===1){banned.push(l[0][0]);continue;}
    const [[i,v],[j,w]]=l;if(v&&w)throw Error("invalid baseline");
    if(!v&&!w)bad.push([i,j]);else if(!v)reach[i]|=1<<j;else reach[j]|=1<<i;
   }
   for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(bit(reach[i],k))reach[i]|=reach[k];
   const cl=[...new Set(reach)];
   function visit(start,depth,y){if(!banned.some(i=>bit(y,i))&&!bad.some(([i,j])=>bit(y,i)&&bit(y,j))&&syn(y^x0,rs)===t)return y^x0;
    if(depth===rs.length)return -1;
    for(let j=start;j<cl.length;j++){const a=visit(j+1,depth+1,y|cl[j]);if(a>=0)return a;}return -1;
   }return visit(0,0,0);
 }
 let cases=0,targets=0,yes=0;
 for(let n=1;n<=7;n++)for(let k=0;k<250;k++){
  const cs=Array.from({length:rng(2*n+1)},()=>Array.from({length:1+rng(2)},()=>[rng(n),rng(2)]));
  const rs=Array.from({length:rng(4)},()=>rng(1<<n));
  const ms=Array.from({length:1<<n},(_,i)=>i).filter(x=>valid(x,cs));
  for(let t=0;t<(1<<rs.length);t++){const expected=ms.some(x=>syn(x,rs)===t),got=solve(n,cs,rs,t);
   if((got>=0)!==expected||(got>=0&&(!valid(got,cs)||syn(got,rs)!==t)))throw Error("syndrome mismatch");
   targets++;yes+=+expected;
  }cases++;
 }
 for(let k=0;k<16;k++){const [a,b,z,w]=[0,1,2,3].map(i=>bit(k,i));const ok=(!z||a)&&(!z||b)&&(!a||w)&&(!b||w)&&!(a^b^z^w);if(Boolean(ok)!==(z===(a&b)&&w===(a|b)))throw Error("gate");}
 for(let r=1;r<=8;r++)if(solve(r,[],Array.from({length:r},(_,i)=>1<<i),(1<<r)-1)!==(1<<r)-1)throw Error("tightness");
 return {cases,targets,yes,gateRows:16,tightnessCases:8,discrepancies:0};
}
console.log(JSON.stringify(checker()));
