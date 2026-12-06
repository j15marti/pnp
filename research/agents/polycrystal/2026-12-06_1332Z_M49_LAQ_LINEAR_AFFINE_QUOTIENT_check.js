function check(){
 let seed=490613;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;}
 function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p}
 function rank(rows){let b=[];for(let x of rows){while(x){let i=31-Math.clz32(x);if(b[i])x^=b[i];else{b[i]=x;break}}}return b.filter(Boolean)}
 function ev(x,n,gates,out){for(let i=0;i<gates.length;i++){let [a,b]=gates[i],z=(x<<1)|1;x|=(parity(z&a)&parity(z&b))<<(n+i)}return parity(((x<<1)|1)&out)}
 function elim(t,cols,all){let a=t.map(v=>[!!v,0]);for(let j=cols.length-1;j>=0;j--){let c=cols[j],bit=1<<(cols.length-1-j);a=a.map(([v,w],y)=>{let [v1,w1]=a[y^c];return all?[v&&v1,0]:v?[true,w]:v1?[true,w1|bit]:[false,0]})}return a}
 function degree(t){let a=t.map(Number),d=0;for(let i=1;i<a.length;i*=2)for(let x=0;x<a.length;x++)if(x&i)a[x]^=a[x^i];for(let x=0;x<a.length;x++)if(a[x]){let z=x,k=0;while(z){z&=z-1;k++}d=Math.max(d,k)}return d}
 function assert(b){if(!b)throw Error("assertion failed")}
 let counts={circuits:0,factor:0,root:0,counterstrategy:0,degree:0,quadratic_exact:0};
 for(let t=0;t<700;t++){
  let nx=1+rand(5),na=rand(4),nb=rand(4),n=nx+na+nb,g=rand(5),gates=Array.from({length:g},(_,i)=>[rand(1<<(n+i+1)),rand(1<<(n+i+1))]),out=rand(1<<(n+g+1)),mask=(1<<n)-1;
  let bs=rank([...gates.flat(),out].map(a=>(a>>1)&mask)),r=bs.length;assert(r<=2*g+1);
  let rep=new Map([[0,0]]);bs.forEach((b,i)=>{for(let [v,w] of [...rep])rep.set(v^b,w^(1<<i))});
  function rm(u){return (u&1)|(rep.get((u>>1)&mask)<<1)|((u>>(n+1))<<(r+1))}
  const gg=gates.map(p=>p.map(rm)),oo=rm(out);
  function proj(x){return bs.reduce((y,b,i)=>y|(parity(x&b)<<i),0)}
  const table=Array.from({length:1<<r},(_,i)=>ev(i,r,gg,oo)),cols=Array.from({length:n},(_,i)=>proj(1<<i)),ca=cols.slice(nx,nx+na).reverse(),cb=cols.slice(nx+na).reverse();
  for(let x=0;x<(1<<n);x++){assert(table[proj(x)]===ev(x,n,gates,out));counts.factor++}
  let yes=elim(elim(table,cb,true).map(x=>x[0]),ca,false),no=elim(table.map(x=>1-x),cb,false),root=[];
  for(let x=0;x<(1<<nx);x++){let good=[];for(let a=0;a<(1<<na);a++){let bad=[];for(let b=0;b<(1<<nb);b++)if(!ev(x|(a<<nx)|(b<<(nx+na)),n,gates,out))bad.push(b);if(!bad.length)good.push(a);let [ok,w]=no[proj(x|(a<<nx))];assert(ok===!!bad.length&&w===(bad[0]??0));counts.counterstrategy++}let [ok,w]=yes[proj(x)];assert(ok===!!good.length&&w===(good[0]??0));root.push(ok);counts.root++}
  assert(degree(root)<=r-rank(ca.concat(cb)).length);counts.degree++;counts.circuits++;
 }
 // Exact minimax parity queries on every affine fiber of all quadratic functions on <=3 bits.
 for(let n=1;n<=3;n++){
  const M=1<<n,full=(1<<M)-1,pm=Array.from({length:M},(_,a)=>Array.from({length:M},(_,x)=>parity(a&x)<<x).reduce((a,b)=>a|b,0));
  const mons=[0,...Array.from({length:n},(_,i)=>1<<i)];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)mons.push((1<<i)|(1<<j));
  for(let coeff=0;coeff<(1<<mons.length);coeff++){
   let tt=0;for(let x=0;x<M;x++){let b=0;for(let j=0;j<mons.length;j++)if((coeff>>j&1)&&((x&mons[j])===mons[j]))b^=1;tt|=b<<x}
   let memo=new Map();function depth(F){if(!(F&tt)||!(F&(~tt)))return 0;if(memo.has(F))return memo.get(F);let d=n;for(let p of pm){let a=F&p,b=F&~p;if(a&&b)d=Math.min(d,1+Math.max(depth(a),depth(b)))}memo.set(F,d);return d}
   for(let F=1;F<=full;F++){let xs=Array.from({length:M},(_,x)=>x).filter(x=>(F>>x)&1),a=xs[0],bs=rank(xs.map(x=>x^a));if(xs.length!==(1<<bs.length))continue;let B=bs.map(u=>bs.reduce((row,v,j)=>row|((((tt>>(a^u^v))^(tt>>(a^u))^(tt>>(a^v))^(tt>>a))&1)<<j),0));let r=rank(B).length/2;let expected=(!(F&tt)||!(F&~tt))?0:r+1;assert(depth(F)===expected);counts.quadratic_exact++}
  }
 }
 return counts;
}
console.log(JSON.stringify(check(),null,2));
