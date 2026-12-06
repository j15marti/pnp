"use strict";
// Finite checks; not an asymptotic proof or a SAT performance test.
function runChecks(){
 const counts={flatCells:0,flatClosure:0,leafBalance:0,goodRowImplication:0,tailControls:0,quadraticFlats:0,weightedCutControls:0};
 function check(b){if(!b)throw Error("assertion failure "+JSON.stringify(counts))}
 let seed=314159265; function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed} 
 function pop(x){let z=0;while(x){x&=x-1;z++}return z}
 function parity(x){return pop(x)&1}
 function span(rows){let s=new Set([0]);for(const a of rows){for(const v of [...s])s.add(v^a)}return [...s]}
 function rankOne(n,u,v){let x=0;for(let i=0;i<n;i++)if((u>>i)&1)x|=v<<(i*n);return x}
 for(let it=0;it<100;it++){
   let D=6,g=it%5,r=1+(it%3), gates=[];
   for(let j=0;j<g;j++)gates.push([rng()%(1<<(D+j)),rng()&1,rng()%(1<<(D+j)),rng()&1]);
   let outputs=Array.from({length:r},()=>[rng()%(1<<(D+g)),rng()&1]);
   let cells=new Map();
   for(let x=0;x<(1<<D);x++){
     let z=x,key=0;
     for(let j=0;j<g;j++){
       const [a,c,b,d]=gates[j]; let l=parity(a&z)^c,rr=parity(b&z)^d;
       key|=l<<j; z|=(l&rr)<<(D+j);
     }
     let val=0;outputs.forEach(([a,b],j)=>val|=(parity(a&z)^b)<<j);
     key|=val<<g;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(x);
   }
   for(const cell of cells.values()){
     const base=cell[0], W=cell.map(x=>x^base), set=new Set(W);
     check(cell.length>=2**Math.max(0,D-g-r));counts.flatCells++;
     for(const a of W)for(const b of W){check(set.has(a^b));counts.flatClosure++}
     for(let p=0;p<1<<D;p++){
       let H=W.filter(x=>(x&p)===0);
       for(let q=0;q<1<<D;q++){
         let ones=H.filter(x=>parity(x&q)).length;
         check(ones===0||ones*2===H.length);counts.leafBalance++;
       }
     }
   }
 }
 for(let n=2;n<=3;n++){
   const D=n*n, lim=1<<n;
   for(let it=0;it<24;it++){
     const L=span(Array.from({length:it%5},()=>rng()%(1<<D)));
     const dist=Array.from({length:1<<D},(_,x)=>Math.min(...L.map(y=>pop(x^y))));
     for(let k=1;k<=n;k++)for(let t=0;t<=n*n;t++){
       let V=[],bad=0;
       for(let v=0;v<lim;v++){
         let good=0;for(let u=0;u<lim;u++)good+=Number(dist[rankOne(n,u,v)]<=t);
         if(good>lim/2)V.push(v);bad+=lim-good;
       }
       check(2*bad>=(lim-V.length)*lim);counts.tailControls++;
       let count=0,g=Math.floor(n/k);
       for(let z=0;z<(1<<(k*n));z++){
         let T=0,all=true;
         for(let j=0;j<k;j++){
           let v=(z>>(j*n))&(lim-1);all=all&&V.includes(v);
           for(let i=j*g;i<(j+1)*g;i++)T|=v<<(i*n);
         }
         if(dist[T]<=2*k*t)count++;
         if(all){check(dist[T]<=2*k*t);counts.goodRowImplication++}
       }
       check(V.length**k<=count);counts.tailControls++;
     }
   }
 }
 // Nondegenerate quadratic on four coordinates: all isotropic linear flats have dim <=2.
 for(let mask=1;mask<1<<16;mask+=2){
   let W=[];for(let i=0;i<16;i++)if(mask&(1<<i))W.push(i);
   if(W.some(a=>W.some(b=>!(mask&(1<<(a^b))))))continue;
   const polar=(a,b)=>(((a&1)*((b>>1)&1))^((b&1)*((a>>1)&1))^(((a>>2)&1)*((b>>3)&1))^(((b>>2)&1)*((a>>3)&1)));
   if(W.every(a=>W.every(b=>polar(a,b)===0))){check(W.length<=4);counts.quadraticFlats++}
 }
 // Cauchy weighted event controls with integer arithmetic.
 for(let i=0;i<10000;i++){
   let a=Array.from({length:5},()=>1+rng()%16),h=a.map(()=>rng()&1);
   let num=0,den=a.reduce((x,y)=>x*y,1);
   for(let j=0;j<a.length;j++)num+=h[j]*den/a[j];
   check(num*a.reduce((x,y)=>x+y,0)>=h.reduce((x,y)=>x+y,0)**2*den);counts.weightedCutControls++;
 }
 return counts;
}
console.log(JSON.stringify(runChecks(),null,2));
