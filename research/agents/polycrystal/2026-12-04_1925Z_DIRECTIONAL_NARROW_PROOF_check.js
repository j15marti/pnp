// DNP-1 finite check, node ids 0..V-1, literal ids 1..V*(x+1).
const lit=(v,k,x)=>v*(x+1)+k;
function source(V,x,cs){
 let F=new Set(),key=c=>[...c].sort((a,b)=>a-b).join(',');
 for(let v=0;v<V;v++){F.add(key([lit(v,1,x)]));F.add(key([-lit(v,x+1,x)]));for(let k=1;k<=x;k++)F.add(key([-lit(v,k+1,x),lit(v,k,x)]))}
 for(const [a,b,c] of cs)for(let k=1;k<=x;k++)F.add(key([lit(a,k+1,x),-lit(b,k,x),-lit(c,k,x)]));return F;
}
function rank(V,x,cs){
 let r=Array(V).fill(1);
 for(let k=0;k<x;k++){let u=Array(V).fill(1);for(let [a,b,c] of cs)u[a]=Math.max(u[a],Math.min(x+1,1+Math.min(r[b],r[c])));r=u}
 return r;
}
function decoder(V,x,cs,r,root){
 const sel=r.map((z,a)=>cs.find(c=>c[0]===a&&r[c[1]]>=z-1&&r[c[2]]>=z-1));
 const base=(v)=>v,slot=(v,k,j)=>V+3*((k-2)*V+v)+j;
 const unit=(v,k)=>k===1?base(v):slot(v,k,2);
 return function(i){
  if(i<V)return {c:[lit(i,1,x)]};
  if(i===V+3*V*x)return {c:[-lit(root,x+1,x)]};
  if(i===V+3*V*x+1)return {c:[],p:[unit(root,x+1),i-1],z:lit(root,x+1,x)};
  let j=(i-V)%3,b=Math.floor((i-V)/3),v=b%V,k=2+Math.floor(b/V);
  if(r[v]<k)return {c:[lit(0,1,x)]};
  let [a,l,h]=sel[v],A=lit(a,k,x),B=lit(l,k-1,x),C=lit(h,k-1,x);
  if(j===0)return {c:[A,-B,-C]};
  if(j===1)return {c:[A,-C],p:[unit(l,k-1),i-1],z:B};
  return {c:[A],p:[unit(h,k-1),i-1],z:C};
 }
}
function check(V,x,cs,r,root){
 const F=source(V,x,cs),D=decoder(V,x,cs,r,root),key=c=>[...new Set(c)].sort((a,b)=>a-b).join(',');
 const L=V+3*V*x+2;for(let i=0;i<L;i++){let a=D(i);if(!a.p){if(!F.has(key(a.c)))throw Error('axiom')}else{let [l,h]=a.p;if(l>=i||h>=i)throw Error('order');let c=D(l).c,d=D(h).c;if(!c.includes(a.z)||!d.includes(-a.z)||key([...c.filter(z=>z!==a.z),...d.filter(z=>z!==-a.z)])!==key(a.c))throw Error('resolvent')}}
 if(D(L-1).c.length)throw Error('root');return L;
}
function brute(V,x,cs){for(let i=0;i<x**V;i++){let z=i,a=[];for(let j=0;j<V;j++){a.push(1+z%x);z=Math.floor(z/x)}if(cs.every(([u,v,w])=>a[u]>Math.min(a[v],a[w])))return true}return false}
let stats={systems:0,height_checks:0,unsat:0,records:0,discrepancies:0};
for(let V=3;V<=4;V++){let all=[];for(let a=0;a<V;a++)for(let b=0;b<V;b++)for(let c=b+1;c<V;c++)if(a!==b&&a!==c)all.push([a,b,c]);
 for(let mask=0;mask<2**all.length;mask++){let cs=all.filter((_,i)=>mask&(1<<i));stats.systems++;for(let x=1;x<=V;x++){let r=rank(V,x,cs),root=r.indexOf(x+1),sat=brute(V,x,cs);stats.height_checks++;if(sat!==(root<0))throw Error('decision');if(root>=0){stats.unsat++;stats.records+=check(V,x,cs,r,root)}}}}
console.log(JSON.stringify(stats));
