"use strict";
// Exact finite checks of adaptive prefix resampling; not solver benchmarking.
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
function check(b,m){if(!b)throw Error(m)}
function* partitions(n,p=[0]){if(p.length===n){yield p;return}for(let i=0;i<=1+Math.max(...p);i++)yield*partitions(n,[...p,i])}
const codewords=Array.from({length:16},(_,a)=>Array.from({length:8},(_,j)=>((pop((a&7)&j)+(a>>3))&1)<<j).reduce((a,b)=>a|b,0));
check(Math.min(...codewords.filter(Boolean).map(pop))===4,"primal distance");
for(let mask=0;mask<256;mask++)if(pop(mask)<=3) {
  const counts=new Map();
  for(const x of codewords)counts.set(x&mask,(counts.get(x&mask)||0)+1);
  check(counts.size===2**pop(mask)&&[...counts.values()].every(v=>v*counts.size===16),"3-wise independence");
}
let trees=0,maps=0,resamples=0,identityChecks=0,hittingChecks=0,injectiveChecks=0;
for(let r=0;r<8;r++)for(let a=0;a<8;a++)if(a!==r)for(let b=0;b<8;b++)if(b!==r){
  trees++;
  const path=x=>{const bit=(x>>r)&1, q=bit?b:a;return [2*bit+((x>>q)&1),(1<<r)|(1<<q)]};
  for(const labels of partitions(4)){
    maps++;
    let collisions=0,cap=0,zero=true;const freqs=Array(4).fill(0);
    for(const l of labels)freqs[l]++;
    for(const x of codewords){
      const [l,A]=path(x),s=labels[l];let n=0;const diff=[];
      for(let e=A;;e=(e-1)&A){
        resamples++;
        const z=x^e;
        if(labels[path(z)[0]]===s){n++;if(e)diff.push(e)}
        if(!e)break;
      }
      let u=3;
      for(let U=A;;U=(U-1)&A){
        if(diff.every(e=>(e&U)!==0))u=Math.min(u,pop(U));
        if(!U)break;
      }
      check(u<=2,"hitting set");check(n<=4-(1<<(2-u))+1,"collision cap");
      hittingChecks++;if(u)zero=false;collisions+=n;cap+=4-(1<<(2-u))+1;
    }
    check(collisions===4*freqs.reduce((s,f)=>s+f*f,0),"collision identity");
    check(collisions<=cap,"aggregate bound");identityChecks++;
    check(zero===(new Set(labels).size===4),"injectivity equivalence");injectiveChecks++;
  }
}
// Low-dual-distance crossed-marker control: equal replicas, two accepting paths.
const prefix=x=>{const bit=x&1,q=bit?2:1;return [((x>>q)&1)===bit,(1<<0)|(1<<q)]};
const suffix=x=>{const bit=(x>>3)&1,q=bit?1:2;return [((x>>q)&1)===bit,(1<<3)|(1<<q)]};
for(let x=0;x<16;x++){const [p,A]=prefix(x),[s,B]=suffix(x);check((p&&s)===(x===0||x===15),"wrapper correctness");if(p&&s)check((A&B)===0,"wrapper overlap")}
console.log(JSON.stringify({trees,maps,resamples,identityChecks,hittingChecks,injectiveChecks,wrapperInputs:16,discrepancies:0}));
