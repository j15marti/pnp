function experiment(){
 const ok=(b,m)=>{if(!b)throw Error(m||"assert")}, bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}, pos=x=>x.toString(2).length-1;
 const inc=(M,k,v)=>M.set(k,(M.get(k)||0n)+v), key=(e,t,s)=>`${e},${t},${s}`, parse=k=>k.split(",").map(Number);
 let seed=391217;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function verify(F,n){let oc=Array.from({length:n},()=>[0,0]),adj=Array.from({length:n},()=>new Set()),S=new Set();for(const c of F){ok(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");let k=c.slice().sort((a,b)=>a-b).join();ok(!S.has(k),"unique");S.add(k);for(const l of c){oc[Math.abs(l)-1][+(l<0)]++;for(const j of c)if(Math.abs(j)!==Math.abs(l))adj[Math.abs(l)-1].add(Math.abs(j)-1)}}ok(3*F.length===4*n&&oc.every(a=>a[0]===2&&a[1]===2),"balanced");let seen=new Set([0]),Q=[0];for(const i of Q)for(const j of adj[i])if(!seen.has(j)){seen.add(j);Q.push(j)}return seen.size===n}
 function walsh(F){let W=new Map();function add(u,e,t){let z=W.get(u)||[0,0];W.set(u,[z[0]+e,z[1]+t])}for(const c of F){let v=c.map(l=>bit(Math.abs(l)-1));for(let s=0;s<8;s++){let u=0n,a=1;for(let j=0;j<3;j++)if(s>>j&1){u^=v[j];a*=Math.sign(c[j])}add(u,a,s===7?4*a:0)}add(0n,0,4)}for(const [u,z] of W)if(z[0]===0&&z[1]===0)W.delete(u);return W}
 function hist(F,n,guards=[],limit=20){
  let W=walsh(F),base=W.get(0n)||[0,0];W.delete(0n);
  let P=new Map(),B=[],rows=[],pivots=0;
  function reduce(u){let c=0n;while(u){let j=pos(u),p=P.get(j);if(!p)break;u^=p[0];c^=p[1];pivots++}return [u,c]}
  function insert(u){let [v,c]=reduce(u);if(!v)return c;let j=B.length;B.push(u);P.set(pos(v),[v,c^bit(j)]);return bit(j)}
  for(const [u,z] of W)rows.push([insert(u),z[0],z[1],u]);
  let rank=B.length;for(let i=0;i<n;i++)insert(bit(i));ok(B.length===n,"complete basis");
  let par=Array.from({length:n},(_,i)=>i),find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  const indices=u=>{let a=[];while(u){let j=pos(u);a.push(j);u^=bit(j)}return a};
  function unite(a,b){a=find(a);b=find(b);if(a!==b)par[a]=b}
  for(const [c] of rows){let a=indices(c);for(let j=1;j<a.length;j++)unite(a[0],a[j])}
  let groups=new Map();for(let i=0;i<n;i++){let j=find(i);if(!groups.has(j))groups.set(j,{a:[],rows:[]});groups.get(j).a.push(i)}
  for(const row of rows){let c=row[0],j=find(pos(c));groups.get(j).rows.push(row)}
  let gc=guards.map(([u])=>{let [v,c]=reduce(u);ok(v===0n);return c}),target=guards.reduce((s,g,j)=>s|g[1]<<j,0);
  // Check the complete change of coordinates on every objective and guard row.
  function checkCoord(c,u){let v=0n;for(const j of indices(c))v^=B[j];ok(v===u,"basis coordinate replay")}
  for(const [c,,,u] of rows)checkCoord(c,u);gc.forEach((c,j)=>checkCoord(c,guards[j][0]));
  let maxRank=Math.max(...[...groups.values()].map(g=>g.a.length)), activeBlocks=[...groups.values()].filter(g=>g.rows.length).length;
  if(maxRank>limit)return {rank,maxRank,activeBlocks,status:"UNKNOWN",pivots};
  let D=new Map([[key(0,0,0),1n]]),words=0,adds=0;
  for(const g of groups.values()){
   let L=new Map(),loc=new Map(g.a.map((j,i)=>[j,i])),localize=c=>{let v=0;for(const j of indices(c))if(loc.has(j))v|=1<<loc.get(j);return v};
   let R=g.rows.map(([c,e,t])=>[localize(c),e,t]),G=gc.map(localize);
   const p32=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
   for(let x=0;x<2**g.a.length;x++){let e=0,t=0,s=0;for(const [u,a,b] of R){let z=1-2*p32(x&u);e+=a*z;t+=b*z}for(let j=0;j<G.length;j++)s|=p32(x&G[j])<<j;inc(L,key(e,t,s),1n);words++}
   let E=new Map();for(const [ka,a] of D){let [e,t,s]=parse(ka);for(const [kb,b] of L){let [f,u,v]=parse(kb);inc(E,key(e+f,t+u,s^v),a*b);adds++}}D=E;
  }
  let H=new Map();for(const [k,v] of D){let [e,t,s]=parse(k);if(s!==target)continue;e+=base[0];t+=base[1];ok(e%8===0&&t%8===0&&e>=0&&t>=0,"integral");inc(H,`${e/8},${t/8}`,v)}
  let total=[...H.values()].reduce((a,b)=>a+b,0n),sat=[...H].filter(([k])=>k.startsWith("0,")).reduce((a,[,v])=>a+v,0n),min=H.size?Math.min(...[...H.keys()].map(k=>+k.split(",")[0])):null;
  let cubic=[...W].filter(([u,z])=>{let c=0;for(let v=u;v;v&=v-1n)c++;return c===3&&z[0]!==0}).length;
  let uf=Array.from({length:n},(_,i)=>i),ff=i=>{while(uf[i]!==i)i=uf[i];return i};for(const [u] of W){let a=indices(u);for(let j=1;j<a.length;j++)uf[ff(a[j])]=ff(a[0])}
  let rawSupportComponents=new Set(Array.from({length:n},(_,i)=>ff(i))).size;
  return {H,rank,maxRank,activeBlocks,rawSupportComponents,cubic,pivots,words,adds,total:String(total),sat:String(sat),min,bins:H.size,status:"EXACT"}
 }
 function brute(F,n,G=[]){let H=new Map();for(let x=0;x<2**n;x++){if(G.some(([u,b])=>parity(BigInt(x)&u)!==b))continue;let e=0,t=0;for(const c of F){let j=0;for(const l of c)j+=+(((x>>(Math.abs(l)-1))&1)===+(l>0));e+=+(j===0);t+=+(j%2===0)}inc(H,`${e},${t}`,1n)}return H}
 function cmp(H,J){ok(H.size===J.size,"bin size");for(const [k,v] of H)ok(J.get(k)===v,"bin value "+k)}
 function chain(g){let edges=[],ports=[],v=0;for(let i=0;i<g;i++){let a=v,b=v+1,c=v+2,d=v+3;v+=4;for(let [u,w] of [[a,c],[a,d],[b,c],[b,d],[c,d]])edges.push([u,w]);if(i===0||i===g-1){let z=v++;edges.push([a,z],[b,z]);ports.push([z,z])}else ports.push([a,b])}for(let i=0;i<g-1;i++)edges.push([ports[i][1],ports[i+1][0]]);
  let adj=Array.from({length:v},()=>[]);edges.forEach(([u,w],i)=>{adj[u].push(i+1);adj[w].push(i+1)});ok(adj.every(a=>a.length===3),"cubic");let F=[];for(const a of adj){let c=a.map(x=>rnd()<.5?x:-x);F.push(c,c.map(x=>-x))}return [F,edges.length]}
 function rails(g){let n=6*g,ports=Array.from({length:g},()=>[]);for(let i=0;i<g;i++){let p=++n;ports[i][1]=p;ports[(i+1)%g][0]=p}for(let i=0;i<g;i+=2){let p=++n;ports[i][2]=p;ports[i+1][2]=p}
  let F=[];for(let i=0;i<g;i++){let o=6*i;for(const c of [[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]])F.push(c.map(l=>o+2*Math.abs(l)-(l>0?1:0)));for(let j=0;j<3;j++){let a=o+2*j+1,b=a+1,p=ports[i][j];F.push([-a,-b,p],[-a,-b,-p])}}return [F,n]}
 function bks(){let F=[],next=2;function S(a,b,c){let u=next++,v=next++,w=next++;F.push([a,-u,v],[b,-v,w],[c,u,-w],[u,v,w],[-u,-v,-w])}let y=next++;S(1,y,y);S(1,-y,-y);y=next++;S(-1,y,y);S(-1,-y,-y);return F}
 function scramble(F,n){let p=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}let s=p.map(()=>rnd()<.5?-1:1);return F.map(c=>c.map(l=>Math.sign(l)*s[Math.abs(l)-1]*p[Math.abs(l)-1]).reverse()).reverse()}
 let results=[],exhaustive=0,comparisons=0,checks=0;
 function run(F,n,label,guard=[],reference=false,other=null){let connected=verify(F,n),R=hist(F,n,guard);ok(R.status==="EXACT");if(reference){let H=brute(F,n,guard);cmp(R.H,H);exhaustive+=2**n;comparisons+=H.size}if(other){cmp(R.H,other.H);comparisons+=R.H.size}let N=8*("p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length;let {H,...a}=R;results.push({label,n,m:F.length,N,connected,guards:guard.length,...a});checks++;return R}
 let no=bks(),yes=no.map(c=>c.slice());yes[0][0]*=-1;yes[10][0]*=-1;
 for(const [label,F] of [["BKS UNSAT",no],["BKS SAT",yes]]){let R=run(F,15,label,[],true);ok(R.sat===(label.endsWith("UNSAT")?"0":"128"),"BKS label");run(F,15,label+" cross-parity",[[bit(0)^bit(7)^bit(14),1]],true)}
 for(const g of [2,4,8,16,32,64]){let [F,n]=chain(g);let R=run(F,n,"connected Walsh chain "+g,[],g===2);ok(R.rawSupportComponents===1&&R.maxRank<=7&&R.rank===n-1,"chain decomposition");let G=F[0].map(l=>[bit(Math.abs(l)-1),+(l<0)]);let Z=run(F,n,"guarded NO chain "+g,G,g===2);ok(Z.sat==="0"&&Z.min>=1,"guarded no");let p=[[bit(0)^bit(n-1),1],[bit(1)^bit(n-2),0]];run(F,n,"cross-block affine guards chain "+g,p,g===2);if(g<=8)run(scramble(F,n),n,"scrambled chain "+g,[],false,R)}
 for(const g of [2,4,8,16,32]){let [F,n]=rails(g);let R=run(F,n,"connected rails "+g,[],g===2);ok(R.cubic===4*g&&R.maxRank<=6,"rail support");let G=F[0].map(l=>[bit(Math.abs(l)-1),0]);let Z=run(F,n,"guarded NO rails "+g,G,g===2);ok(Z.sat==="0"&&Z.min>=1,"rail no");run(F,n,"cross-block parity rails "+g,[[bit(0)^bit(n-1)^bit(n-2),1]],g===2)}
 return {results,exhaustive,comparisons,checks}
}
console.log(JSON.stringify(experiment(),null,2));
