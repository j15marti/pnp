'use strict';
function run(corpus) {
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const bit=i=>1n<<BigInt(i), top=x=>x.toString(2).length-1;
  const par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
  const add=(x,y)=>x^y;
  let seed=20261201;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  function pm(g,fix=[]){
    const {n,edges}=g, f=new Map(fix), left=new Int32Array(n).fill(-1), right=new Int32Array(n).fill(-1), used=new Uint8Array(n), adj=Array.from({length:n},()=>[]);
    for(let i=0;i<edges.length;i++){let [a,b]=edges[i];if(f.get(i)===1){if(left[a]>=0||right[b]>=0)return null;left[a]=i;right[b]=i;used[a]=1;}if(f.get(i)!==0)adj[a].push(i)}
    function dfs(a,seen){for(let i of adj[a]){let b=edges[i][1];if(seen[b])continue;seen[b]=1;let j=right[b];if(j<0||(!used[edges[j][0]]&&dfs(edges[j][0],seen))){right[b]=i;left[a]=i;return true}}return false}
    for(let a=0;a<n;a++)if(left[a]<0&&!dfs(a,new Uint8Array(n)))return null;
    return [...left];
  }
  function affine(rows,n,Q=null){
    let piv=new Map;
    for(let [m,c] of rows){while(m){let k=top(m);if(piv.has(k)){let [a,b]=piv.get(k);m^=a;c^=b}else{if(Q&&Q[k]==='A')return null;piv.set(k,[m,c]);break}}if(!m&&c)return null}
    let a=[],c=[],free=[];
    for(let i=0;i<n;i++){if(!piv.has(i)){a[i]=bit(i);c[i]=0;free.push(i)}else{let [m,b]=piv.get(i);m^=bit(i);let x=0n;while(m){let j=top(m);m^=bit(j);x^=a[j];b^=c[j]}a[i]=x;c[i]=b}}
    return {a,c,free};
  }
  function rank(ms){let p=new Map;for(let x of ms){while(x){let k=top(x);if(p.has(k))x^=p.get(k);else{p.set(k,x);break}}}return p.size}
  function decompose(g){
    let base=pm(g);if(!base)return null;
    let n=g.n,mate=[];base.forEach((e,i)=>mate[g.edges[e][1]]=i);
    let a=Array.from({length:n},()=>[]), rev=Array.from({length:n},()=>[]);
    for(let [l,r] of g.edges){let v=mate[r];a[l].push(v);rev[v].push(l)}
    let seen=new Uint8Array(n),order=[];
    function dfs(v){if(seen[v])return;seen[v]=1;for(let w of a[v])dfs(w);order.push(v)}
    for(let i=0;i<n;i++)dfs(i);
    let ids=new Int32Array(n).fill(-1),groups=[];
    function paint(v,id){if(ids[v]>=0)return;ids[v]=id;groups[id].push(v);for(let w of rev[v])paint(w,id)}
    for(let v of order.reverse())if(ids[v]<0){groups.push([]);paint(v,groups.length-1)}
    let cs=groups.map(v=>({n:v.length,edges:[],obs:[],map:new Map(v.map((x,i)=>[x,i]))})),rows=[];
    let obs=new Map(g.obs.map(([e,j,s])=>[e,[j,s]]));
    for(let i=0;i<g.edges.length;i++){let [l,r]=g.edges[i],v=mate[r],o=obs.get(i);if(ids[l]!==ids[v]){if(o)rows.push([bit(o[0]),o[1]]);continue}
      let c=cs[ids[l]],j=c.edges.length;c.edges.push([c.map.get(l),c.map.get(v)]);if(o)c.obs.push([j,...o]);
    }
    for(let c of cs){
      let bank=Array.from({length:2*c.n},()=>[0n,1]);c.edges.forEach(([l,r],i)=>{bank[l][0]^=bit(i);bank[c.n+r][0]^=bit(i)});
      let sol=affine(bank,c.edges.length);assert(sol,'component parity');
      let p=new Map;
      for(let [e,j,s] of c.obs){let m=sol.a[e],b=bit(j),v=sol.c[e]^s;
        while(m){let k=top(m);if(p.has(k)){let [a,d,f]=p.get(k);m^=a;b^=d;v^=f}else{p.set(k,[m,b,v]);break}}
        if(!m)rows.push([b,v]);
      }
      c.r=p.size;
    }
    return {cs,rows};
  }
  function solve(gs,Q,cap=12){
    let rows=[],cs=[];
    for(let g of gs){let d=decompose(g);if(!d)return {ans:false,raw:0,R:0};rows.push(...d.rows);cs.push(...d.cs)}
    let raw=Math.max(0,...cs.map(c=>c.r)), sol=affine(rows,Q.length,Q);
    if(!sol)return {ans:false,raw,R:0,affineFalse:true};
    let nl=cs.filter(c=>c.r>=2), parent=nl.map((_,i)=>i), owner=new Map;
    function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
    function unite(i,j){parent[root(i)]=root(j)}
    for(let i=0;i<nl.length;i++){let mask=0n;for(let [,j] of nl[i].obs)mask|=sol.a[j];while(mask){let k=top(mask);mask^=bit(k);if(owner.has(k))unite(i,owner.get(k));else owner.set(k,i)}}
    let groups=new Map;nl.forEach((c,i)=>{let r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(c)});
    let R=0,decline=false,checks=0,ans=true;
    for(let cs of groups.values()){
      let basis=[],p=new Map;
      function rep(m){let x=m,c=0n;while(x){let k=top(x);if(p.has(k)){let [a,b]=p.get(k);x^=a;c^=b}else{let b=bit(basis.length);basis.push(m);p.set(k,[x,c^b]);return b}}return c}
      let cards=cs.map(g=>({g,fix:g.obs.map(([e,j,s])=>[e,rep(sol.a[j]),sol.c[j]^s])}));
      let r=basis.length;R=Math.max(R,r);if(r>cap){decline=true;continue}
      let K=2**r,V=new Uint8Array(K);
      for(let st=0;st<K;st++){let ok=true;for(let {g,fix} of cards){checks++;if(!pm(g,fix.map(([e,m,c])=>[e,par(m&BigInt(st))^c]))){ok=false;break}}V[st]=+ok}
      for(let j=Q.length-1;j>=0;j--){let d=0;basis.forEach((m,k)=>{if(m&bit(j))d+=2**k});if(!d)continue;let W=new Uint8Array(K);for(let st=0;st<K;st++)W[st]=Q[j]==='E'?(V[st]|V[st^d]):(V[st]&V[st^d]);V=W}
      if(!V[0])ans=false;
    }
    return {ans:ans?(decline?null:true):false,raw,R,free:sol.free.length,checks,groups:groups.size};
  }
  function brutePM(g,board){let adj=Array.from({length:g.n},()=>[]), obs=new Map(g.obs.map(([e,j,s])=>[e,((board>>j)&1)^s]));for(let e=0;e<g.edges.length;e++){let [l,r]=g.edges[e];adj[l].push([r,e])}
    function f(i,used,sel){if(i===g.n){for(let [e,v] of obs)if(((sel>>BigInt(e))&1n)!==BigInt(v))return false;return true}
      for(let [r,e] of adj[i])if(!(used&bit(r))&&obs.get(e)!==0&&f(i+1,used|bit(r),sel|bit(e)))return true;return false}
    return f(0,0n,0n)
  }
  function brute(gs,Q){function f(i,x){if(i===Q.length)return gs.every(g=>brutePM(g,x));let a=f(i+1,x),b=f(i+1,x|(1<<i));return Q[i]==='A'?a&&b:a||b}return f(0,0)}
  function exactOne(lits){let n=lits.length,edges=[],obs=[];for(let l=0;l<n;l++)for(let r=0;r<n;r++){if(l===0)obs.push([edges.length,...lits[r]]);edges.push([l,r])}return {n,edges,obs}}
  function orCard(lits){let d=lits.length,n=2*d-1,edges=[],obs=[];for(let l=0;l<n;l++)for(let r=0;r<n;r++)if(l>=d||r>=d||l===r){if(l<d&&r<d)obs.push([edges.length,...lits[l]]);edges.push([l,r])}return {n,edges,obs}}
  let trials=0,point=0,affineHullChecks=0;
  for(let t=0;t<1000;t++){
    let d=1+rand(5),gs=[];
    for(let h=0;h<1+rand(3);h++){let n=1+rand(4),edges=[],obs=[];
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i===j||rand(3)!==0){if(rand(3)!==0)obs.push([edges.length,rand(d),rand(2)]);edges.push([i,j])}
      gs.push({n,edges,obs});
    }
    let Q=Array.from({length:d},()=>rand(2)?'E':'A');
    let x=solve(gs,Q);assert(x.ans===brute(gs,Q),'random Q '+t);trials++;
    // Independently check projection hull on distinct occurrence coordinates.
    let g=gs[0],g2={...g,obs:g.obs.map(([e],i)=>[e,i,0])},nobs=g2.obs.length;
    if(nobs<=9){let dc=decompose(g2),actual=[];for(let b=0;b<2**nobs;b++)if(brutePM(g2,b))actual.push(b);
      assert(actual.length>0,'base');let ar=rank(actual.map(x=>BigInt(x^actual[0]))),h=affine(dc.rows,nobs);assert(h&&h.free.length===ar,'hull dim');
      for(let x of actual)for(let [m,c] of dc.rows)assert(par(m&BigInt(x))===c,'hull sound');affineHullChecks++}
  }
  for(let signs=0;signs<8;signs++)for(let b=0;b<8;b++){let g=orCard([0,1,2].map(i=>[i,(signs>>i)&1]));assert(brutePM(g,b)===((b^signs)!==0),'or');assert(decompose(g).cs[0].r===3,'or rank');point++}
  let pcm=[];
  for(let n of [4,6,8,10,12,24,48,96]){
    let gs=Array.from({length:n},(_,i)=>exactOne([0,1,2].map(k=>[(i+k)%n,0]))),Q=Array(n).fill('E'),r=solve(gs,Q);
    let count=0;for(let a=0;a<4;a++){let x=[a&1,a>>1];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}
    assert(r.ans===(count>0),'pcm');if(n<=12)assert(brute(gs,Q)===r.ans,'pcm brute');pcm.push({n,count,...r})
  }
  function cycleHand(m,flip=false){let edges=[],obs=[];for(let i=0;i<m;i++){let a=2*i;for(let l=0;l<2;l++)for(let r=0;r<2;r++){if(l===0)obs.push([edges.length,a+r,+(flip&&i===m-1&&r===1)]);edges.push([a+l,a+r])}if(i+1<m)edges.push([a,a+2])}return {n:2*m,edges,obs}}
  let controls=[];
  for(let m of [1,4,16,64,256]){let h=cycleHand(m),q=Array.from({length:2*m},(_,i)=>i%2?'E':'A'),yes=solve([h,h,h],q),no=solve([h,h,cycleHand(m,true)],q);
    assert(yes.ans===true&&no.ans===false,'cycle hand');controls.push({m,board:2*m,threeOccurrences:2*m,yes,no})}
  function dpll(clauses){let calls=0;function f(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;let x=u[0];cs=cs.filter(c=>!c.includes(x)).map(c=>c.filter(v=>v!==-x))}
      let x=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return f([...cs,[x]])||f([...cs,[-x]])}return {ans:f(clauses),calls}}
  let b=corpus.instances.find(x=>x.id==='RANDOM-3CNF-40');assert(b,'benchmark');let h=2166136261;for(let c of b.dimacs)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  assert(h.toString(16)===b.checksum_fnv1a32&&8*b.dimacs.length===b.encoded_bits_ascii,'source check');
  let cnf=b.dimacs.trim().split('\n').filter(l=>!l.startsWith('p')&&!l.startsWith('c')).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean)),gs=cnf.map(c=>orCard(c.map(x=>[Math.abs(x)-1,+(x<0)])));
  let rr=solve(gs,Array(b.nvars).fill('E')),dd=dpll(cnf);assert(dd.ans===false,'R40 unsat');assert(rr.ans===null&&rr.R===40,'R40 decline');
  return {trials,affineHullChecks,orPointChecks:point,pcm,controls,random40:{N:b.encoded_bits_ascii,fnv:h.toString(16),clauses:cnf.length,adapterVertices:gs.reduce((a,g)=>a+2*g.n,0),adapterEdges:gs.reduce((a,g)=>a+g.edges.length,0),...rr,dpll:dd}};
}
if(require.main===module){const fs=require('fs');console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));}
module.exports=run;
