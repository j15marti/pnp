function guardTest(){
 const bit=i=>1n<<BigInt(i),pc=x=>{let c=0;while(x){x&=x-1n;c++}return c},idx=x=>{let i=0;while(x>1n){x>>=1n;i++}return i},each=x=>{let a=[];while(x){let z=x&-x;a.push(idx(z));x^=z}return a};
 const valid=(x,r,e)=>r.every(([p,h])=>(x&p)!==p||(h!==0n&&(x&h)===h))&&e.every(([p,b])=>(pc(x&p)&1)===b);
 let seed=87291;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 function acquire(n,rules,eq,cap=1000000n){
  let scans=0,joins=0,plans=0,branches=0,work=0,checks=0,componentPeak=0;
  function branch(i,v){branches++;let m=i<0?0n:bit(i),g=v?m:0n,r=[],e=[],contr=false;
   for(let [p,h] of rules){scans++;if((p&m)&&!v)continue;if((h&m)&&v)continue;p&=~m;h&=~m;if(!p&&!h){contr=true;break}r.push([p,h])}
   if(!contr)for(let [p,b] of eq){scans++;b^=Number(Boolean(p&g));p&=~m;if(!p){if(b){contr=true;break}continue}e.push([p,b])}
   if(contr)return {contr,g,score:0n,parts:[]};
   let pa=Int32Array.from({length:n},(_,j)=>j);function find(a){while(pa[a]!==a){pa[a]=pa[pa[a]];a=pa[a]}return a}
   function link(p){let a=each(p);for(let j=1;j<a.length;j++){pa[find(a[j])]=find(a[0]);joins++}}
   for(let [p,h] of r)link(p|h);for(let [p] of e)link(p);
   let parts=new Map();for(let j=0;j<n;j++)if(j!==i){let a=find(j);if(!parts.has(a))parts.set(a,{vars:[],r:[],e:[]});parts.get(a).vars.push(j)}
   for(let [p,h] of r){let a=idx((p|h)&-(p|h));parts.get(find(a)).r.push([p,h])}for(let [p,b] of e){let a=idx(p&-p);parts.get(find(a)).e.push([p,b])}
   let score=0n;for(let P of parts.values())score+=bit(P.vars.length);
   return {contr:false,g,score,parts:[...parts.values()]}
  }
  let best=null;
  for(let i=-1;i<n;i++){plans++;let bs=i<0?[branch(i,0)]:[branch(i,0),branch(i,1)],score=bs.reduce((s,b)=>s+b.score,0n);if(!best||score<best.score)best={i,score,bs}}
  const meta=()=>({guard:best.i,score:best.score.toString(),plans,branches,scans,joins,work,checks,componentPeak});
  if(best.score>cap)return {status:"UNKNOWN",...meta()};
  for(let b of best.bs){if(b.contr)continue;let w=b.g,ok=true;for(let P of b.parts){componentPeak=Math.max(componentPeak,P.vars.length);let a=null;for(let j=0n;j<bit(P.vars.length);j++){work++;let x=0n;for(let t=0;t<P.vars.length;t++)if(j&bit(t))x|=bit(P.vars[t]);checks+=P.r.length+P.e.length;if(valid(x,P.r,P.e)){a=x;break}}if(a===null){ok=false;break}w|=a}
   if(ok){if(!valid(w,rules,eq))throw Error("lift");return {status:"SAT",w:w.toString(16),...meta()}}}
  return {status:"UNSAT",...meta()}
 }
 let random={cases:240,sat:0,unsat:0,discrepancies:0,bruteChecks:0,plans:0,work:0,scans:0};
 for(let t=0;t<240;t++){let n=2+rnd(9),r=[],e=[];for(let j=0;j<rnd(9)+1;j++)r.push([bit(rnd(n))|bit(rnd(n)),rnd(3)?bit(rnd(n)):0n]);for(let j=0;j<rnd(5)+1;j++)e.push([BigInt(rnd(1<<n)),rnd(2)]);
 let s=acquire(n,r,e),b=false;for(let x=0n;x<bit(n);x++){random.bruteChecks++;b||=valid(x,r,e)}random[b?"sat":"unsat"]++;random.plans+=s.plans;random.work+=s.work;random.scans+=s.scans;if(s.status!==(b?"SAT":"UNSAT"))random.discrepancies++}
 let controls=[];for(let k of [2,4,8,16,32,64,128,256]){let n=2*k+1,g=bit(2*k),r=[],e=[];for(let i=0;i<k;i++){let a=bit(2*i),b=bit(2*i+1);r.push([a|b,0n],[a,g],[b,g]);e.push([a|b,0])}let sat=acquire(n,r,e),unsat=acquire(n,r,[...e,[1n,1]]);if(sat.status!=="SAT"||unsat.status!=="UNSAT")throw Error("control");controls.push({k,unconditionedSupport:(3n**BigInt(k)).toString(),sat,unsat})}
 return {random,controls}
}
console.log(JSON.stringify(guardTest(),null,2));
