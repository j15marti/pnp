'use strict';
function check(){
 let spectral=0,heavy=0,affine=0,shift=0,param=0,leak=0;const assert=(b)=>{if(!b)throw Error("failed")};
 const parity=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
 const sign=x=>1-2*parity(x);
 let rng=17483;const rnd=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n};
 function verify(n,w,g){const N=1<<n,W=w.reduce((a,b)=>a+b,0); if(!W)return;
 const corr=Array.from({length:N},(_,y)=>w.reduce((s,v,a)=>s+v*g[a]*sign(a&y),0));
 const rhs=N*w.reduce((s,v,a)=>s+v*v*g[a]*g[a],0);
 assert(corr.reduce((s,x)=>s+x*x,0)===rhs);spectral++;
 for(let K=2;K<=5;K++){const H=corr.filter(x=>K*Math.abs(x)>=W).length;assert(H*W*W<=K*K*N*w.reduce((s,v)=>s+v*v,0));heavy++}
 }
 for(let n=1;n<=3;n++){let N=1<<n;for(let t=0;t<(1<<N);t++){let g=Array.from({length:N},(_,i)=>((t>>i)&1)?1:-1);verify(n,Array(N).fill(1),g);
 for(let p=0;p<N;p++){let w=Array.from({length:N},(_,i)=>parity(p&i)===0?1:0);verify(n,w,g);affine++}
 }}
 for(let t=0;t<1000;t++){let n=1+rnd(5),N=1<<n;verify(n,Array.from({length:N},()=>rnd(6)),Array.from({length:N},()=>rnd(3)-1))}
 for(let H=0;H<=3;H++){let N=1<<H;for(let mask=0;mask<(1<<N);mask++){let hit=Array.from({length:N},(_,i)=>i).filter(i=>(mask>>i)&1);if(hit.length*2<N)continue;
 let uncovered=new Set(Array.from({length:N},(_,i)=>i));for(let j=0;j<=H;j++){let best=[];for(let v=0;v<N;v++){let cov=hit.map(x=>x^v).filter(x=>uncovered.has(x));if(cov.length>best.length)best=cov}best.forEach(x=>uncovered.delete(x))}assert(!uncovered.size);shift++}}
 for(let n=8;n<=512;n+=8){for(let A of [0,1,16,128,1024,65536])for(let K of [2,4,16,128])for(let lam of [1,4,8]){let H=A*(A+n+2),d=Math.floor(n/8),s=n-d-2*Math.ceil(Math.log2(K))-lam-Math.ceil(Math.log2(H+1))-4,r=Math.max(0,A-lam);if(s<0)continue;assert(Math.log2(H+1)+A+s+1+2*Math.log2(K)+d-n-r<=-3+1e-9);param++}}
 for(let n=1;n<=8;n++){for(let y=1;y<(1<<n);y++){let k=0;for(let a=0;a<(1<<n);a++)k+=parity(a&y)===0;assert(k===1<<(n-1));leak++}}
 return {spectral,heavy,affine,shift,param,leak,failures:0}
}
console.log(JSON.stringify(check(),null,2));
