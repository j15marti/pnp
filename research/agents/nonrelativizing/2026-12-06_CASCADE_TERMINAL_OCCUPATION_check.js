function check(){
 let checks=0, seed=92731;const assert=(b)=>{checks++;if(!b)throw Error("failed "+checks)};const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const H=7,K=3,D=1<<H;let cases=0;
 for(let trial=0;trial<160;trial++){
  const tr=Array.from({length:H*K},(_,z)=>Array.from({length:2},()=>{const l=Math.floor(z/K);return l===H-1||rnd(4)===0?-1-rnd(3):(l+1)*K+rnd(K)}));
  const len=tr.map(()=>1+rnd(8));
  const run=(z,r,limit)=>{let path=[];while(z>=0&&path.length<limit){let bit=(r>>>path.length)&1;path.push(z);z=tr[z][bit]}return {path,out:z}};
  const runs=Array.from({length:D},(_,r)=>run(0,r,H));
  const V=tr.map(()=>0);for(const a of runs)for(const z of a.path)V[z]++;
  for(let t=1;t<=H;t++){
   cases++;const A=tr.map(()=>0),Y=tr.map(()=>0),aa=tr.map(()=>0),yy=tr.map(()=>0);
   let acc=0,good=0,early=0,mc=0,M=0,area=0,exp=0;
   for(const a of runs){if(a.out===-3)continue;acc++;let g=a.out===-1;if(g){good++;if(a.path.length<t)early++}for(const z of a.path.slice(-t)){A[z]++;M++;if(g){Y[z]++;mc++;area+=len[z];exp+=2**(-len[z])}}}
   for(let z=0;z<tr.length;z++){for(let r=0;r<D;r++){const a=run(z,r,t);if(a.out===-1||a.out===-2)aa[z]++;if(a.out===-1)yy[z]++}assert(A[z]*D===V[z]*aa[z]);assert(Y[z]*D===V[z]*yy[z]);}
   let B=0;for(let z=0;z<tr.length;z++)if(aa[z])B=Math.max(B,yy[z]/aa[z]*2**(-len[z]));
   assert(exp<=B*M+1e-9);assert(mc>=t*(good-early));assert(M<=t*acc);
   if(mc){assert(area+1e-8>=mc*Math.log2(mc/(B*M)));for(let s=0;s<=8;s++){let low=0;for(let z=0;z<tr.length;z++)if(len[z]<=s)low+=Y[z];assert(low<=B*2**s*M+1e-8)}}
  }
 }
 for(let t=1;t<40;t++){const a=1-2**(-t);const v=2;assert(Math.abs(v*a-2*(1-2**(-t)))<1e-12);assert(Math.abs((v*a/2)/(v*a)-.5)<1e-12)}
 return {cases,checks,failures:0}
}
console.log(JSON.stringify(check()));
