// Node >=18. Exact finite checks; no asymptotic claim from tests.
const assert = require('node:assert/strict');
function graph(n) {
  const adj=Array(n).fill(0);
  const add=(u,v)=>{adj[u]|=1<<v;adj[v]|=1<<u;};
  for(let i=0;i<n;i++){add(i,(i+1)%n);add(i,(i+n/2)%n);}
  return adj;
}
function pop(x){let c=0;while(x){x&=x-1;c++;}return c;}
function neighbors(a,S){let B=0;for(let i=0;i<a.length;i++)if(S>>i&1)B|=a[i];return B;}
function valid(a,S){return !(neighbors(a,S)&S);}
function sample(a,z){let x=0;for(let i=0;i<a.length;i++)if((z>>i&1)&&!(a[i]&z))x|=1<<i;return x;}
function entropy(hist,total){return [...hist.values()].reduce((s,c)=>s-c/total*Math.log2(c/total),0);}
function bump(h,k){h.set(k,(h.get(k)||0)+1);}
function run(n){
  const a=graph(n),full=(1<<n)-1,total=1<<n;
  const samples=Array.from({length:total},(_,z)=>sample(a,z));
  assert(samples.every(x=>valid(a,x)));
  const natural=Array.from({length:n},(_,i)=>i);
  const orders=[natural,[...natural].reverse(),natural.filter(i=>i%2===0).concat(natural.filter(i=>i%2))];
  let cuts=0,tests=0,minEntropy=Infinity,minCross=Infinity,maxSelected=0,minSelected=Infinity,independentChecks=0,cmEntropy=[];
  for(const order of orders){
    let L=0,cm=0;
    for(let t=1;t<=n;t++){
      L|=1<<order[t-1];
      if(t<Math.ceil(n/3)||t>Math.floor(2*n/3))continue;
      cuts++;
      const R=full^L,cross=neighbors(a,L)&R;
      minCross=Math.min(minCross,pop(cross));
      let cand=cross,selected=0;
      while(cand){
        const b=cand&-cand;selected|=b;
        let ball=b;for(let d=0;d<4;d++)ball|=neighbors(a,ball);
        cand&=~ball;
      }
      const ids=natural.filter(i=>selected>>i&1);
      maxSelected=Math.max(maxSelected,ids.length);minSelected=Math.min(minSelected,ids.length);
      const hist=new Map(),joint=new Map(),prefixes=new Set();
      for(const x of samples){
        const p=x&L,B=neighbors(a,p)&R;prefixes.add(p);bump(hist,B);bump(joint,B&selected);
      }
      const marg=ids.map(i=>samples.reduce((acc,x)=>acc+Number(!!(neighbors(a,x&L)&(1<<i))),0));
      for(let j=0;j<(1<<ids.length);j++){
        let k=0,num=1n;
        for(let h=0;h<ids.length;h++){const on=(j>>h)&1;if(on)k|=1<<ids[h];num*=BigInt(on?marg[h]:total-marg[h]);}
        assert.equal(BigInt(joint.get(k)||0)*BigInt(total)**BigInt(ids.length-1),num);
        independentChecks++;
      }
      for(const p of prefixes){
        assert(valid(a,p));
        const B=neighbors(a,p)&R;
        for(const i of natural)if(R>>i&1){assert.equal(valid(a,p|(1<<i)),!(B>>i&1));tests++;}
      }
      const H=entropy(hist,total),HJ=entropy(joint,total);
      assert(H+1e-9>=HJ);
      assert(HJ+1e-9>=ids.length*(-(1/16)*Math.log2(1/16)-(15/16)*Math.log2(15/16)));
      minEntropy=Math.min(minEntropy,H);cm+=H;
    }
    cmEntropy.push(cm);
  }
  return {n,seeds:total,cuts,pairedSuffixTests:tests,independentChecks,minCross,minSelected,maxSelected,minEntropy,cmEntropy};
}
const result=[8,10,12,14].map(run);console.log(JSON.stringify(result,null,2));
