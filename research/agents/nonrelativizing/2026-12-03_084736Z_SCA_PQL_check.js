// SCA-PQL-1 finite checks, Node.js (no dependencies).
"use strict";
let embedding=0, depth=0, descent=0, ramp=0;
function tuples(f, prefix=[], out=[]){
 if(prefix.length===f.length){out.push(prefix);return out;}
 for(let i=0;i<f[prefix.length];i++)tuples(f,[...prefix,i],out);
 return out;
}
function game(f, value, p=[]){
 if(p.length===f.length)return value(p);
 let a=[];for(let j=0;j<f[p.length];j++)a.push(game(f,value,[...p,j]));
 return p.length%2===0?Number(a.some(Boolean)):Number(a.every(Boolean));
}
function check(x){if(!x)throw Error("discrepancy");}
for(let k=2;k<=4;k++){
 for(const f of tuples(Array(k).fill(3)).map(x=>x.map(y=>y+1))){
  const a=tuples(f), m=a.length;if(m>12)continue;
  const F=f.map(x=>2**Math.ceil(Math.log2(x)));
  const index=new Map(a.map((p,i)=>[p.join(","),i]));
  for(let t=0;t<2**m;t++){
   const v=p=>(t>>index.get(p.join(",")))&1;
   const expanded=p=>{
    let i=p.findIndex((x,j)=>x>=f[j]);
    return i<0?v(p):i%2; // first invalid: OR neutral 0; AND neutral 1
   };
   check(game(f,v)===game(F,expanded));embedding++;
  }
 }
}
for(let k=2;k<=60;k++)for(let ell=0;ell<=k;ell++)for(let u=0;u<=1;u++){
 const J=ell===0?Math.floor(k/2):Math.max(0,Math.floor((k-ell+u)/2));
 if(!J)continue;
 const d0=ell===0?2:ell+1;
 const allowed=ell===0||u?k:k-1;
 check(d0+2*(J-1)<=allowed);
 check(d0+2*J>allowed);depth++;
}
for(let s=2;s<=5;s++)for(let J=1;J<=5;J++)for(let n=2;n<=10;n++){
 let cap=BigInt(n)**(BigInt(s)**BigInt(J))-1n;
 // Exact consequence of strict cap: a chain of J valid padded decoders
 // with bottom query >=n would force top length >=n^(s^J).
 let min=BigInt(n);for(let j=0;j<J;j++)min=min**BigInt(s);
 check(cap<min);descent++;
}
function walk(path,T){
 if(path.length===T+1){
  const L=Math.max(...path), C=path.reduce((a,b)=>a+b,0);
  check(C>=L*(L+1)/2);ramp++;return;
 }
 for(let h=Math.max(0,path.at(-1)-1);h<=path.at(-1)+1;h++)walk([...path,h],T);
}
for(let t=0;t<=9;t++)walk([0],t);
const result={embedding,depth,descent,ramp,discrepancies:0}; 
if(typeof console!=="undefined")console.log(JSON.stringify(result));
