function check(){
 const mod=(a,p)=>((a%p)+p)%p;
 let pair=0,inter=0,eras=0,patch=0;
 function inv(a,p){for(let b=1;b<p;b++)if(mod(a*b,p)===1)return b;throw Error("zero inverse")}
 function val(table,z,p){let s=0;for(let x=0;x<table.length;x++){let u=table[x];for(let i=0;i<z.length;i++)u=mod(u*((x>>i&1)?z[i]:1-z[i]),p);s=mod(s+u,p)}return s}
 function interp(ts,ys,p){let s=0;for(let i=0;i<ts.length;i++){let l=1;for(let j=0;j<ts.length;j++)if(i!==j)l=mod(l*(-ts[j])*inv(mod(ts[i]-ts[j],p),p),p);s=mod(s+l*ys[i],p)}return s}
 for(const p of [5,7,11,17]){
  for(let a=0;a<p;a++)for(let t=1;t<p;t++)for(let u=t+1;u<p;u++){
   const seen=new Set();for(let v=0;v<p;v++)for(let w=0;w<p;w++){const b=mod(a+t*v+t*t*w,p),c=mod(a+u*v+u*u*w,p);seen.add(b*p+c)}
   if(seen.size!==p*p)throw Error("pair");pair++;
  }
 }
 let seed=48271;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 for(const p of [11,17,31])for(let m=1;m<=3;m++)for(let run=0;run<300;run++){
  const table=Array.from({length:2**m},()=>rand(2)),a=Array.from({length:m},()=>rand(2)),v=Array.from({length:m},()=>rand(p)),w=Array.from({length:m},()=>rand(p));
  const pts=Array.from({length:p-1},(_,i)=>i+1).sort((a,b)=>a-b);
  // Fisher-Yates independent of field directions.
  for(let i=pts.length-1;i>0;i--){const j=rand(i+1);[pts[i],pts[j]]=[pts[j],pts[i]]}
  const z=t=>a.map((x,i)=>mod(x+t*v[i]+t*t*w[i],p));
  const ts=pts.slice(0,2*m+1),ys=ts.map(t=>val(table,z(t),p));
  if(interp(ts,ys,p)!==val(table,a,p))throw Error("curve interpolation");inter++;
  const kept=pts.filter(t=>z(t).reduce((a,b)=>a+b,0)%3!==0);
  if(kept.length>=2*m+1){const tt=kept.slice(0,2*m+1);if(interp(tt,tt.map(t=>val(table,z(t),p)),p)!==val(table,a,p))throw Error("erasure");eras++}
 }
 // Bit patch identity for both default polarities and arbitrary covered subset.
 for(let n=1;n<=4;n++){const N=2**n;for(let r=0;r<2000;r++){
 const truth=Array.from({length:N},()=>rand(2)),cov=Array.from({length:N},()=>rand(2));
 for(let b=0;b<2;b++){const pred=truth.map((x,i)=>cov[i]?x:b),miss=truth.map((x,i)=>!cov[i]&&x!==b?i:-1).filter(i=>i>=0);for(const i of miss)pred[i]=1-b;if(pred.some((x,i)=>x!==truth[i]))throw Error("patch");patch++}
 }}
 return {pair,inter,eras,patch,total:pair+inter+eras+patch};
}
console.log(JSON.stringify(check()));
