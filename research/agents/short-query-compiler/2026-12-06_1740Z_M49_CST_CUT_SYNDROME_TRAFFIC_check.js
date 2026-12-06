"use strict";
function check(){
 let counts={rank:0,uniform:0,splice:0,distance:0,star:0,weight:0,entropy:0};
 const ok=(v,k)=>{if(!v)throw Error(k);counts[k]++};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const syn=(h,x)=>h.reduce((s,row,i)=>s|((pop(row&x)&1)<<i),0);
 for(let M=2;M<=5;M++){
   const N=1<<M,full=N-1;
   for(let h0=0;h0<N;h0++)for(let h1=0;h1<N;h1++){
     const H=[h0,h1],C=Array.from({length:N},(_,x)=>x).filter(x=>syn(H,x)===0);
     const dual=[0,h0,h1,h0^h1];
     const d=Math.min(M+1,...C.filter(x=>x).map(pop)),dd=Math.min(M+1,...dual.filter(x=>x).map(pop));
     for(let A=0;A<N;A++){
       let B=full^A,U=new Set(),V=new Set(),labels=new Map();
       for(let x=0;x<N;x++){U.add(syn(H,x&A));V.add(syn(H,x&B))}
       const I=[...U].filter(z=>V.has(z)),r=Math.log2(I.length);
       ok(r===Math.log2(U.size)+Math.log2(V.size)-Math.log2(new Set(Array.from({length:N},(_,x)=>syn(H,x))).size),"rank");
       for(let x of C){const z=syn(H,x&A);labels.set(z,(labels.get(z)||0)+1)}
       ok(labels.size===I.length&&[...labels.values()].every(k=>k===C.length/I.length),"uniform");
       if(pop(A)<Math.min(d,dd))ok(r===pop(A),"distance");
       for(let x of C)for(let y of C){
         ok((syn(H,(x&A)|(y&B))===0)===(syn(H,x&A)===syn(H,y&A)),"splice");
       }
       if(C.length<=4){
         for(let f=0;f<(1<<C.length);f++){
           let ct=[new Map(),new Map()],ns=[0,0];
           C.forEach((x,i)=>{let a=(f>>i)&1,z=syn(H,x&A);ns[a]++;ct[a].set(z,(ct[a].get(z)||0)+1)});
           const entropy=cs=>{let N=cs.reduce((a,b)=>a+b,0);return cs.reduce((s,k)=>k?s-k/N*Math.log2(k/N):s,0)};
           const h=entropy(ns),cond=ct.reduce((s,c,i)=>s+(ns[i]?ns[i]/C.length*entropy([...c.values()]):0),0);
           ok(cond+1e-10>=Math.max(0,r-h),"entropy");
         }
       }
     }
   }
 }
 for(let M=2;M<=8;M++){
   const N=1<<M;
   for(let A=0;A<N;A++)for(let x=0;x<N;x++){
     const center=A&1,opp=center?((N-1)^A):A; let recovered=0,seen=0;
     for(let i=1;i<M;i++){
       if(((A>>i)&1)!==center){seen|=1<<i;recovered|=x&(1<<i)}
     }
     ok(seen===opp&&recovered===(x&opp),"star");
   }
   for(let a=0;a<M;a++)for(let b=0;b<M;b++)for(let D=1;D<=M;D++){
     let crossings=0;for(let j=1;j<D;j++)if((a<j)!==(b<j))crossings++;
     ok(crossings===Math.abs(Math.min(a,D-1)-Math.min(b,D-1)),"weight");
   }
 }
 return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}
}
console.log(JSON.stringify(check(),null,2));
