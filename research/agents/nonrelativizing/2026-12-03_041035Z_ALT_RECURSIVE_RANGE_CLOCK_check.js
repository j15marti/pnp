'use strict';
function run(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let nsum=0,ngame=0,nledger=0,seed=918273;
 function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 const sum=a=>a.reduce((x,y)=>x+y,0);
 function sumgame(a,target,rel,q,pol){
   if(!q||!a.length)return rel(sum(a),target);
   const mid=Math.ceil(a.length/2), parts=[a.slice(0,mid),a.slice(mid)];
   for(let x=0;x<=2*parts[0].length;x++)for(let y=0;y<=2*parts[1].length;y++){
     const vals=[x,y], good=rel(x+y,target);
     if(pol===0){
       if(good&&parts.every((p,i)=>sumgame(p,vals[i],(u,v)=>u===v,q-1,1)))return true;
     }else{
       if(!good&&!parts.some((p,i)=>sumgame(p,vals[i],(u,v)=>u!==v,q-1,0)))return false;
     }
   }
   return pol===1;
 }
 for(let n=1;n<=5;n++)for(let bits=0;bits<2**n;bits++){
   let a=Array.from({length:n},(_,i)=>1+((bits>>i)&1));
   for(let t=0;t<=2*n+1;t++)for(let rel of [(u,v)=>u===v,(u,v)=>u!==v,(u,v)=>u<=v,(u,v)=>u>v])for(let q=0;q<=2;q++)for(let pol=0;pol<2;pol++){
     assert(sumgame(a,t,rel,q,pol)===rel(sum(a),t),"sum");nsum++;
   }
 }
 function image(a,rel){let x=0;for(let s=0;s<2;s++)if((a>>s)&1)x|=(rel>>(2*s))&3;return x}
 for(let trial=0;trial<120;trial++){
   const H=2+rnd(5), c=Array.from({length:H},()=>1+rnd(2)), R=Array.from({length:H},()=>rnd(16)), A=[rnd(4)];
   for(let i=0;i<H;i++)A.push(image(A[i],R[i]));
   const W=sum(c), families=Array.from({length:2},()=>Array.from({length:H+1},()=>1+rnd(15)));
   const caps=[W];
   for(let j=0;j<2;j++){
     const cuts=[0,...Array.from({length:H-1},(_,i)=>i+1).filter(i=>(families[j][i]>>A[i])&1),H];
     const G=Math.max(...cuts.slice(1).map((t,i)=>sum(c.slice(cuts[i],t))));
     caps.push(Math.ceil(caps[j]/2)+G);
   }
   const cache=new Map(),wc=new Map();
   function weigh(s,t,j,pol){const key=[s,t,j,pol].join(",");if(!wc.has(key))wc.set(key,sumgame(c.slice(s,t),caps[j+1],pol===0?(u,v)=>u<=v:(u,v)=>u>v,2-j,pol===0?1:0));return wc.get(key)}
   function game(s,t,a,P,j,pol){
     const key=[s,t,a,P,j,pol].join(",");if(cache.has(key))return cache.get(key);
     let result;
     if(j===2){
       let x=a;for(let i=s;i<t;i++)x=image(x,R[i]);
       result=((P>>x)&1)!==0;
       // Deliberately arbitrary on invalid geometry: the guard, not this result, must protect correctness.
       if(sum(c.slice(s,t))>caps[j])result=pol===1;
     }else{
       const banks=[[]];
       for(let u=s+1;u<t;u++)for(let d=0;d<4;d++)if((families[j][u]>>d)&1)banks.push([u,d]);
       result=pol===1;
       for(let bank of banks){
         const ts=bank.length?[s,bank[0],t]:[s,t], starts=bank.length?[a,bank[1]]:[a];
         let clauses=[];
         for(let i=0;i<starts.length;i++){
           const s0=ts[i],t0=ts[i+1],last=i===starts.length-1;
           const g= t0-s0<=caps[j+1] && weigh(s0,t0,j,0);
           assert(weigh(s0,t0,j,1)===!weigh(s0,t0,j,0),"dual");
           const child=last?P:(pol===0?1<<bank[1]:15^(1<<bank[1]));
           const sem=game(s0,t0,starts[i],child,j+1,1-pol);
           clauses.push(pol===0?g&&sem:!g||sem);
         }
         const b=pol===0?clauses.every(Boolean):clauses.some(Boolean);
         if(pol===0&&b){result=true;break}
         if(pol===1&&!b){result=false;break}
       }
     }
     cache.set(key,result);return result;
   }
   for(let P=0;P<16;P++)for(let pol=0;pol<2;pol++){
     assert(game(0,H,A[0],P,0,pol)===!!((P>>A[H])&1),"integrated game");ngame++;
   }
 }
 for(let i=0;i<10000;i++){
   const r=1+rnd(12), d=Array.from({length:r},()=>rnd(100)/100), eta=Array.from({length:r},()=>rnd(600)/100), omega=rnd(1000)/100, v=rnd(200)/100;
   const z=Math.max(v,...d,(omega+sum(d))/(r+1),...eta.map((e,j)=>(e+sum(d.slice(j+1)))/(r-j)));
   let m=omega;
   for(let j=0;j<r;j++){m=Math.max(0,m-(z-d[j]),eta[j]);assert((m+v)/(r-j+1)<=z+1e-9,"sum resource");nledger++}
   assert(m<=z+1e-9,"terminal");
 }
 return {sumChecks:nsum,rootGameChecks:ngame,ledgerChecks:nledger,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
