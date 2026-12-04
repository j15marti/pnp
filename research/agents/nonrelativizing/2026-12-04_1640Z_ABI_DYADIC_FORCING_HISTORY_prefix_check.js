'use strict';
function check(){
 let seed=16402026;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+": "+a+" != "+b)};
 function prefixMask(mask,l){for(let b=0;b<l;b++)if(!(mask>>b&1))return (mask&~((1<<(b+1))-1))|(1<<b);return -1}
 const ev=(terms,i)=>[...terms].reduce((z,m)=>z^+((i&m)===m),0);
 function xorInto(s,m){if(s.has(m))s.delete(m);else s.add(m)}
 function mul(a,b){let s=new Set;for(const x of a)for(const y of b)xorInto(s,x|y);return s}
 function mobius(v,l){let a=v.slice();for(let b=0;b<l;b++)for(let j=0;j<a.length;j++)if(j>>b&1)a[j]^=a[j^(1<<b)];return new Set(a.flatMap((v,i)=>v?[i]:[]))}
 function zeroOnPrefix(s,t,l){
  for(let b=0;b<l;b++)if(t>>b&1){let low=(1<<b)-1,a=t&~((1<<(b+1))-1),r=new Set;
    for(const m of s)if((m&~low&a)===(m&~low))xorInto(r,m&low);
    if(r.size)return false;
  }return true;
 }
 let prefixChecks=0,identityChecks=0,valid=0,mutants=0,hardChecks=0;
 for(let l=1;l<=9;l++)for(let m=0;m<1<<l;m++){let sum=0,p=prefixMask(m,l);for(let t=0;t<1<<l;t++){eq(sum,p<0?0:+((p&t)===p),"prefix monomial");sum^=+((t&m)===m);prefixChecks++}}
 for(let trial=0;trial<800;trial++){
   let l=1+rnd(6),d=1+rnd(4),h=rnd(1<<l),x0=rnd(1<<d);
   let F=Array.from({length:d},()=>Array.from({length:rnd(8)},()=>{let st=0;for(let k=0;k<rnd(3);k++)st|=1<<rnd(d);return [rnd(1<<l),st]}));
   const ff=(i,x)=>F.reduce((out,terms,j)=>out|(terms.reduce((a,[tm,sm])=>a^+((tm&i)===tm&&(sm&x)===sm),0)<<j),0);
   let rs=[],x=x0;for(let i=0;i<1<<l;i++){let y=ff(i,x);rs.push(x^y);x=y}
   let R=Array.from({length:d},(_,j)=>mobius(rs.map(z=>z>>j&1),l));
   if(trial%2===1&&h>0){let j=rnd(d),i=rnd(h);let r=rs.map((z,k)=>(z>>j&1)^+(k===i));R[j]=mobius(r,l);mutants++}
   let X=R.map((r,j)=>{let s=new Set;if(x0>>j&1)s.add(0);for(const m of r){let p=prefixMask(m,l);if(p>=0)xorInto(s,p)}return s});
   let defects=F.map((terms,j)=>{let s=new Set(R[j]);for(const m of X[j])xorInto(s,m);for(const [tm,sm] of terms){let a=new Set([tm]);for(let k=0;k<d;k++)if(sm>>k&1)a=mul(a,X[k]);for(const m of a)xorInto(s,m)}return s});
   let algebra=defects.every(s=>zeroOnPrefix(s,h,l)),brute=true;
   for(let i=0;i<h;i++){let x=X.reduce((z,s,j)=>z|(ev(s,i)<<j),0),r=R.reduce((z,s,j)=>z|(ev(s,i)<<j),0);if((r^x)!==ff(i,x)){brute=false;break}}
   eq(algebra,brute,"symbolic defect");eq(algebra,trial%2===0||h===0,"expected certificate");identityChecks++;valid+=+algebra;
 }
 for(let m=2;m<=13;m++){
   let t=1<<m,x=0,r0=[],r1=[];
   for(let i=0;i<t;i++){eq(x,(1^(i&1))^+(i<2),"simple history");let y=1^x^(x&(i&1));if(i%2===0)r0.push(y);else r1.push(y^x);x=y;hardChecks++}
   eq(x,1,"terminal");eq(mobius(r0,m-1).size,1<<(m-1),"A=0 dense");eq(mobius(r1,m-1).size,(1<<(m-1))-1,"A=I dense");
 }
 return {prefixChecks,identityChecks,valid,mutants,hardChecks,discrepancies:0};
}
console.log(JSON.stringify(check()));
