// M49-CID finite semantic checker; run with node.
function runChecks(){
 let seed=20261205,rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n},assert=(b,m)=>{if(!b)throw Error(m)};
 const zero=()=>new Set(),one=()=>new Set(["0,0,0"]),variable=i=>new Set([Array.from({length:3},(_,j)=>+(i===j)).join(",")]);
 const add=(...ps)=>{let q=zero();for(let p of ps)for(let x of p)q.has(x)?q.delete(x):q.add(x);return q},mul=(a,b)=>{let q=zero();for(let x of a)for(let y of b){let u=x.split(",").map(Number),v=y.split(",").map(Number),k=u.map((z,i)=>z+v[i]).join(",");q.has(k)?q.delete(k):q.add(k)}return q},prod=ps=>ps.reduce(mul,one()),eq=(a,b)=>add(a,b).size===0,deg=p=>Math.max(-1,...[...p].map(k=>k.split(",").reduce((a,b)=>a+Number(b),0)));
 const x=[0,1,2].map(variable),b=x.map(z=>add(mul(z,z),z));
 let diff=0,degree=0,correction=0,local=0;
 for(let t=0;t<200;t++){
   let A=[...x,one(),add(x[0],x[1]),mul(x[1],x[2])],B=[...x,one(),zero(),zero()],edges=[null,null,null,null,null,null];
   for(let i=0;i<7;i++){let u=rand(A.length),v=rand(A.length),op=rand(2);A.push(op?mul(A[u],A[v]):add(A[u],A[v]));B.push(op?mul(B[u],B[v]):add(B[u],B[v]));edges.push({u,v,op})}
   let w=A.map(z=>zero());w[w.length-1]=one();
   for(let i=w.length-1;i>=6;i--){let {u,v,op}=edges[i];w[u]=add(w[u],op?mul(w[i],B[v]):w[i]);w[v]=add(w[v],op?mul(w[i],A[u]):w[i])}
   assert(eq(add(A.at(-1),B.at(-1)),add(mul(w[4],A[4]),mul(w[5],A[5]))),"reverse difference");diff++;
 }
 for(let t=0;t<100;t++){
   let clauses=[[[0,0]],[[0,1]]];for(let i=0;i<1+rand(4);i++){let c=[];for(let j=0;j<1+rand(3);j++)c.push([rand(3),rand(2)]);clauses.push(c)}
   let lits=clauses.map(c=>c.map(([i,s])=>s?add(one(),x[i]):x[i])),f=lits.map(prod),D=prod(f.map(z=>add(one(),z)));
   assert(deg(D)===clauses.reduce((a,c)=>a+c.length,0),"formal total degree");degree++;
   for(let i=0;i<f.length;i++){
      let H=b.map(()=>zero());for(let r=0;r<lits[i].length;r++){let term=prod(lits[i].map((z,j)=>j===r?one():j<r?mul(z,z):z));let j=clauses[i][r][0];H[j]=add(H[j],term)}
      assert(eq(add(mul(f[i],f[i]),f[i]),add(...H.map((h,j)=>mul(h,b[j])))),"clause booleanity");local++;
   }
   // 1=f[0]+f[1], so only two A_i=1.
   let H=b.map(()=>zero());
   for(let i=0;i<2;i++){
      let K=prod(f.filter((z,j)=>j!==i).map(z=>add(one(),z)));
      H[0]=add(H[0],K)
   }
   assert(eq(D,add(...H.map((h,j)=>mul(h,b[j])))),"canonical correction");correction++;
 }
 function split(F,n){
   let occ=Array.from({length:n},()=>[]),G=[],v=0;
   for(let c of F){let d=[];for(let l of c){let i=Math.abs(l)-1;occ[i].push(++v);d.push(l>0?v:-v)}G.push(d)}
   for(let a of occ){if(!a.length){v++;continue}if(a.length>1)for(let i=0;i<a.length;i++)G.push([-a[i],a[(i+1)%a.length]])}
   return [G,v]
 }
 function countSat(F,n){let r=0;for(let a=0;a<2**n;a++)if(F.every(c=>c.some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0))))r++;return r}
 function exactCover(F,n){
   let u=n+F.length,occ=Array.from({length:n},()=>[[],[]]),rows=[];
   for(let c of F){let a=[];for(let l of c){let id=u++;a.push(id);occ[Math.abs(l)-1][l>0?0:1].push(id)}rows.push(a)}
   const bit=i=>1n<<BigInt(i),mask=a=>a.reduce((s,i)=>s|bit(i),0n);
   let sets=[];for(let i=0;i<n;i++)for(let val=0;val<2;val++)sets.push(mask([i,...occ[i][val]]));
   for(let i=0;i<F.length;i++)for(let s=1;s<2**rows[i].length;s++)sets.push(mask([n+i,...rows[i].filter((z,j)=>(s>>j)&1)]));
   let by=Array.from({length:u},(_,i)=>sets.filter(s=>s&bit(i))),full=(1n<<BigInt(u))-1n;
   let memo=new Map();function count(covered){if(covered===full)return 1;if(memo.has(covered))return memo.get(covered);let i=0;while(covered&bit(i))i++;let total=0;for(let s of by[i])if(!(covered&s))total+=count(covered|s);memo.set(covered,total);return total}
   return {number:count(0n),sets,u,by,full}
 }
 let covers=0,occChecks=0,coefDP=0;
 for(let t=0;t<180;t++){
   let n=1+rand(4),F=Array.from({length:1+rand(4)},()=>Array.from({length:1+rand(3)},()=>{let v=1+rand(n);return rand(2)?v:-v}));
   let [G,v]=split(F,n),a=countSat(F,n),c=exactCover(G,v);assert(c.number===a,"parsimonious cover");covers++;
   assert(c.sets.every(s=>s.toString(2).replace(/0/g,"").length<=4)&&c.by.every(z=>z.length<=7),"width and occurrence");occChecks++;
   if(c.sets.length<=20){let counts=new Map([[0n,1]]);for(let s of c.sets){let next=new Map(counts);for(let [k,v] of counts)if(!(k&s))next.set(k|s,(next.get(k|s)||0)+v);counts=next}assert((counts.get(c.full)||0)===a,"squarefree coefficient DP");coefDP++}
 }
 function mm(a,b,l,f){let out=0;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&(1<<l))a^=f}return out}
 function ev(poly,x,l,f){let y=0;for(let i=(1<<l)-1;i>=0;i--)y=mm(y,x,l,f)^((poly>>i)&1);return y}
 let pit=0,ring=0;
 for(let l=1;l<=3;l++){for(let p=0;p<(1<<(1<<l));p++){let found=false;for(let f=1<<l;f<2<<l;f++)for(let a=0;a<1<<l;a++){let z=ev(p,a,l,f);ring++;if(z)found=true}assert(found===Boolean(p),"existential monic modulus PIT");pit++}}
 let temporal=0;
 for(let D=1;D<=10;D++){for(let u=0;u<1<<D;u++){let factors=Array.from({length:D},(_,i)=>1n<<BigInt(2*i+(((u>>i)&1)?0:1)));let singleton=new Set(factors);for(let i=0;i<D;i++){assert(+singleton.has(1n<<BigInt(2*i))===((u>>i)&1),"coefficient suffix recovery");temporal++}}}
 return {diff,degree,correction,local,covers,occChecks,coefDP,pit,ring,temporal,seed:20261205}
}
console.log(JSON.stringify(runChecks(),null,2));
