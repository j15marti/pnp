function check(){
 const ok=(a,m)=>{if(!a)throw Error(m)};
 let ledger={energyClauseChecks:0,dsuVisits:0,deficitSets:0,patternBranches:0,words:0,chainChecks:0};
 function make(h,l){
  let v=2*h,edges=[],chains=[];
  const edge=(a,b)=>{edges.push([a,b]);return edges.length-1};
  for(let i=0;i<h;i++)for(let j=0;j<3;j++){
   let a=i,b=h+(i+j)%h,link=[],pair=[];
   for(let t=0;t<l;t++){let u=v++,w=v++;link.push(edge(a,u));pair.push([edge(u,w),edge(u,w)]);a=w;}
   link.push(edge(a,b));chains.push({link,pair});
  }
  let inc=Array.from({length:v},()=>[]);edges.forEach(([a,b],e)=>{inc[a].push(e);inc[b].push(e)});
  let clauses=inc.flatMap(a=>[a.map(e=>e+1),a.map(e=>-e-1)]);
  // raw target check, recover chain topology solely from clause pairs
  const pos=clauses.filter(c=>c.every(x=>x>0)).map(c=>c.map(x=>x-1)),neg=new Set(clauses.filter(c=>c.every(x=>x<0)).map(c=>c.map(x=>-x-1).sort((a,b)=>a-b).join(",")));
  ok(new Set(clauses.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===clauses.length,"duplicate");
  let endpoints=Array.from({length:edges.length},()=>[]);
  pos.forEach((c,i)=>{ok(c.length===3&&new Set(c).size===3&&neg.has(c.slice().sort((a,b)=>a-b).join(",")),"clause");c.forEach(e=>endpoints[e].push(i));});
  ok(endpoints.every(a=>a.length===2&&a[0]!==a[1])&&3*clauses.length===4*edges.length,"balance");
  let pairs=new Map();endpoints.forEach((a,e)=>{let key=a.join(",");if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(e)});
  let gadgets=new Map();
  for(let p of pairs.values())if(p.length===2){let [a,b]=endpoints[p[0]];ok(!gadgets.has(a)&&!gadgets.has(b),"disjoint");gadgets.set(a,{other:b,p});gadgets.set(b,{other:a,p});}
  let recovered=[],used=new Set();
  for(let u=0;u<pos.length;u++)if(!gadgets.has(u))for(let e of pos[u])if(!used.has(e)){
   let link=[e],pair=[],a=u;used.add(e);
   for(;;){let z=endpoints[e].find(x=>x!==a);if(!gadgets.has(z))break;let {other,p}=gadgets.get(z);ok(p.every(i=>!used.has(i)),"cycle");p.forEach(i=>used.add(i));pair.push(p);e=pos[other].find(i=>!p.includes(i));ok(!used.has(e),"link");used.add(e);link.push(e);a=other;}
   recovered.push({link,pair});
  }
  ok(used.size===edges.length&&recovered.length===chains.length&&recovered.every(c=>c.pair.length===l),"chain recognition");
  return {n:edges.length,v,inc:pos,chains:recovered,clauses,g:3*h*l};
 }
 function E(G,x){ledger.energyClauseChecks+=G.clauses.length;return G.clauses.reduce((s,c)=>s+ +c.every(l=>x[Math.abs(l)-1]!==+(l>0)),0)}
 function checkGuard(x,guard){ok([...guard].every(([i,b])=>x[i]===b),"guard")}
 function local(x,c,t,energy){
  let a=x[c.link[t]],b=x[c.link[t+1]],p=c.pair[t];let options=[];
  for(let u=0;u<2;u++)for(let w=0;w<2;w++)if(+(a===u&&a===w)+ +(b===u&&b===w)===energy)options.push([u,w]);
  ok(options.length,"local energy");[x[p[0]],x[p[1]]]=options[0];return options.length;
 }
 function intact(G,guard){return G.chains.filter(c=>[...c.link,...c.pair.flat()].every(i=>!guard.has(i)))}
 // high-energy deficit exact counter: enumerate nonmonochrome vertex set and its six patterns;
 // all remaining vertices impose equality. Each assignment counted exactly once.
 function deficitCount(G,guard,d,K){
  let total=0n;
  function fixed(set){
   ledger.deficitSets++;let bad=new Set(set),parent=Array.from({length:G.n},(_,i)=>i);
   function root(i){while(i!==parent[i]){ledger.dsuVisits++;i=parent[i]}return i;}
   for(let i=0;i<G.v;i++)if(!bad.has(i)){let a=G.inc[i];parent[root(a[1])]=root(a[0]);parent[root(a[2])]=root(a[0]);}
   let vals=new Map();for(let [e,b] of guard){let q=root(e);if(vals.has(q)&&vals.get(q)!==b)return;vals.set(q,b);}
   let components=new Set(parent.map((_,i)=>root(i))).size;
   function rec(j,vals){if(total>=K)return;if(j===set.length){total+=1n<<BigInt(components-vals.size);if(total>K)total=K;return;}
    let a=G.inc[set[j]];
    for(let b=1;b<7;b++){ledger.patternBranches++;let w=new Map(vals),good=true;for(let t=0;t<3;t++){let q=root(a[t]),z=(b>>t)&1;if(w.has(q)&&w.get(q)!==z){good=false;break;}w.set(q,z);}if(good)rec(j+1,w);}
   }rec(0,vals);
  }
  function choose(i,a){if(total>=K)return;if(a.length===d){fixed(a);return;}for(let j=i;j<=G.v-(d-a.length);j++)choose(j+1,[...a,j]);}choose(0,[]);return total;
 }
 function binom(n,k){let a=1n;for(let i=1;i<=k;i++)a=a*BigInt(n-i+1)/BigInt(i);return a;}
 let small=[];
 for(let [h,l] of [[1,1],[3,0]]){
  // l=0 gives no double edge gadgets, still a valid simple cubic graph.
  let G=make(h,l),guards=[new Map(),new Map(G.inc[0].map(i=>[i,0])),new Map([[0,1],[1,0]])];
  for(let guard of guards){let hist=Array(G.v+1).fill(0);for(let z=0;z<2**G.n;z++){let x=Array.from({length:G.n},(_,i)=>(z>>i)&1);if([...guard].every(([i,b])=>x[i]===b)){hist[E(G,x)]++;ledger.words++;}}
   for(let d=0;d<=G.v;d++)ok(deficitCount(G,guard,d,1n<<BigInt(G.n))===BigInt(hist[G.v-d]),"deficit count");
   small.push({h,l,n:G.n,guard:[...guard],hist});
  }
 }
 let growing=[];
 for(let h of [3,4,8,16]){let b=3*h,G=make(h,b);
  for(let type of ["empty","sat","unsat"]){
   let guard=type==="empty"?new Map():new Map(G.inc[0].map((e,i)=>[e,type==="sat"?+(i===0):0]));
   let r=guard.size,k=2,K=BigInt(G.n)**2n,J=intact(G,guard),G0=J.reduce((s,c)=>s+c.pair.length,0),D=2*r+2*k+5;
   let lo=Array(G.n).fill(0);
   // every gadget can have 0 energy regardless of boundary by selecting mixed private pair.
   for(let c of G.chains)for(let p of c.pair)lo[p[1]]=1;
   for(let u=0;u<2*h;u++)lo[G.inc[u][0]]=1;
   for(let [e,z] of guard)lo[e]=z;
   let emin=E(G,lo);ok(emin===+(type==="unsat"),"min certificate");checkGuard(lo,guard);
   let hi=Array(G.n).fill(0);for(let [e,z] of guard)hi[e]=z;
   let d0=G.v-E(G,hi);ok(d0<=2*r,"high witness");
   // sufficient analytic checks for all bins.
   let capacity=2*G0-J.length-2,exp=G.g-r-Math.floor((G.v-G0)/2);
   let admitted=D<=G0&&G0-2>=2*(k+1)&&binom(G0-2,k+1)>=K&&G.v-G0<=capacity&&(1n<<BigInt(exp))>=K;
   let middleChecks=0;
   if(admitted){
    for(let d of [D,D+1,Math.floor((D+G0)/2),G0-1,G0]){
     let x=hi.slice(),delta=d-d0,odd=delta%2,q=(delta-3*odd)/2,skip=new Set();
     if(odd){let c=J[0];x[c.link[1]]=1;local(x,c,0,0);local(x,c,1,1);skip.add(c.pair[0][0]);skip.add(c.pair[1][0]);}
     let count=0;for(let c of J)for(let t=0;t<c.pair.length;t++)if(!skip.has(c.pair[t][0])&&count<q){local(x,c,t,0);count++;}
     ok(count===q&&E(G,x)===G.v-d,"high energy reconstruction");checkGuard(x,guard);middleChecks++;
    }
    for(let e of [emin,emin+1,Math.floor((emin+G.v-G0)/2),G.v-G0]){
     let x=lo.slice(),diff=[],same=[];
     for(let c of J){for(let j=1;j<c.link.length-1;j++)x[c.link[j]]=x[c.link[0]];}
     if(!J.some(c=>x[c.link[0]]!==x[c.link[c.link.length-1]])){let c=J[0];x[c.link[1]]=1-x[c.link[0]];}
     for(let c of J)for(let t=0;t<c.pair.length;t++){local(x,c,t,0);(x[c.link[t]]===x[c.link[t+1]]?same:diff).push([c,t]);}
     let delta=e-emin,one=Math.max(delta%2,delta-2*same.length);if((one-delta)%2)one++;
     ok(one<=diff.length,"interval");
     for(let i=0;i<one;i++)local(x,...diff[i],1);for(let i=0;i<(delta-one)/2;i++)local(x,...same[i],2);
     ok(E(G,x)===e,"low energy reconstruction");checkGuard(x,guard);middleChecks++;
    }
   }
   growing.push({h,b,n:G.n,m:G.clauses.length,vertices:G.v,N:8*(`p cnf ${G.n} ${G.clauses.length}\n`+G.clauses.map(c=>c.join(" ")+" 0\n").join("")).length,type,r,g:G.g,G0,D,emin,d0,capacity,exp,admitted,middleChecks,topDeficit0:String(deficitCount(G,guard,0,K))});
  }
 }
 return {small,growing,ledger};
}
console.log(JSON.stringify(check(),null,2));
