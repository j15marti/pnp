// MAC-1 exact finite semantics checker; node <file>.js
"use strict";
function run() {
 let s=0x12345678; const rng=n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n;};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
 const check=(x,msg)=>{if(!x)throw Error(msg);};
 function reduce(x,b){for(let i=b.length-1;i>=0;i--)if((x>>i)&1){if(b[i])x^=b[i];}return x;}
 function insert(x,b){x=reduce(x,b);if(!x)return false;let i=31-Math.clz32(x);b[i]=x;return true;}
 const span=(rows,w)=>{let b=Array(w).fill(0);for(const a of rows)insert(a,b);return b.filter(Boolean);};
 let calls=0, acquisitions=0, maxCalls=0;
 function acquire(rows,w){let b=Array(w).fill(0), n=0;
  // This models ordinary SAT existence predicates via finite enumeration, not SAT timing.
  function ask(prefix,mask){calls++;n++;return rows.some(a=>(a&mask)===prefix&&reduce(a,b)!==0);}
  while(ask(0,0)){let prefix=0,mask=0;for(let i=w-1;i>=0;i--){mask|=1<<i;if(!ask(prefix,mask))prefix|=1<<i;}check(rows.includes(prefix)&&insert(prefix,b),"bad acquired row");acquisitions++;}
  maxCalls=Math.max(maxCalls,n);check(n<=w*(w+1)+1,"call cap");return b.filter(Boolean);}
 function project(rows,d,r){let w=d+r+1;let b=Array(r).fill(0),out=[];
  for(let a of rows){for(let j=r-1;j>=0;j--)if(a&(1<<(d+j))){if(b[j])a^=b[j];else{b[j]=a;a=0;break;}}
   if(a)out.push((a&((1<<d)-1))|((a>>(w-1))<<d));}
  return span(out,d+1);}
 function back(model){let {d,r,Z,K,V,term,st}=model,w=d+r+1;let next=term.map(rows=>acquire(rows,d+1));let all=[next];
  for(let i=K-1;i>=0;i--){let curr=[];for(let z=0;z<Z;z++){let rows=[];
    for(let v=0;v<V;v++){let a=st[i][z][v];rows.push(...a.local);for(let h of next[a.z]){let q=((h>>d)&1)<<(w-1);for(let j=0;j<d;j++)if((h>>j)&1)q^=a.map[j];rows.push(q);}}
    curr.push(project(acquire(rows,w),d,r));}next=curr;all.unshift(next);}return all;}
 function brute(model){let {d,r,Z,K,V,term,st}=model,w=d+r+1;
  let next=term.map(rows=>Array.from({length:1<<d},(_,x)=>rows.every(a=>parity(a&(x|(1<<d)))===0)));let all=[next];
  for(let i=K-1;i>=0;i--){let curr=[];for(let z=0;z<Z;z++)curr.push(Array.from({length:1<<d},(_,x)=>{
   for(let y=0;y<(1<<r);y++){let xy=x|(y<<d)|(1<<(w-1));let ok=true;for(let v=0;v<V;v++){let a=st[i][z][v],xp=0;for(let j=0;j<d;j++)xp|=parity(a.map[j]&xy)<<j;if(!a.local.every(h=>parity(h&xy)===0)||!next[a.z][xp]){ok=false;break;}}if(ok)return true;}return false;}));next=curr;all.unshift(next);}return all;}
 let models=0, comparisons=0, trueStates=0, falseStates=0;
 for(let trial=0;trial<2500;trial++){let d=1+rng(4),r=rng(4),Z=1+rng(4),K=1+rng(5),V=1+rng(4),w=d+r+1;
  let rows=(n,ww)=>Array.from({length:n},()=>rng(1<<ww));
  let term=Array.from({length:Z},()=>rows(rng(4),d+1));
  let st=Array.from({length:K},()=>Array.from({length:Z},()=>Array.from({length:V},()=>({z:rng(Z),map:rows(d,w),local:rows(rng(3),w)}))));
  let model={d,r,Z,K,V,term,st},a=back(model),b=brute(model);
  for(let i=0;i<=K;i++)for(let z=0;z<Z;z++)for(let x=0;x<(1<<d);x++){let val=a[i][z].every(h=>parity(h&(x|(1<<d)))===0);check(val===b[i][z][x],"backward mismatch");comparisons++;if(val)trueStates++;else falseStates++;}models++;}
 // Non-affine feasible set if mode can depend on response y: choose x1=0 or x2=0.
 let vals=[0,1,2,3].filter(x=>[0,1].some(y=>((x>>y)&1)===0));check(vals.length===3,"nonaffine counterexample");
 // Forced-bit rank bottleneck: arbitrary prefix encodings and affine output columns.
 let rankChecks=0;
 for(let t=0;t<500;t++){let d=1+rng(4),Z=1+rng(4),U=1+rng(20),V=1+rng(20);
  let enc=Array.from({length:U},()=>[rng(Z),rng(1<<d)]);
  let cols=Array.from({length:V},()=>Array.from({length:Z},()=>rng(1<<(d+1))));
  let matrix=cols.map(c=>enc.reduce((a,[z,x],i)=>a|(parity(c[z]&(x|(1<<d)))<<i),0));
  check(span(matrix,U).length<=Z*(d+1),"rank floor");rankChecks++;}
 return {models,comparisons,trueStates,falseStates,calls,acquisitions,maxCalls,rankChecks,nonAffineSet:vals,discrepancies:0};
}
console.log(run());