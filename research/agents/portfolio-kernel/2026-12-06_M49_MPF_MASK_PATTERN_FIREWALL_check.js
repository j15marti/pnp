// CIRC-M49-MPF finite controls; node 2026-12-06_M49_MPF_MASK_PATTERN_FIREWALL_check.js
function checker(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let seed=1947; const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 let rect=0, fibers=0, roots=0, approximate=0, parseval=0;
 for(const [D,v,trials] of [[2,1,80],[3,1,100],[4,1,100],[2,2,100],[3,2,50]]){
  const r=v+1,N=1<<(D*r),mask=(1<<D)-1, K=1<<r, all=Array.from({length:N},(_,i)=>i);
  const target=(z,y)=>{let k=0;for(let j=0;j<r;j++)k|=parity(((z>>>(D*j))&mask)&((y>>>(D*j))&mask))<<j;return k};
  const terms=[1,...Array.from({length:(1<<v)-1},(_,i)=>(i+1)<<1)];
  const A=2**(-D/2)+(1+2**(-D/2))**v-1;
  for(let t=0;t<trials;t++){
   const density=[.05,.15,.4,.8,1][t%5]; let U=all.filter(z=>rnd()<density);
   if(t%7===0)U=all.filter(z=>((z&mask)===0)||(((z>>>D)&mask)===0));
   if(!U.length)U=[0];
   const a=U.length/N; const rows=Array.from({length:3},()=>Math.floor(rnd()*((1<<(1<<v))-1)));
   const delta=Math.min(.5,...rows.map(row=>1-all.slice(0,1<<v).filter(x=>(row>>>x)&1).length/(1<<v)));
   const energies=terms.map(()=>0);let good=0;let sumL=0;let Vn=0;let err=0;
   for(const y of all){
    const hist=Array(K).fill(0);for(const z of U)hist[target(z,y)]++;
    let L=0;
    terms.forEach((S,j)=>{let f=0;for(let x=0;x<K;x++)f+=(parity(x&S)?-1:1)*hist[x];f/=U.length;L+=Math.abs(f);energies[j]+=f*f/N});
    const h0=hist.reduce((a,b,i)=>a+(i%2===0?b:0),0);
    let best=Math.max(h0,U.length-h0);
    for(const row of rows){let score=0;for(let x=0;x<K;x++)if((row>>>(x>>>1))&1)score+=hist[x];best=Math.max(best,score)}
    if(best===U.length){good++;assert(L>=1-1e-9,"missing Fourier mass")}
    const failure=1-best/U.length;assert(failure+1e-9>=delta*Math.max(0,1-L),"conditional error");approximate++;
    if(rnd()<.6){Vn++;err+=failure;sumL+=L;}
   }
   terms.forEach((S,j)=>{let size=0;for(let x=S;x;x&=x-1)size++;assert(energies[j]<=2**(-D*size)/a+1e-9,"Parseval energy");parseval++});
   assert(a*good/N<=A*A+1e-9,"rectangle mass");rect++;
   const mu=a*Vn/N, E=a*err/N;assert(E+1e-9>=delta*(mu-A*Math.sqrt(mu)),"rectangle robust error");rect++;
  }
  for(let t=0;t<40;t++){
   const s=t%D, rows=Array.from({length:s},()=>Math.floor(rnd()*N)); let span=[0];for(const row of rows)span=[...new Set([...span,...span.map(x=>x^row)])];
   let y=0;
   for(let i=0;i<r;i++){const proj=new Set(span.map(x=>(x>>>(D*i))&mask));let yb=all.slice(0,1<<D).find(x=>!proj.has(x));assert(yb!==undefined,"projection");y|=yb<<(D*i)}
   const map=new Map();for(const z of all){let k=0;rows.forEach((row,i)=>k|=parity(row&z)<<i);map.set(k,(map.get(k)||0)|(1<<target(z,y)))}
   for(const b of map.values()){assert(b===(1<<K)-1,"linear fiber surjectivity");fibers++}
  }
 }
 // Exhaust all two-by-two quantified relations and compare guarded root with Q.
 for(let F=0;F<16;F++){let bit=(w,x)=>(F>>>(2*w+x))&1;let Q=[0,1].some(w=>[0,1].every(x=>bit(w,x)));for(let w=0;w<2;w++)for(let z=0;z<4;z++)for(let y=0;y<4;y++){let exists=false;for(let x=0;x<2;x++)for(let f=0;f<2;f++)for(let u=0;u<2;u++)for(let t=0;t<2;t++)exists ||= !bit(w,x)&&(f?bit(u,((z>>>1)&(y>>>1))&1):t===((z&y)&1));assert(exists===[0,1].some(x=>!bit(w,x)),"guarded response");roots++}assert(Q===[0,1].some(w=>![0,1].some(x=>!bit(w,x))),"root");}
 return {rect,fibers,roots,approximate,parseval,total:rect+fibers+roots+approximate+parseval};
}
console.log(JSON.stringify(checker()));
