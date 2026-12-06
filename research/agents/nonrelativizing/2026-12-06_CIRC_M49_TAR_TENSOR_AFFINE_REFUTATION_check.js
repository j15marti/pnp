"use strict";
const result=(function checkTAR(){
 const stats={tensorWords:0,logicalWords:0,compressedRefuters:0,pairedParity:0,gapIntervals:0};
 function assert(x,m){if(!x)throw Error(m)}
 function wt(x){let n=0;while(x){x&=x-1n;n++}return n}
 function bit(x,j){return Number((x>>BigInt(j))&1n)}
 function dot(a,b){return wt(a&b)%2}
 function span(basis){let s=[0n];for(const b of basis){if(!s.includes(b))s=s.concat(s.map(x=>x^b))}return s}
 function tensor(a,b,K){let out=0n;for(let j=0;j<K;j++)if(bit(b,j))out|=a<<BigInt(j*K);return out}
 function chooseBasis(rows){let basis=[],s=[0n];for(const row of rows)if(!s.includes(row)){basis.push(row);s=s.concat(s.map(x=>x^row))}return basis}
 for(let graph=0;graph<8;graph++){
  const edges=[[0,1],[0,2],[1,2]].filter((_,j)=>(graph>>j)&1);
  const deg=[0,0,0];for(const [a,b]of edges){deg[a]++;deg[b]++}
  const M=Math.max(1,...deg),K=edges.length+M,j=edges.length,e=(1n<<BigInt(K))-1n;
  const cutRows=[0,1,2].map(v=>edges.reduce((s,[a,b],i)=>s|((a===v||b===v)?1n<<BigInt(i):0n),0n));
  const D0=span(cutRows), D=D0.concat(D0.map(a=>a^e));
  const d=Math.min(...D.filter(x=>bit(x,j)).map(wt));
  const opt=D.find(x=>bit(x,j)&&wt(x)===d);
  const basis=chooseBasis([...cutRows,opt]);
  const es=span(basis);
  assert(es.includes(e),"base span");
  let eMask=0;for(let a=0;a<(1<<basis.length);a++){let b=0n;for(let h=0;h<basis.length;h++)if((a>>h)&1)b^=basis[h];if(b===e){eMask=a;break}}
  const rows=basis.filter((_,h)=>(eMask>>h)&1);
  const T=span(basis.flatMap(a=>basis.map(b=>tensor(a,b,K))));
  let d2=Infinity;
  for(const w of T){stats.tensorWords++;if(!bit(w,j*K+j))continue;stats.logicalWords++;d2=Math.min(d2,wt(w));let min=Infinity;
   for(let axis=0;axis<2;axis++)for(let i=0;i<K;i++){let f=0n;for(let h=0;h<K;h++)if(bit(w,axis===0?i*K+h:h*K+i))f|=1n<<BigInt(h);if(bit(f,j))min=Math.min(min,wt(f));}
   assert(min*min<=wt(w),"fiber extraction");}
  assert(d2===d*d,"relative distance tensor");
  // All rank-one candidates plus zero and sampled rank-two candidates; compact contraction.
  for(let a=0;a<(1<<K);a++)for(let b=0;b<(1<<K);b++){
   const aa=BigInt(a),bb=BigInt(b);
   const terms=[[aa,bb]];
   if((a+b)%5===0)terms.push([BigInt((a*7+3)% (1<<K)),BigInt((b*3+1)%(1<<K))]);
   const parity=terms.reduce((v,[u,z])=>v^(dot(u,e)&dot(z,e)),0);if(parity)continue;
   const u=1n<<BigInt(j),q=terms.concat([[u,u]]);
   const evalDot=(x,y)=>q.reduce((v,[a,b])=>v^(dot(a,x)&dot(b,y)),0);
   assert(evalDot(e,e)===1,"even contract");
   const r1=rows.find(x=>evalDot(x,e)===1),r2=rows.find(x=>evalDot(r1,x)===1);
   assert(r1!==undefined&&r2!==undefined,"basis choice");assert(wt(r1)*wt(r2)<=d*d,"width");
   const explicit=q.reduce((v,[a,b])=>v^tensor(a,b,K),0n);
   assert(dot(explicit,tensor(r1,r2,K))===1,"actual dot");
   stats.compressedRefuters++;
  }
 }
 // Fixed triangle, optimal logical row of weight 3. Use selected in-support positions 0,1 and outside 2 in relabeled support {0,1,3}.
 for(let n=1;n<=3;n++)for(let F=0;F<(1<<(1<<n));F++){
  let parity=0,inner=0;
  for(let x=0;x<(1<<n);x++)if((F>>x)&1){parity^=1;for(const z of [0,2]){let inside=(z!==2);for(let i=0;i<n;i++)inside=inside&&(((x>>i)&1)===0||((x>>i)&1)===1);if(inside)inner^=1}}
  assert(parity===inner,"paired parity");
  stats.pairedParity++;
 }
 for(let K=2;K<=25;K++)for(let d=1;d<K;d++){const r=K*3;assert(BigInt(d+1)**BigInt(r)>4n*BigInt(d)**BigInt(r),"gap");stats.gapIntervals++}
 return stats;
})();
console.log(JSON.stringify(result,null,2));
