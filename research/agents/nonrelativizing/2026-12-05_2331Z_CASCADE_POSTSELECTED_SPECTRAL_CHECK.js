"use strict";
function check(){
 let checks=0, distributions=0, spectra=0;
 const ok=(v)=>{checks++;if(!v)throw Error("failed assertion "+checks)};
 // All four-output lists with size <=2, plus rejected seed. Three uniform seeds.
 const choices=[null,...Array.from({length:16},(_,i)=>i).filter(i=>i.toString(2).replace(/0/g,"").length<=2)];
 for(const x of choices)for(const y of choices)for(const z of choices){
   const rows=[x,y,z].filter(a=>a!==null),a=[0,0,0,0];if(!rows.length)continue;
   for(const mask of rows)for(let i=0;i<4;i++)a[i]+=(mask>>i)&1;
   const sum=a.reduce((u,v)=>u+v,0);ok(sum<=2*rows.length);
   for(let k=0;k<81;k++){let t=k;const est=a.map(v=>{const d=t%3;t=Math.floor(t/3);return v*[1,2,4][d]});
    const order=[0,1,2,3].sort((i,j)=>est[j]-est[i]||i-j);
    for(let i=0;i<4;i++)ok((i+1)*a[order[i]]<=4*sum);
   }distributions++;
 }
 // All ternary Walsh words of length 8. Exact dyadic spectral sampling.
 const parity=x=>x.toString(2).replace(/0/g,"").length%2;
 for(let k=0;k<3**8;k++){
   let t=k;const f=Array.from({length:8},()=>{const d=t%3;t=Math.floor(t/3);return d-1});
   const E=f.reduce((a,b)=>a+b*b,0);if(!E)continue;
   const W=Array.from({length:8},(_,y)=>f.reduce((a,b,u)=>a+b*(parity(u&y)?-1:1),0));
   const weights=W.map(x=>x*x);const Z=8*E,D=2**Math.ceil(Math.log2(Z));
   ok(weights.reduce((a,b)=>a+b,0)===Z);ok(Z<=D&&D<2*Z);
   const hit=Array(8).fill(0);let misses=0;
   for(let r=0;r<D;r++){let v=r,y=0;while(y<8&&v>=weights[y]){v-=weights[y];y++;}if(y===8)misses++;else hit[y]++;}
   ok(misses===D-Z);
   for(let y=0;y<8;y++){ok(hit[y]===weights[y]);ok(2*hit[y]*Z>=weights[y]*D);}
   spectra++;
 }
 // Sharp uniform-guess and rare-event escape when acceptance knows target.
 for(let n=1;n<=16;n++){const M=2**n;ok(M*(1/M)===1);ok(1/M<1||n===0);}
 return {checks,distributions,spectra};
}
console.log(check());
