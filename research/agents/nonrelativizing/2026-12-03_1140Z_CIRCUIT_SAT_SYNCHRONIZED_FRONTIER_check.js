// Run: node 2026-12-03_1140Z_CIRCUIT_SAT_SYNCHRONIZED_FRONTIER_check.js
const check = function () {
  let seed=123456789;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  function schedule(orders){
    const w=orders.length,n=orders[0].length,memo=new Map();
    const masks=orders.map(o=>{let a=[0];for(const x of o)a.push(a.at(-1)|(1<<x));return a});
    function pending(p){let u=0,i=(1<<n)-1;for(let j=0;j<w;j++){let a=masks[j][p[j]];u|=a;i&=a}return u^i}
    function pop(x){let k=0;while(x){x&=x-1;k++}return k}
    function go(p){let key=p.join(",");if(memo.has(key))return memo.get(key);
      if(p.every(x=>x===0)){let r=[0,-1];memo.set(key,r);return r}
      let best=Infinity,which=-1,b=pop(pending(p));
      for(let j=0;j<w;j++)if(p[j]){let q=p.slice();q[j]--;let z=Math.max(b,go(q)[0]);if(z<best){best=z;which=j}}
      let r=[best,which];memo.set(key,r);return r}
    let p=Array(w).fill(n),b=go(p)[0],steps=[];while(p.some(Boolean)){let j=go(p)[1];steps.push(j);p[j]--}return {b,steps:steps.reverse(),pending};
  }
  function count(programs,rev){
    const w=programs.length,n=programs[0].order.length;
    let orders=programs.map((a,j)=>rev[j]?a.order.slice().reverse():a.order);
    const s=schedule(orders),p=Array(w).fill(0);
    let states=new Map();
    function put(m,qs,bits,val){let k=qs.join(",")+":"+bits;let old=m.get(k);if(old)old.val+=val;else m.set(k,{qs,bits,val})}
    function initial(q){if(q.length===w){put(states,q,0,1);return}let j=q.length,a=programs[j];for(const t of rev[j]?a.accept:[a.start])initial(q.concat(t))}
    initial([]);
    for(const j of s.steps){
      let a=programs[j],x=orders[j][p[j]],old=s.pending(p),used=orders.some((o,i)=>o.slice(0,p[i]).includes(x));
      let layer=rev[j]?n-1-p[j]:p[j];p[j]++;let next=s.pending(p),m=new Map();
      for(const v of states.values())for(const bit of used?[(v.bits>>x)&1]:[0,1]){
        if(used&&!(old&(1<<x)))throw Error("lost pending bit");
        let targets=rev[j]?Array.from({length:a.W},(_,i)=>i).filter(i=>a.trans[layer][i][bit]===v.qs[j]):[a.trans[layer][v.qs[j]][bit]];
        for(const t of targets){let qs=v.qs.slice();qs[j]=t;put(m,qs,((v.bits&~(1<<x))|(bit<<x))&next,v.val)}
      }
      states=m;
    }
    let out=0;for(const v of states.values())if(programs.every((a,j)=>rev[j]?v.qs[j]===a.start:a.accept.includes(v.qs[j])))out+=v.val;
    return {out,b:s.b};
  }
  function evalP(a,x){let q=a.start;for(let i=0;i<a.order.length;i++)q=a.trans[i][q][(x>>a.order[i])&1];return a.accept.includes(q)}
  let randomChecks=0,formulaChecks=0,scheduleChecks=0;
  for(let trial=0;trial<180;trial++){
    let n=1+rnd(7),w=2+(trial%2);
    let ps=Array.from({length:w},()=>{let W=2+rnd(3);return {W,order:perm(n),start:rnd(W),accept:Array.from({length:W},(_,i)=>i).filter(()=>rnd(3)!==0),trans:Array.from({length:n},()=>Array.from({length:W},()=>[rnd(W),rnd(W)]))}});
    let truth=0;for(let x=0;x<1<<n;x++)if(ps.every(a=>evalP(a,x)))truth++;
    for(let z=0;z<1<<w;z++){let rev=Array.from({length:w},(_,i)=>(z>>i)&1);if(count(ps,rev).out!==truth)throw Error("random count");randomChecks++}
  }
  function formulaPrograms(clauses){
    let n=clauses.length*3,occ=clauses.flat(),ord=Array.from({length:n},(_,i)=>i);
    let trans=ord.map(i=>Array.from({length:3},(_,q)=>[0,1].map(b=>{if(q===0)return 0;let sat=(i%3!==0&&q===2)||b===Number(occ[i]>0);return i%3===2?(sat?1:0):(sat?2:1)})));
    let vo=ord.slice().sort((i,j)=>Math.abs(occ[i])-Math.abs(occ[j]));
    let t2=vo.map((x,i)=>Array.from({length:3},(_,q)=>[0,1].map(b=>{if(q===0)return 0;if(i===0||Math.abs(occ[x])!==Math.abs(occ[vo[i-1]]))return b+1;return q===b+1?q:0})));
    return [{W:3,order:ord,start:1,accept:[1],trans},{W:3,order:vo,start:1,accept:[1,2],trans:t2}];
  }
  for(let trial=0;trial<100;trial++){
    let vars=3+rnd(3),c=1+rnd(5),clauses=Array.from({length:c},()=>perm(vars).slice(0,3).map(i=>(i+1)*(rnd(2)?1:-1)));
    let nUsed=new Set(clauses.flat().map(Math.abs)).size,truth=0;
    for(let x=0;x<1<<vars;x++)if(clauses.every(c=>c.some(l=>((x>>(Math.abs(l)-1))&1)===Number(l>0))))truth++;
    truth/=2**(vars-nUsed);
    for(let z=0;z<4;z++){if(count(formulaPrograms(clauses),[z&1,z>>1]).out!==truth)throw Error("formula count");formulaChecks++}
  }
  let unsat=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>v*((i>>j)&1?1:-1)));
  if(count(formulaPrograms(unsat),[0,0]).out!==0)throw Error("UNSAT control");formulaChecks++;
  for(let n=1;n<=12;n++){let a=Array.from({length:n},(_,i)=>i);if(schedule([a,a.slice().reverse()]).b!==n)throw Error("reverse frontier");if(schedule([a,a]).b!==1)throw Error("aligned frontier");scheduleChecks+=2}
  let robust=[];
  for(let n of [4,8,12,16,20,24,28]){
    let a=Array.from({length:n},(_,i)=>i),b=Array.from({length:n/2},(_,i)=>[i,i+n/2]).flat(),best=n;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){let v=schedule([i?a.slice().reverse():a,j?b.slice().reverse():b]).b;if(v<n/4)throw Error("robust frontier");best=Math.min(best,v);scheduleChecks++}
    robust.push([n,best]);
  }
  return {randomChecks,formulaChecks,scheduleChecks,robust,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
