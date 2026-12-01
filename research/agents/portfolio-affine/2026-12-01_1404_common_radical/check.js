'use strict';
// Run from repo root: node research/agents/portfolio-affine/2026-12-01_1404_common_radical/check.js [corpus.json]
function run(corpus){
  let seed=20261201; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const par=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
  const basis=(xs,n)=>{const a=Array(n).fill(0);for(let x of xs){for(let j=n-1;j>=0;j--)if(x>>j&1){if(a[j])x^=a[j];else{a[j]=x;break}}}return a.filter(Boolean)};
  const evalq=(q,x)=>{let y=0;for(const m of q)if((m&x)===m)y^=1;return y};
  const rank=(xs,n)=>basis(xs,n).length;
  // Small finite reference: enumerate radical basis and complement, then calculate
  // mixed slope rows on that radical. No exponential basis search in theorem.
  function compile(q,d,v){
    const n=d+v,radrows=[];
    for(const row of q)for(let j=0;j<v;j++){
      let h=0;for(let k=0;k<v;k++)if(k!==j&&row.includes((1<<(d+j))|(1<<(d+k))))h^=1<<k;
      radrows.push(h);
    }
    const H=basis(radrows,v),R=[];
    for(let z=1;z<(1<<v);z++)if(H.every(h=>par(h&z)===0)&&rank([...R,z],v)>R.length)R.push(z);
    const W=[];for(let j=0;j<v;j++)if(rank([...R,...W,1<<j],v)>R.length+W.length)W.push(1<<j);
    const slopes=[];
    for(const row of q)for(const z of R){let l=0;for(let j=0;j<d;j++)if(evalq(row,(z<<d)|(1<<j))^evalq(row,z<<d)^evalq(row,1<<j)^evalq(row,0))l|=1<<j;slopes.push(l)}
    const L=basis(slopes,d),key=y=>L.reduce((s,l,j)=>s|(par(l&y)<<j),0);
    function zval(w){return W.reduce((z,u,j)=>z^((w>>j&1)?u:0),0)}
    const nulls=[];
    for(let a=0;a<(1<<L.length);a++){
      let y=0;while(key(y)!==a)y++;
      const cols=R.map(z=>q.reduce((m,row,i)=>m|((evalq(row,y|(z<<d))^evalq(row,y))<<i),0));
      // exact finite nullspace by enumerating all masks; production uses GE.
      nulls[a]=basis(Array.from({length:1<<q.length},(_,h)=>h).filter(h=>cols.every(c=>!par(c&h))),q.length);
    }
    function projected(y){for(let w=0;w<(1<<W.length);w++){
      const x=y|(zval(w)<<d);const rhs=q.reduce((m,row,i)=>m|(evalq(row,x)<<i),0);
      if(nulls[key(y)].every(h=>!par(h&rhs)))return true;
    }return false}
    return {projected,r:W.length,s:L.length};
  }
  const hist={};let systems=0,fibers=0,checks=0;
  for(let k=0;k<1200;k++){
    let d=1+rnd(4),v=1+rnd(5),n=d+v,m=1+rnd(6);
    const mon=[0,...Array.from({length:n},(_,i)=>1<<i)];
    for(let j=0;j<n;j++)for(let i=0;i<j;i++)mon.push((1<<i)|(1<<j));
    // alternate random unrestricted and sparse systems
    const q=Array.from({length:m},()=>mon.filter(()=>((rnd(65536)>>>7)%5)<(k%2?1:2)));
    const c=compile(q,d,v);hist[`${c.r},${c.s}`]=(hist[`${c.r},${c.s}`]||0)+1;
    for(let y=0;y<(1<<d);y++){let exact=false;for(let z=0;z<(1<<v);z++){checks++;if(q.every(row=>!evalq(row,y|(z<<d))))exact=true}
      if(exact!==c.projected(y))throw Error("fiber");fibers++;
    }systems++;
  }
  // Direct exact-one cyclic control, parity quotient + original occupancy.
  const pcm=[];
  for(const n of [4,6,8,10,12,24,48,96]){
    let affine=0,exact=0;
    for(let seed=0;seed<4;seed++){
      let x=[seed&1,seed>>1];while(x.length<n)x.push(1^x[x.length-1]^x[x.length-2]);
      if(!x.every((a,i)=>(a^x[(i+1)%n]^x[(i+2)%n])===1))continue;
      affine++;if(x.every((a,i)=>a+x[(i+1)%n]+x[(i+2)%n]===1))exact++;
    }
    if(n<=12){let full=0;for(let a=0;a<(1<<n);a++){let ok=true;for(let i=0;i<n;i++)if(((a>>i&1)+(a>>((i+1)%n)&1)+(a>>((i+2)%n)&1))!==1){ok=false;break}if(ok)full++}if(full!==exact)throw Error("pcm")}
    pcm.push({n,affine,exact});
  }
  const inst=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");const src=inst.dimacs;
  let fnv=2166136261;for(let i=0;i<src.length;i++)fnv=Math.imul(fnv^src.charCodeAt(i),16777619)>>>0;
  const hash=fnv.toString(16).padStart(8,"0");
  if(hash!==inst.checksum_fnv1a32||src.length*8!==inst.encoded_bits_ascii)throw Error("source");
  const clauses=src.trim().split(/\n/).filter(s=>!s.startsWith("p")&&!s.startsWith("c")).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
  let nodes=0;
  function dpll(cs){nodes++;while(true){if(cs.some(c=>c.length===0))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;let l=u[0];cs=cs.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}
    const l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return [l,-l].some(v=>dpll(cs.filter(c=>!c.includes(v)).map(c=>c.filter(x=>x!==-v))))}
  const sat=dpll(clauses);if(sat)throw Error("RANDOM label");
  let remaining=clauses.map(c=>c.map(Math.abs)),chosen=[];
  while(remaining.length){const counts=Array(inst.nvars+1).fill(0);for(const c of remaining)for(const x of c)counts[x]++;
    const x=counts.indexOf(Math.max(...counts));chosen.push(x);remaining=remaining.filter(c=>!c.includes(x))}
  const raw=new Set(clauses.map(c=>Math.abs(c[2]))).size;
  let disjoint=[],used=new Set();for(const c of clauses){let v=c.map(Math.abs);if(v.every(x=>!used.has(x))){disjoint.push(v);v.forEach(x=>used.add(x))}}
  let adapters=0;for(const c of clauses)for(let bits=0;bits<8;bits++){
    const [a,b,k]=c.map((l,i)=>(bits>>i&1)^(l<0?1:0));
    const exists=[0,1].some(t=>(((1^a)&(1^b))^(t&k))===0);
    if(exists!==Boolean(a||b||k))throw Error("adapter");adapters++;
  }
  // m independent triangular mixed rows; direct solution for y1=1.
  let growing=[];for(let m of [1,2,4,8,16,64,256,512]){
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
      let ok=false;if(a){let z=Array(m).fill(0);z[0]=b;let s=0;ok=z.every(v=>{s^=v;return ((a&s)^b)===0})}else ok=!b;
      if(ok!==Boolean(a||!b))throw Error("triangle");
      if(m<=8){let exact=false;for(let z=0;z<(1<<m);z++){let p=0,good=true;for(let j=0;j<m;j++){p^=z>>j&1;if(((a&p)^b)!==0)good=false}exact||=good}if(exact!==ok)throw Error("triangle brute")}
    }growing.push({m,mixedMonomials:m*(m+1)/2,outputTruth:[1,1,0,1]});
  }
  return {systems,fibers,checks,hist,pcm,random:{bits:src.length*8,hash,clauses:clauses.length,sat,nodes,rawMixedRank:raw,greedyMixedRank:chosen.length,chosen,disjointLower:disjoint.length,adapters},growing};
}
const fs=require('fs');const corpus=JSON.parse(fs.readFileSync(process.argv[2]||'research/coordination/shared-unsat-2026-11-27/benchmarks.json','utf8'));console.log(JSON.stringify(run(corpus),null,2));
