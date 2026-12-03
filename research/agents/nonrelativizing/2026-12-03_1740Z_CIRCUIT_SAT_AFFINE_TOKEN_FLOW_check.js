'use strict';
function check(){
 let seed=20261203;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const bit=(x,i)=>(x>>i)&1;
 const ok=(x,m)=>{if(!x)throw Error(m)};
 const truth=(qs,f,i=0,x=0)=>i===qs.length?!!f(x):qs[i]==="E"?(truth(qs,f,i+1,x)||truth(qs,f,i+1,x|(1<<i))):(truth(qs,f,i+1,x)&&truth(qs,f,i+1,x|(1<<i)));
 let games=0,fibers=0,values=0;
 function reduction(qs,table){
  // Prefix adds dummy original existential, then original moves; all original choice bits become universal.
  const orig=["E",...qs];let nq=[],xs=[],ss=[];
  for(const q of orig){if(q==="E"){ss.push(nq.length);nq.push("E");}else ss.push(-1);xs.push(nq.length);nq.push("A");}
  const z=nq.length;nq.push("E");
  const payoff=(v)=>{let r=1,x=0;for(let i=0;i<orig.length;i++){const u=bit(v,xs[i]);if(ss[i]>=0)r=bit(v,ss[i])^(u&r);if(i>0)x|=u<<(i-1);}return table[x]?1^bit(v,z):1^r;};
  ok(truth(qs,x=>table[x])===truth(nq,payoff),"root mismatch");
  games++;
  const epos=[...ss.filter(i=>i>=0),z];
  for(let u=0;u<(1<<xs.length);u++){
   let base=0;xs.forEach((p,i)=>base|=bit(u,i)<<p);
   let c=payoff(base),coef=epos.map(p=>payoff(base|(1<<p))^c),count=0;
   ok(coef.some(Boolean),"zero coefficient vector");
   let nonzero=coef.map((v,i)=>v?i:-1).filter(i=>i>=0);
   ok(nonzero.at(-1)-nonzero[0]+1===nonzero.length,"noninterval support");
   for(let e=0;e<(1<<epos.length);e++){let v=base,y=c;epos.forEach((p,i)=>{v|=bit(e,i)<<p;y^=bit(e,i)&coef[i]});let f=payoff(v);ok(f===y,"nonaffine");count+=f;values++;}
   ok(count===1<<(epos.length-1),"unbalanced");fibers++;
  }
 }
 for(let n=0;n<=3;n++){for(let p=0;p<(1<<n);p++){let qs=Array.from({length:n},(_,i)=>bit(p,i)?"E":"A");for(let f=0;f<(1<<(1<<n));f++){reduction(qs,Array.from({length:1<<n},(_,x)=>bit(f,x)));}}}
 for(let t=0;t<180;t++){let n=4+(t%3),qs=Array.from({length:n},()=>((rnd(1024)>>6)&1)?"E":"A"),table=Array.from({length:1<<n},()=>((rnd(1024)>>7)&1));reduction(qs,table);}
 function r(b,u,e){let s=1;for(let i=0;i<b;i++)s=bit(e,i)^(bit(u,i)&s);return s;}
 function depth(b,accept){let d=0;for(let e=0;e<(1<<b);e++)if(!accept(e)){let k=0;for(let j=0;j<b;j++){let mask=(1<<(j+1))-1;let prefix=(e^(1<<j))&mask;for(let a=0;a<(1<<b);a++)if((a&mask)===prefix&&accept(a)){k++;break;}}d=Math.max(d,k);}return d;}
 function leaves(b,fn){function walk(p,i){let c=null;for(let a=0;a<(1<<b);a++)if((a&((1<<i)-1))===p){let col=0n;for(let x=0;x<(1<<b);x++)if(fn(a,x))col|=1n<<BigInt(x);if(c===null)c=col;else if(c!==col)return walk(p,i+1)+walk(p|(1<<i),i+1);}return 1;}return walk(0,0);}
 let omission=0,controls=0,edges=0,depthChecks=0;
 for(let b=1;b<=8;b++){
  const M=1<<b;let D=0,Ddual=0;
  for(let u=0;u<M;u++){let cnt=0;for(let e=0;e<M;e++)cnt+=1^r(b,u,e);ok(cnt===M/2,"tight fiber");D=Math.max(D,depth(b,e=>1^r(b,u,e)));Ddual=Math.max(Ddual,depth(b,e=>r(b,e,u)));depthChecks+=2;}
  ok(D===b&&Ddual===b,"depth");
  ok(leaves(b,(e,u)=>1^r(b,u,e))===M,"exist prefix leaves");
  ok(leaves(b,(u,e)=>r(b,u,e))===M,"dual prefix leaves");
  for(let t=0;t<M;t++)for(let u=0;u<M;u++){let e=0,s=1;for(let i=0;i<b;i++){let a=s?(1^bit(t,i)):0;e|=a<<i;s=a^(bit(u,i)&s);}ok(r(b,u,e)===(u===t?1:0),"omission strategy");omission++;}
  for(let e=0;e<M;e++){ok(r(b,(M-1)^e,e)===1,"mirror");}
  // Each response variable is indexed by a prefix p of i bits; its column in expansion
  // occurs exactly at two leaves, with suffix ones, and changes the last zero to one.
  const parent=new Map();
  for(let i=0;i<b;i++)for(let p=0;p<(1<<i);p++){
   const seen=[];for(let u=0;u<M;u++)if((u&((1<<i)-1))===p && (u>>(i+1))===((1<<(b-i-1))-1))seen.push(u);
   ok(seen.length===2&&seen[1]===seen[0]+(1<<i),"edge");
   ok(!parent.has(seen[0]),"duplicate tree parent");parent.set(seen[0],seen[1]);edges++;
  }
  ok(parent.size===M-1,"tree size");for(let u=0;u<M-1;u++){let v=u;while(parent.has(v))v=parent.get(v);ok(v===M-1,"tree root");}
  controls++;
 }
 return {games,fibers,values,omission,controls,edges,depthChecks,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
