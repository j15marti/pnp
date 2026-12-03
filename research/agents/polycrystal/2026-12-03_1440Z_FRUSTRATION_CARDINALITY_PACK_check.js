function check(){
 let seed=2718281;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 function analyze(F,w,n){
   const m=F.length,ids=Array.from({length:m},(_,i)=>i),all=(1<<m)-1,idx=mask=>ids.filter(i=>(mask>>i)&1);
   const V=[];for(let x=0;x<(1<<n);x++){let v=0;F.forEach((C,i)=>{if(!C.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0)))v|=1<<i});V.push(v)}
   const opt=mask=>Math.min(...V.map(v=>pop(v&mask))),sat=mask=>opt(mask)===0;
   const weight=t=>idx(t).reduce((s,i)=>s+w[i],0),exact=Math.min(...V.map(weight));
   function d(mask){
     const owner=new Map();function aug(i,seen){for(const l of F[i]){const v=Math.abs(l);if(seen.has(v))continue;seen.add(v);if(!owner.has(v)||aug(owner.get(v),seen)){owner.set(v,i);return true}}return false}
     let r=0;for(const i of idx(mask))if(aug(i,new Set()))r++;return pop(mask)-r
   }
   let prev=0,threshold=0;for(const a of [...new Set(w)].sort((a,b)=>a-b)){let mask=ids.reduce((s,i)=>s|(w[i]>=a?1<<i:0),0);threshold+=(a-prev)*opt(mask);prev=a}
   function pack(cardinality){
     let active=all,res=w.slice(),stages=[],B=0;
     while(opt(active)>0){
       const e=cardinality?opt(active):1;
       let Q=active;for(const i of idx(Q))if(opt(Q^(1<<i))>=e)Q^=1<<i;
       assert(opt(Q)===e&&idx(Q).every(i=>opt(Q^(1<<i))===e-1),"critical support");
       const before=active,dd=d(active),a=Math.min(...idx(Q).map(i=>res[i]));let exhausted=0;
       for(const i of idx(Q)){res[i]-=a;if(!res[i]){active^=1<<i;exhausted|=1<<i}}
       assert(d(active)<dd,"strict deficiency descent");
       B+=a*e;stages.push({Q,a,e,dd,before,exhausted});
     }
     let kept=active;
     for(const s of stages.slice().reverse()){
       for(const i of idx(s.exhausted))if(sat(kept|(1<<i)))kept|=1<<i;
       const T=s.before&~kept;
       assert(sat(kept)&&idx(T).every(i=>!sat(kept|(1<<i)))&&pop(T)<=s.dd,"reverse-stage MCS");
     }
     const T=all^kept,U=weight(T),D=stages.reduce((sum,s)=>sum+s.a*s.dd,0);
     assert(stages.length<=d(all),"round bound");
     for(const i of ids)assert(stages.reduce((sum,s)=>sum+(((s.Q>>i)&1)?s.a:0),0)<=w[i],"capacity");
     for(const v of V)assert(weight(v)>=B,"pointwise bound");
     assert(B<=exact&&exact<=U&&U<=D,"sandwich");
     if(stages.every(s=>s.e===s.dd))assert(B===exact&&exact===U,"tight deficiency");
     if(cardinality)assert(B>=threshold,"threshold dominance");
     return {B,U,D,rounds:stages.length,stages,T}
   }
   return {F,w,n,exact,threshold,mus:pack(false),card:pack(true)}
 }
 const stats={random:0,unsat:0,proper3:0,cardStrictlyAboveThreshold:0,cardStrictlyAboveMUS:0,musStrictlyAboveCard:0,cardExact:0,cardGap:0,rounds:0};
 let example=null,gap=null,aboveBoth=null;
 for(let t=0;t<1800;t++){
   const n=2+rnd(5),proper=n>=3&&t%3===0,m=4+rnd(10),F=[];
   for(let i=0;i<m;i++){const k=proper?3:1+rnd(Math.min(n,3)),a=[];while(a.length<k){let v=1+rnd(n);if(!a.some(l=>Math.abs(l)===v))a.push(rnd(2)?v:-v)}F.push(a)}
   const r=analyze(F,F.map(()=>1+rnd(12)),n);stats.random++;stats.proper3+=proper?1:0;stats.unsat+=r.exact>0?1:0;stats.cardStrictlyAboveThreshold+=r.card.B>r.threshold?1:0;stats.cardStrictlyAboveMUS+=r.card.B>r.mus.B?1:0;stats.musStrictlyAboveCard+=r.mus.B>r.card.B?1:0;stats.cardExact+=r.card.B===r.exact?1:0;stats.cardGap+=r.card.B<r.exact?1:0;stats.rounds+=r.card.rounds;
   if(!example&&r.card.B>r.threshold)example=r;
   if(!gap&&r.card.B<r.exact)gap=r;
   if(!aboveBoth&&r.card.B>Math.max(r.mus.B,r.threshold))aboveBoth=r;
 }
 // Fixed q=3 pair example: pure MUS greediness misses the cardinality optimum.
 const clique=analyze([[1],[2],[3],[-1,-2],[-1,-3],[-2,-3]],[1,1,1,10,10,10],3);
 assert(clique.exact===2&&clique.mus.B===1&&clique.card.B===2,"clique control");
 return {stats,example,gap,aboveBoth,clique}
}
console.log(JSON.stringify(check(),null,2));
