function checker(){
  let seed=0x4b345250;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const bit=(x,i)=>(x>>>i)&1;
  const parity=x=>{let s=0;while(x){s^=1;x&=x-1}return s};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  function insert(B,v){for(let i=B.length-1;i>=0;i--)if(bit(v,i)){if(B[i])v^=B[i];else{B[i]=v;return true}}return false}
  function rank(vs,n){let B=Array(n).fill(0);for(const v of vs)insert(B,v);return B.filter(Boolean).length}
  function simulate(n,gates,out,x){let a=Array.from({length:n},(_,i)=>bit(x,i));for(const [op,j,k] of gates)a.push(op===0?a[j]^a[k]:op===1?a[j]&a[k]:a[j]^1);return a[out]}
  function skeleton(n,gates,out){let a=Array.from({length:n},(_,i)=>1<<i),R=[];for(const [op,j,k] of gates){if(op===1){R.push(a[j],a[k]);a.push(0)}else a.push(op===0?a[j]^a[k]:a[j])}R.push(a[out]);let B=Array(n).fill(0);for(const v of R)insert(B,v);return B.filter(Boolean)}
  function col(B,j){return B.reduce((u,v,i)=>u|(bit(v,j)<<i),0)}
  function sig(B,x){return B.reduce((u,v,i)=>u|(parity(v&x)<<i),0)}
  function moves(js){return Array.from({length:1<<js.length},(_,x)=>js.reduce((v,j,i)=>v|(bit(x,i)<<j),0))}
  function qbf(blocks,F,i=0,x=0){if(i===blocks.length)return F(x);let [exists,js]=blocks[i];for(const y of moves(js)){let v=qbf(blocks,F,i+1,x|y);if(v===exists)return v}return 1-exists}
  let checks={circuits:0,factor_pairs:0,qbf:0,causal_surjectivity:0,causal_independence:0,rank_gaps:0,forward_counterexample:0};
  for(let rep=0;rep<600;rep++){
    let n=2+rnd(7),gates=[],num=1+rnd(22);
    for(let i=0;i<num;i++)gates.push([rnd(3),rnd(n+i),rnd(n+i)]);
    let out=n+num-1,B=skeleton(n,gates,out),r=B.length;
    let F=x=>simulate(n,gates,out,x),blocks=[];
    let pos=0;while(pos<n){let m=1+rnd(Math.min(3,n-pos));blocks.push([rnd(2),Array.from({length:m},(_,i)=>pos+i)]);pos+=m}
    const P=blocks.map(()=>[]),basis=Array(r).fill(0);
    for(let i=blocks.length-1;i>=0;i--)for(const j of blocks[i][1])if(insert(basis,col(B,j)))P[i].push(j);
    assert(P.flat().length===r,"rank");
    const lookup=new Map();for(const z of moves(P.flat()))lookup.set(sig(B,z),z);
    assert(lookup.size===1<<r,"pivot span");
    for(let x=0;x<1<<n;x++){let z=lookup.get(sig(B,x));assert(F(x)===F(z),"factor");checks.factor_pairs++}
    assert(qbf(blocks,F)===qbf(blocks.map(([q],i)=>[q,P[i]]),F),"QBF");checks.qbf++;
    let prior=[];
    for(let i=0;i<blocks.length;i++){
      let future=blocks.slice(i+1).flatMap(b=>b[1]),mask=P[i].reduce((a,j)=>a|(1<<j),0);
      for(const x of moves(prior)){
        let seen=new Set();
        for(const y of moves(blocks[i][1])){
          let z=lookup.get(sig(B,x|y))&mask;seen.add(z);
          for(const f of moves(future)){assert((lookup.get(sig(B,x|y|f))&mask)===z,"causal");checks.causal_independence++}
        }
        assert(seen.size===1<<P[i].length,"surjectivity");checks.causal_surjectivity++;
      }
      prior.push(...blocks[i][1])
    }
    checks.circuits++;
  }
  for(let tt=0;tt<256;tt++){
    const F=x=>bit(tt,x&7)&&((x>>>3)===7)?1:0;
    let P=[];for(let v=0;v<64;v++){let ok=true;for(let x=0;x<64;x++)if(F(x)!==F(x^v)){ok=false;break}if(ok)P.push(v)}
    let r=6-rank(P,6);assert(tt===0?r===0:r>=3,"gap");checks.rank_gaps++;
  }
  const eq=x=>bit(x,0)===bit(x,1)?1:0;
  assert(qbf([[1,[0]],[0,[1]]],eq)===0,"original");
  assert(qbf([[1,[0]],[0,[]]],eq)===1,"forward false");
  assert(qbf([[1,[]],[0,[1]]],eq)===0,"reverse correct");checks.forward_counterexample++;
  return checks;
}
console.log(JSON.stringify(checker(), null, 2));
