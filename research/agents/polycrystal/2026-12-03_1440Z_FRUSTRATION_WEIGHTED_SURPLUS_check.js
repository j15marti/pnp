function check(){
 let seed=501792;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 function run(F,w,n){
  const m=F.length,lim=1<<n;
  function bestMatching(pmask,pval,weights,addPinned){
   let dp=new Map([[0,{score:0,assign:pval}]]);
   let base=0;
   for(let i=0;i<m;i++){
    const C=F[i];if(C.some(l=>(pmask>>(Math.abs(l)-1)&1)&&(pval>>(Math.abs(l)-1)&1)===(l>0?1:0))){if(addPinned)base+=weights[i];continue}
    const next=new Map(dp);
    for(const [used,r] of dp)for(const l of C){const b=1<<(Math.abs(l)-1);if((used|pmask)&b)continue;const k=used|b,s=r.score+weights[i];if(!next.has(k)||next.get(k).score<s)next.set(k,{score:s,assign:l>0?r.assign|b:r.assign&~b})}
    dp=next;
   }
   let best={score:-1,assign:0};for(const r of dp.values())if(r.score>best.score)best=r;return {score:best.score+base,assign:best.assign}
  }
  function score(x,weights){let r=0;for(let i=0;i<m;i++)if(F[i].some(l=>(x>>(Math.abs(l)-1)&1)===(l>0?1:0)))r+=weights[i];return r}
  const nu=bestMatching(0,0,Array(m).fill(1),false).score;
  let exact=0,unweighted=0;for(let x=0;x<lim;x++){exact=Math.max(exact,score(x,w));unweighted=Math.max(unweighted,score(x,Array(m).fill(1)))}
  const k=unweighted-nu,d=m-nu;assert(k>=0&&k<=d,"surplus");
  let best=-1,queries=0,guard0=-1;
  for(let P=0;P<lim;P++)if(pop(P)<=k){let a=P;while(true){const r=bestMatching(P,a,w,true);queries++;assert(score(r.assign,w)>=r.score,"matching reconstruction");if(P===0)guard0=r.score;best=Math.max(best,r.score);if(a===0)break;a=(a-1)&P}}
  assert(best===exact,"weighted above matching identity");
  return {k,d,queries,exact,guard0}
 }
 let out={random:0,proper3:0,zeroSurplus:0,matchingOnlyGap:0,queries:0,histogram:{},balancedControls:[]};
 for(let t=0;t<900;t++){const n=3+rnd(4),m=2+rnd(11),proper=t%2===0,F=[];
  for(let i=0;i<m;i++){let k=proper?3:rnd(Math.min(n,4)+1),C=[];while(C.length<k){let v=1+rnd(n);if(!C.some(l=>Math.abs(l)===v))C.push(rnd(2)?v:-v)}F.push(C)}
  const r=run(F,F.map(()=>rnd(11)),n);out.random++;out.proper3+=proper?1:0;out.zeroSurplus+=r.k===0?1:0;out.matchingOnlyGap+=r.guard0<r.exact?1:0;out.queries+=r.queries;out.histogram[r.k]=(out.histogram[r.k]||0)+1;
 }
 // balanced proper controls from disjoint triples, each with all 4 variables-sign balanced clauses
 for(const n of [3,6,9]){const F=[];for(let i=1;i<=n;i+=3)F.push([i,i+1,i+2],[i,-(i+1),-(i+2)],[-i,i+1,-(i+2)],[-i,-(i+1),i+2]);
  const r=run(F,F.map(()=>1+rnd(10)),n);assert(r.k>=n/6,"balanced expected gain");out.balancedControls.push({n,m:F.length,...r})}
 return out
}
console.log(JSON.stringify(check(),null,2));
