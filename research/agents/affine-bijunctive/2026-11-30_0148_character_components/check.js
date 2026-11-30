const run = function run(){
 const assert=(x,m)=>{if(!x)throw Error(m)}, bit=i=>1n<<BigInt(i), parity=x=>{let a=0;while(x){x&=x-1n;a^=1}return a}, pos=x=>x.toString(2).length-1, indices=x=>{let a=[];while(x){let b=x&-x;a.push(pos(b));x^=b}return a};
 const count=(F,n,pins={},force=null,limit=18)=>{
  let a=new Map();for(let c of F)for(let s=0;s<8;s++){let mask=0n,k=1;for(let j=0;j<3;j++)if(s>>j&1){let l=c[j],i=Math.abs(l)-1;k*=-Math.sign(l);if(i in pins)k*=pins[i]?-1:1;else mask^=bit(i)}a.set(mask,(a.get(mask)||0)+k)}
  let c=a.get(0n)||0;a.delete(0n);let terms=[...a].filter(x=>x[1]);let piv=new Map(),reps=[],basis=[],par=[];
  const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  const join=(i,j)=>{i=find(i);j=find(j);if(i!==j)par[j]=i};
  for(let j=0;j<terms.length;j++){let v=terms[j][0],r=0n;while(v){let p=pos(v);if(!piv.has(p))break;let [x,z]=piv.get(p);v^=x;r^=z}if(v){let i=basis.length;basis.push(j);par.push(i);piv.set(pos(v),[v,r^bit(i)]);r=bit(i)}reps.push(r);let I=indices(r);for(let i of I.slice(1))join(I[0],i)}
  let groups=new Map();for(let j=0;j<terms.length;j++){let p=find(indices(reps[j])[0]);if(!groups.has(p))groups.set(p,[]);groups.get(p).push(j)}
  const conv=(a,b)=>{let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)if(a[i])for(let j=0;j<b.length;j++)if(b[j])c[i+j]+=a[i]*b[j];return c};
  let P=[1n],width=0,stats=[],sumAbs=0,rank=basis.length;
  for(let G of groups.values()){
   let B=[...new Set(G.flatMap(j=>indices(reps[j])))], R=B.length,D=G.length-R,w=force==="primal"?R:force==="dual"?D:Math.min(R,D);width=Math.max(width,w);stats.push([G.length,R,D]);if(w>limit)return {status:"REFUSED",width,stats};
   let weights=G.map(j=>terms[j][1]),abs=weights.reduce((s,x)=>s+Math.abs(x),0);sumAbs+=abs;let Q=Array(abs+1).fill(0n);
   if(force==="primal"||(force!=="dual"&&R<=D)){
    for(let x=0;x<2**R;x++){let v=0n;for(let k=0;k<R;k++)if(x>>k&1)v^=bit(B[k]);let h=0;for(let j=0;j<G.length;j++)if((parity(v&reps[G[j]])? -1:1)*weights[j]>0)h+=Math.abs(weights[j]);Q[h]++}
   }else{
    let loc=new Map(G.map((j,i)=>[j,i])),bs=new Set(B.map(i=>basis[i])),du=[];
    for(let j of G)if(!bs.has(j)){let v=bit(loc.get(j));for(let i of indices(reps[j]))v^=bit(loc.get(basis[i]));du.push(v)}
    assert(du.length===D,"dual dimension");for(let x=0;x<2**D;x++){let v=0n;for(let k=0;k<D;k++)if(x>>k&1)v^=du[k];let p=[1n];for(let j=0;j<G.length;j++){let w=Math.abs(weights[j]),q=Array(w+1).fill(0n),sgn=v&bit(j)?-1n:1n;if(weights[j]>0){q[w]=1n;q[0]=sgn}else{q[0]=1n;q[w]=sgn}p=conv(p,q)}for(let j=0;j<p.length;j++)Q[j]+=p[j]}
    let den=bit(D);Q=Q.map(x=>{assert(x%den===0n&&x>=0n,"dual division");return x/den})
   }
   assert(Q.reduce((a,b)=>a+b,0n)===bit(R),"local count");P=conv(P,Q)
  }
  let hist=Array(F.length+1).fill(0n),lift=bit(n-Object.keys(pins).length-rank);for(let j=0;j<P.length;j++)if(P[j]){let E=c-sumAbs+2*j;assert(E%8===0&&E>=0&&E/8<=F.length,"energy map");hist[E/8]+=P[j]*lift}
  assert(hist.reduce((a,b)=>a+b,0n)===bit(n-Object.keys(pins).length),"global count");
  return {status:"OK",hist,width,rank,groups:stats.length,terms:terms.length,stats};
 };
 const energy=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>((x>>(Math.abs(l)-1))&1)===+(l<0)),0);
 const brute=(F,n,pins)=>{let h=Array(F.length+1).fill(0n);for(let x=0;x<2**n;x++)if(Object.entries(pins).every(([i,b])=>(x>>i&1)===b))h[energy(F,x)]++;return h};
 const validate=(F,n)=>{let p=Array(n).fill(0),q=p.slice();for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}assert(p.every((v,i)=>v===2&&q[i]===2),"balance")};
 const oct=[[1,3,5],[1,-3,6],[-1,4,5],[-1,-4,6],[2,3,-5],[2,-3,-6],[-2,4,-5],[-2,-4,-6]];
 const block=(p,q,r,a,b,c,j)=>j===0?[[p,-a,b],[q,-b,c],[r,a,-c],[a,b,c],[-a,-b,-c]]:j===1?[[p,-a,b],[q,-b,-c],[r,a,c],[a,b,-c],[-a,-b,c]]:[[p,a,-b],[q,-b,-c],[r,a,c],[-a,b,c],[-a,b,-c]];
 const twin=(yes)=>{let F=[],n=3;[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach(([p,q,r],j)=>{F.push(...block(p,q,r,n+1,n+2,n+3,j<3?0:yes?2:1));n+=3});return F};
 const chain=g=>{let adj=Array.from({length:2*g+6},()=>[]),n=0;let edge=(a,b)=>{n++;adj[a].push(n);adj[b].push(n)};edge(0,1);edge(0,2);edge(1,2);edge(1,2);let last=0;for(let i=0;i<g;i++){let a=3+2*i,b=a+1;edge(last,a);edge(a,b);edge(a,b);last=b}let a=2*g+3,b=a+1,c=a+2;edge(last,a);edge(a,b);edge(a,c);edge(b,c);edge(b,c);return {n,F:adj.flatMap(c=>[c,c.map(x=>-x)])}};
 let checks=0,bruteWords=0,rows=[];for(let [F,n] of [[oct,6],[twin(false),15],[twin(true),15],...Array.from({length:3},(_,i)=>{let x=chain(i);return [x.F,x.n]})]){
  validate(F,n);for(let pins of [{},{0:0},{0:1,1:0},{2:1,4:1}]){let h=brute(F,n,pins);bruteWords+=2**n;for(let force of [null,"primal","dual"]){let q=count(F,n,pins,force);if(q.status==="OK"){assert(q.hist.every((x,i)=>x===h[i]),"brute");checks++}}}let q=count(F,n);rows.push({n,m:F.length,sat:q.hist[0].toString(),width:q.width,rank:q.rank,groups:q.groups});
 }
 let growth=[];for(let g of [1,4,16,64,256]){let {F,n}=chain(g);validate(F,n);let q=count(F,n);assert(q.status==="OK","growth");growth.push({g,n,m:F.length,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,width:q.width,rank:q.rank,groups:q.groups,sat:q.hist[0].toString()})}
 // Raw second-derivative aggregate recovery at all-positive spin assignment.
 let F=twin(false),G=twin(true),n=15;let pair=H=>{let m=new Map();for(let c of H)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let k=[Math.abs(c[i]),Math.abs(c[j])].sort((a,b)=>a-b).join(",");m.set(k,(m.get(k)||0)+Math.sign(c[i]*c[j]))}return m};let P=pair(F),Q=pair(G),diff=[...P.keys()].filter(k=>P.get(k)!==Q.get(k));
 assert(diff.length>0,"pair escape");let pairChecks=0;for(let H of [F,G])for(let [k,q] of pair(H)){let [i,j]=k.split(",").map(Number),v=0;for(let c of H)if(c.map(Math.abs).includes(i)&&c.map(Math.abs).includes(j))v+=c.reduce((p,l)=>p*Math.sign(l),1);let dd=energy(H,0)-energy(H,2**(i-1))-energy(H,2**(j-1))+energy(H,2**(i-1)+2**(j-1));assert(2*dd+v===q,"second derivative");pairChecks++}
 return {checks,bruteWords,rows,growth,changedPairs:diff,pairChecks};
};
console.log(JSON.stringify(run(),null,2));
