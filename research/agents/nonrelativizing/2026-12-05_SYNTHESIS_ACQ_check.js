// M49-ACQ finite controls; run with node. No dependencies.
let seed=123456789;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
const assert=(p,m)=>{if(!p)throw Error(m)};
function rank(rows,n){rows=rows.slice();let k=0;for(let j=0;j<n;j++){let i=rows.findIndex((x,i)=>i>=k&&((x>>j)&1));if(i<0)continue;[rows[k],rows[i]]=[rows[i],rows[k]];for(let t=k+1;t<rows.length;t++)if((rows[t]>>j)&1)rows[t]^=rows[k];k++}return k}
function edges(n){let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e}
function f(e,x){let y=0;for(let [i,j] of e)y^=((x>>i)&1)&((x>>j)&1);return y}
function adj(e,n){let a=Array(n).fill(0);for(let [i,j] of e){a[i]|=1<<j;a[j]|=1<<i}return a}
function sub(m){let s=[];for(let x=m;;x=(x-1)&m){s.push(x);if(!x)break}return s}
let rankTests=0,biasTests=0,cutTests=0,exactTests=0,unionTests=0;
const n=5,all=(1<<n)-1,es=edges(n);
for(let g=0;g<(1<<es.length);g++){
 let e=es.filter((_,i)=>(g>>i)&1),a=adj(e,n),delta=Math.max(...a.map(pc));
 if(!delta)continue;
 for(let U=0;U<=all;U++){
  let V=all^U, rows=a.filter((_,i)=>(U>>i)&1).map(x=>x&V),r=rank(rows,n),cross=rows.reduce((z,x)=>z+pc(x),0);
  assert(r*delta*delta>=cross,'cross rank');rankTests++;
  let inn=a.filter((_,i)=>(U>>i)&1).map(x=>x&U),ri=rank(inn,n);
  assert(ri*delta*delta>=inn.reduce((z,x)=>z+pc(x),0),'inner rank');rankTests++;
  for(let l of sub(U)){let total=0;for(let x of sub(U))total+=1-2*(f(e,x)^(pc(x&l)&1));assert(total*total<=2**(2*pc(U)-ri),'quadratic bias');biasTests++}
 }
}
// Build semantically read-once adaptive DAGs by merging identical continuations.
for(let trial=0;trial<300;trial++){
 let n=6,all=(1<<n)-1,e=edges(n).filter(()=>rnd(11)<5),a=adj(e,n),exact=trial%2===0;
 let pool=[],ids=new Map();
 function intern(q){let key=JSON.stringify(q);if(!ids.has(key)){ids.set(key,pool.length);pool.push(q)}return ids.get(key)}
 function build(mask,x){let rest=all^mask;if(!rest||(!exact&&rnd(7)===0))return intern({out:exact?f(e,x):rnd(2)});let vars=Array.from({length:n},(_,i)=>i).filter(i=>(rest>>i)&1),v=vars[rnd(vars.length)];return intern({v,z:build(mask|1<<v,x),o:build(mask|1<<v,x|1<<v)})}
 let root=build(0,0),paths=[];
 for(let x=0;x<=all;x++){let id=root,mask=0,p=[{id,mask}];while(pool[id].out===undefined){let q=pool[id];assert(!((mask>>q.v)&1),'reread');mask|=1<<q.v;id=(x>>q.v)&1?q.o:q.z;p.push({id,mask})}paths.push({p,out:pool[id].out,x})}
 for(let k=0;k<=n;k++){
  let groups=new Map();for(let path of paths)if(path.p.length>k){let id=path.p[k].id;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(path)}
  for(let [id,group] of groups){let U=group.reduce((z,p)=>z|p.p[k].mask,0),V=all^U,G=new Set(group.map(p=>p.x)),r=rank(a.filter((_,i)=>(U>>i)&1).map(x=>x&V),n);
   for(let p of group){let future=p.p.at(-1).mask^p.p[k].mask;assert(!(future&U),'union firewall');for(let v of sub(V))assert(G.has((p.x&U)|v),'event cylinder');unionTests++}
   let sum=group.reduce((z,p)=>z+1-2*(p.out^f(e,p.x)),0);
   assert(sum*sum<=2**(n-r)*group.length,'cut correlation');cutTests++;
   if(exact){assert(group.length<=2**(n-r),'exact mass');exactTests++}
  }
 }
}
console.log(JSON.stringify({rankTests,biasTests,cutTests,exactTests,unionTests,failures:0}));