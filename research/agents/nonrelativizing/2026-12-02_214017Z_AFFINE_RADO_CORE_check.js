function run(){
 let seed=791927;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 const mod=(x,q)=>(x%q+q)%q;
 const dot=(a,b,q)=>mod(a.reduce((s,v,i)=>s+v*b[i],0),q);
 const rank=(rows,n,q)=>{let a=rows.map(r=>r.slice()),k=0;for(let j=0;j<n;j++){let i=a.findIndex((r,i)=>i>=k&&r[j]);if(i<0)continue;[a[k],a[i]]=[a[i],a[k]];let inv=a[k][j]===1?1:2;a[k]=a[k].map(v=>mod(v*inv,q));for(let t=k+1;t<a.length;t++){let c=a[t][j];if(c)a[t]=a[t].map((v,l)=>mod(v-c*a[k][l],q));}k++;}return k;};
 const vecs=(n,q)=>Array.from({length:q**n},(_,v)=>Array.from({length:n},()=>{let d=v%q;v=Math.floor(v/q);return d;}));
 const pop=x=>{let s=0;while(x){s+=x&1;x>>>=1;}return s;};
 const assert=(v,msg)=>{if(!v)throw Error(msg);};
 let systems=0,historyChecks=0,coreFiberChecks=0,hallChecks=0,liftChecks=0,nontrivial=0,strict=0;
 for(const q of [2,3])for(let test=0;test<150;test++){
  let n=1+rnd(5),m=1+rnd(6),F=Array.from({length:m},()=>Array.from({length:1+rnd(3)},()=>({a:Array.from({length:n},()=>rnd(q)),c:rnd(q),b:[rnd(q),rnd(q)]})));
  let full=(1<<m)-1,rows=I=>F.flatMap((f,i)=>(I>>i&1)?f.map(r=>r.a):[]),rr=Array.from({length:full+1},(_,I)=>rank(rows(I),n,q)),d=rr.map((r,I)=>pop(I)-r),max=Math.max(...d),D=full;
  d.forEach((v,I)=>{if(v===max)D&=I;});
  assert(d[D]===max,"intersection of maximizers");
  for(let I=0;I<=full;I++){let hall=true;for(let J=0;J<=full;J++)if(!(I&J)&&rr[I|J]-rr[I]<pop(J))hall=false; if(hall)assert((D&I)===D,"minimal core");if(I===D)assert(hall,"Hall at core");hallChecks++;}
  let R=rows(D),r=rr[D],outside=F.map((f,i)=>i).filter(i=>!(D>>i&1));
  function choose(k,selected){if(k===outside.length)return selected;let i=outside[k];for(let j=0;j<F[i].length;j++){let a=F[i][j].a;let ss=[...selected,{i,j}];if(rank([...R,...ss.map(s=>F[s.i][s.j].a)],n,q)===r+ss.length){let ans=choose(k+1,ss);if(ans)return ans;}}return null;}
  let chosen=choose(0,[]);assert(chosen!==null,"independent transversal");if(outside.length)nontrivial++;if(D===0)strict++;
  let X=vecs(n,q), key=x=>R.map(a=>dot(a,x,q)).join(",");
  for(let z of vecs(2,q)){
   const rhs=row=>mod(row.c+dot(row.b,z,q),q);
   const ok=(x,I)=>F.every((f,i)=>!(I>>i&1)||f.some(row=>dot(row.a,x,q)!==rhs(row)));
   let core=new Map(),all=new Map(),lift=new Map();
   for(let x of X){let k=key(x);if(ok(x,D))core.set(k,x);if(ok(x,full))all.set(k,(all.get(k)||0)+1);if(chosen.every(({i,j})=>dot(F[i][j].a,x,q)!==rhs(F[i][j])))lift.set(k,(lift.get(k)||0)+1);}
   assert((core.size>0)===(all.size>0),"decision");
   for(let [k,x] of core){let bound=q**(n-r-outside.length)*(q-1)**outside.length;assert((all.get(k)||0)>=bound,"fiber count");assert(lift.get(k)===bound,"exact selected-row count");coreFiberChecks++;liftChecks++;}
   for(let k of all.keys())assert(core.has(k),"reverse");historyChecks++;
  }systems++;
 }
 return {systems,historyChecks,coreFiberChecks,hallChecks,liftChecks,nontrivial,emptyCore:strict,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
