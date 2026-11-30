const run=function(){
 const assert=(x,m="assert")=>{if(!x)throw Error(m)};
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 const lit=(l,x)=>x[Math.abs(l)]^Number(l<0);
 function table(F){let a=[];for(let u=0;u<8;u++){let c=0;for(let z=0;z<8;z++){let x=[0,...Array.from({length:3},(_,i)=>u>>i&1),...Array.from({length:3},(_,i)=>z>>i&1)];if(F([1,2,3],4,5,6).every(r=>r.some(l=>lit(l,x))))c++}a.push(BigInt(c))}return a}
 const S0=table(S),P0=table(P);
 const index=(a,b,c)=>a+2*b+4*c;
 const weight=(a,b,c)=>a||b||c?P0[7-index(a,b,c)]:0n;
 const pair=(u,v,w,z)=>weight(0,u,z)*weight(1-z,v,w);
 const f=(u,v,w)=>pair(u,v,w,0)+pair(u,v,w,1);
 const A=Array.from({length:8},(_,i)=>f(i&1,i>>1&1,i>>2&1));
 const wheel=2n*S0[1]*S0[7];
 assert(wheel===24n&&S0[0]===0n);
 let qfactor=0n;for(let p=0;p<2;p++)for(let q=0;q<2;q++){let z=1n;for(let a=0;a<2;a++)for(let b=0;b<2;b++)z*=weight(1,p^a,q^b);qfactor+=z}
 assert(qfactor===360n);
 const core=Array.from({length:8},(_,i)=>[1,2,3].map(v=>i>>(v-1)&1?-v:v));
 const yes=core.map(r=>r.slice());yes[7]=yes[0].slice();
 function coreSum(F){let sum=0n;for(let a=0;a<8;a++){let x=[0,...Array.from({length:3},(_,i)=>a>>i&1)],z=1n;for(let r of F){let v=r.map(l=>lit(l,x));z*=f(...v)**2n}sum+=z}return sum}
 const c0=coreSum(core),c1=coreSum(yes);assert(c0===0n&&c1>0n);
 let bruteCore=0n,coreWords=0;
 for(let a=0;a<65536;a++){let z=1n;for(let i=0;i<8;i++){let [u,v,w]=yes[i].map(l=>Number(l>0));z*=pair(u,v,w,a>>(2*i)&1)*pair(u,v,w,a>>(2*i+1)&1)}bruteCore+=z;coreWords++}
 assert(bruteCore===c1);
 let extra=0n,bruteExtra=0n;for(let v=0;v<2;v++)for(let w=0;w<2;w++){extra+=f(1,v,w)**2n;for(let a=0;a<2;a++)for(let b=0;b<2;b++)bruteExtra+=pair(1,v,w,a)*pair(1,v,w,b)}
 assert(extra===bruteExtra);
 let out=[];
 for(let g of [0,4,16,64,256]){
  let o=12*(8+g)+12; // 4 split clauses per original clause plus 4 s guard rows, 3 occurrences per row
  let n=11*o;
  let v=(wheel**BigInt(o))*(P0[0]**BigInt(o/3))*qfactor*c1*(extra**BigInt(g));
  out.push({extra:g,n,o,SATcount:v.toString(),SATcountBitLength:v.toString(2).length,UNSATcount:"0",K2Saturated:v>=BigInt(n)*BigInt(n)})
 }
 return {status:"PASS",S:S0.map(String),P:P0.map(String),pairWeights:A.map(String),wheel:String(wheel),qfactor:String(qfactor),coreNO:String(c0),coreYES:String(c1),extraFactor:String(extra),coreWords,extraWords:16,common:out};
};
console.log(JSON.stringify(run(),null,2));
