"use strict";
// Exact STCD finite audit. Node.js, no dependencies. Run: node audit.js
function runAudit() {
  const check=(x,msg)=>{if(!x)throw new Error(msg)};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const words=(m,n)=>Array.from({length:1<<n},(_,i)=>i).filter(i=>(m>>>i)&1);
  const maskOf=ws=>ws.reduce((m,w)=>m|(1<<w),0);
  const masks=(n,mod,residue=null)=>{const out=new Set([0]);for(let r=0;r<mod;r++){if(residue!==null&&r!==residue)continue;const w=Array.from({length:1<<n},(_,i)=>i).filter(x=>pop(x)%mod===r);for(let s=1;s<(1<<w.length);s++)out.add(maskOf(w.filter((_,j)=>s>>j&1)))}return [...out].sort((a,b)=>a-b)};
  const parts=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
  const proj=(w,p)=>p.reduce((a,j,i)=>a|(((w>>j)&1)<<i),0);
  const matrix=(m,p)=>words(m,4).reduce((z,w)=>z|(1<<(4*proj(w,p[0])+proj(w,p[1]))),0);
  const rects=Array.from({length:16},()=>[]);
  for(let r=1;r<16;r++)for(let c=1;c<16;c++){let m=0;for(let i=0;i<4;i++)if(r>>i&1)for(let j=0;j<4;j++)if(c>>j&1)m|=1<<(4*i+j);for(let i=0;i<16;i++)if(m>>i&1)rects[i].push(m)}
  const ranksMemo=new Map();
  function rank(m){if(ranksMemo.has(m))return ranksMemo.get(m);const d=new Map([[0,0]]);const rec=a=>{if(d.has(a))return d.get(a);let v=4,bit=31-Math.clz32(a&-a);for(const r of rects[bit])if((r&m)===r)v=Math.min(v,1+rec(a&~r));d.set(a,v);return v};const r=rec(m);ranksMemo.set(m,r);return r}
  const ranks=m=>parts.map(p=>rank(matrix(m,p)));
  const affine=m=>{const w=words(m,4);return w.length>0&&w.every(x=>w.every(y=>(m>>>(x^y^w[0]))&1))};
  const residue=(m,n,mod)=>{const a=[...new Set(words(m,n).map(w=>pop(w)%mod))];check(a.length<=1,"mixed charge");return a.length?a[0]:null};
  const evenExceptional=m=>{
    for(let p=0;p<2;p++){
      const base=maskOf(Array.from({length:4},(_,ab)=>ab|((((ab&1)^p)|((((ab>>1)&1)^p)<<1))<<2)));
      if((m&base)!==base)continue;
      const extra=words(m&~base,4);
      if(extra.length<=2&&extra.every(x=>!extra.includes(x^15)))return true;
    }return false;
  };
  function cat(list,mod){const any=Array(5).fill(0),planar=Array(5).fill(0),bad=[];for(const m of list){const r=ranks(m),p=Math.min(r[0],r[2]);any[Math.min(...r)]++;planar[p]++;check(Math.min(...r)<=3,"nonplanar rank four");let e=m;if(mod===2&&residue(m,4,2)===1)e=maskOf(words(m,4).map(x=>x^1));if(mod===2)check((p===4)===evenExceptional(e),"parity structural characterization");if(p===4)bad.push({mask:m,words:words(m,4).map(x=>Array.from({length:4},(_,i)=>(x>>i)&1).join("")),ranks:r,affine:affine(m)})}return {relations:list.length,any,planar,planar4:bad}}
  const mod3=masks(4,3),even=masks(4,2,0),odd=masks(4,2,1);
  const cat3=cat(mod3,3),catEven=cat(even,2),catOdd=cat(odd,2);
  check(cat3.planar[4]===3&&catEven.planar[4]===18&&catOdd.planar[4]===18,"catalogue counts");
  const cross=maskOf([3,6,9,12]); const expected=[cross,cross|(1<<5),cross|(1<<10)];
  check(expected.every(m=>cat3.planar4.some(x=>x.mask===m)),"mod3 exceptional masks");
  function join(a,b,nA,nB,h,sign){
    let out=0;const nL=nA-h,low=(1<<nL)-1,mid=(1<<h)-1;
    for(const x of words(a,nA))for(const y of words(b,nB))
      if(((x>>nL)^(y&mid))===sign)out|=1<<((x&low)|((y>>h)<<nL));
    return out;
  }
  function joinRef(a,b,nA,nB,h,sign){
    let out=0;const nL=nA-h,nR=nB-h,low=(1<<nL)-1;
    for(let w=0;w<(1<<(nL+nR));w++)for(let j=0;j<(1<<h);j++){
      const x=(w&low)|(j<<nL),y=(j^sign)|((w>>nL)<<h);
      if((a>>>x&1)&&(b>>>y&1)){out|=1<<w;break}
    }return out;
  }
  const joins=[];
  for(const [mod,n,h,ls] of [[3,4,2,mod3],[3,3,1,masks(3,3)],[2,4,2,masks(4,2)],[2,3,1,masks(3,2)]]){
    let tested=0,empty=0,exception=0;const distinct=new Set();
    const signs=mod===3?[(1<<h)-1]:Array.from({length:1<<h},(_,i)=>i);
    for(const sign of signs)for(const a of ls)for(const b of ls){
      const c=join(a,b,n,n,h,sign);check(c===joinRef(a,b,n,n,h,sign),"join reference disagreement");
      distinct.add(c);tested++;
      if(!c){empty++;continue}
      const ra=residue(a,n,mod),rb=residue(b,n,mod),rc=residue(c,4,mod);
      const want=mod===3?(ra+rb-h+3)%3:(ra^rb^(pop(sign)&1));
      check(rc===want,"charge conservation");
      if(Math.min(ranks(c)[0],ranks(c)[2])===4)exception++;
    }joins.push({mod,n,h,tested,empty,distinctOutputs:distinct.size,planarFourStateOutputs:exception});
  }
  // Exact pin/exists/forall for each single port of every four-port mask.
  let capTests=0;
  for(const m of [...new Set([...mod3,...even,...odd])])for(let port=0;port<4;port++){
    const other=[0,1,2,3].filter(p=>p!==port);let z=0,o=0;
    for(const v of words(m,4)){if(v>>port&1)o|=1<<proj(v,other);else z|=1<<proj(v,other)}
    for(let w=0;w<8;w++){const v=other.reduce((s,p,i)=>s|((w>>i&1)<<p),0);const a=m>>>v&1,b=m>>>(v|1<<port)&1;
      check((z>>>w&1)===a&&(o>>>w&1)===b,"pin");
      check(((z|o)>>>w&1)===(a|b)&&((z&o)>>>w&1)===(a&b),"quantified cap");capTests++}
  }
  let seed=20261130;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  let chains=0,chainFibers=0;
  for(let t=0;t<500;t++){
    const mod=t%2?2:3,ls=mod===2?masks(4,2):mod3,L=2+rnd(5),f=Array.from({length:L},()=>ls[rnd(ls.length)]);
    const sg=Array.from({length:L-1},()=>mod===3?3:rnd(4));
    let c=f[0];for(let i=1;i<L;i++)c=join(c,f[i],4,4,2,sg[i-1]);
    for(let a=0;a<16;a++){
      let ok=false;for(let h=0;h<(1<<(2*(L-1)))&&!ok;h++){
        let good=true;for(let i=0;i<L&&good;i++){const left=i?((h>>(2*(i-1))&3)^sg[i-1]):(a&3),right=i===L-1?(a>>2):(h>>(2*i)&3);good=Boolean(f[i]>>>(left|(right<<2))&1)}
        ok=good;
      }check(ok===Boolean(c>>>a&1),"chain reference mismatch");chainFibers++;
    }chains++;
  }
  // Native planar cubic prisms. Explicit rotation from nested regular polygons.
  // A four-edge bond has two connected shores; walk the dangling-port face of each shore.
  function prism(n){
    const V=2*n,ed=[],adj=Array.from({length:V},()=>[]);
    for(let i=0;i<n;i++)for(const j of [(i+n-1)%n,i,(i+1)%n]){const id=ed.length;ed.push([i,n+j]);adj[i].push([n+j,id]);adj[n+j].push([i,id])}
    const pos=Array.from({length:V},(_,v)=>{const i=v%n,isOuter=(v<n)===(i%2===0),r=isOuter?2:1,a=2*Math.PI*i/n;return [r*Math.cos(a),r*Math.sin(a)]});
    for(let v=0;v<V;v++)adj[v].sort((a,b)=>Math.atan2(pos[a[0]][1]-pos[v][1],pos[a[0]][0]-pos[v][0])-Math.atan2(pos[b[0]][1]-pos[v][1],pos[b[0]][0]-pos[v][0]));
    const all=(1<<V)-1,seenShore=new Set(),stats={n,bonds:0,regions:0,nonempty:0,planarFourState:0,observedMasks:[],sourceSat:n%3===0};const obs=new Set();
    function sig(S,cut){
      const ports=cut.map(id=>{const [a,b]=ed[id];return (S>>a&1)?[a,b,id]:[b,a,id]});
      const order=[ports[0]];let cur=ports[0],guard=0;
      function nextPort(p){let [v,u]=p;for(let z=0;z<6*V;z++){const a=adj[v],j=a.findIndex(x=>x[0]===u);check(j>=0,"rotation");const [w,id]=a[(j+1)%a.length];if(!(S>>w&1))return [v,w,id];u=v;v=w}throw Error("boundary walk did not close")}
      for(let i=1;i<4;i++){cur=nextPort(cur);check(!order.some(p=>p[2]===cur[2]),"early boundary cycle");order.push(cur)}check(nextPort(cur)[2]===order[0][2],"boundary cycle");
      const idx=new Map(order.map((p,i)=>[p[2],i]));const vars=Array.from({length:n},(_,i)=>i).filter(i=>S>>i&1),clauses=Array.from({length:n},(_,i)=>n+i).filter(i=>S>>i&1);
      const vm=new Map(vars.map((v,i)=>[v,i]));let m=0;
      for(let w=0;w<16;w++){
        for(let x=0;x<(1<<vars.length);x++){
          let ok=true;
          for(let i=0;i<4&&ok;i++){const v=order[i][0];if(v<n)ok=((x>>vm.get(v)&1)^1)===(w>>i&1)}
          if(!ok)continue;
          for(const c of clauses){let s=0;for(const [u,id] of adj[c])s+=(S>>u&1)?(x>>vm.get(u)&1):(w>>idx.get(id)&1);if(s!==1){ok=false;break}}
          if(ok){m|=1<<w;break}
        }
      }const r=residue(m,4,3);const nOut=order.filter(p=>p[0]<n).length;
      check(r===null||r===(nOut+clauses.length)%3,"native region residue");
      stats.regions++;obs.add(m);if(m)stats.nonempty++;const rs=ranks(m);if(Math.min(rs[0],rs[2])===4)stats.planarFourState++;
    }
    const E=ed.length;
    for(let a=0;a<E-3;a++)for(let b=a+1;b<E-2;b++)for(let c=b+1;c<E-1;c++)for(let d=c+1;d<E;d++){
      const cut=[a,b,c,d];let S=1,queue=[0];for(let i=0;i<queue.length;i++)for(const [v,id] of adj[queue[i]])if(!cut.includes(id)&&!(S>>v&1)){S|=1<<v;queue.push(v)}
      if(S===all||seenShore.has(S))continue;
      if(!cut.every(id=>{const [u,v]=ed[id];return ((S>>u)^(S>>v))&1}))continue;
      let U=all^S,start=31-Math.clz32(U&-U),R=1<<start,q=[start];for(let i=0;i<q.length;i++)for(const [v,id] of adj[q[i]])if((U>>v&1)&&!(R>>v&1)){R|=1<<v;q.push(v)}
      if(R!==U)continue;
      seenShore.add(S);stats.bonds++;sig(S,cut);sig(U,cut);
    }
    stats.observedMasks=[...obs].sort((a,b)=>a-b);return stats;
  }
  const nativePrisms=[6,8,10,12].map(prism);
  return {seed:20261130,catalogues:{mod3:cat3,evenParity:catEven,oddParity:catOdd},joins,capTests,chains,chainFibers,nativePrisms,failedAssertions:0};
}
const result=runAudit();
console.log(JSON.stringify(result,null,2));
