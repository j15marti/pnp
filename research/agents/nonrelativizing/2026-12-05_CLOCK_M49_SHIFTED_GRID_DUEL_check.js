// M49-SGD finite semantic controls. Run: node <file>. No dependencies.
function checker(){
 let seed=0x78a5d431;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const assert=(b,s)=>{if(!b)throw Error(s)};
 const grid=(T,B,r)=>{let g=[0];for(let t=r;t<T;t+=B)if(t>0)g.push(t);return g};
 const randomGrid=(T,B)=>{let g=[0];while(g[g.length-1]+B<T){g.push(g[g.length-1]+1+rnd(B))}return g};
 const replay=(f,x,l,r)=>{for(let i=l;i<r;i++)x=f[i][x];return x};
 const value=(f,c,t)=>{let i=0;while(i+1<c.g.length&&c.g[i+1]<=t)i++;return replay(f,c.v[i],c.g[i],t)};
 const claim=(f,c)=>value(f,c,f.length)&1;
 const fail=(f,c,j)=>{let l=c.g[j];return j+1<c.g.length?replay(f,c.v[j],l,c.g[j+1])!==c.v[j+1]:claim(f,c)!==c.b};
 const valid=(f,c)=>c.v[0]===0&&c.g.every((_,j)=>!fail(f,c,j));
 const duel=(f,c0,c1)=>{
  const cs=[c0,c1];for(let j=0;j<2;j++)if(claim(f,cs[j])!==cs[j].b)return {loser:j,segment:cs[j].g.length-1,comparisons:0};
  let l=0,r=f.length,comparisons=0;
  assert(value(f,c0,l)===value(f,c1,l)&&value(f,c0,r)!==value(f,c1,r),"endpoints");
  while(r-l>1){let m=Math.floor((l+r)/2);comparisons++;if(value(f,c0,m)===value(f,c1,m))l=m;else r=m;}
  let x=value(f,c0,l), nxt=f[l][x];
  for(let j=0;j<2;j++)if(value(f,cs[j],r)!==nxt){let s=cs[j].g.indexOf(r);assert(s>0,"boundary must be checkpoint");return {loser:j,segment:s-1,comparisons};}
  throw Error("no local defect");
 };
 let averaging=0, exact=0,duels=0,arbitrary=0,oneHonest=0,maxComp=0;
 for(let T=1;T<=80;T++)for(let z=0;z<15;z++){
   let w=Array.from({length:T},()=>1+rnd(10000)), C=w.slice(1).reduce((a,b)=>a+b,0);
   for(let B=1;B<=T+1;B++){let costs=[];for(let r=1;r<=B;r++)costs.push(grid(T,B,r).slice(1).reduce((a,i)=>a+w[i],0));assert(costs.reduce((a,b)=>a+b,0)===C&&B*Math.min(...costs)<=C,"grid averaging");averaging++;}
 }
 for(let T=1;T<=6;T++)for(let trial=0;trial<12;trial++){
   let f=Array.from({length:T},()=>Array.from({length:4},()=>rnd(4))),truth=replay(f,0,0,T)&1;
   for(let B=1;B<=T;B++)for(let r=1;r<=B;r++){
    const g=grid(T,B,r),honest={g,v:g.map(t=>replay(f,0,0,t)),b:truth};assert(valid(f,honest),"honest rejected");
    for(let mask=0;mask<4**(g.length-1);mask++)for(let b=0;b<2;b++){
      let v=[0];for(let j=1;j<g.length;j++)v.push((mask>>>(2*(j-1)))&3);
      let c={g,v,b};assert(!valid(f,c)||b===truth,"false certificate");exact++;
    }
   }
 }
 for(let trial=0;trial<20000;trial++){
   let T=2+rnd(60),B=1+rnd(T),f=Array.from({length:T},()=>Array.from({length:7},()=>rnd(7))),truth=replay(f,0,0,T)&1;
   let g=trial%2?randomGrid(T,B):grid(T,B,1+rnd(B)), h={g,v:g.map(t=>replay(f,0,0,t)),b:truth};
   let q=trial%2?randomGrid(T,B):grid(T,B,1+rnd(B)),bad={g:q,v:q.map((t,j)=>j===0?0:rnd(7)),b:1-truth};
   let cs=truth===0?[h,bad]:[bad,h],d=duel(f,...cs);
   assert(d.loser===1-truth&&fail(f,cs[d.loser],d.segment),"duel failure");
   assert(d.comparisons<=Math.ceil(Math.log2(T)),"comparison count");maxComp=Math.max(maxComp,d.comparisons);duels++;if(trial%2)arbitrary++;if(claim(f,bad)===bad.b)oneHonest++;
 }
 const f=[[0,1],[0,1],[0,1]],wrongTrue={g:[0,1,2],v:[0,1,0],b:0},wrongFalse={g:[0,1,2],v:[0,0,1],b:1};
 const d=duel(f,wrongTrue,wrongFalse);assert(d.loser===0&&!valid(f,wrongTrue)&&!valid(f,wrongFalse),"honest-promise counterexample");
 return {averaging,exact,duels,arbitrary,oppositeTerminalClaims:oneHonest,maxComp,bothDishonestCounterexamples:1,failures:0};
}
console.log(JSON.stringify(checker(),null,2));
