"use strict";
// M49-LACR: deterministic finite controls, Node.js, no dependencies.
function checker(){
  let seed=0x5ca1ab1e; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}; const pick=n=>rnd()%n;
  const parity=x=>{let a=0;while(x){a^=1;x&=x-1}return a};
  let stats={randomModels:0,pairs:0,leafBounds:0,globalBounds:0,variableBounds:0,tightCases:0,tightPairs:0,translationCases:0,translationPairs:0,lookupCases:0,lookupPairs:0};
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  for(let n=1;n<=5;n++){const M=1<<n;for(let trial=0;trial<240;trial++){
    const s=pick(n+1),labels=Array.from({length:M},()=>pick(1<<s));const programs=[];
    for(let c=0;c<(1<<s);c++){let w=2*n+2;let instructions=[];
      for(let j=0,jmax=pick(5);j<jmax;j++){
        if(pick(3)===0){const a=1+pick(3),masks=Array.from({length:a},()=>pick(1<<w)),table=Array.from({length:1<<a},()=>Array.from({length:M},()=>pick(2)));instructions.push({type:"lookup",masks,table});w++}
        else{instructions.push({type:"and",a:pick(1<<w),b:pick(1<<w)});w++}
      }programs.push({instructions,out:pick(1<<w),constant:pick(2),depth:instructions.reduce((v,i)=>v+(i.type==="and"?1:i.masks.length),0)})
    }
    const leaves=new Map();let signed=0,depthSum=0,maxDepth=0;
    for(let x=0;x<M;x++){const c=labels[x],p=programs[c];maxDepth=Math.max(maxDepth,p.depth);for(let z=0;z<M;z++){
      let w=2*n+2,wire=x|(z<<n)|((parity(x)&1)<<(2*n))|((x===0?1:0)<<(2*n+1));let path="";
      for(const i of p.instructions){let bit;if(i.type==="and"){const a=parity(i.a&wire),b=parity(i.b&wire);path+=a;bit=a&b}else{let a=0;for(const mask of i.masks){const v=parity(mask&wire);path+=v;a=2*a+v}bit=i.table[a][x]}wire|=bit<<w;w++}
      const out=parity(p.out&wire)^p.constant,sgn=out===parity(x&z)?1:-1;const key=c+":"+path;
      if(!leaves.has(key))leaves.set(key,Array(M).fill(0));leaves.get(key)[x]+=sgn;signed+=sgn;depthSum+=s+p.depth;stats.pairs++;
    }}
    let goodPairs=0;for(const a of leaves.values()){let abs=a.reduce((v,x)=>v+Math.abs(x),0);check(abs<=M,"leaf absolute sum");goodPairs+=abs;stats.leafBounds++}
    check(Math.abs(signed)<=Math.min(M*M,M*2**(s+maxDepth)),"global bias");stats.globalBounds++;
    const good=goodPairs/(M*M),mean=depthSum/(M*M);check(mean+1e-10>=good*n+(good===0?0:good*Math.log2(good)),"variable expected depth");stats.variableBounds++;
    check(Math.abs(signed)<=goodPairs,"good-event domination");stats.randomModels++;
  }}
  for(let n=1;n<=6;n++){const M=1<<n;for(let s=0;s<=n;s++)for(let g=0;g<=n-s;g++){let signed=0;for(let x=0;x<M;x++)for(let z=0;z<M;z++){let out=parity((x&z)&((1<<(s+g))-1));signed+=out===parity(x&z)?1:-1;stats.tightPairs++}check(signed===M*(1<<(s+g)),"sharp average");stats.tightCases++}}
  for(let n=1;n<=4;n++){const M=1<<n;for(let h=0;h<=n;h++){for(let x=0;x<M;x++)for(let z=0;z<M;z++){let signed=0;for(let u=0;u<M;u++)for(let v=0;v<M;v++){const out=parity((x^u)&(z^v)&((1<<h)-1))^parity(u&z)^parity(v&x)^parity(u&v);signed+=out===parity(x&z)?1:-1;stats.translationPairs++}check(signed===M*(1<<h),"pointwise symmetrization");stats.translationCases++}}}
  for(let n=1;n<=6;n++){const M=1<<n;for(let s=0;s<=n;s++)for(let g=0;g<=n-s;g++){const a=n-s-g,mask=(1<<a)-1;for(let x=0;x<M;x++){const table=Array.from({length:1<<a},(_,i)=>parity((x>>(s+g))&i));for(let z=0;z<M;z++){let out=parity((x&z)&((1<<(s+g))-1))^table[(z>>(s+g))&mask];check(out===parity(x&z),"lookup sharpness");stats.lookupPairs++}}stats.lookupCases++}}
  return stats;
}
console.log(JSON.stringify(checker(), null, 2));
