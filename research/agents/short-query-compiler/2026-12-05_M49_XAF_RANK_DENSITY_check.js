'use strict';
// Additional M49-XAF rank-density and finite exact normalization controls.
function check2(){
  const stats={flatRankChecks:0,rigidityDensityChecks:0,degreeNormalizationComparisons:0,strictImprovements:0};
  const assert=(c,m)=>{if(!c)throw Error(m)};
  let seed=20261205;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const rank=rows=>{let P=new Map();for(let x of rows){x=BigInt(x);while(x){let i=x.toString(2).length-1;if(P.has(i))x^=P.get(i);else{P.set(i,x);break}}}return P.size};
  const parity=x=>pop(x)&1;
  for(let trial=0;trial<500;trial++){
    const a=1+(rand()>>>10)%4,b=1+(rand()>>>10)%4,n=a+b,m=(rand()>>>14)%(n+3);
    const rows=Array.from({length:m},()=>[(rand()>>>12)&((1<<n)-1),(rand()>>>22)&1]);
    let mat=[],size=0;
    for(let x=0;x<(1<<a);x++){let r=0n;for(let y=0;y<(1<<b);y++){let v=x|(y<<a);if(rows.every(([u,c])=>parity(v&u)===c)){r|=1n<<BigInt(y);size++}}mat.push(r)}
    const ra=rank(rows.map(([u])=>u&((1<<a)-1))),rb=rank(rows.map(([u])=>u>>a)),rab=rank(rows.map(([u])=>u)),aug=rank(rows.map(([u,c])=>u|(c<<n)));
    const rr=rank(mat);
    assert(rr===(rab===aug?2**(ra+rb-rab):0),"affine indicator rank");
    assert(rr*size<=2**n,"density-rank product");
    stats.flatRankChecks++;stats.rigidityDensityChecks++;
  }
  // All affine subsets and exact shortest XOR lengths on the four-dimensional cube.
  const n=4,M=1<<n,all=new Map([["0",[0]]]);let layer=[[0]];
  for(let d=0;d<n;d++){let next=new Map();for(const L of layer){let S=new Set(L);for(let v=1;v<M;v++)if(!S.has(v)){let V=[...L,...L.map(a=>a^v)].sort((a,b)=>a-b),k=V.join(",");next.set(k,V)}}layer=[...next.values()];for(const [k,v] of next)all.set(k,v)}
  const flats=new Map();
  for(const L of all.values()){let seen=new Set();for(let a=0;a<M;a++)if(!seen.has(a)){let mask=0;for(const l of L){let v=l^a;seen.add(v);mask|=1<<v}flats.set(mask,n-Math.log2(L.length))}}
  const dist=gens=>{let d=new Int16Array(1<<M).fill(-1),Q=new Int32Array(1<<M);let tail=1;d[0]=0;for(let head=0;head<tail;head++){let x=Q[head];for(let g of gens){let y=x^g;if(d[y]===-1){d[y]=d[x]+1;Q[tail++]=y}}}return d};
  let full=dist([...flats.keys()]),examples=[];
  for(let d=0;d<=n;d++){let restricted=dist([...flats].filter(([_,c])=>c<=d).map(([m])=>m));for(let f=0;f<1<<M;f++)if(restricted[f]>=0){assert(full[f]<=restricted[f],"distance containment");stats.degreeNormalizationComparisons++;if(full[f]<restricted[f]){stats.strictImprovements++;if(examples.length<5)examples.push({d,f,full:full[f],restricted:restricted[f]})}}}
  return {stats,examples,flats:flats.size};
}
console.log(JSON.stringify(check2(),null,2));
