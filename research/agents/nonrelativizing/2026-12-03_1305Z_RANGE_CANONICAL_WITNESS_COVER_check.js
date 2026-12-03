function checker(){
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 let state=0x83af194d;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const stats={suffixCases:0,affineFiberChecks:0,monochromeCountChecks:0,canonicalFamilies:0,canonicalSiblings:0,nontrivialCanonicalSiblings:0,canonicalSiblingSeeds:0,portfolioChecks:0};
 function field(m,t){
  const M=1<<m,mod={2:7,3:11,4:19}[m];
  function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&M)a^=mod}return c}
  function tr(a){let v=a;for(let j=1;j<m;j++){a=mul(a,a);v^=a}assert(v===0||v===1,"trace");return v}
  const P=Array.from({length:t},(_,j)=>Array.from({length:M},(_,x)=>{let v=1;for(let k=0;k<j;k++)v=mul(v,x);return v}));
  const V=P.map(row=>Array.from({length:M},(_,c)=>row.reduce((v,p,x)=>v|(tr(mul(c,p))<<x),0)));
  function table(c){let v=0;for(let j=t-1;j>=0;j--){v^=V[j][c%M];c=Math.floor(c/M)}return v}
  function sample(k){let a=Array.from({length:M},(_,i)=>i);for(let j=M-1;j>0;j--){let p=rnd(j+1);[a[j],a[p]]=[a[p],a[j]]}return a.slice(0,k).reduce((v,i)=>v|(1<<i),0)}
  const mono=(v,S)=>((v&S)===0||(v&S)===S);
  const rank=rows=>{const b=[];let r=0;for(let x of rows){while(x){let k=31-Math.clz32(x);if(b[k])x^=b[k];else{b[k]=x;r++;break}}}return r};
  const evalrow=(x,d)=>{let v=0;for(let j=0;j<d;j++)for(let k=0;k<m;k++)if((V[t-d+j][1<<k]>>x)&1)v|=1<<(j*m+k);return v};
  return {M,V,table,sample,mono,rank,evalrow};
 }
 for(const m of [2,3,4])for(const t of [2,3,4]){
  const F=field(m,t),M=F.M;
  for(let d=1;d<t;d++)for(let trial=0;trial<35;trial++){
   const D=M**d,prefix=rnd(M**(t-d))*D,S=F.sample(t+rnd(M-t+1));
   const pts=Array.from({length:M},(_,i)=>i).filter(i=>(S>>i)&1),base=F.evalrow(pts[0],d);
   const r=F.rank(pts.slice(1).map(x=>F.evalrow(x,d)^base));
   assert(r>=Math.min(d,t-1)-1,"suffix rank floor");stats.suffixCases++;
   let count=0;for(let c=0;c<D;c++)if(F.mono(F.table(prefix+c),S))count++;
   assert(count===0||count===2**(d*m-r),"affine fiber cardinality");stats.affineFiberChecks++;
   assert(count*2**(Math.min(d,t-1)-1)<=D,"monochrome cap");stats.monochromeCountChecks++;
  }
 }
 for(const [m,t] of [[3,4],[4,3],[4,4]]){
  const F=field(m,t),M=F.M,D=M**t,tables=Array.from({length:D},(_,c)=>F.table(c));
  for(let trial=0;trial<30;trial++){
   const masks=Array.from({length:4+rnd(18)},()=>F.sample(t));
   const good=v=>masks.every(S=>!F.mono(v,S));
   const star=tables.findIndex(good);if(star<0)continue;
   assert(star>0,"zero not good");stats.canonicalFamilies++;
   const j=Math.floor(Math.log2(star)),d=Math.floor(j/m),size=2**j;
   // First 1 bit, all earlier bits zero. The entire sibling is [0,2^j).
   for(let c=0;c<size;c++){assert(!good(tables[c]),"canonical sibling");stats.canonicalSiblingSeeds++}
   stats.canonicalSiblings++;if(d>=2)stats.nontrivialCanonicalSiblings++;
   const r=Math.min(d,t-1);
   if(r>=1){assert(masks.length>=2**(r-1),"cover floor");stats.portfolioChecks++;
    for(const S of masks){let hits=0;for(let c=0;c<size;c++)if(F.mono(tables[c],S))hits++;
     assert(hits*2**(r-1)<=size,"per-witness sibling cap");stats.portfolioChecks++}
   }
  }
 }
 return stats;
}
console.log(JSON.stringify(checker(), null, 2));
