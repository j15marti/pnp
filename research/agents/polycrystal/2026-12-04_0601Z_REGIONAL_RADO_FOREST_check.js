// Node.js, exact BigInt, standalone.
console.log(JSON.stringify((function main(){
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
 function gauss(rows,d){let p=Array(d).fill(null);for(let [a,b] of rows){for(let j=d-1;j>=0&&a;j--)if(a&bit(j)){if(p[j]){a^=p[j][0];b^=p[j][1]}else{p[j]=[a,b];a=0n;b=0;break}}if(!a&&b)return {ok:false,r:0,x:0n}}let x=0n,r=0;for(let j=0;j<d;j++)if(p[j]){r++;if(parity(p[j][0]&x)!==p[j][1])x|=bit(j)}return {ok:true,r,x}}
 const rank=(a,d)=>gauss(a.map(x=>[x,0]),d).r;
 const rows=(E,ids)=>ids.flatMap(i=>E[i].map(e=>e[0]));
 const holds=(e,x)=>e.every(([a,b])=>parity(a&x)===b);
 const valid=(E,x)=>E.every(e=>!holds(e,x));
 function reps(E,ids,d,base=[]){
   let g=ids.flatMap(i=>E[i].map(([a,b])=>({i,a,b}))), I=new Set(), rb=rank(base,d);
   const lin=S=>rank([...base,...S.map(j=>g[j].a)],d)===rb+S.length;
   const part=S=>new Set(S.map(j=>g[j].i)).size===S.length;
   while(true){let inside=[...I], outside=g.map((_,i)=>i).filter(i=>!I.has(i)), q=[], pred=new Map();
     for(let v of outside)if(part([...inside,v])){q.push(v);pred.set(v,-1)}
     let end=-1;
     for(let h=0;h<q.length;h++){let v=q[h];if(!I.has(v)&&lin([...inside,v])){end=v;break}
       let next=I.has(v)?outside.filter(w=>part([...inside.filter(i=>i!==v),w])):inside.filter(w=>lin([...inside.filter(i=>i!==w),v]));
       for(let w of next)if(!pred.has(w)){pred.set(w,v);q.push(w)}
     }
     if(end<0)return [...I].map(i=>g[i]);
     for(let v=end;v!==-1;v=pred.get(v)){if(I.has(v))I.delete(v);else I.add(v)}
     assert(lin([...I])&&part([...I]),"matroid augmentation");
   }
 }
 function kernel(E,d){let J=E.map((_,i)=>i);const def=S=>S.length-reps(E,S,d).length;let delta=def(J);for(let i of [...J]){let K=J.filter(j=>j!==i);if(def(K)===delta)J=K}assert(J.length-rank(rows(E,J),d)===delta,"kernel deficit");return {J,delta}}
 function lift(E,d,J,x){const base=rows(E,J), out=E.map((_,i)=>i).filter(i=>!J.includes(i)), rr=reps(E,out,d,base);assert(rr.length===out.length,"quotient representative count");let s=gauss([...base.map(a=>[a,parity(a&x)]),...rr.map(({a,b})=>[a,b^1])],d);assert(s.ok&&valid(E,s.x)&&base.every(a=>parity(a&s.x)===parity(a&x)),"lift");return s.x}
 function count(e,d){let a=gauss(e,d);return a.ok?bit(d-a.r):0n}
 function forest(E,d){let edges=[];for(let i=0;i<E.length;i++)for(let j=0;j<i;j++)edges.push([i,j,count([...E[i],...E[j]],d)]);edges.sort((a,b)=>a[2]>b[2]?-1:a[2]<b[2]?1:0);let p=E.map((_,i)=>i),root=i=>p[i]===i?i:(p[i]=root(p[i])),F=[];for(let [i,j,w] of edges)if(root(i)!==root(j)){p[root(i)]=root(j);F.push([i,j]);}return F}
 function potential(E,F,d,pins=[]){return E.reduce((s,e)=>s+count([...e,...pins],d),0n)-F.reduce((s,[i,j])=>s+count([...E[i],...E[j],...pins],d),0n)}
 function forestWitness(E,d){let F=forest(E,d),v=potential(E,F,d);if(v>=bit(d))return null;let pins=[],x=0n;for(let j=0;j<d;j++){let a=potential(E,F,d,[...pins,[bit(j),0]]),b=potential(E,F,d,[...pins,[bit(j),1]]);let t=b<a?1:0;pins.push([bit(j),t]);if(t)x|=bit(j);assert(2n*(t?b:a)<=v,"expectation descent");v=t?b:a}assert(v===0n&&valid(E,x),"forest witness");return x}
 let seed=12345678;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let tests=0,subsets=0,lifts=0,forestChecks=0,forestWins=0,deleted=0,fullKernel=0;
 for(let it=0;it<220;it++){let d=2+rng(5),s=1+rng(8),E=[];for(let i=0;i<s;i++){let w=BigInt(rng(2**d)),r=1+rng(3),e=[];for(let j=0;j<r;j++){let a=BigInt(1+rng(2**d-1));e.push([a,parity(a&w)])}E.push(e)}
 let {J,delta}=kernel(E,d),mx=0,inter=(1<<s)-1;for(let b=0;b<1<<s;b++){let A=E.map((_,i)=>i).filter(i=>b&(1<<i)),v=A.length-rank(rows(E,A),d);subsets++;if(v>mx){mx=v;inter=b}else if(v===mx)inter&=b}
 assert(delta===mx&&J.reduce((m,i)=>m|(1<<i),0)===inter,"canonical kernel");
 let K=J.map(i=>E[i]), sat=false,ksat=false,F=forest(E,d),actual=0n;for(let x=0n;x<bit(d);x++){let ok=valid(E,x),kok=valid(K,x);sat||=ok;ksat||=kok;if(kok){lift(E,d,J,x);lifts++}let active=E.map(e=>holds(e,x)),val=active.filter(Boolean).length-F.filter(([i,j])=>active[i]&&active[j]).length;assert(val>=Number(!ok),"pointwise forest");forestChecks++;if(!ok)actual++}
 assert(sat===ksat&&potential(E,F,d)>=actual,"exact kernel or forest bound");let w=forestWitness(E,d);if(w!==null){assert(sat,"forest false admit");forestWins++}tests++;deleted+=s-J.length;if(J.length===s)fullKernel++;}
 let E=[[[1n,0],[2n,0]],[[1n,0],[2n,1]],[[1n,0],[4n,0]],[[1n,0],[4n,1]]];assert(kernel(E,3).J.length===4,"correlated kernel");let cf=potential(E,forest(E,3),3);assert(cf===5n&&forestWitness(E,3)!==null,"strict forest");
 function graphEvents(n,edges){let E=Array.from({length:n},(_,i)=>[[bit(2*i),0],[bit(2*i+1),0]]);for(let [i,j] of edges)E.push([[bit(2*i)^bit(2*j),0],[bit(2*i+1)^bit(2*j+1),0]]);return E}
 let graphControls=0;for(let n of [4,5,6]){let all=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++)all.push([i,j]);for(let it=0;it<20;it++){let edges=it===0?all:all.filter(()=>rng(5)!==0);let deg=Array(n).fill(0);edges.forEach(([i,j])=>{deg[i]++;deg[j]++});if(Math.min(...deg)<3)continue;let E=graphEvents(n,edges);assert(kernel(E,2*n).J.length===E.length,"min degree kernel");assert(forestWitness(E,2*n)===null,"graph forest nonadmission");let sat=false,colors=false;for(let x=0n;x<bit(2*n);x++){let c=Array.from({length:n},(_,i)=>Number((x>>BigInt(2*i))&3n));sat||=valid(E,x);colors||=c.every(Boolean)&&edges.every(([i,j])=>c[i]!==c[j]);}assert(sat===colors,"color equivalence");graphControls++}}
 let disjoint=Array.from({length:64},(_,i)=>[[bit(2*i),0],[bit(2*i+1),0]]);assert(kernel(disjoint,128).J.length===0,"large independent blocks");lift(disjoint,128,[],0n);
 return {tests,subsets,lifts,forestChecks,forestWins,deleted,fullKernel,correlatedForestNumerator:Number(cf),correlatedDenominator:8,graphControls,largeIndependentEvents:64};
})(),null,2));
