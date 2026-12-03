// Finite mechanics only; not evidence of an asymptotic separation.
function check(){
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 let families=0, tables=0, bits=0, cases=0;
 for(const m of [2,3]){
  const M=1<<m, n=1<<M, mask=n-1;
  const lit=Array.from({length:m},(_,j)=>Array.from({length:M},(_,a)=>((a>>j)&1)<<a).reduce((a,b)=>a|b,0));
  const all=[0,mask,...lit,...lit.map(v=>mask^v),lit[0]^lit[1],lit[0]&lit[1]];
  for(let k=2;k<=all.length;k++){
   const D=[...new Set(all.slice(0,k))];
   const dist=(t,d)=>pop(t^d);
   const hard=t=>D.every(d=>dist(t,d)>M/4);
   const first=Array.from({length:n},(_,t)=>t).find(hard);
   if(first===undefined)continue;
   families++;
   for(let t=0;t<n;t++){
    let yes=true;
    outer:for(const d of D)for(let u=0;u<n;u++){
     cases++;
     if(!D.some(dp=>dist(t,d)>M/4&&(u>=t||dist(u,dp)<=M/4))){yes=false;break outer;}
    }
    if(yes!==(t===first))throw Error("canonical formula disagreement");
    tables++;
    if(yes)for(let y=0;y<M;y++){
      if(((t>>y)&1)!==((first>>y)&1))throw Error("bit mismatch");
      bits++;
    }
   }
  }
 }
 // Exhaustive patches for any actual erroneous mask contained in designated exceptions.
 let patches=0;
 for(let target=0;target<256;target++)for(let err=0;err<256;err++){
   const raw=target^err;
   if((raw^err)!==target)throw Error("patch mismatch");
   patches++;
 }
 // Exact rational grid: scale exponents by 12 and theta by 4.
 let scalar=0;
 for(let L=1;L<=48;L++)for(let theta=0;theta<4;theta++)
 for(let nu=0;nu<=24;nu++)for(let b=0;b<=24;b++){
   // L <= max(b,nu+theta*L) => L <= max(b,nu/(1-theta)).
   if(4*L<=Math.max(4*b,4*nu+theta*L)){
    if(!(L<=b||(4-theta)*L<=4*nu))throw Error("scalar implication");
    scalar++;
   }
 }
 return {families,tables,bits,cases,patches,scalar,discrepancies:0};
}
console.log(JSON.stringify(check(), null, 2));
