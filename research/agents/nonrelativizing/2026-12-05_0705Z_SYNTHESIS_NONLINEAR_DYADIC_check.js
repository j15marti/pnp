function check(){
 let seed=20261204; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};const pc=x=>{let r=0;for(;x;x&=x-1)r++;return r};const ev=(f,x)=>pc(f&((x<<1)|1))&1;const af=(f,forms)=>{let r=0;for(let j=0;j<forms.length;j++)if((f>>>j)&1)r^=forms[j];return r};const ok=(b,m)=>{if(!b)throw Error(m)};let circuits=0,points=0,leaves=0,coefficients=0,sharp=0;
 for(let n=1;n<=8;n++)for(let z=0;z<250;z++){
  const a=rnd()%6,h=1+rnd()%3,mask=(j)=>(1<<(n+j+1))-1;
  const gates=Array.from({length:a},(_,j)=>[rnd()&mask(j),rnd()&mask(j)]);
  const outs=Array.from({length:h},()=>[rnd()&mask(a),rnd()&1]);
  const all=Array.from({length:1<<n},(_,x)=>x);
  let states=[{forms:Array.from({length:n+1},(_,j)=>1<<j),pts:all}];
  for(const [u,v] of gates){let next=[];for(const s of states){const l=af(u,s.forms),r=af(v,s.forms);for(let b=0;b<2;b++){let pts=s.pts.filter(x=>ev(l,x)===b);if(pts.length)next.push({forms:[...s.forms,b?r:0],pts});}}states=next}
  let cover=Array(1<<n).fill(0);
  for(const s of states){let pts=s.pts.filter(x=>outs.every(([f,b])=>ev(af(f,s.forms),x)===b));if(!pts.length)continue;leaves++;let rank=n-Math.log2(pts.length);ok(Number.isInteger(rank)&&rank<=a+h,"rank");for(const x of pts)cover[x]++;}
  ok(states.length<=2**a,"leaf count");
  let truth=all.map(x=>{let bits=(x<<1)|1;for(let j=0;j<a;j++){let [u,v]=gates[j];if((pc(bits&u)&1)&&(pc(bits&v)&1))bits|=1<<(n+j+1);}return outs.every(([f,b])=>(pc(bits&f)&1)===b)?1:0;});
  for(const x of all){ok(truth[x]===cover[x],"partition");points++;}
  let c=truth.slice();for(let j=0;j<n;j++)for(let x=0;x<c.length;x++)if(x&(1<<j))c[x]-=c[x^(1<<j)];
  for(let x=0;x<c.length;x++){ok(c[x]%2**Math.max(0,pc(x)-a-h)===0,"dyadic coefficient");coefficients++;}
  circuits++;
 }
 for(let n=1;n<=8;n++){let c=Array(1<<n).fill(0);c[c.length-1]=1;for(let j=0;j<n;j++)for(let x=0;x<c.length;x++)if(x&(1<<j))c[x]-=c[x^(1<<j)];ok(c[c.length-1]===1,"AND sharp");sharp++}
 return {circuits,points,leaves,coefficients,sharp,discrepancies:0}
}
console.log(JSON.stringify(check()));
